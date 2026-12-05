import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {channel:"chrome"}),
	url = process.env.AURORA_URL || "http://localhost:4173/Lamma/";
try {
	for (const width of [1280, 375]) {
		const page = await browser.newPage({ viewport: { width, height: 820 } }),
			errors = [];
		page.on("pageerror", (e) => errors.push(e.message));
		await page.goto(url);
		await page.getByRole("heading", { name: "Community feed" }).waitFor();
		const text = "A walk before sunrise";
		await page.getByLabel("Share a field note").fill(text);
		await page.getByRole("button", { name: "Publish", exact: true }).focus();
		await page.keyboard.press("Enter");
		let card = page.locator("article").filter({ hasText: text });
		await card.getByRole("button", { name: "Like", exact: true }).click();
		await card.getByRole("button", { name: "Bookmark", exact: true }).click();
		await card.getByRole("button", { name: "Comments", exact: true }).click();
		await card.getByLabel("Your comment").fill("Saw the same light.");
		await card.getByRole("button", { name: "Add comment" }).click();
		await page.reload();
		await page.getByRole("button", { name: "Saved", exact: true }).click();
		assert.equal(await card.count(), 1);
		assert.equal(
			await card
				.getByRole("button", { name: "Like", exact: true })
				.getAttribute("aria-pressed"),
			"true",
		);
		await card.getByRole("button", { name: "Comments", exact: true }).click();
		await card.getByText("Saw the same light.").waitFor();
		await card.getByRole("button", { name: "Edit", exact: true }).click();
		await card.getByLabel("Edit post").fill("Revised walk");
		await page.getByRole("button", { name: "Save changes" }).click();
		card = page.locator("article").filter({ hasText: "Revised walk" });
		await page.getByLabel("Search entries").fill("unmatched phrase");
		await page.getByText("No entries here yet").waitFor();
		await page.getByLabel("Search entries").fill("");
		await card.getByRole("button", { name: "Delete", exact: true }).click();
		await card.getByRole("button", { name: "Confirm delete" }).click();
		await page.reload();
		assert.equal(await page.getByText("Revised walk").count(), 0);
		assert.equal(await page.locator("article").count(), 3);
		assert.ok(
			await page
				.locator("figure img")
				.evaluate((i) => i.complete && i.naturalWidth > 0),
		);
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		assert.deepEqual(errors, []);
		await page.close();
		console.log("Passed real feed workflow at width", width);
	}
} finally {
	await browser.close();
}
