import { validateCampaign } from "./campaignValidation.js";
import {
  analyzeSchedule,
  eligibleApplications,
  instant,
} from "./scheduling.js";

export const STORAGE_KEY = "clubflow-pa2-v1";
export const isLocked = (state) => state.schedule.status === "Confirmed";
export function assertEditable(state) {
  if (isLocked(state))
    throw new Error("Lịch đã xác nhận. Dữ liệu hiện chỉ được xem.");
}
const assertValid = (errors) => {
  if (errors.length) throw new Error(errors.map((e) => e.message).join(" "));
};

export function saveCampaign(state, campaign, positions, publish = false) {
  assertEditable(state);
  if (
    campaign.id !== state.campaign.id ||
    positions.some((p) => p.campaignId !== state.campaign.id)
  )
    throw new Error("Không thể thay liên kết đợt tuyển.");
  if (
    state.applications.some(
      (a) => !positions.some((p) => p.id === a.positionId),
    )
  )
    throw new Error("Không thể xóa vị trí đã có hồ sơ ứng tuyển.");
  if (publish || state.campaign.status === "Published")
    assertValid(validateCampaign(campaign, positions));
  const next = structuredClone(state);
  next.campaign = {
    ...campaign,
    status:
      publish || state.campaign.status === "Published" ? "Published" : "Draft",
    publishedAt:
      state.campaign.publishedAt || (publish ? state.referenceNow : null),
  };
  next.positions = positions.map((p) => ({ ...p, quota: Number(p.quota) }));
  return next;
}

export function saveDecision(state, applicationId, cvStatus, internalNote) {
  assertEditable(state);
  if (!["Shortlisted", "Rejected"].includes(cvStatus))
    throw new Error("Quyết định không hợp lệ.");
  const next = structuredClone(state),
    app = next.applications.find(
      (a) => a.id === applicationId && a.campaignId === state.campaign.id,
    );
  if (!app) throw new Error("Không tìm thấy hồ sơ.");
  app.cvStatus = cvStatus;
  app.reviewedAt = state.referenceNow;
  if (internalNote !== undefined) app.internalNote = internalNote;
  if (cvStatus !== "Shortlisted")
    next.schedule.assignments = next.schedule.assignments.filter(
      (a) => a.applicationId !== applicationId,
    );
  return next;
}

export function saveNote(state, applicationId, note) {
  assertEditable(state);
  const next = structuredClone(state),
    app = next.applications.find((a) => a.id === applicationId);
  if (!app) throw new Error("Không tìm thấy hồ sơ.");
  app.internalNote = note;
  return next;
}

export function saveSchedule(state, working) {
  assertEditable(state);
  assertValid(validateCampaign(working.campaign, state.positions));
  const eligible = eligibleApplications(state);
  if (
    working.schedule.assignments.some(
      (a) => !eligible.some((app) => app.id === a.applicationId),
    )
  )
    throw new Error("Lịch chứa hồ sơ không còn đủ điều kiện.");
  if (
    new Set(working.schedule.assignments.map((a) => a.applicationId)).size !==
    working.schedule.assignments.length
  )
    throw new Error("Mỗi hồ sơ chỉ có một phân công.");
  for (const i of working.interviewers) {
    if (i.positionIds.some((id) => !state.positions.some((p) => p.id === id)))
      throw new Error("Vị trí phân công không tồn tại.");
    if (
      i.availability.some(
        (a) =>
          !Number.isFinite(instant(a.startAt)) ||
          !Number.isFinite(instant(a.endAt)) ||
          instant(a.startAt) >= instant(a.endAt),
      )
    )
      throw new Error(`Giờ rảnh của ${i.name} không hợp lệ.`);
  }
  const next = structuredClone(state);
  next.campaign = {
    ...working.campaign,
    id: state.campaign.id,
    status: state.campaign.status,
    publishedAt: state.campaign.publishedAt,
  };
  next.interviewers = structuredClone(working.interviewers);
  next.schedule = {
    ...state.schedule,
    assignments: structuredClone(working.schedule.assignments),
  };
  return next;
}

