import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const b = await chromium.launch(
	process.env.CHROMIUM_EXECUTABLE
		? { executablePath: process.env.CHROMIUM_EXECUTABLE }
		: { channel: "chrome" },
);
try {
	const p = await b.newPage({ viewport: { width: 375, height: 820 } }),
		url = process.env.LAMMA_URL;
	await p.goto(url);
	const button = (name) => p.getByRole("button", { name, exact: true }),
		label = (name) => p.getByLabel(name, { exact: true });
	await label("Share a field note").fill("plain draft");
	await button("Poll").click();
	await label("Poll question").fill("Last good");
	await label("Choice 1").fill("A");
	await label("Choice 2").fill("B");
	const fail = (key) =>
		p.evaluate((key) => {
			const orig = Storage.prototype.setItem;
			Storage.prototype.setItem = function (k, v) {
				if (k === key) throw new DOMException("full", "QuotaExceededError");
				return orig.call(this, k, v);
			};
		}, key);
	await fail("lamma.attachment.v1.Poll");
	await label("Poll question").fill("Unsaved");
	await p.getByText(/last saved draft is intact/).waitFor();
	await p.reload();
	await button("Poll").click();
	assert.equal(await label("Poll question").inputValue(), "Last good");
	await button("Photo").click();
	await label("Caption").fill("Local print");
	await label("Choose photo").setInputFiles("assets/images/logo.png");
	await p.getByAltText("Selected attachment preview").waitFor();
	await label("Photo description").fill("A sample print");
	await p.reload();
	await button("Photo").click();
	await p.getByAltText("Selected attachment preview").waitFor();
	assert.equal(await label("Photo description").inputValue(), "A sample print");
	await button("Discard draft").click();
	await button("Keep draft").click();
	await button("Publish photo").click();
	await p.getByAltText("A sample print", { exact: true }).waitFor();
	assert.equal(await label("Share a field note").inputValue(), "plain draft");
	await button("Poll").click();
	assert.equal(await label("Choice 2").inputValue(), "B");
	await button("Discard draft").click();
	await button("Confirm discard").click();
	const card = p.locator("article").filter({ hasText: "Local print" });
	await card.getByLabel("Comments").click();
	await card.getByLabel("Your comment").fill("<img onerror=alert(1)>");
	await card.getByRole("button", { name: "Add comment" }).click();
	await p.getByText("Reading settings", { exact: true }).click();
	const pending = p.waitForEvent("download");
	await button("Download journal JSON").click();
	const data = await fs.readFile(await (await pending).path());
	await p.evaluate(() => localStorage.removeItem("aurora.journal.v1"));
	await p.reload();
	await p.getByText("Reading settings", { exact: true }).click();
	const upload = (buffer) =>
		label("Import journal JSON").setInputFiles({
			name: "journal.json",
			mimeType: "application/json",
			buffer,
		});
	await upload(data);
	await p.getByText(/1 new posts, 1 photos, 1 comments/).waitFor();
	await button("Cancel import").click();
	assert.equal(await p.locator("article").count(), 3);
	await upload(Buffer.from("{"));
	await p.getByText("Invalid JSON.").waitFor();
	await upload(Buffer.alloc(4194305));
	await p.getByText(/exceeds the 4 MiB/).waitFor();
	await upload(data);
	await button("Confirm merge").waitFor();
	await fail("aurora.journal.v1");
	await button("Confirm merge").click();
	await p.getByText(/Merge failed/).waitFor();
	assert.equal(await p.locator("article").count(), 3);
	await p.reload();
	await p.getByText("Reading settings", { exact: true }).click();
	await upload(data);
	await button("Confirm merge").click();
	await card.waitFor();
	await card.getByLabel("Comments").click();
	await card.getByText("<img onerror=alert(1)>", { exact: true }).waitFor();
	assert.equal(await card.locator(".comment-row img").count(), 0);
	await upload(data);
	await p.getByText(/0 new posts/).waitFor();
	await button("Confirm merge").click();
	assert.equal(await p.locator("article").count(), 4);
	console.log(
		"Browser: recovered both attachment drafts; preserved text and last good draft; confirmed/canceled discard and merge; photo/comment export round trip; collisions, oversized/malformed JSON, quota failure and literal markup verified.",
	);
} finally {
	await b.close();
}
