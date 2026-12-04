import test from "node:test";
import assert from "node:assert/strict";
import { seed, decode, makePost, matches } from "../src/features/feed/model.ts";
test("stored posts round trip and corrupt data is rejected", () => {
	const posts = seed();
	assert.deepEqual(decode(JSON.stringify(posts)), posts);
	assert.throws(() => decode("[{}]"));
	assert.throws(() => decode(JSON.stringify([posts[0], posts[0]])));
});
test("combined feed filters respect the current author, topic and saved state", () => {
	const p = makePost(" A new walk ", "Outdoors");
	assert.equal(p.text, "A new walk");
	assert.ok(matches(p, "My posts", "WALK", "Outdoors"));
	assert.ok(!matches(p, "Bookmarks", "", ""));
	assert.ok(!matches(p, "Journal", "", "Design"));
	assert.ok(matches({ ...p, saved: true }, "Bookmarks", "", ""));
});
