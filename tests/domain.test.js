import test from "node:test";
import assert from "node:assert/strict";
import { createDemo, PRESETS } from "../src/data/demoData.js";
import {
  analyzeSchedule,
  assignmentReasons,
  generateSchedule,
  overlap,
} from "../src/domain/scheduling.js";
import { validateCampaign } from "../src/domain/campaignValidation.js";
import {
  confirmSchedule,
  confirmationIssues,
  saveCampaign,
  saveDecision,
  saveNote,
  saveSchedule,
  validateSnapshot,
} from "../src/domain/model.js";
import {
  csvText,
  date,
  dateTime,
  localInput,
  normalize,
} from "../src/domain/utils.js";
import {
  applicationCsvRows,
  filteredApplications,
} from "../src/domain/review.js";

test("all six presets are coherent; default is 10 applications, 9 people, 6 eligible", () => {
  for (const [id] of PRESETS)
    assert.equal(validateSnapshot(createDemo(id)), true, id);
  const s = createDemo();
  assert.equal(s.applications.length, 10);
  assert.equal(new Set(s.applications.map((a) => a.applicantId)).size, 9);
  assert.equal(analyzeSchedule(s).counts.Unassigned, 6);
  assert.deepEqual(analyzeSchedule(createDemo("schedule-conflicts")).counts, {
    Proposed: 4,
    Conflict: 2,
    Unassigned: 2,
    Confirmed: 0,
  });
});
test("TC-02: publishing a draft does not manufacture applications", () => {
  const s = createDemo("campaign-draft");
  const next = saveCampaign(s, s.campaign, s.positions, true);
  assert.equal(next.campaign.status, "Published");
  assert.equal(next.applications.length, 0);
  assert.equal(s.campaign.status, "Draft");
});
test("TC-03: publication rejects missing fields, invalid dates and fractional quotas", () => {
  const s = createDemo("campaign-draft");
  const bad = {
    ...s.campaign,
    name: "",
    opensAt: s.campaign.closesAt,
    interviewStartAt: s.campaign.opensAt,
  };
  const positions = s.positions.map((p, i) =>
    i === 0 ? { ...p, quota: 1.5 } : p,
  );
  const errors = validateCampaign(bad, positions);
  for (const field of ["name", "opensAt", "interviewStartAt", "P1-quota"])
    assert.ok(
      errors.some((e) => e.field === field),
      field,
    );
  assert.throws(() => saveCampaign(s, bad, positions, true));
  assert.equal(s.campaign.name, "Tìm đồng đội, tạo dấu ấn.");
});
test("TC-04: decisions affect only one application of the same applicant", () => {
  let s = createDemo();
  s = saveDecision(s, "A01", "Rejected", "Ghi chú riêng");
  assert.equal(
    s.applications.find((a) => a.id === "A02").cvStatus,
    "Shortlisted",
  );
  s = saveDecision(s, "A07", "Shortlisted");
  assert.equal(
    s.applications.filter((a) => a.cvStatus === "Shortlisted").length,
    6,
  );
  assert.equal(
    s.applications.filter((a) => a.cvStatus === "Rejected").length,
    3,
  );
  assert.equal(
    s.applications.filter((a) => a.cvStatus === "Pending Review").length,
    1,
  );
});
test("TC-06: first-fit is deterministic, respects eligibility and creates no conflicts", () => {
  const s = createDemo();
  const assignments = generateSchedule(s);
  assert.deepEqual(assignments, generateSchedule(s));
  assert.equal(assignments.length, 6);
  assert.equal(new Set(assignments.map((a) => a.applicationId)).size, 6);
  s.schedule.assignments = assignments;
  assert.equal(analyzeSchedule(s).counts.Conflict, 0);
  assert.ok(
    !assignments.some((a) =>
      ["A07", "A08", "A09", "A10"].includes(a.applicationId),
    ),
  );
});
test("TC-07: real applicant, interviewer and room overlaps flag both sessions", () => {
  for (const shared of ["applicant", "interviewer", "room"]) {
    const s = createDemo("schedule-valid");
    const a = s.schedule.assignments[0],
      b = s.schedule.assignments[1];
    b.startAt = a.startAt;
    b.endAt = a.endAt;
    a.roomId = "R1";
    b.roomId = "R2";
    if (shared !== "applicant") s.applications[1].applicantId = "S2";
    if (shared === "interviewer") {
      s.interviewers[0].positionIds.push("P2");
      b.interviewerId = a.interviewerId;
    }
    if (shared === "room") b.roomId = a.roomId;
    const rows = analyzeSchedule(s).rows;
    assert.equal(rows[0].status, "Conflict", shared);
    assert.equal(rows[1].status, "Conflict", shared);
  }
});
test("TC-07: adjacent sessions sharing resources do not overlap", () => {
  const s = createDemo("schedule-valid");
  assert.equal(
    overlap(s.schedule.assignments[0], s.schedule.assignments[1]),
    false,
  );
  assert.equal(analyzeSchedule(s).counts.Conflict, 0);
});
test("TC-08: no qualified interviewer, shared time or room leaves applications eligible", () => {
  for (const kind of ["interviewer", "time", "room"]) {
    const s = createDemo();
    if (kind === "interviewer")
      s.interviewers.forEach((i) => {
        i.positionIds = [];
      });
    if (kind === "time")
      s.applications.forEach((a) => {
        a.availability = [];
      });
    if (kind === "room") s.campaign.activeRoomIds = [];
    assert.equal(generateSchedule(s).length, 0);
    assert.equal(analyzeSchedule(s).counts.Unassigned, 6);
    assert.equal(
      s.applications.filter((a) => a.cvStatus === "Shortlisted").length,
      6,
    );
  }
});
test("TC-09: rejecting a scheduled application removes its slot; newly eligible starts unassigned", () => {
  let s = createDemo();
  s.schedule.assignments = generateSchedule(s);
  s = saveDecision(s, "A01", "Rejected");
  assert.ok(!s.schedule.assignments.some((a) => a.applicationId === "A01"));
  s = saveDecision(s, "A07", "Shortlisted");
  assert.equal(
    analyzeSchedule(s).rows.find((r) => r.application.id === "A07").status,
    "Unassigned",
  );
});
test("TC-10: changing duration, room and availability revalidates existing assignments", () => {
  for (const kind of ["duration", "room", "availability"]) {
    const s = createDemo("schedule-valid"),
      w = structuredClone(s);
    if (kind === "duration") w.campaign.durationMinutes = 30;
    if (kind === "room") w.campaign.activeRoomIds = ["R2"];
    if (kind === "availability") w.interviewers[0].availability = [];
    const next = saveSchedule(s, w);
    assert.ok(analyzeSchedule(next).counts.Conflict > 0, kind);
    assert.throws(() => confirmSchedule(next));
  }
  const s = createDemo("schedule-valid");
  assert.ok(
    assignmentReasons(s, {
      ...s.schedule.assignments[0],
      startAt: "2026-11-10T08:40:00+07:00",
      endAt: "2026-11-10T09:00:00+07:00",
    }).length,
  );
});
test("TC-11: confirmation independently blocks open period, pending review, unassigned and conflicts", () => {
  const open = createDemo("applications-open");
  assert.equal(confirmationIssues(open).length, 1);
  assert.match(confirmationIssues(open)[0], /chưa đóng/);
  const pending = createDemo("schedule-valid");
  pending.applications[9].cvStatus = "Pending Review";
  assert.equal(confirmationIssues(pending).length, 1);
  const unassigned = createDemo("schedule-valid");
  unassigned.schedule.assignments.pop();
  assert.equal(confirmationIssues(unassigned).length, 1);
  const conflict = createDemo("schedule-valid");
  conflict.schedule.assignments[1] = {
    ...conflict.schedule.assignments[1],
    startAt: conflict.schedule.assignments[0].startAt,
    endAt: conflict.schedule.assignments[0].endAt,
    roomId: "R2",
  };
  assert.equal(confirmationIssues(conflict).length, 1);
  for (const s of [open, pending, unassigned, conflict])
    assert.throws(() => confirmSchedule(s));
});
test("TC-12/13: saved schedule survives JSON roundtrip, confirmation locks every mutation", () => {
  const s = createDemo("schedule-valid");
  const saved = JSON.parse(JSON.stringify(saveSchedule(s, s)));
  assert.equal(saved.schedule.status, "Draft");
  const confirmed = JSON.parse(JSON.stringify(confirmSchedule(saved)));
  assert.equal(validateSnapshot(confirmed), true);
  assert.equal(analyzeSchedule(confirmed).counts.Confirmed, 8);
  for (const mutation of [
    () => saveCampaign(confirmed, confirmed.campaign, confirmed.positions),
    () => saveDecision(confirmed, "A01", "Rejected"),
    () => saveNote(confirmed, "A01", "x"),
    () => saveSchedule(confirmed, confirmed),
    () => confirmSchedule(confirmed),
  ])
    assert.throws(mutation, /chỉ được xem/);
});
test("TC-14: no shortlisted applications skips confirmation", () => {
  const s = createDemo("no-shortlisted");
  assert.equal(analyzeSchedule(s).rows.length, 0);
  assert.equal(generateSchedule(s).length, 0);
  assert.throws(() => confirmSchedule(s), /bỏ qua/);
});
test("referential integrity, immutable snapshots and safe CSV", () => {
  const s = createDemo();
  assert.throws(() =>
    saveCampaign(
      s,
      s.campaign,
      s.positions.filter((p) => p.id !== "P1"),
    ),
  );
  const bad = structuredClone(s);
  bad.applications[0].applicantId = "missing";
  assert.equal(validateSnapshot(bad), false);
  assert.equal(validateSnapshot({ schemaVersion: 999 }), false);
  assert.match(csvText([["=SUM(A1)", 'name,"quoted"']]), /'=SUM/);
  assert.match(csvText([["x", '"quoted"']]), /""quoted""/);
});
test("TC-05: normalized search, combined filters, sorting and complete filtered CSV", () => {
  const s = createDemo();
  assert.equal(
    filteredApplications(s, { query: "hoang anh phuong" }).length,
    2,
  );
  assert.equal(
    filteredApplications(s, {
      query: "A01",
      position: "P1",
      status: "Shortlisted",
    }).length,
    1,
  );
  assert.equal(filteredApplications(s, { query: "does not exist" }).length, 0);
  const all = filteredApplications(s, { sort: "oldest" });
  assert.equal(applicationCsvRows(s, all).length, 11);
  const exported = csvText(applicationCsvRows(s, all));
  assert.ok(!exported.includes(s.applications[0].internalNote));
  assert.ok(!exported.includes(s.applications[0].cvPath));
  assert.equal(all[0].id, "A01");
});
test("cleared date controls stay renderable and Vietnamese uppercase search normalizes", () => {
  assert.equal(date(""), "Chưa chọn thời gian");
  assert.equal(dateTime("invalid"), "Chưa chọn thời gian");
  assert.equal(localInput(""), "");
  assert.equal(normalize("ĐẶNG"), "dang");
  const damaged = createDemo();
  delete damaged.applicants[0].name;
  assert.equal(validateSnapshot(damaged), false);
});
