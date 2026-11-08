export const statusLabels = {
  Draft: "Bản nháp",
  Published: "Đã công bố",
  "Pending Review": "Chờ duyệt",
  Shortlisted: "Qua vòng CV",
  Rejected: "Đã loại",
  Proposed: "Đề xuất",
  Conflict: "Xung đột",
  Unassigned: "Chưa xếp",
  Confirmed: "Đã xác nhận",
};
export default function StatusBadge({ status }) {
  return (
    <span
      className={`badge badge-${status.replaceAll(" ", "-").toLowerCase()}`}
    >
      <span className="badge-dot" />
      {statusLabels[status] || status}
    </span>
  );
}
