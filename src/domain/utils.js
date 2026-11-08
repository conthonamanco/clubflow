export const copy = (value) => structuredClone(value);
const formatDate = (value, options) =>
  Number.isFinite(new Date(value).getTime())
    ? new Intl.DateTimeFormat("vi-VN", {
        ...options,
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(new Date(value))
    : "Chưa chọn thời gian";
export const dateTime = (value) =>
  formatDate(value, { dateStyle: "short", timeStyle: "short" });
export const time = (value) =>
  formatDate(value, { hour: "2-digit", minute: "2-digit", hour12: false });
export const date = (value) =>
  formatDate(value, { day: "2-digit", month: "2-digit", year: "numeric" });
export const localInput = (value) =>
  Number.isFinite(new Date(value).getTime())
    ? new Date(new Date(value).getTime() + 7 * 3600000)
        .toISOString()
        .slice(0, 16)
    : "";
export const fromInput = (value) => (value ? `${value}:00+07:00` : "");
export const initials = (name) =>
  name
    .split(" ")
    .slice(-2)
    .map((x) => x[0])
    .join("");
export const normalize = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
export function csvText(rows) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((value) => {
            let text = String(value ?? "");
            if (/^[=+@\-\t\r]/.test(text)) text = "'" + text;
            return '"' + text.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n")
  );
}
export function downloadCsv(filename, rows) {
  const url = URL.createObjectURL(
    new Blob([csvText(rows)], { type: "text/csv;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
