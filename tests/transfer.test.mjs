import test from "node:test";
import assert from "node:assert/strict";
import { makePost, seed } from "../src/features/feed/model.ts";
import {
	parseExport,
	mergeJournal,
	maxBytes,
} from "../src/features/feed/transfer.ts";
import { decodeDraft, emptyDraft } from "../src/features/feed/draft.ts";
const wrap = (posts) =>
	JSON.stringify({ format: "lamma-journal-export", version: 1, posts });
test("schema, date, unique identifiers, bounds and merge", () => {
	const p = makePost("<img onerror=alert(1)>", "Design");
	p.replies = [{ id: crypto.randomUUID(), text: "hello" }];
	assert.deepEqual(parseExport(wrap([p])), [p]);
	assert.throws(() => parseExport(wrap([p, p])));
	assert.throws(() => parseExport(" ".repeat(maxBytes + 1)));
	assert.throws(() => parseExport(wrap([{ ...p, unexpected: 1 }])));
	assert.throws(() =>
		parseExport(
			wrap([
				{
					...p,
					poll: {
						options: ["x", "y"],
						closes: Date.now() + 9 * 86400000,
						vote: null,
					},
				},
			]),
		),
	);
	assert.throws(() =>
		parseExport(wrap([{ ...p, replies: [{ id: p.id, text: "x" }] }])),
	);
	assert.throws(() =>
		parseExport(
			wrap([{ ...p, photo: { alt: "bad", src: "https://invalid" } }]),
		),
	);
	assert.throws(() =>
		parseExport(wrap([]).replace('"version":1', '"version":2')),
	);
	const other = { ...p, text: "modified" };
	assert.deepEqual(mergeJournal([p], [other]).merged, [p]);
	assert.equal(mergeJournal(seed(), seed()).skipped, 3);
	const many = Array.from({ length: 12 }, () => ({
		...makePost("x", "Design"),
		photo: { src: "x", alt: "x" },
	}));
	assert.throws(() =>
		mergeJournal(many, [{ ...many[0], id: crypto.randomUUID() }]),
	);
});
test("partial attachment draft accepts incomplete input but rejects bad media and bounds", () => {
	const d = { ...emptyDraft(), text: "Question", options: ["a", ""] };
	assert.deepEqual(decodeDraft(JSON.stringify(d), "Poll"), d);
	for (const bad of [
		{ ...d, days: 0 },
		{ ...d, alt: "x".repeat(181) },
		{ ...d, src: "data:image/svg+xml,test" },
	])
		assert.throws(() => decodeDraft(JSON.stringify(bad), "Photo"));
});
