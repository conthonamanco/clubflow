// Invoked by the packager against a temporary static server serving extracted dist.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(
  new URL("../tmp/browser-tools/package.json", import.meta.url),
);
const { chromium } = require("playwright");
const origin = process.argv[2];
assert.ok(/^http:\/\/127\.0\.0\.1:\d+$/.test(origin));
const browser = await chromium.launch({
  executablePath:
    process.env.CLUBFLOW_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const checks = [],
  errors = [];
try {
  for (const width of [360, 768, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      serviceWorkers: "block",
    });
    await context.route("**/*", (r) =>
      new URL(r.request().url()).origin === origin
        ? r.continue()
        : r.abort("blockedbyclient"),
    );
    const p = await context.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    for (const route of ["/", "/review", "/scheduling"]) {
      await p.goto(`${origin}/#${route}`);
      await p.locator("h1").waitFor();
      await p.waitForFunction(() => localStorage.getItem("clubflow-pa2-v1"));
      const result = await p.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        h1Count: document.querySelectorAll("h1").length,
        mainTextLength: document.querySelector("main").textContent.length,
        applications: JSON.parse(localStorage.getItem("clubflow-pa2-v1"))
          .applications.length,
        background: getComputedStyle(document.documentElement).backgroundColor,
        stylesheets: document.styleSheets.length,
      }));
      assert.equal(result.clientWidth, width);
      assert.equal(result.scrollWidth, width);
      assert.equal(result.h1Count, 1);
      assert.equal(result.applications, 10);
      assert.ok(result.mainTextLength > 100);
      assert.equal(result.stylesheets, 1);
      assert.equal(result.background, "rgb(250, 250, 246)");
      checks.push({ route, width, status: "pass", ...result });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
assert.equal(errors.length, 0);
console.log(
  JSON.stringify({
    method:
      "Real headless Chrome executes extracted production dist served from a separate temporary directory; outside-origin HTTP(S) blocked; no npm runtime/install in extracted folder",
    checks,
    pageErrors: errors,
  }),
);
