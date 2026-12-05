export type Reply = { id: string; text: string };
export type Post = {
	id: string;
	author: string;
	text: string;
	topic: string;
	likes: number;
	liked: boolean;
	saved: boolean;
	replies: Reply[];
	art?: boolean;
	pinned?: boolean;
	collection?: string;
	poll?: Poll;
	photo?: Photo;
};
export const me = "Robin Vale";
export const key = "aurora.journal.v1";
export const topics = ["Design", "Outdoors", "Everyday"];
export function makePost(text: string, topic: string, author = me): Post {
	return {
		id: crypto.randomUUID(),
		author,
		text: text.trim(),
		topic,
		likes: 0,
		liked: false,
		saved: false,
		replies: [],
	};
}
export function seed(): Post[] {
	return [
		{
			...makePost(
				"I studied the layers of a hillside on my walk home and turned them into this little print. Three inks, one sun, and a lot of tracing paper.",
				"Design",
				"Mira Sol",
			),
			art: true,
			likes: 12,
		},
		{
			...makePost(
				"The path along the inlet is finally dry. If you go early, you can hear the reeds moving before the boats arrive.",
				"Outdoors",
				"Ellis Reed",
			),
			likes: 8,
		},
		{
			...makePost(
				"A small ritual worth keeping: one page in the sketchbook before opening my phone. What does your morning look like?",
				"Everyday",
				"June Park",
			),
			likes: 5,
		},
	];
}
export function decode(raw: string): Post[] {
	const list: unknown = JSON.parse(raw);
	if (
		!Array.isArray(list) ||
		!list.every(
			(p) =>
				p &&
				["id", "author", "text", "topic"].every(
					(k) => typeof p[k] === "string",
				) &&
				Number.isSafeInteger(p.likes) &&
				p.likes >= 0 &&
				typeof p.saved === "boolean" &&
				typeof p.liked === "boolean" &&
				(p.poll === undefined || validPoll(p.poll)) &&
				(p.photo === undefined || validPhoto(p.photo)) &&
				Array.isArray(p.replies) &&
				p.replies.every(
					(r: Reply) =>
						r && typeof r.id === "string" && typeof r.text === "string",
				),
		) ||
		new Set(list.map((p) => p.id)).size !== list.length
	)
		throw Error("Invalid journal");
	return list;
}
export function matches(p: Post, view: string, query: string, topic: string) {
	return (
		(view !== "Bookmarks" || p.saved) &&
		(view !== "My posts" || p.author === me) &&
		(!topic || p.topic === topic) &&
		[p.author, p.text, p.topic].some((s) =>
			s.toLowerCase().includes(query.trim().toLowerCase()),
		)
	);
}
export type Poll = { options: string[]; closes: number; vote: number | null };
export type Photo = { src: string; alt: string };
export function validOptions(v: unknown): v is string[] {
	return (
		Array.isArray(v) &&
		v.length >= 2 &&
		v.length <= 4 &&
		v.every(
			(x) => typeof x === "string" && x.trim().length > 0 && x.length <= 60,
		) &&
		new Set(v.map((x) => x.trim().toLowerCase())).size === v.length
	);
}
export function validPoll(p: Poll) {
	return (
		p &&
		validOptions(p.options) &&
		Number.isSafeInteger(p.closes) &&
		p.closes > 0 &&
		p.closes < 8640000000000000 &&
		(p.vote === null ||
			(Number.isInteger(p.vote) &&
				Number(p.vote) >= 0 &&
				Number(p.vote) < p.options.length))
	);
}
export function castVote(p: Poll, i: number, now: number): Poll {
	return p.vote === null &&
		now < p.closes &&
		Number.isInteger(i) &&
		i >= 0 &&
		i < p.options.length
		? { ...p, vote: i }
		: p;
}
export function validPhoto(p: Photo) {
	return (
		p &&
		typeof p.alt === "string" &&
		p.alt.trim().length > 0 &&
		p.alt.length <= 180 &&
		typeof p.src === "string" &&
		p.src.length <= 120000 &&
		/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p.src)
	);
}
