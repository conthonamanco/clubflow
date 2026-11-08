import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(
  new URL("../tmp/browser-tools/package.json", import.meta.url),
);
const { chromium } = require("playwright");
const browser = await chromium.launch({
  executablePath:
    process.env.CLUBFLOW_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const source = JSON.parse(await readFile("checks/browser-qa/axe.json", "utf8"));
const results = [],
  accessibilityTrees = [];
try {
  for (const state of source.states.filter(
    (s) =>
      s.incomplete.length ||
      ["index-1280", "review-1280", "scheduling-1280"].includes(s.state),
  )) {
    const [, page, widthText, extra] = state.state.match(
      /^(index|review|scheduling)-(360|768|1280)(-error-dialog)?$/,
    );
    const width = Number(widthText);
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      locale: "vi-VN",
      timezoneId: "Asia/Ho_Chi_Minh",
      serviceWorkers: "block",
    });
    await context.route("**/*", (r) =>
      new URL(r.request().url()).origin === "http://127.0.0.1:4173"
        ? r.continue()
        : r.abort("blockedbyclient"),
    );
    const p = await context.newPage();
    await p.goto(
      `http://127.0.0.1:4173/#${page === "index" ? "/" : `/${page}`}`,
    );
    await p.locator("h1").waitFor();
    await p.getByText("Đổi tình huống kiểm tra", { exact: true }).click();
    await p
      .locator("#demo-preset")
      .selectOption(
        page === "index"
          ? "campaign-draft"
          : page === "review"
            ? "review-pending"
            : "schedule-conflicts",
      );
    await p
      .getByRole("button", { name: "Khôi phục bộ dữ liệu", exact: true })
      .click();
    await p.getByRole("button", { name: "Khôi phục", exact: true }).click();
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    await p.getByText("Đổi tình huống kiểm tra", { exact: true }).click();
    if (page === "review") {
      await p.locator("#application-sort").selectOption("oldest");
      await p.locator("#review-A01").click();
    }
    if (page === "scheduling")
      await p.locator(".interviewer-details > summary").click();
    if (extra && page === "review") {
      await p.locator("#review-note").fill("Unsaved disposable QA note");
      await p.locator('nav a[href="#/scheduling"]').click();
      await p.getByRole("dialog").waitFor();
    }
    if (extra && page === "scheduling") {
      await p.getByRole("button", { name: /hồ sơ A01$/ }).click();
      await p.locator("#slot-start").fill("");
      await p
        .getByRole("button", { name: "Áp dụng vào nháp", exact: true })
        .click();
    }
    if (!extra && width === 1280) {
      const session = await context.newCDPSession(p);
      const tree = await session.send("Accessibility.getFullAXTree");
      await writeFile(
        `checks/browser-qa/${page}-chromium-ax.json`,
        JSON.stringify(tree, null, 2) + "\n",
      );
      const nodes = tree.nodes.filter((n) => !n.ignored),
        headings = nodes.filter((n) => n.role?.value === "heading");
      const h1 = headings.filter((n) =>
        n.properties?.some((v) => v.name === "level" && v.value.value === 1),
      );
      assert.equal(h1.length, 1);
      accessibilityTrees.push({
        page,
        method: "Actual Chromium Accessibility.getFullAXTree via CDP",
        h1Count: h1.length,
        headingNames: headings.map((n) => n.name?.value),
        landmarks: [
          ...new Set(
            nodes
              .map((n) => n.role?.value)
              .filter((x) =>
                ["banner", "navigation", "main", "contentinfo"].includes(x),
              ),
          ),
        ],
      });
      await session.detach();
    }
    for (const item of state.incomplete)
      for (const node of item.nodes) {
        assert.equal(item.id, "color-contrast");
        assert.equal(node.target.length, 1);
        const computed = await p.locator(node.target[0]).evaluate((e) => {
          const rgba = (s) => s.match(/[\d.]+/g).map(Number);
          const fg = rgba(getComputedStyle(e).color);
          if (fg.length === 3) fg.push(1);
          let bg = [0, 0, 0, 0];
          const layers = [];
          let opacity = 1;
          for (let n = e; n; n = n.parentElement) {
            const s = getComputedStyle(n);
            opacity *= Number(s.opacity);
            const c = rgba(s.backgroundColor);
            if (c.length === 3) c.push(1);
            if (c[3]) {
              const a = bg[3] + c[3] * (1 - bg[3]);
              bg = [
                ...bg
                  .slice(0, 3)
                  .map((v, i) => (v * bg[3] + c[i] * c[3] * (1 - bg[3])) / a),
                a,
              ];
              layers.push({
                tag: n.tagName,
                className: n.className,
                color: s.backgroundColor,
                image: s.backgroundImage,
              });
            }
            if (bg[3] >= 1) break;
          }
          if (bg[3] < 1)
            bg = bg.map((v, i) => (i < 3 ? v * bg[3] + 255 * (1 - bg[3]) : 1));
          const text = fg
            .slice(0, 3)
            .map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
          const lum = (a) =>
            a
              .slice(0, 3)
              .map((v) => {
                v /= 255;
                return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
              })
              .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
          const a = lum(text),
            b = lum(bg);
          return {
            foreground: getComputedStyle(e).color,
            backgroundRgb: bg.slice(0, 3),
            ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
            opacity,
            layers,
            fontSize: getComputedStyle(e).fontSize,
          };
        });
        assert.equal(computed.opacity, 1);
        assert.ok(computed.layers.every((l) => l.image === "none"));
        assert.ok(
          computed.ratio >= 4.5,
          `${state.state} ${node.target}: ${computed.ratio}`,
        );
        results.push({
          state: state.state,
          target: node.target,
          axeReason: node.failureSummary,
          ...computed,
          pass: true,
        });
      }
    await context.close();
  }
} finally {
  await browser.close();
}
const report = {
  checkedAtUtc: new Date().toISOString(),
  method:
    "Computed foreground/background colors in matching real Chromium states, alpha-composited through ancestor layers, WCAG relative luminance; no background images or ancestor opacity on sampled nodes. Resolves only the listed axe incomplete contrast items. Actual Chrome AX trees saved separately.",
  results,
  accessibilityTrees,
  limitations: [
    "This is computed-color and visual inspection evidence, not a screen-reader announcement test.",
    "Offscreen table text remains accessible by the internal horizontal scroll region.",
  ],
};
await writeFile(
  "checks/browser-qa/computed-accessibility.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  `PASS ${results.length} computed contrast checks; ${accessibilityTrees.length} Chromium AX trees.`,
);