export function confirmationIssues(state) {
  const issues = [];
  if (state.campaign.status !== "Published")
    issues.push("Đợt tuyển chưa được công bố.");
  if (instant(state.referenceNow) < instant(state.campaign.closesAt))
    issues.push("Đợt tuyển chưa đóng đơn tại thời điểm mô phỏng.");
  const pending = state.applications.filter(
    (a) => a.cvStatus === "Pending Review",
  ).length;
  if (pending) issues.push(`Còn ${pending} hồ sơ chờ duyệt.`);
  if (!eligibleApplications(state).length)
    issues.push("Không có hồ sơ qua vòng CV; bỏ qua xác nhận lịch.");
  issues.push(
    ...validateCampaign(state.campaign, state.positions).map((e) => e.message),
  );
  const { counts, orphaned } = analyzeSchedule(state);
  if (counts.Unassigned)
    issues.push(`Còn ${counts.Unassigned} hồ sơ chưa xếp lịch.`);
  if (counts.Conflict)
    issues.push(`Còn ${counts.Conflict} phân công xung đột.`);
  if (orphaned.length)
    issues.push("Lịch chứa phân công không thuộc hồ sơ đủ điều kiện.");
  return issues;
}

export function confirmSchedule(state) {
  assertEditable(state);
  const issues = confirmationIssues(state);
  if (issues.length) throw new Error(issues.join(" "));
  const next = structuredClone(state);
  next.schedule.status = "Confirmed";
  next.schedule.confirmedAt = state.referenceNow;
  return next;
}

export function validateSnapshot(data) {
  if (
    !data ||
    data.schemaVersion !== 1 ||
    !Number.isFinite(instant(data.referenceNow))
  )
    return false;
  if (
    !data.campaign?.id ||
    !["Draft", "Published"].includes(data.campaign.status) ||
    !["Draft", "Confirmed"].includes(data.schedule?.status)
  )
    return false;
  for (const key of [
    "positions",
    "applicants",
    "applications",
    "interviewers",
    "rooms",
  ]) {
    if (
      !Array.isArray(data[key]) ||
      data[key].some((x) => !x || typeof x.id !== "string") ||
      new Set(data[key].map((x) => x.id)).size !== data[key].length
    )
      return false;
  }
  if (
    !Array.isArray(data.schedule.assignments) ||
    !Array.isArray(data.campaign.activeRoomIds)
  )
    return false;
  for (const field of [
    "name",
    "clubName",
    "description",
    "instructions",
    "opensAt",
    "closesAt",
    "interviewStartAt",
    "interviewEndAt",
  ])
    if (typeof data.campaign[field] !== "string") return false;
  const validAvailability = (slots) =>
    Array.isArray(slots) &&
    slots.every(
      (s) =>
        s &&
        Number.isFinite(instant(s.startAt)) &&
        Number.isFinite(instant(s.endAt)) &&
        instant(s.startAt) < instant(s.endAt),
    );
  if (
    data.applicants.some(
      (p) =>
        ["name", "studentId", "email", "major", "gpa"].some(
          (key) => typeof p[key] !== "string",
        ) || !Number.isInteger(p.year),
    )
  )
    return false;
  if (
    data.positions.some(
      (p) =>
        [
          "campaignId",
          "departmentName",
          "title",
          "description",
          "requirements",
        ].some((key) => typeof p[key] !== "string") ||
        p.campaignId !== data.campaign.id,
    )
  )
    return false;
  if (
    data.applications.some(
      (a) =>
        !data.applicants.some((p) => p.id === a.applicantId) ||
        !data.positions.some((p) => p.id === a.positionId) ||
        a.campaignId !== data.campaign.id ||
        !["Pending Review", "Shortlisted", "Rejected"].includes(a.cvStatus) ||
        !Array.isArray(a.availability),
    )
  )
    return false;
  if (
    data.applications.some(
      (a) =>
        !validAvailability(a.availability) ||
        typeof a.sop !== "string" ||
        typeof a.cvPath !== "string" ||
        typeof a.internalNote !== "string" ||
        !Number.isFinite(instant(a.submittedAt)),
    )
  )
    return false;
  if (
    data.interviewers.some(
      (i) =>
        !validAvailability(i.availability) ||
        !Array.isArray(i.positionIds) ||
        typeof i.name !== "string",
    )
  )
    return false;
  if (data.rooms.some((r) => typeof r.name !== "string")) return false;
  if (
    data.schedule.assignments.some(
      (a) =>
        !a ||
        ["applicationId", "interviewerId", "roomId", "startAt", "endAt"].some(
          (key) => typeof a[key] !== "string",
        ) ||
        !Number.isFinite(instant(a.startAt)) ||
        !Number.isFinite(instant(a.endAt)),
    )
  )
    return false;
  return true;
}
