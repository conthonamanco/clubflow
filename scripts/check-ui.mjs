// Component integration in a simulated DOM. This does not test visual layout.
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import { createServer } from "vite";
import React, { act } from "react";
import assert from "node:assert/strict";
import { createDemo } from "../src/data/demoData.js";
import { STORAGE_KEY } from "../src/domain/model.js";

const requireTools = createRequire(
  new URL("../tmp/test-tools/package.json", import.meta.url),
);
const { JSDOM } = requireTools("jsdom");
const dom = new JSDOM(
  '<!doctype html><html><body><div id="root"></div></body></html>',
  { url: "http://127.0.0.1:4173/" },
);
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  localStorage: dom.window.localStorage,
  HTMLElement: dom.window.HTMLElement,
  IS_REACT_ACT_ENVIRONMENT: true,
});
dom.window.scrollTo = () => {};
dom.window.HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
dom.window.HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};
let csvBlob;
URL.createObjectURL = (blob) => {
  csvBlob = blob;
  return "blob:clubflow-test";
};
URL.revokeObjectURL = () => {};
document.addEventListener("click", (event) => {
  if (event.target.closest("a[download]")) event.preventDefault();
});
const { createRoot } = await import("react-dom/client");
const server = await createServer({
  server: { middlewareMode: true, watch: null },
  appType: "custom",
});
const { default: App } = await server.ssrLoadModule("/src/App.jsx");
const { CampaignProvider } = await server.ssrLoadModule(
  "/src/state/CampaignProvider.jsx",
);
let root;
const results = [];
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY));
const text = () => document.querySelector("main").textContent;
const button = (label) =>
  [...document.querySelectorAll("button")].find(
    (e) => e.textContent.trim().replace(/\s+/g, " ") === label,
  );
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}
async function click(element) {
  assert.ok(element, "Missing action element");
  await act(async () => {
    element.dispatchEvent(
      new dom.window.MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        button: 0,
      }),
    );
  });
  await settle();
}
async function change(selector, value) {
  const element = document.querySelector(selector);
  assert.ok(element, `Missing ${selector}`);
  await act(async () => {
    const prototype =
      element.tagName === "SELECT"
        ? dom.window.HTMLSelectElement.prototype
        : element.tagName === "TEXTAREA"
          ? dom.window.HTMLTextAreaElement.prototype
          : dom.window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, "value").set.call(
      element,
      value,
    );
    element.dispatchEvent(
      new dom.window.Event(element.tagName === "SELECT" ? "change" : "input", {
        bubbles: true,
      }),
    );
  });
  await settle();
}
async function mount(preset, route = "/", preserve = false) {
  if (root) await act(async () => root.unmount());
  if (!preserve) {
    localStorage.clear();
    if (preset)
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(
          typeof preset === "string" ? createDemo(preset) : preset,
        ),
      );
  }
  window.history.replaceState(null, "", `http://127.0.0.1:4173/#${route}`);
  document.getElementById("root").replaceChildren();
  root = createRoot(document.getElementById("root"));
  await act(async () => {
    root.render(
      React.createElement(CampaignProvider, null, React.createElement(App)),
    );
  });
  await settle();
}
async function navigate(route) {
  await click(document.querySelector(`nav a[href="#${route}"]`));
  // Anchor default navigation and hashchange use separate event-loop turns.
  for (let turn = 0; turn < 10; turn++) {
    if (
      document.querySelector("dialog[open]") ||
      document
        .querySelector('nav [aria-current="page"]')
        ?.getAttribute("href") === `#${route}`
    )
      return;
    await settle();
  }
  throw new Error(`Navigation did not settle at ${route}`);
}
async function run(id, execute) {
  try {
    await execute();
    results.push({ id, status: "pass" });
    console.log(`PASS ${id}`);
  } catch (error) {
    results.push({ id, status: "fail", error: error.stack });
    console.error(`FAIL ${id}: ${error.message}`);
  }
}
try {
  await run("TC-01 simulated direct routes and navigation", async () => {
    for (const route of ["/", "/review", "/scheduling"]) {
      await mount(null, route);
      assert.equal(document.querySelectorAll("h1").length, 1);
      assert.equal(stored().applications.length, 10);
      const snapshot = localStorage.getItem(STORAGE_KEY);
      await navigate(route === "/review" ? "/scheduling" : "/review");
      assert.equal(
        document
          .querySelector('nav [aria-current="page"]')
          .getAttribute("href"),
        route === "/review" ? "#/scheduling" : "#/review",
      );
      assert.equal(localStorage.getItem(STORAGE_KEY), snapshot);
    }
  });
  await run("TC-02 publication, explicit demo restore and cancel", async () => {
    await mount("campaign-draft");
    await click(button("Công bố đợt tuyển"));
    assert.equal(stored().campaign.status, "Published");
    assert.equal(stored().applications.length, 0);
    await navigate("/review");
    assert.match(text(), /Chờ những lời chào đầu tiên/);
    await change("#demo-preset", "review-pending");
    await click(button("Khôi phục bộ dữ liệu"));
    await click(button("Khôi phục"));
    assert.equal(stored().applications.length, 10);
    await change("#demo-preset", "campaign-draft");
    await click(button("Khôi phục bộ dữ liệu"));
    await click(button("Giữ dữ liệu hiện tại"));
    assert.equal(stored().applications.length, 10);
  });
  await run("TC-03 invalid publication preserves entered values", async () => {
    await mount("campaign-draft");
    await change("#name", "");
    await change("#P1-quota", "1.5");
    await click(button("Công bố đợt tuyển"));
    assert.equal(stored().campaign.status, "Draft");
    assert.equal(document.querySelector("#name").value, "");
    assert.match(
      document.querySelector("[role=alert]").textContent,
      /không được để trống/,
    );
  });
  await run("TC-04 review decisions stay application-specific", async () => {
    await mount("review-pending", "/review");
    await change("#application-sort", "oldest");
    await click(document.getElementById("review-A01"));
    await click(button("Loại hồ sơ"));
    assert.equal(
      stored().applications.find((a) => a.id === "A02").cvStatus,
      "Shortlisted",
    );
    await click(document.querySelector('[aria-label="Đóng chi tiết hồ sơ"]'));
    await click(button("Chờ duyệt2")); // Button text has no whitespace between the count and label.
    await click(document.getElementById("review-A07"));
    await click(button("Qua vòng CV"));
    assert.equal(
      stored().applications.filter((a) => a.cvStatus === "Shortlisted").length,
      6,
    );
  });
  await run(
    "TC-05 search, close details, pagination and filtered CSV",
    async () => {
      await mount("review-pending", "/review");
      await change("#application-search", "hoang anh phuong");
      await click(document.getElementById("review-A01"));
      await click(document.querySelector('[aria-label="Đóng chi tiết hồ sơ"]'));
      assert.equal(
        document.querySelector("#application-search").value,
        "hoang anh phuong",
      );
      await click(button("Xuất CSV"));
      assert.equal((await csvBlob.text()).split("\r\n").length, 3);
      await change("#application-search", "");
      await click(button("Sau"));
      assert.match(
        document.querySelector(".pagination").textContent,
        /Trang 2/,
      );
      await change("#application-search", "no matching name");
      assert.match(text(), /Chưa tìm thấy hồ sơ/);
    },
  );
  await run("TC-06 generation only persists after Save Changes", async () => {
    await mount("review-pending", "/scheduling");
    await click(button("Tạo lịch đề xuất"));
    assert.equal(stored().schedule.assignments.length, 0);
    await click(button("Lưu thay đổi"));
    assert.equal(stored().schedule.assignments.length, 6);
    assert.equal(stored().schedule.status, "Draft");
  });
  await run(
    "TC-07 manual edit reports both applicant-overlap rows",
    async () => {
      await mount("schedule-valid", "/scheduling");
      await click(
        document.querySelector('[aria-label="Chỉnh lịch hồ sơ A02"]'),
      );
      await change("#slot-start", "2026-11-10T09:00");
      await change("#slot-room", "R2");
      await act(async () => {
        document
          .getElementById("assignment-form")
          .dispatchEvent(
            new dom.window.Event("submit", { bubbles: true, cancelable: true }),
          );
      });
      assert.equal(document.querySelectorAll(".conflict-row").length, 2);
      assert.match(
        document.querySelector(".conflict-row").textContent,
        /Trùng ứng viên/,
      );
    },
  );
  await run("TC-08 unavailable resources show real reasons", async () => {
    const s = createDemo();
    s.interviewers.forEach((i) => {
      i.positionIds = [];
    });
    await mount(s, "/scheduling");
    await click(button("Tạo lịch đề xuất"));
    assert.match(text(), /Chưa có người phỏng vấn phụ trách vị trí/);
    assert.equal(
      stored().applications.filter((a) => a.cvStatus === "Shortlisted").length,
      6,
    );
  });
  await run(
    "TC-09 decisions invalidate an existing saved assignment",
    async () => {
      await mount("review-pending", "/scheduling");
      await click(button("Tạo lịch đề xuất"));
      await click(button("Lưu thay đổi"));
      await navigate("/review");
      await change("#application-sort", "oldest");
      await click(document.getElementById("review-A01"));
      await click(button("Loại hồ sơ"));
      assert.ok(
        !stored().schedule.assignments.some((a) => a.applicationId === "A01"),
      );
    },
  );
  await run("TC-10 changed duration invalidates old slots", async () => {
    await mount("schedule-valid", "/scheduling");
    await change("#schedule-duration", "30");
    assert.match(text(), /Thời lượng không khớp/);
    await click(button("Lưu thay đổi"));
    await click(button("Duyệt & xác nhận lịch"));
    assert.equal(stored().schedule.status, "Draft");
  });
  await run("TC-11 confirmation gates show distinct reasons", async () => {
    for (const [preset, expected] of [
      ["applications-open", /chưa đóng/],
      ["review-pending", /chờ duyệt/],
      ["schedule-conflicts", /xung đột/],
    ]) {
      await mount(preset, "/scheduling");
      await click(button("Duyệt & xác nhận lịch"));
      assert.equal(stored().schedule.status, "Draft");
      assert.match(
        document.querySelector("[role=alert]").textContent,
        expected,
      );
    }
  });
  await run(
    "TC-12 navigation discard, regenerate cancel and manual save/reload",
    async () => {
      await mount("schedule-valid", "/scheduling");
      await change("#schedule-duration", "30");
      await navigate("/review");
      assert.ok(document.querySelector("dialog[open]"));
      await click(button("Bỏ thay đổi"));
      assert.equal(window.location.hash, "#/review");
      assert.equal(stored().campaign.durationMinutes, 20);
      await mount("schedule-valid", "/scheduling");
      const original = localStorage.getItem(STORAGE_KEY);
      await click(button("Tạo lại lịch"));
      await click(button("Giữ lịch hiện tại"));
      assert.equal(localStorage.getItem(STORAGE_KEY), original);
      await click(
        document.querySelector('[aria-label="Chỉnh lịch hồ sơ A01"]'),
      );
      await change("#slot-start", "2026-11-10T11:40");
      const form = document.getElementById("assignment-form");
      await act(async () => {
        form.dispatchEvent(
          new dom.window.Event("submit", { bubbles: true, cancelable: true }),
        );
      });
      await click(button("Lưu thay đổi"));
      assert.match(
        stored().schedule.assignments.find((a) => a.applicationId === "A01")
          .startAt,
        /11:40/,
      );
      await mount(null, "/scheduling", true);
      assert.match(text(), /11:40/);
    },
  );
  await run(
    "TC-13 confirmed lock persists across all routes and remount",
    async () => {
      await mount("schedule-valid", "/scheduling");
      await click(button("Duyệt & xác nhận lịch"));
      await click(button("Xác nhận 8 cuộc hẹn"));
      assert.equal(stored().schedule.status, "Confirmed");
      assert.ok(
        [
          ...document.querySelectorAll(
            ".schedule-config input, .schedule-config select",
          ),
        ].every((e) => e.matches(":disabled")),
      );
      await navigate("/");
      assert.ok(
        [...document.querySelectorAll("form input")].every((e) =>
          e.matches(":disabled"),
        ),
      );
      await navigate("/review");
      await change("#application-sort", "oldest");
      await click(document.getElementById("review-A01"));
      assert.equal(document.querySelector("#review-note").readOnly, true);
      assert.equal(button("Loại hồ sơ"), undefined);
      await mount(null, "/scheduling", true);
      assert.match(text(), /Lịch đã sẵn sàng/);
      assert.equal(stored().schedule.status, "Confirmed");
    },
  );
  await run(
    "TC-14 no shortlisted applications skips confirmation",
    async () => {
      await mount("no-shortlisted", "/scheduling");
      assert.match(text(), /Bỏ qua bước xác nhận/);
      assert.equal(button("Duyệt & xác nhận lịch"), undefined);
    },
  );
  await run(
    "Resetting the same preset clears UI filters; corrupted storage recovers",
    async () => {
      await mount("review-pending", "/review");
      await change("#application-search", "a query");
      await click(button("Khôi phục bộ dữ liệu"));
      await click(button("Khôi phục"));
      assert.equal(document.querySelector("#application-search").value, "");
      localStorage.setItem(STORAGE_KEY, "{");
      await mount(null, "/review", true);
      assert.equal(stored().applications.length, 10);
      assert.match(text(), /Dữ liệu lưu không phù hợp/);
    },
  );
  await run(
    "Storage write failure never reports a successful save",
    async () => {
      await mount("campaign-draft");
      await change("#name", "Tên mới trong phiên");
      const original = dom.window.Storage.prototype.setItem;
      dom.window.Storage.prototype.setItem = () => {
        throw new Error("Simulated storage quota");
      };
      try {
        await click(button("Lưu bản nháp"));
        assert.match(text(), /chưa lưu thành công/);
        assert.match(
          document.querySelector(".notice").textContent,
          /chưa lưu được/,
        );
      } finally {
        dom.window.Storage.prototype.setItem = original;
      }
    },
  );
  await run(
    "Semantic structure: labeled controls, one h1 and sequential headings",
    async () => {
      for (const route of ["/", "/review", "/scheduling"]) {
        await mount("review-pending", route);
        assert.equal(document.querySelectorAll("h1").length, 1);
        const headings = [
          ...document.querySelectorAll("h1,h2,h3,h4,h5,h6"),
        ].map((e) => Number(e.tagName[1]));
        for (let i = 1; i < headings.length; i++)
          assert.ok(
            headings[i] <= headings[i - 1] + 1,
            `Skipped heading in ${route}`,
          );
        for (const control of document.querySelectorAll(
          "input,select,textarea",
        ))
          assert.ok(control.labels?.length, `Unlabeled ${control.id}`);
        for (const image of document.querySelectorAll("img"))
          assert.ok(image.hasAttribute("alt"));
        for (const name of ["header", "nav", "main", "footer"])
          assert.ok(document.querySelector(name));
      }
    },
  );
} finally {
  if (root) await act(async () => root.unmount());
  await server.close();
  dom.window.close();
  const report = {
    method:
      "React component integration in jsdom; dialog/download APIs simulated. No layout, real focus trap, browser screenshots or network-off validation.",
    results,
  };
  await writeFile(
    "checks/component-checks.json",
    JSON.stringify(report, null, 2) + "\n",
  );
}
if (results.some((r) => r.status !== "pass")) process.exitCode = 1;
