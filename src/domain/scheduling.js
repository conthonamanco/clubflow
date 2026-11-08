export const instant = (value) => new Date(value).getTime();
export const overlap = (a, b) =>
  instant(a.startAt) < instant(b.endAt) &&
  instant(b.startAt) < instant(a.endAt);
export const fits = (availability, slot) =>
  availability.some(
    (a) =>
      instant(a.startAt) <= instant(slot.startAt) &&
      instant(a.endAt) >= instant(slot.endAt),
  );
export const eligibleApplications = (state) =>
  state.applications.filter(
    (a) => a.campaignId === state.campaign.id && a.cvStatus === "Shortlisted",
  );

export function assignmentReasons(state, assignment) {
  const { campaign: c } = state;
  const app = state.applications.find((a) => a.id === assignment.applicationId);
  const interviewer = state.interviewers.find(
    (i) => i.id === assignment.interviewerId,
  );
  const reasons = [];
  if (!app || app.campaignId !== c.id || app.cvStatus !== "Shortlisted")
    return ["Hồ sơ không thuộc danh sách qua vòng CV."];
  const start = instant(assignment.startAt),
    end = instant(assignment.endAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
    reasons.push("Khoảng giờ không hợp lệ.");
  else {
    if (start < instant(c.interviewStartAt) || end > instant(c.interviewEndAt))
      reasons.push("Buổi nằm ngoài khung phỏng vấn.");
    if (end - start !== c.durationMinutes * 60000)
      reasons.push("Thời lượng không khớp cấu hình chung.");
    if (!fits(app.availability, assignment))
      reasons.push("Ngoài giờ rảnh của ứng viên.");
    if (interviewer && !fits(interviewer.availability, assignment))
      reasons.push("Ngoài giờ rảnh của người phỏng vấn.");
  }
  if (!interviewer || !interviewer.positionIds.includes(app.positionId))
    reasons.push("Người phỏng vấn chưa phụ trách vị trí này.");
  if (
    !state.rooms.some((r) => r.id === assignment.roomId) ||
    !c.activeRoomIds.includes(assignment.roomId)
  )
    reasons.push("Phòng chưa được chọn hoặc không tồn tại.");
  return reasons;
}

export function analyzeSchedule(state) {
  const assignments = state.schedule.assignments;
  const eligible = eligibleApplications(state);
  const rows = eligible.map((application) => {
    const matches = assignments.filter(
      (a) => a.applicationId === application.id,
    );
    const assignment = matches[0];
    if (!assignment)
      return {
        application,
        assignment: null,
        status: "Unassigned",
        reasons: [unassignedReason(state, application)],
      };
    const reasons = assignmentReasons(state, assignment);
    if (matches.length > 1)
      reasons.push("Hồ sơ có nhiều hơn một buổi phỏng vấn.");
    for (const other of assignments) {
      if (other === assignment || !overlap(assignment, other)) continue;
      const otherApp = state.applications.find(
        (a) => a.id === other.applicationId,
      );
      const shared = [];
      if (otherApp?.applicantId === application.applicantId)
        shared.push("ứng viên");
      if (
        assignment.interviewerId &&
        assignment.interviewerId === other.interviewerId
      )
        shared.push("người phỏng vấn");
      if (assignment.roomId && assignment.roomId === other.roomId)
        shared.push("phòng");
      if (shared.length)
        reasons.push(
          `Trùng ${shared.join(", ")} với hồ sơ ${other.applicationId}.`,
        );
    }
    return {
      application,
      assignment,
      status: reasons.length
        ? "Conflict"
        : state.schedule.status === "Confirmed"
          ? "Confirmed"
          : "Proposed",
      reasons: [...new Set(reasons)],
    };
  });
  const counts = { Proposed: 0, Conflict: 0, Unassigned: 0, Confirmed: 0 };
  rows.forEach((row) => counts[row.status]++);
  const orphaned = assignments.filter(
    (a) => !eligible.some((app) => app.id === a.applicationId),
  );
  return { rows, counts, orphaned };
}

export function candidateSlots(campaign) {
  const start = instant(campaign.interviewStartAt),
    end = instant(campaign.interviewEndAt);
  const step = campaign.durationMinutes * 60000;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    ![15, 20, 30].includes(campaign.durationMinutes) ||
    end - start > 86400000
  )
    return [];
  const slots = [];
  const localISO = (t) =>
    new Date(t + 7 * 3600000).toISOString().slice(0, 19) + "+07:00";
  for (let t = start; t + step <= end; t += step)
    slots.push({ startAt: localISO(t), endAt: localISO(t + step) });
  return slots;
}

export function unassignedReason(state, application) {
  const people = state.interviewers.filter((i) =>
    i.positionIds.includes(application.positionId),
  );
  if (!people.length) return "Chưa có người phỏng vấn phụ trách vị trí.";
  if (!state.campaign.activeRoomIds.length) return "Chưa chọn phòng phỏng vấn.";
  const hasSharedTime = candidateSlots(state.campaign).some(
    (slot) =>
      fits(application.availability, slot) &&
      people.some((i) => fits(i.availability, slot)),
  );
  if (!hasSharedTime) return "Không có khung giờ rảnh chung đủ thời lượng.";
  const hasFreeCombination = candidateSlots(state.campaign).some(
    (slot) =>
      fits(application.availability, slot) &&
      people.some(
        (person) =>
          fits(person.availability, slot) &&
          state.campaign.activeRoomIds.some(
            (roomId) =>
              !state.schedule.assignments.some((other) => {
                const otherApp = state.applications.find(
                  (a) => a.id === other.applicationId,
                );
                return (
                  overlap(slot, other) &&
                  (otherApp?.applicantId === application.applicantId ||
                    other.interviewerId === person.id ||
                    other.roomId === roomId)
                );
              }),
          ),
      ),
  );
  return hasFreeCombination
    ? "Chưa xếp lịch. Có thể tạo đề xuất hoặc phân công thủ công."
    : "Không còn tổ hợp người, phòng và giờ trống phù hợp trong bản nháp.";
}

export function generateSchedule(state) {
  const draft = structuredClone(state);
  draft.schedule = {
    ...draft.schedule,
    status: "Draft",
    confirmedAt: null,
    assignments: [],
  };
  const applications = eligibleApplications(draft).sort(
    (a, b) =>
      a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id),
  );
  const people = [...draft.interviewers].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  const rooms = [...draft.campaign.activeRoomIds].sort();
  for (const app of applications) {
    let found = false;
    for (const slot of candidateSlots(draft.campaign)) {
      for (const interviewer of people) {
        for (const roomId of rooms) {
          const assignment = {
            applicationId: app.id,
            interviewerId: interviewer.id,
            roomId,
            ...slot,
          };
          if (assignmentReasons(draft, assignment).length) continue;
          const collides = draft.schedule.assignments.some((other) => {
            const otherApp = draft.applications.find(
              (a) => a.id === other.applicationId,
            );
            return (
              overlap(assignment, other) &&
              (otherApp.applicantId === app.applicantId ||
                other.interviewerId === interviewer.id ||
                other.roomId === roomId)
            );
          });
          if (!collides) {
            draft.schedule.assignments.push(assignment);
            found = true;
            break;
          }
        }
        if (found) break;
      }
      if (found) break;
    }
  }
  return draft.schedule.assignments;
}
