// Real native PNG captures and computed layout/axe checks of the production build.
import { createRequire } from "node:module";
import {
  mkdir,
  readFile,
  writeFile,
  copyFile,
  readdir,
  stat,
} from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const require = createRequire(
  new URL("../tmp/browser-tools/package.json", import.meta.url),
);
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const origin = process.env.CLUBFLOW_PREVIEW || "http://127.0.0.1:4173";
const sourceCommit = execFileSync(
  "git",
  ["-c", "safe.directory=D:/PA2", "rev-parse", "HEAD"],
  { encoding: "utf8" },
).trim();
const sha = (b) => createHash("sha256").update(b).digest("hex");
const browser = await chromium.launch({
  executablePath:
    process.env.CLUBFLOW_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const output = "checks/browser-qa";
await mkdir(output, { recursive: true });
await mkdir("screenshots/previous-pass", { recursive: true });
// Preserve the original nine images before replacing any required screenshot.
for (const p of ["index", "review", "scheduling"])
  for (const w of [360, 768, 1280]) {
    const file = `${p}-${w}.png`;
    try {
      await stat(`screenshots/previous-pass/${file}`);
    } catch {
      await copyFile(
        `screenshots/${file}`,
        `screenshots/previous-pass/${file}`,
      );
    }
  }
await mkdir("checks/history/ssr/rendered", { recursive: true });
for (const p of ["index", "review", "scheduling"]) {
  for (const [from, to] of [
    [`checks/rendered/${p}.html`, `checks/history/ssr/rendered/${p}.html`],
    [`checks/validator-${p}.txt`, `checks/history/ssr/validator-${p}.txt`],
    [`checks/validator-${p}.json`, `checks/history/ssr/validator-${p}.json`],
  ]) {
    try {
      await stat(to);
    } catch {
      await copyFile(from, to);
    }
  }
}
const captures = [],
  extraStates = [],
  axe = [],
  html = [],
  pageErrors = [],
  blockedRequests = [];
function measure() {
  const visible = (e) =>
    e.getClientRects().length > 0 &&
    getComputedStyle(e).visibility !== "hidden" &&
    !e.closest(".sr-only");
  const targets = [
    ...document.querySelectorAll("a,button,input,select,textarea,summary"),
  ]
    .filter(visible)
    .filter((e) => !e.matches(":disabled"))
    .map((e) => {
      const label = e.matches('input[type="checkbox"],input[type="radio"]')
        ? e.labels?.[0]
        : null;
      const r = (label || e).getBoundingClientRect();
      return {
        tag: e.tagName,
        id: e.id,
        name: (
          e.getAttribute("aria-label") ||
          e.textContent ||
          e.labels?.[0]?.textContent ||
          ""
        )
          .trim()
          .slice(0, 110),
        width: r.width,
        height: r.height,
        checkboxLabel: !!label,
      };
    });
  const clientWidth = document.documentElement.clientWidth;
  const unexpectedRightEdge = [...document.querySelectorAll("main *")]
    .filter(visible)
    .filter((e) => !e.closest(".table-scroll"))
    .filter(
      (e) =>
        e.getBoundingClientRect().width > 1 &&
        e.getBoundingClientRect().right > clientWidth + 0.5,
    )
    .map((e) => ({
      tag: e.tagName,
      id: e.id,
      className: e.className,
      right: e.getBoundingClientRect().right,
    }));
  const list = document
      .querySelector(".application-list")
      ?.getBoundingClientRect(),
    detail = document
      .querySelector(".application-details")
      ?.getBoundingClientRect();
  const fields = [...document.querySelectorAll("input,select,textarea")].filter(
    visible,
  );
  return {
    clientWidth,
    innerWidth,
    innerHeight,
    dpr: devicePixelRatio,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    scrollX,
    scrollY,
    bodyFont: getComputedStyle(document.body).fontSize,
    headings: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((e) => ({
      level: Number(e.tagName[1]),
      text: e.textContent.trim(),
    })),
    landmarks: Object.fromEntries(
      ["header", "nav", "main", "footer"].map((t) => [
        t,
        document.querySelectorAll(t).length,
      ]),
    ),
    targets,
    targetsBelow44: targets.filter((t) => t.height < 43.9 || t.width < 43.9),
    unexpectedRightEdge,
    unlabeledControls: fields.filter((e) => !e.labels?.length).map((e) => e.id),
    detailsDoNotOverlapList:
      !list ||
      !detail ||
      list.bottom <= detail.top + 1 ||
      detail.bottom <= list.top + 1 ||
      list.right <= detail.left + 1 ||
      detail.right <= list.left + 1,
    tableScroll: document.querySelector(".table-scroll")
      ? {
          clientWidth: document.querySelector(".table-scroll").clientWidth,
          scrollWidth: document.querySelector(".table-scroll").scrollWidth,
        }
      : null,
    referenceClock: document.querySelector(".demo-caption")?.textContent.trim(),
    activeId: document.activeElement.id,
  };
}
async function restore(p, preset) {
  await p.getByText("Đổi tình huống kiểm tra", { exact: true }).click();
  await p.locator("#demo-preset").selectOption(preset);
  await p
    .getByRole("button", { name: "Khôi phục bộ dữ liệu", exact: true })
    .click();
  await p.getByRole("button", { name: "Khôi phục", exact: true }).click();
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  await p.getByText("Đổi tình huống kiểm tra", { exact: true }).click();
}
async function scan(p, id) {
  const r = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  axe.push({
    state: id,
    violations: r.violations,
    incomplete: r.incomplete,
    passes: r.passes.map((x) => x.id),
  });
  return r.violations.length;
}
try {
  for (const [page, route, preset] of [
    ["index", "/", "campaign-draft"],
    ["review", "/review", "review-pending"],
    ["scheduling", "/scheduling", "schedule-conflicts"],
  ])
    for (const width of [360, 768, 1280]) {
      const context = await browser.newContext({
        viewport: { width, height: 800 },
        deviceScaleFactor: 1,
        locale: "vi-VN",
        timezoneId: "Asia/Ho_Chi_Minh",
        serviceWorkers: "block",
      });
      await context.route("**/*", async (r) => {
        if (new URL(r.request().url()).origin === origin) await r.continue();
        else {
          blockedRequests.push(r.request().url());
          await r.abort("blockedbyclient");
        }
      });
      const p = await context.newPage();
      p.on("pageerror", (e) => pageErrors.push(e.message));
      await p.goto(`${origin}/#${route}`);
      await p.locator("h1").waitFor();
      await restore(p, preset);
      if (page === "review") {
        await p.locator("#application-sort").selectOption("oldest");
        await p.locator("#review-A01").click();
      }
      if (page === "scheduling")
        await p.locator(".interviewer-details > summary").click();
      await p.evaluate(() => scrollTo(0, 0));
      await p.evaluate(() => document.fonts.ready);
      const layout = await p.evaluate(measure);
      const filename = `screenshots/${page}-${width}.png`;
      const png = await p.screenshot({
        path: filename,
        fullPage: true,
        type: "png",
      });
      const violations = await scan(p, `${page}-${width}`);
      const row = {
        page,
        route,
        dataset: preset,
        width,
        path: filename,
        capturedAtUtc: new Date().toISOString(),
        fullPage: true,
        rasterWidth: png.readUInt32BE(16),
        rasterHeight: png.readUInt32BE(20),
        bytes: png.length,
        sha256: sha(png),
        layout,
        axeViolations: violations,
      };
      captures.push(row);
      await writeFile(
        `${output}/${page}-${width}-aria.yml`,
        await p.locator("body").ariaSnapshot(),
      );
      if (width === 1280) {
        const document = await p.content();
        assert.ok(document.startsWith("<!DOCTYPE html>"));
        await writeFile(`checks/rendered/${page}.html`, document);
        html.push({
          page,
          url: p.url(),
          scenario: preset,
          sha256: sha(Buffer.from(document)),
          capturedAtUtc: new Date().toISOString(),
        });
      }
      if (page === "index") {
        await p.locator("#name").fill("");
        await p.locator("#P1-quota").fill("1.5");
        await p
          .getByRole("button", { name: "Công bố đợt tuyển", exact: true })
          .click();
      }
      if (page === "review") {
        await p.locator("#review-note").fill("Unsaved disposable QA note");
        await p.locator('nav a[href="#/scheduling"]').click();
        await p.getByRole("dialog").waitFor();
      }
      if (page === "scheduling") {
        await p.getByRole("button", { name: /hồ sơ A01$/ }).click();
        await p.locator("#slot-start").fill("");
        await p
          .getByRole("button", { name: "Áp dụng vào nháp", exact: true })
          .click();
      }
      const extra = await p.evaluate(measure),
        dialog = p.getByRole("dialog");
      const dialogRect = (await dialog.count())
        ? await dialog.evaluate((e) => e.getBoundingClientRect().toJSON())
        : null;
      extraStates.push({
        page,
        width,
        kind:
          page === "index"
            ? "Publication validation errors"
            : page === "review"
              ? "Unsaved-note navigation dialog"
              : "Assignment validation dialog",
        layout: extra,
        dialogRect,
        axeViolations: await scan(p, `${page}-${width}-error-dialog`),
      });
      if (width === 360) {
        await p.screenshot({
          path: `${output}/${page}-360-error-dialog.png`,
          fullPage: false,
        });
        const document = await p.content();
        const path = `${output}/${page}-error-dialog.html`;
        await writeFile(path, document);
        html.push({
          page: `${page}-error-dialog`,
          path,
          url: p.url(),
          scenario: preset,
          sha256: sha(Buffer.from(document)),
          capturedAtUtc: new Date().toISOString(),
        });
      }
      await context.close();
      console.log(
        `CAPTURE ${page}-${width}: document ${layout.scrollWidth}/${layout.clientWidth}; axe ${violations}`,
      );
    }
} finally {
  await browser.close();
}
const buildAssets = [];
for (const relative of await readdir("dist", { recursive: true })) {
  const path = `dist/${relative.replaceAll("\\", "/")}`;
  if (!(await stat(path)).isFile()) continue;
  const data = await readFile(path);
  const response = await fetch(`${origin}/${relative.replaceAll("\\", "/")}`);
  const served = Buffer.from(await response.arrayBuffer());
  buildAssets.push({
    path,
    bytes: data.length,
    sha256: sha(data),
    httpMatchesLocal: response.ok && data.equals(served),
  });
}
const report = {
  schema: 2,
  sourceCommit,
  checkedAtUtc: new Date().toISOString(),
  method:
    "Actual native full-page PNGs from installed Chrome headless via explicitly user-authorized Playwright; CSS viewport exactly 360/768/1280; JS on; no image conversion or retouching; outside HTTP(S) requests blocked per context.",
  browserVersion: browser.version(),
  images: captures,
  extraStates,
  buildAssets,
  pageErrors,
  blockedRequests,
};
await writeFile(
  `${output}/captures.json`,
  JSON.stringify(report, null, 2) + "\n",
);
await writeFile(
  `${output}/axe.json`,
  JSON.stringify(
    {
      method:
        "axe-core WCAG 2 A/AA and 2.1 A/AA on nine screenshot states plus nine error/dialog states; incomplete checks require manual review",
      states: axe,
    },
    null,
    2,
  ) + "\n",
);
await writeFile(
  "checks/rendered/capture-metadata.json",
  JSON.stringify(
    {
      method:
        "Browser DOM via Playwright page.content(): DOCTYPE plus current document HTML, not SSR",
      sourceCommit,
      browserVersion: browser.version(),
      files: html,
    },
    null,
    2,
  ) + "\n",
);
const failed = captures.filter(
  (r) =>
    r.layout.scrollWidth !== r.width ||
    r.layout.unexpectedRightEdge.length ||
    r.layout.targetsBelow44.length ||
    r.axeViolations ||
    !r.layout.detailsDoNotOverlapList,
);
const failedExtra = extraStates.filter(
  (r) =>
    r.layout.scrollWidth !== r.width ||
    r.axeViolations ||
    (r.dialogRect && (r.dialogRect.left < 0 || r.dialogRect.right > r.width)),
);
console.log(
  JSON.stringify(
    {
      captured: captures.length,
      failed: failed.map((x) => ({
        page: x.page,
        width: x.width,
        targets: x.layout.targetsBelow44,
        edges: x.layout.unexpectedRightEdge,
        axe: x.axeViolations,
      })),
      failedExtra: failedExtra.map((x) => ({
        page: x.page,
        width: x.width,
        axe: x.axeViolations,
      })),
      pageErrors,
      assetsMatched: buildAssets.every((x) => x.httpMatchesLocal),
    },
    null,
    2,
  ),
);
if (
  failed.length ||
  failedExtra.length ||
  pageErrors.length ||
  !buildAssets.every((x) => x.httpMatchesLocal)
)
  process.exitCode = 1;
