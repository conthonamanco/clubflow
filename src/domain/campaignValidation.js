import { instant } from "./scheduling.js";

export function validateCampaign(campaign, positions) {
  const errors = [];
  const add = (field, message) => errors.push({ field, message });
  for (const [field, label] of [
    ["name", "Tên đợt tuyển"],
    ["clubName", "Tên CLB"],
    ["description", "Mô tả"],
    ["instructions", "Hướng dẫn nộp hồ sơ"],
  ]) {
    if (!campaign[field]?.trim()) add(field, `${label} không được để trống.`);
  }
  const open = instant(campaign.opensAt),
    close = instant(campaign.closesAt);
  if (!Number.isFinite(open) || !Number.isFinite(close) || open >= close)
    add("opensAt", "Thời điểm mở đơn phải trước thời điểm đóng đơn.");
  const start = instant(campaign.interviewStartAt),
    end = instant(campaign.interviewEndAt);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start <= close ||
    end <= start
  )
    add(
      "interviewStartAt",
      "Khung phỏng vấn phải sau đóng đơn và có giờ kết thúc sau giờ bắt đầu.",
    );
  const localDay = (t) =>
    new Date(instant(t) + 7 * 3600000).toISOString().slice(0, 10);
  if (
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    localDay(campaign.interviewStartAt) !== localDay(campaign.interviewEndAt)
  )
    add("interviewEndAt", "Các buổi phỏng vấn phải thuộc cùng một ngày.");
  if (![15, 20, 30].includes(campaign.durationMinutes))
    add("durationMinutes", "Chọn thời lượng 15, 20 hoặc 30 phút.");
  if (end - start < campaign.durationMinutes * 60000)
    add("interviewEndAt", "Khung phỏng vấn phải đủ cho ít nhất một buổi.");
  if (!positions.length) add("positions", "Cần ít nhất một vị trí tuyển.");
  for (const p of positions) {
    for (const [key, label] of [
      ["title", "Tên vị trí"],
      ["departmentName", "Ban"],
      ["description", "Mô tả công việc"],
      ["requirements", "Yêu cầu"],
    ]) {
      if (!p[key]?.trim())
        add(
          `${p.id}-${key}`,
          `${label} của vị trí ${p.title || p.id} không được trống.`,
        );
    }
    if (!Number.isInteger(Number(p.quota)) || Number(p.quota) <= 0)
      add(
        `${p.id}-quota`,
        `Chỉ tiêu ${p.title || p.id} phải là số nguyên dương.`,
      );
  }
  return errors;
}
