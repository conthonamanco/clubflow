const at = (day, time) => `2026-11-${day}T${time}:00+07:00`;
const available = [{ startAt: at("10", "09:00"), endAt: at("10", "12:00") }];
export const PRESETS = [
  ["campaign-draft", "01 · Tạo đợt tuyển mới"],
  ["review-pending", "02 · Đang duyệt hồ sơ"],
  ["schedule-conflicts", "03 · Lịch cần xử lý"],
  ["schedule-valid", "04 · Lịch sẵn sàng xác nhận"],
  ["applications-open", "05 · Chưa đóng đơn"],
  ["no-shortlisted", "06 · Không có hồ sơ đi tiếp"],
];

export function createDemo(scenarioId = "review-pending") {
  if (!PRESETS.some(([id]) => id === scenarioId))
    throw new Error("Bộ dữ liệu không hợp lệ.");
  const campaign = {
    id: "CF-2026",
    name: "Tìm đồng đội, tạo dấu ấn.",
    clubName: "CLB Sáng tạo & Kết nối",
    description:
      "Một mùa tuyển mới, nhiều câu chuyện mới. Cùng chúng mình biến ý tưởng thành những hoạt động đáng nhớ cho cộng đồng sinh viên.",
    instructions:
      "Gửi CV định dạng PDF (tối đa 5 MB), chia sẻ nguyện vọng trong 300 từ và chọn khung phỏng vấn phù hợp. Mỗi vị trí cần một hồ sơ riêng.",
    opensAt: at("01", "08:00"),
    closesAt: at("07", "22:00"),
    publishedAt: "2026-10-31T10:00:00+07:00",
    status: "Published",
    interviewStartAt: at("10", "09:00"),
    interviewEndAt: at("10", "12:00"),
    durationMinutes: 20,
    activeRoomIds: ["R1", "R2", "R3"],
  };
  const positions = [
    {
      id: "P1",
      campaignId: campaign.id,
      departmentName: "Nội dung & Truyền thông",
      title: "Cộng tác viên Nội dung và Truyền thông Đa phương tiện",
      quota: 4,
      description:
        "Lên ý tưởng, viết nội dung và kể những câu chuyện của CLB trên các kênh truyền thông.",
      requirements:
        "Yêu thích viết lách, có tinh thần chủ động và sẵn sàng học hỏi.",
    },
    {
      id: "P2",
      campaignId: campaign.id,
      departmentName: "Tổ chức sự kiện",
      title: "Cộng tác viên Tổ chức sự kiện",
      quota: 5,
      description:
        "Chuẩn bị hậu cần, xây dựng kịch bản và phối hợp vận hành các hoạt động sinh viên.",
      requirements:
        "Giao tiếp rõ ràng, biết làm việc nhóm và quản lý thời gian.",
    },
    {
      id: "P3",
      campaignId: campaign.id,
      departmentName: "Thiết kế & Hình ảnh",
      title: "Cộng tác viên Thiết kế",
      quota: 3,
      description:
        "Thiết kế ấn phẩm, xây dựng hình ảnh và ghi lại những khoảnh khắc của cộng đồng.",
      requirements: "Có sản phẩm cá nhân, hiểu bố cục và yêu thích thử nghiệm.",
    },
  ];
  const names = [
    "Nguyễn Thị Hoàng Anh Phương",
    "Lê Minh Khôi",
    "Phạm Ngọc Mai",
    "Đặng Quốc Bảo",
    "Vũ Hà Linh",
    "Trương Đức Anh",
    "Bùi Thanh Trúc",
    "Đỗ Nhật Nam",
    "Hồ Yến Nhi",
  ];
  const applicants = names.map((name, i) => ({
    id: `S${i + 1}`,
    studentId: `DEMO-${String(i + 1).padStart(3, "0")}`,
    name,
    email: `candidate${i + 1}@example.invalid`,
    year: (i % 2) + 1,
    major: ["Công nghệ thông tin", "Truyền thông", "Kinh tế"][i % 3],
    gpa: ["3.6", "3.4", "3.7"][i % 3],
  }));
  const personIds = [
    "S1",
    "S1",
    "S2",
    "S3",
    "S4",
    "S5",
    "S6",
    "S7",
    "S8",
    "S9",
  ];
  const positionIds = [
    "P1",
    "P2",
    "P1",
    "P2",
    "P3",
    "P1",
    "P2",
    "P3",
    "P1",
    "P3",
  ];
  const applications = personIds.map((applicantId, i) => ({
    id: `A${String(i + 1).padStart(2, "0")}`,
    campaignId: campaign.id,
    applicantId,
    positionId: positionIds[i],
    submittedAt: at(
      "02",
      `1${Math.floor(i / 6)}:${String((i % 6) * 10).padStart(2, "0")}`,
    ),
    reviewedAt: at("04", "10:00"),
    cvPath: "./assets/cv/sample-cv.pdf",
    sop: "Mình muốn tham gia CLB để cùng những người bạn có chung tinh thần sáng tạo làm nên các hoạt động có ích. Trong dự án sinh viên gần đây, mình phụ trách lên ý tưởng, phân chia công việc và tổng hợp phản hồi. Mình mong được học cách lắng nghe, thử nghiệm và chịu trách nhiệm đến cùng với sản phẩm của nhóm.",
    availability: structuredClone(available),
    cvStatus: i < 8 ? "Shortlisted" : "Rejected",
    internalNote:
      i < 8
        ? "Có ví dụ dự án cụ thể, phù hợp để trao đổi thêm ở vòng phỏng vấn."
        : "Kinh nghiệm hiện tại chưa phù hợp với vị trí.",
  }));
  const interviewers = [
    {
      id: "I1",
      name: "Ngô Minh Tuấn",
      positionIds: ["P1"],
      availability: structuredClone(available),
    },
    {
      id: "I2",
      name: "Trần Thu Hà",
      positionIds: ["P2"],
      availability: structuredClone(available),
    },
    {
      id: "I3",
      name: "Lý Gia Hân",
      positionIds: ["P3"],
      availability: structuredClone(available),
    },
  ];
  const rooms = [
    { id: "R1", name: "Phòng A · Nhà sinh hoạt" },
    { id: "R2", name: "Phòng B · Không gian chung" },
    { id: "R3", name: "Phòng C · Studio" },
  ];
  const assignments = applications.slice(0, 8).map((app, i) => {
    const total = 9 * 60 + i * 20;
    const clock = (m) =>
      `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    return {
      applicationId: app.id,
      interviewerId: `I${Number(app.positionId[1])}`,
      roomId: "R1",
      startAt: at("10", clock(total)),
      endAt: at("10", clock(total + 20)),
    };
  });
  const state = {
    schemaVersion: 1,
    scenarioId,
    referenceNow: at("08", "09:00"),
    campaign,
    positions,
    applicants,
    applications,
    interviewers,
    rooms,
    schedule: {
      campaignId: campaign.id,
      status: "Draft",
      confirmedAt: null,
      assignments,
    },
  };
  if (scenarioId === "campaign-draft") {
    campaign.status = "Draft";
    campaign.publishedAt = null;
    state.applications = [];
    state.schedule.assignments = [];
    state.referenceNow = "2026-10-31T09:00:00+07:00";
  }
  if (scenarioId === "review-pending") {
    applications.slice(6, 8).forEach((a) => {
      a.cvStatus = "Pending Review";
      a.reviewedAt = null;
      a.internalNote = "";
    });
    state.schedule.assignments = [];
  }
  if (scenarioId === "schedule-conflicts") {
    assignments[1] = {
      ...assignments[1],
      startAt: assignments[0].startAt,
      endAt: assignments[0].endAt,
      roomId: "R2",
    };
    state.schedule.assignments = assignments.slice(0, 6);
    applications.slice(6, 8).forEach((a) => {
      a.availability = [
        { startAt: at("10", "09:00"), endAt: at("10", "09:10") },
      ];
    });
  }
  if (scenarioId === "applications-open")
    state.referenceNow = at("06", "12:00");
  if (scenarioId === "no-shortlisted") {
    applications.forEach((a) => {
      a.cvStatus = "Rejected";
    });
    state.schedule.assignments = [];
  }
  return state;
}
