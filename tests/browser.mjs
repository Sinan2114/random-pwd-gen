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
    const external = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("file:")) external.push(r.url());
    });
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.copyOK =
              text === document.querySelector("#result").textContent;
          },
        },
      }),
    );
    await page.goto(new URL("../build/index.html", import.meta.url).href);
    const result = () => page.locator("#result").textContent();
    assert.equal((await result()).length, 20);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await page.locator("#copy").click();
    assert.ok(await page.evaluate(() => window.copyOK));
    assert.match(await page.locator("#estimate").textContent(), /bits/);
    await page.locator("#strict").check();
    assert.match(await page.locator("#snippet").textContent(), /rules/);
    assert.doesNotMatch(await page.locator("#estimate").textContent(), /bits/);
    await page.locator("#size").press("End");
    assert.equal((await result()).length, 64);
    for (const re of [/[0-9]/, /[a-z]/, /[A-Z]/, /[^a-zA-Z0-9]/])
      assert.match(await result(), re);
    for (const box of (await page.locator("input[type=checkbox]").all()).slice(
      0,
      4,
    ))
      await box.uncheck();
    assert.ok(await page.locator("#copy").isDisabled());
    await page.locator("#lang").click();
    assert.match(await page.locator("#status").textContent(), /categories/);
    await page.locator("#theme").click();
    await page.getByText("Passphrase", { exact: true }).click();
    assert.equal((await result()).split("-").length, 8);
    await page.locator("#language").selectOption("en");
    await page.getByText("PIN", { exact: true }).click();
    assert.match(await result(), /^\d{6}$/);
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
