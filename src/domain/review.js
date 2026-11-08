import { normalize } from "./utils.js";
export function filteredApplications(
  state,
  { query = "", position = "", status = "", sort = "newest" } = {},
) {
  const search = normalize(query.trim());
  const list = state.applications.filter((app) => {
    const person = state.applicants.find((p) => p.id === app.applicantId);
    const role = state.positions.find((p) => p.id === app.positionId);
    return (
      (!position || app.positionId === position) &&
      (!status || app.cvStatus === status) &&
      (!search ||
        normalize(
          `${person.name} ${person.studentId} ${person.email} ${app.id} ${role.title}`,
        ).includes(search))
    );
  });
  return list.sort((a, b) =>
    sort === "name"
      ? state.applicants
          .find((p) => p.id === a.applicantId)
          .name.localeCompare(
            state.applicants.find((p) => p.id === b.applicantId).name,
            "vi",
          ) || a.id.localeCompare(b.id)
      : sort === "oldest"
        ? a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id)
        : b.submittedAt.localeCompare(a.submittedAt) ||
          a.id.localeCompare(b.id),
  );
}
export function applicationCsvRows(state, applications) {
  return [
    [
      "Mã hồ sơ",
      "Họ tên",
      "MSSV mô phỏng",
      "Vị trí",
      "Nộp lúc",
      "Trạng thái CV",
    ],
    ...applications.map((a) => [
      a.id,
      state.applicants.find((p) => p.id === a.applicantId).name,
      state.applicants.find((p) => p.id === a.applicantId).studentId,
      state.positions.find((p) => p.id === a.positionId).title,
      a.submittedAt,
      a.cvStatus,
    ]),
  ];
}
