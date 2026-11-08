// Actual isolated Chromium verification. Tools live in ignored tmp/browser-tools.
import { createRequire } from "node:module";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const require = createRequire(
  new URL("../tmp/browser-tools/package.json", import.meta.url),
);
const { chromium } = require("playwright");
const origin = process.env.CLUBFLOW_PREVIEW || "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath:
    process.env.CLUBFLOW_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const output = "checks/browser-qa";
await mkdir(output, { recursive: true });
const selected = new Set(
  (process.env.CLUBFLOW_CASES || "").split(",").filter(Boolean),
);
const previous = selected.size
  ? JSON.parse(await readFile(`${output}/behavior.json`, "utf8"))
  : { results: [], pageErrors: [], blockedRequests: [] };
const results = previous.results.filter((r) => !selected.has(r.id)),
  errors = [...previous.pageErrors],
  blocked = [...previous.blockedRequests];
const contexts = [];
const button = (p, name) => p.getByRole("button", { name, exact: true });
const stored = (p) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("clubflow-pa2-v1")));
async function fresh(route = "/review", width = 1280) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    serviceWorkers: "block",
    acceptDownloads: true,
  });
  contexts.push(context);
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) await route.continue();
    else {
      blocked.push(url.href);
      await route.abort("blockedbyclient");
    }
  });
  const p = await context.newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${origin}/#${route}`);
  await p.locator("h1").waitFor();
  await p.waitForFunction(() => localStorage.getItem("clubflow-pa2-v1"));
  return p;
}
async function restore(p, preset) {
  const summary = p.getByText("Đổi tình huống kiểm tra", { exact: true });
  if (
    !(await p
      .locator(".demo-panel details")
      .getAttribute("open")
      .then((v) => v !== null))
  )
    await summary.click();
  await p.locator("#demo-preset").selectOption(preset);
  await button(p, "Khôi phục bộ dữ liệu").click();
  await button(p, "Khôi phục").click();
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal((await stored(p)).scenarioId, preset);
}
async function nav(p, route) {
  await p.locator(`nav a[href="#${route}"]`).click();
  await p.locator(`nav a[href="#${route}"][aria-current="page"]`).waitFor();
}
async function run(id, steps, fn) {
  if (selected.size && !selected.has(id)) return;
  try {
    const observations = await fn();
    results.push({ id, status: "pass", steps, observations });
    console.log(`PASS ${id}`);
  } catch (e) {
    results.push({ id, status: "fail", steps, error: e.stack });
    console.error(`FAIL ${id}: ${e.message}`);
  } finally {
    for (const c of contexts.splice(0)) await c.close();
  }
}
try {
  await run(
    "TC-01",
    "Fresh direct production visits to every route; navigate and compare the stored snapshot.",
    async () => {
      for (const route of ["/", "/review", "/scheduling"]) {
        const p = await fresh(route);
        const before = await stored(p);
        assert.equal(before.applications.length, 10);
        assert.equal(before.applicants.length, 9);
        assert.equal(await p.locator("h1").count(), 1);
        await nav(p, route === "/review" ? "/scheduling" : "/review");
        assert.deepEqual(await stored(p), before);
      }
      return {
        directRoutes: 3,
        applications: 10,
        applicants: 9,
        navigationReseeds: false,
      };
    },
  );
  await run(
    "TC-02",
    "Restore draft, preview, publish, open empty Review; cancel and accept explicit restore.",
    async () => {
      const p = await fresh("/");
      await restore(p, "campaign-draft");
      await button(p, "Xem trước").click();
      assert.ok(await p.getByRole("dialog").isVisible());
      await p.keyboard.press("Escape");
      await button(p, "Công bố đợt tuyển").click();
      assert.equal((await stored(p)).campaign.status, "Published");
      assert.equal((await stored(p)).applications.length, 0);
      await nav(p, "/review");
      assert.match(
        await p.locator("main").innerText(),
        /Chờ những lời chào đầu tiên/,
      );
      if (
        (await p.locator(".demo-panel details").getAttribute("open")) === null
      )
        await p.getByText("Đổi tình huống kiểm tra", { exact: true }).click();
      await p.locator("#demo-preset").selectOption("review-pending");
      await button(p, "Khôi phục bộ dữ liệu").click();
      await button(p, "Giữ dữ liệu hiện tại").click();
      assert.equal((await stored(p)).applications.length, 0);
      await restore(p, "review-pending");
      assert.equal((await stored(p)).applications.length, 10);
      return { publicationSeedsApplications: false, explicitRestore: 10 };
    },
  );
  await run(
    "TC-03",
    "Clear required name and enter fractional quota; publication blocked with values retained.",
    async () => {
      const p = await fresh("/");
      await restore(p, "campaign-draft");
      await p.locator("#name").fill("");
      await p.locator("#P1-quota").fill("1.5");
      await button(p, "Công bố đợt tuyển").click();
      assert.equal((await stored(p)).campaign.status, "Draft");
      assert.equal(await p.locator("#name").inputValue(), "");
      assert.equal(await p.locator("#P1-quota").inputValue(), "1.5");
      assert.match(
        await p.getByRole("alert").innerText(),
        /không được để trống/,
      );
      return { blocked: true, valuesRetained: true };
    },
  );
  await run(
    "TC-04",
    "Reject A01 without changing same-student A02; shortlist pending A07.",
    async () => {
      const p = await fresh();
      await restore(p, "review-pending");
      await p.locator("#application-sort").selectOption("oldest");
      await p.locator("#review-A01").click();
      await button(p, "Loại hồ sơ").click();
      assert.equal(
        (await stored(p)).applications.find((a) => a.id === "A02").cvStatus,
        "Shortlisted",
      );
      await p.getByRole("button", { name: "Đóng chi tiết hồ sơ" }).click();
      await p.locator(".filter-tab").filter({ hasText: "Chờ duyệt" }).click();
      await p.locator("#review-A07").click();
      await button(p, "Qua vòng CV").click();
      const apps = (await stored(p)).applications;
      return {
        pending: apps.filter((a) => a.cvStatus === "Pending").length,
        shortlisted: apps.filter((a) => a.cvStatus === "Shortlisted").length,
        rejected: apps.filter((a) => a.cvStatus === "Rejected").length,
      };
    },
  );
  await run(
    "TC-05",
    "Search, open/close profile, save/discard note, filter/sort/pagination; download CSV and open local CV.",
    async () => {
      const p = await fresh();
      await restore(p, "review-pending");
      await p.locator("#application-search").fill("hoang anh phuong");
      await p.locator("#review-A01").click();
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "application-detail-title",
      );
      await p.locator("#review-note").fill("Disposable browser QA note");
      await button(p, "Lưu ghi chú").click();
      assert.equal(
        (await stored(p)).applications.find((a) => a.id === "A01").internalNote,
        "Disposable browser QA note",
      );
      await p.locator("#review-note").fill("Unsaved note");
      await button(p, "Bỏ thay đổi").click();
      assert.equal(
        await p.locator("#review-note").inputValue(),
        "Disposable browser QA note",
      );
      const popupPromise = p.waitForEvent("popup");
      await p.getByRole("link", { name: /Mở CV mẫu/ }).click();
      const popup = await popupPromise;
      await popup.waitForLoadState();
      assert.match(popup.url(), /assets\/cv\/sample-cv.pdf/);
      const pdf = await p.request.get(`${origin}/assets/cv/sample-cv.pdf`);
      assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
      await popup.close();
      await p.getByRole("button", { name: "Đóng chi tiết hồ sơ" }).click();
      assert.equal(
        await p.locator("#application-search").inputValue(),
        "hoang anh phuong",
      );
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "review-A01",
      );
      const downloadPromise = p.waitForEvent("download");
      await button(p, "Xuất CSV").click();
      const d = await downloadPromise;
      await d.saveAs(`${output}/review-filtered.csv`);
      const csv = await readFile(`${output}/review-filtered.csv`, "utf8");
      assert.equal(csv.split("\r\n").length, 3);
      assert.ok(!csv.includes("Disposable browser QA note"));
      assert.ok(!csv.includes("assets/cv"));
      await p.locator("#position-filter").selectOption("P1");
      assert.match(await p.locator(".filter-scope").innerText(), /1 hồ sơ/);
      await p.locator("#position-filter").selectOption("");
      await p.locator("#application-search").fill("");
      await button(p, "Sau").click();
      assert.match(await p.locator(".pagination").innerText(), /Trang 2/);
      await p.locator("#application-search").fill("no matching name");
      assert.match(await p.locator("main").innerText(), /Chưa tìm thấy hồ sơ/);
      return {
        download: d.suggestedFilename(),
        filteredDataRows: 2,
        localPdfOpened: true,
        noteSavedAndDiscarded: true,
        profileReturnFocus: true,
      };
    },
  );
  await run(
    "TC-06",
    "Generate six valid slots, reload before Save to prove generation was unsaved, regenerate and save.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "review-pending");
      await button(p, "Tạo lịch đề xuất").click();
      assert.equal((await stored(p)).schedule.assignments.length, 0);
      p.once("dialog", (d) => d.accept());
      await p.reload();
      await p.locator("h1").waitFor();
      assert.equal((await stored(p)).schedule.assignments.length, 0);
      await button(p, "Tạo lịch đề xuất").click();
      await button(p, "Lưu thay đổi").click();
      assert.equal((await stored(p)).schedule.assignments.length, 6);
      assert.equal(await p.locator(".conflict-row").count(), 0);
      return { savedAssignments: 6, unsavedGenerationSurvivesReload: false };
    },
  );
  await run(
    "TC-07",
    "Edit A02 into A01 applicant overlap; verify both rows; restore and verify adjacent sessions.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "schedule-valid");
      assert.equal(await p.locator(".conflict-row").count(), 0);
      await p.getByRole("button", { name: "Chỉnh lịch hồ sơ A02" }).click();
      await p.locator("#slot-start").fill("2026-11-10T09:00");
      await p.locator("#slot-room").selectOption("R2");
      await button(p, "Áp dụng vào nháp").click();
      assert.equal(await p.locator(".conflict-row").count(), 2);
      assert.match(
        await p.locator(".conflict-row").first().innerText(),
        /Trùng ứng viên/,
      );
      await restore(p, "schedule-valid");
      assert.equal(await p.locator(".conflict-row").count(), 0);
      return { overlapRows: 2, adjacentValid: true };
    },
  );
  await run(
    "TC-08",
    "Remove all interviewer position mappings through checkboxes, generate, inspect real Unassigned reasons.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "review-pending");
      await p.locator(".interviewer-details > summary").click();
      for (const box of await p.locator(".assignment-fieldset input").all())
        await box.uncheck();
      await button(p, "Tạo lịch đề xuất").click();
      assert.match(
        await p.locator("main").innerText(),
        /Chưa có người phỏng vấn phụ trách vị trí/,
      );
      assert.equal(
        (await stored(p)).applications.filter(
          (a) => a.cvStatus === "Shortlisted",
        ).length,
        6,
      );
      return {
        unassignedReason: "No interviewer responsible for position",
        applicationsRejectedByGeneration: 0,
      };
    },
  );
  await run(
    "TC-09",
    "Save generated schedule, reject A01 in Review, return and confirm assignment removed.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "review-pending");
      await button(p, "Tạo lịch đề xuất").click();
      await button(p, "Lưu thay đổi").click();
      await nav(p, "/review");
      await p.locator("#application-sort").selectOption("oldest");
      await p.locator("#review-A01").click();
      await button(p, "Loại hồ sơ").click();
      assert.ok(
        !(await stored(p)).schedule.assignments.some(
          (a) => a.applicationId === "A01",
        ),
      );
      await nav(p, "/scheduling");
      assert.equal(
        await p.getByRole("button", { name: "Chỉnh lịch hồ sơ A01" }).count(),
        0,
      );
      return { rejectedAssignmentRemoved: true };
    },
  );
  await run(
    "TC-10",
    "Invalidate saved sessions by duration, active room and interviewer availability changes.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "schedule-valid");
      await p.locator("#schedule-duration").selectOption("30");
      assert.match(
        await p.locator("main").innerText(),
        /Thời lượng không khớp/,
      );
      await button(p, "Lưu thay đổi").click();
      await button(p, "Duyệt & xác nhận lịch").click();
      assert.equal((await stored(p)).schedule.status, "Draft");
      await restore(p, "schedule-valid");
      await p.locator(".room-fieldset input").first().uncheck();
      assert.ok((await p.locator(".conflict-row").count()) > 0);
      await restore(p, "schedule-valid");
      await p.locator(".interviewer-details > summary").click();
      await p
        .locator(".interviewer-card")
        .first()
        .locator('input[type="datetime-local"]')
        .first()
        .fill("2026-11-10T11:00");
      assert.ok((await p.locator(".conflict-row").count()) > 0);
      return {
        durationInvalidates: true,
        roomInvalidates: true,
        availabilityInvalidates: true,
      };
    },
  );
  await run(
    "TC-11",
    "Block confirmation for open applications, pending decisions, conflicts and unassigned rows.",
    async () => {
      const p = await fresh("/scheduling");
      const reasons = [];
      for (const [preset, expected] of [
        ["applications-open", /chưa đóng/],
        ["review-pending", /chờ duyệt/],
        ["schedule-conflicts", /xung đột/],
      ]) {
        await restore(p, preset);
        await button(p, "Duyệt & xác nhận lịch").click();
        const text = await p.getByRole("alert").innerText();
        assert.match(text, expected);
        assert.equal((await stored(p)).schedule.status, "Draft");
        reasons.push(text);
      }
      await restore(p, "schedule-valid");
      await p.getByRole("button", { name: "Chỉnh lịch hồ sơ A01" }).click();
      await button(p, "Bỏ phân công").click();
      await button(p, "Lưu thay đổi").click();
      await button(p, "Duyệt & xác nhận lịch").click();
      assert.match(
        await p.getByRole("alert").innerText(),
        /chưa (được )?xếp|chưa phân công/i,
      );
      assert.equal((await stored(p)).schedule.status, "Draft");
      return { independentGates: 4, reasons };
    },
  );
  await run(
    "TC-12",
    "Unsaved navigation discard, regeneration cancel, manual save/reload and native beforeunload.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "schedule-valid");
      await p.locator("#schedule-duration").selectOption("30");
      await p.locator('nav a[href="#/review"]').click();
      await p.getByRole("dialog").waitFor();
      await button(p, "Bỏ thay đổi").click();
      await p.locator('nav a[href="#/review"][aria-current]').waitFor();
      assert.equal((await stored(p)).campaign.durationMinutes, 20);
      await nav(p, "/scheduling");
      const before = await stored(p);
      await button(p, "Tạo lại lịch").click();
      await button(p, "Giữ lịch hiện tại").click();
      assert.deepEqual(await stored(p), before);
      await p.getByRole("button", { name: "Chỉnh lịch hồ sơ A01" }).click();
      await p.locator("#slot-start").fill("2026-11-10T11:40");
      await button(p, "Áp dụng vào nháp").click();
      await button(p, "Lưu thay đổi").click();
      await p.reload();
      await p.locator("h1").waitFor();
      assert.match(await p.locator("main").innerText(), /11:40/);
      await p.locator("#schedule-duration").selectOption("30");
      let kind;
      p.once("dialog", async (d) => {
        kind = d.type();
        await d.accept();
      });
      await p.reload();
      assert.equal(kind, "beforeunload");
      await p.locator("h1").waitFor();
      assert.equal(await p.locator("#schedule-duration").inputValue(), "20");
      return {
        manualReloadRetained: true,
        beforeunloadObserved: kind,
        discardRetainsSavedDuration: 20,
      };
    },
  );
  await run(
    "TC-13",
    "Confirm all eight valid sessions; verify locks on every route and after native reload.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "schedule-valid");
      await button(p, "Duyệt & xác nhận lịch").click();
      await button(p, "Xác nhận 8 cuộc hẹn").click();
      assert.equal((await stored(p)).schedule.status, "Confirmed");
      assert.equal(
        await p
          .locator(
            ".schedule-config input:enabled,.schedule-config select:enabled",
          )
          .count(),
        0,
      );
      await nav(p, "/");
      assert.equal(await p.locator("form input:enabled").count(), 0);
      await nav(p, "/review");
      await p.locator("#application-sort").selectOption("oldest");
      await p.locator("#review-A01").click();
      assert.equal(
        await p.locator("#review-note").getAttribute("readonly"),
        "",
      );
      assert.equal(await button(p, "Loại hồ sơ").count(), 0);
      await nav(p, "/scheduling");
      await p.reload();
      await p.locator("h1").waitFor();
      assert.equal((await stored(p)).schedule.status, "Confirmed");
      assert.match(await p.locator("main").innerText(), /Lịch đã sẵn sàng/);
      return { status: "Confirmed", locksAcrossRoutesAndReload: true };
    },
  );
  await run(
    "TC-14",
    "Restore no-shortlisted demo; inspect skip state and absence of confirmation control.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "no-shortlisted");
      assert.match(await p.locator("main").innerText(), /Bỏ qua bước xác nhận/);
      assert.equal(await button(p, "Duyệt & xác nhận lịch").count(), 0);
      return { emptyScheduleConfirmation: false };
    },
  );
  await run(
    "KEYBOARD",
    "Tab/Shift+Tab, skip link, route focus, dialog focus containment/Escape and return focus, table keyboard scroll, label activation.",
    async () => {
      const p = await fresh("/scheduling", 360);
      await restore(p, "schedule-valid");
      await p.locator(".brand").focus();
      await p.keyboard.press("Shift+Tab");
      assert.equal(
        await p.evaluate(() => document.activeElement.className),
        "skip-link",
      );
      const focus = await p
        .locator(".skip-link")
        .evaluate((e) => ({
          visible: getComputedStyle(e).outlineStyle !== "none",
          width: parseFloat(getComputedStyle(e).outlineWidth),
        }));
      assert.ok(focus.visible && focus.width >= 2);
      await p.keyboard.press("Enter");
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "main-content",
      );
      await nav(p, "/review");
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "page-title",
      );
      await nav(p, "/scheduling");
      const invoke = p.getByRole("button", { name: "Chỉnh lịch hồ sơ A01" });
      await invoke.click();
      assert.equal(
        await p.evaluate(() =>
          document.activeElement.getAttribute("aria-label"),
        ),
        "Đóng hộp thoại",
      );
      for (let i = 0; i < 18; i++) {
        await p.keyboard.press("Tab");
        const focus = await p.evaluate(() => ({
          inside: !!document.activeElement.closest("dialog"),
          tag: document.activeElement.tagName,
          id: document.activeElement.id,
          text: document.activeElement.textContent.slice(0, 70),
          documentFocused: document.hasFocus(),
        }));
        assert.ok(focus.inside, `Tab ${i + 1}: ${JSON.stringify(focus)}`);
      }
      await p.keyboard.press("Shift+Tab");
      assert.ok(
        await p.evaluate(() => !!document.activeElement.closest("dialog")),
      );
      await p.keyboard.press("Escape");
      assert.equal(await p.getByRole("dialog").count(), 0);
      assert.equal(
        await p.evaluate(() =>
          document.activeElement.getAttribute("aria-label"),
        ),
        "Chỉnh lịch hồ sơ A01",
      );
      const wrapper = p.locator(".table-scroll");
      await wrapper.focus();
      await p.keyboard.press("ArrowRight");
      await p.waitForFunction(
        () => document.querySelector(".table-scroll").scrollLeft > 0,
      );
      const tableScroll = await wrapper.evaluate((e) => e.scrollLeft);
      const checkbox = p.locator(".room-fieldset input").first();
      const before = await checkbox.isChecked();
      await p
        .locator(".room-fieldset label")
        .first()
        .click({ position: { x: 100, y: 20 } });
      assert.equal(await checkbox.isChecked(), !before);
      return {
        focusOutline: focus,
        dialogTabSteps: 18,
        escapeAndReturnFocus: true,
        tableKeyboardScroll: tableScroll,
        labelClickChangesCheckbox: true,
      };
    },
  );
  await run(
    "DOWNLOAD-OFFLINE",
    "Download real schedule CSV; abort a deliberate outside-network probe; direct-load routes with outside requests blocked.",
    async () => {
      const p = await fresh("/scheduling");
      await restore(p, "schedule-valid");
      const promise = p.waitForEvent("download");
      await button(p, "Xuất lịch").click();
      const d = await promise;
      await d.saveAs(`${output}/schedule.csv`);
      assert.equal(
        (await readFile(`${output}/schedule.csv`, "utf8")).split("\r\n").length,
        9,
      );
      const probe = await p.evaluate(async () => {
        try {
          await fetch("https://example.com/clubflow-offline-probe");
          return false;
        } catch {
          return true;
        }
      });
      assert.equal(probe, true);
      for (const route of ["/", "/review", "/scheduling"]) {
        await p.goto(`${origin}/#${route}`);
        await p.locator("h1").waitFor();
        assert.ok((await p.locator("main").innerText()).length > 100);
        assert.equal(
          await p.evaluate(() => getComputedStyle(document.body).fontSize),
          "16px",
        );
      }
      return {
        scheduleRows: 8,
        download: d.suggestedFilename(),
        outsideProbeAborted: true,
        directRoutesWithOutsideNetworkBlocked: 3,
      };
    },
  );
} finally {
  await browser.close();
  const report = {
    checkedAtUtc: new Date().toISOString(),
    method:
      "Installed Chrome headless via explicitly user-authorized Playwright; isolated temporary profiles; real production build, native dialogs/keyboard/downloads. All context HTTP(S) requests outside preview origin aborted; service workers blocked.",
    browserVersion: browser.version(),
    playwrightVersion: require("playwright/package.json").version,
    results,
    pageErrors: errors,
    blockedRequests: blocked,
    limitations: [
      "Automated Chromium checks do not prove assistive-technology announcements or compatibility with every browser.",
      "Outside-network blocking is context routing, not an OS firewall change.",
    ],
  };
  await writeFile(
    `${output}/behavior.json`,
    JSON.stringify(report, null, 2) + "\n",
  );
}
if (results.some((r) => r.status !== "pass") || errors.length)
  process.exitCode = 1;
