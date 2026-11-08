import { writeFile } from "node:fs/promises";
const pairs = [
  ["Main text", "#202c29", "#ffffff"],
  ["Secondary text", "#5b6862", "#ffffff"],
  ["Secondary on paper", "#5b6862", "#fafaf6"],
  ["Navigation", "#4f5f56", "#f1f3ed"],
  ["Primary button", "#ffffff", "#183c35"],
  ["Primary hover", "#ffffff", "#28564b"],
  ["Selected filter", "#183c35", "#eff3ec"],
  ["Input label", "#354a40", "#ffffff"],
  ["Shortlisted / Confirmed", "#24583b", "#e5f0e8"],
  ["Conflict / Rejected", "#953526", "#fdece6"],
  ["Pending / Unassigned", "#80521a", "#fff0d7"],
  ["Proposed", "#345780", "#e8eff9"],
  ["Danger text", "#9f3329", "#fff0eb"],
  ["Warning text", "#785224", "#fff8e9"],
  ["SOP", "#4f5f51", "#f5f6ef"],
  ["Row reasons", "#805227", "#fff6ef"],
  ["Illustration heading", "#183c35", "#dce6d5"],
  ["Table heading", "#5b6862", "#f2f4ed"],
  ["Confirmation banner", "#183c35", "#e8f1e3"],
  ["File icon", "#924828", "#f7e7dc"],
];
function luminance(hex) {
  const c = hex
    .match(/[a-f\d]{2}/gi)
    .map((value) => parseInt(value, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const result = pairs.map(([name, text, background]) => {
  const a = luminance(text),
    b = luminance(background),
    ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return {
    name,
    text,
    background,
    ratio: Number(ratio.toFixed(2)),
    pass: ratio >= 4.5,
  };
});
await writeFile(
  "checks/contrast.json",
  JSON.stringify(
    {
      method:
        "WCAG relative luminance computed for declared CSS pairs; not a computed-style browser audit",
      pairs: result,
    },
    null,
    2,
  ) + "\n",
);
console.log(JSON.stringify(result, null, 2));
if (result.some((r) => !r.pass)) process.exitCode = 1;
