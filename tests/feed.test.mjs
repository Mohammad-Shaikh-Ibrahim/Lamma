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
test('poll validity, expiry boundary, and repeated voting',async()=>{
 const {validOptions,castVote,validPhoto}=await import('../src/features/feed/model.ts')
 assert.equal(validOptions(['Walk',' walk ']),false)
 assert.equal(validOptions(['','Run']),false)
 const poll={options:['Walk','Run'],closes:1000,vote:null}
 assert.equal(castVote(poll,1,1000),poll)
 assert.equal(castVote(poll,2,999),poll)
 const voted=castVote(poll,1,999);assert.equal(voted.vote,1);assert.equal(castVote(voted,0,999),voted)
 assert.equal(validPhoto({src:'data:image/svg+xml;base64,FFFF',alt:'test'}),false)
})
