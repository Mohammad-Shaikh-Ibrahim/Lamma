import { decode, me, seed, topics, type Post } from "./model.ts";
export const maxBytes = 4 * 1024 * 1024;
const limited = (value: string, max: number) =>
	value.trim().length > 0 && value.length <= max;
const keys = (obj: object, allowed: string) =>
	Object.keys(obj).every((k) => allowed.split(" ").includes(k));
export function jpeg(src: string) {
	const prefix = "data:image/jpeg;base64,";
	if (typeof src !== "string" || src.length > 120000 || !src.startsWith(prefix))
		return false;
	const data = src.slice(prefix.length);
	if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length % 4 !== 0)
		return false;
	try {
		const raw = atob(data);
		if (!raw.startsWith("\xff\xd8\xff") || !raw.endsWith("\xff\xd9"))
			return false;
		const word = (i: number) => raw.charCodeAt(i) * 256 + raw.charCodeAt(i + 1);
		for (let pos = 2; pos + 9 < raw.length; ) {
			if (raw.charCodeAt(pos) !== 255) return false;
			const marker = raw.charCodeAt(pos + 1),
				length = word(pos + 2);
			if (length < 2 || pos + 2 + length > raw.length) return false;
			if ([192, 193, 194].includes(marker)) {
				const height = word(pos + 5),
					width = word(pos + 7);
				return (
					length >= 8 &&
					width > 0 &&
					height > 0 &&
					width <= 960 &&
					height <= 960
				);
			}
			pos += length + 2;
		}
		return false;
	} catch {
		return false;
	}
}
export function parseExport(raw: string, now = Date.now()) {
	if (new TextEncoder().encode(raw).length > maxBytes)
		throw Error("File exceeds the 4 MiB limit.");
	const doc = JSON.parse(raw);
	if (
		!doc ||
		!keys(doc, "format version posts") ||
		doc.format !== "lamma-journal-export" ||
		doc.version !== 1
	)
		throw Error("Choose a version 1 Lamma journal export.");
	const rows = decode(JSON.stringify(doc.posts));
	const ids = new Set<string>(),
		originals = seed();
	function id(s: string) {
		if (
			!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
				s,
			) ||
			ids.has(s)
		)
			throw Error("Invalid or duplicate ID.");
		ids.add(s);
	}
	if (rows.length > 2000 || rows.filter((p) => p.photo).length > 12)
		throw Error("Journal limits exceeded.");
	for (const p of rows) {
		id(p.id);
		const original = originals.find((o) => o.author === p.author);
		if (
			!keys(
				p,
				"id author text topic likes liked saved replies art pinned collection poll photo",
			) ||
			!limited(p.text, 2000) ||
			!topics.includes(p.topic) ||
			p.replies.length > 1000 ||
			("pinned" in p && typeof p.pinned !== "boolean") ||
			("collection" in p &&
				!["Read later", "Ideas", "Reference"].includes(p.collection!)) ||
			("art" in p && typeof p.art !== "boolean") ||
			(p.photo && p.poll)
		)
			throw Error("Invalid post fields.");
		if (
			p.author === me
				? p.likes !== 0 || p.art
				: !original ||
					original.text !== p.text ||
					p.topic !== original.topic ||
					p.likes !== original.likes ||
					p.art !== original.art ||
					p.poll ||
					p.photo ||
					p.pinned
		)
			throw Error("Invalid author or post metadata.");
		if (
			p.poll &&
			(!keys(p.poll, "options closes vote") ||
				p.poll.closes > now + 8 * 86400000)
		)
			throw Error("Invalid poll expiry or fields.");
		if (p.photo && (!keys(p.photo, "src alt") || !jpeg(p.photo.src)))
			throw Error("Invalid local JPEG.");
		for (const r of p.replies) {
			id(r.id);
			if (!keys(r, "id text") || !limited(r.text, 2000))
				throw Error("Invalid comment.");
		}
	}
	return rows;
}
export function mergeJournal(current: Post[], incoming: Post[]) {
	const ids = new Set(
		current.flatMap((p) => [p.id, ...p.replies.map((r) => r.id)]),
	);
	const authors = new Set(
		current.filter((p) => p.author !== me).map((p) => p.author),
	);
	const added = incoming.filter((p) => {
		if (
			ids.has(p.id) ||
			p.replies.some((r) => ids.has(r.id)) ||
			authors.has(p.author)
		)
			return false;
		if (p.author !== me) authors.add(p.author);
		return true;
	});
	const merged = [...current, ...added];
	if (merged.filter((p) => p.photo).length > 12 || merged.length > 2000)
		throw Error("The merged journal would exceed its limits.");
	return { merged, added, skipped: incoming.length - added.length };
}
