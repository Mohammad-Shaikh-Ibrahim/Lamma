import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {
	executablePath: process.env.CHROMIUM_EXECUTABLE,
} : { channel: "chrome" });
try {
	for (const width of [375, 820, 1440]) {
		const page = await browser.newPage({ viewport: { width, height: 850 } });
		const url = process.env.LAMMA_URL || "http://localhost:4181/Lamma/";
		const nav = page.getByRole("navigation", { name: "Feed views" });
		await page.goto(url);
		await nav.getByRole("button", { name: "Following" }).click();
		await page.getByRole("heading", { name: "Make this feed yours" }).waitFor();
		await page.locator(".feed").getByRole("link", { name: "Mira Sol" }).click();
		await page.getByRole("heading", { name: "Mira Sol" }).waitFor();
		assert.match(page.url(), /#person-mira-sol$/);
		assert.equal(await page.locator("article").count(), 1);
		await page.getByRole("button", { name: "Follow", exact: true }).focus();
		await page.keyboard.press("Enter");
		await page.getByText("Added to Following on this browser.").waitFor();
		await page.reload();
		await page.locator(".profile-card").getByRole("button", { name: "Following" }).waitFor();
		await nav.getByRole("button", { name: "Following" }).click();
		assert.equal(await page.locator("article").count(), 1);
		await page.getByRole("textbox", { name: "Search entries" }).fill("unmatched");
		await page.getByRole("heading", { name: "No entries here yet" }).waitFor();
		await page.getByRole("textbox", { name: "Search entries" }).fill("");
		await page.locator("article").getByRole("link", { name: "Mira Sol" }).click();
		await page.locator(".profile-card").getByRole("button", { name: "Following" }).click();
		await page.getByText("Unfollowed on this browser.").waitFor();
		await nav.getByRole("button", { name: "Following" }).click();
		await page.getByRole("heading", { name: "Make this feed yours" }).waitFor();
		assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
		await page.goto(url + "#entry-folded-hills");
		await page.locator("#entry-folded-hills").waitFor();
		await page.close();
		console.log("Profiles and following passed at", width);
	}
} finally {
	await browser.close();
}
