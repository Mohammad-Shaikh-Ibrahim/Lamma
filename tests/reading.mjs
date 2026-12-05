import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch(
	process.env.CHROMIUM_EXECUTABLE
		? { executablePath: process.env.CHROMIUM_EXECUTABLE }
		: { channel: "chrome" },
);
try {
	const page = await browser.newPage(),
		url = process.env.LAMMA_URL;
	await page.goto(url);
	await page.locator("article").first().waitFor();
	for (const width of [320, 375, 768, 1024, 1366, 1440, 1920, 2560, 3840]) {
		await page.setViewportSize({ width, height: 900 });
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
			"overflow " + width,
		);
		assert.ok(
			await page
				.locator("article")
				.first()
				.evaluate((e) => e.clientWidth < 900),
		);
		await page.screenshot({ path: "/tmp/lamma-screen-" + width + ".png" });
	}
	await page.setViewportSize({ width: 375, height: 810 });
	await page.getByText("Reading settings", { exact: true }).click();
	await page.getByLabel("Design", { exact: true }).check();
	assert.equal(await page.locator("article").count(), 2);
	await page.getByLabel("Compact spacing").check();
	await page.reload();
	assert.equal(await page.locator(".feed.compact article").count(), 2);
	await page.getByText("Reading settings", { exact: true }).click();
	await page.getByLabel("Design", { exact: true }).uncheck();
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "Download journal JSON" }).click();
	assert.equal((await download).suggestedFilename(), "lamma-journal.json");
	await page.getByLabel("Entry type").selectOption("Photos");
	assert.equal(await page.locator("article").count(), 1);
	await page.getByLabel("Entry type").selectOption("All entries");
	const first = page.locator("article").first();
	await first.getByRole("button", { name: "Bookmark", exact: true }).click();
	await first.getByLabel("Collection", { exact: true }).selectOption("Ideas");
	await page
		.getByRole("button", { name: "Saved", exact: true })
		.first()
		.click();
	await page.getByLabel("Collection filter").selectOption("Reference");
	await page.getByText("No entries here yet").waitFor();
	await page.getByLabel("Collection filter").selectOption("Ideas");
	await first.getByRole("button", { name: "Comments", exact: true }).click();
	await first.getByLabel("Your comment").fill("Original");
	await first.getByRole("button", { name: "Add comment" }).click();
	await first.getByRole("button", { name: "Edit comment" }).click();
	await first.getByLabel("Edit comment").fill("Updated");
	await first.getByRole("button", { name: "Save comment" }).click();
	await first.getByText("Updated", { exact: true }).waitFor();
	await page.getByLabel("Order entries").selectOption("Most discussed");
	await first.getByRole("button", { name: "Remove comment" }).click();
	await first.getByRole("button", { name: "Confirm removal" }).click();
	await first.getByText("Start the conversation.").waitFor();
	await page.goto(url + "#person-robin-vale");
	await page.getByRole("button", { name: "Edit local bio" }).click();
	await page.getByLabel("Local bio").fill("My local notes");
	await page.getByRole("button", { name: "Save bio" }).click();
	await page.reload();
	await page.getByText("My local notes", { exact: true }).waitFor();
	await page
		.getByRole("navigation")
		.getByRole("button", { name: "Community feed" })
		.click();
	for (const title of ["Pinned note", "Later note"]) {
		await page.getByLabel("Share a field note").fill(title);
		await page.getByRole("button", { name: "Publish", exact: true }).click();
	}
	await page
		.getByRole("navigation")
		.getByRole("button", { name: "My posts" })
		.click();
	await page
		.locator("article")
		.filter({ hasText: "Pinned note" })
		.getByLabel("Pin to my posts")
		.click();
	assert.match(
		await page.locator("article").first().innerText(),
		/Pinned note/,
	);
	console.log(
		"Validated nine viewport widths, mute, density, export, type filter, collections, comment management and local profile bio.",
	);
} finally {
	await browser.close();
}
