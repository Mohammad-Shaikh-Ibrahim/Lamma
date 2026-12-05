import test from "node:test";
import assert from "node:assert/strict";
import { readPerson, readFollowing, followingAuthor } from "../src/features/people/model.ts";

test("profiles have allowlisted deep links without intercepting existing entry links", () => {
	assert.equal(readPerson("#person-mira-sol")?.name, "Mira Sol");
	assert.equal(readPerson("#entry-folded-hills"), undefined);
	assert.equal(readPerson("#person-nonexistent"), undefined);
});

test("local following excludes unknown, duplicate, and self IDs", () => {
	assert.deepEqual(readFollowing(null), []);
	assert.deepEqual(readFollowing('["mira-sol","mira-sol","robin-vale","unknown"]'), ["mira-sol"]);
	assert.ok(followingAuthor("Mira Sol", ["mira-sol"]));
	assert.ok(!followingAuthor("Ellis Reed", ["mira-sol"]));
	assert.ok(!followingAuthor("Robin Vale", ["robin-vale"]));
});
