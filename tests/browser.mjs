import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [360, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(new URL("../build/index.html", import.meta.url).href);
    const result = () => page.locator("#result").textContent();
    assert.equal((await result()).length, 20);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    for (const box of (await page.locator("input[type=checkbox]").all()).slice(
      0,
      4,
    ))
      await box.uncheck();
    assert.ok(await page.locator("#copy").isDisabled());
    await page.locator("#lang").click();
    await page.locator("#theme").click();
    await page.getByText("Passphrase", { exact: true }).click();
    assert.equal((await result()).split("-").length, 8);
    await page.locator("#language").selectOption("en");
    await page.getByText("PIN", { exact: true }).click();
    assert.match(await result(), /^\d{6}$/);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
