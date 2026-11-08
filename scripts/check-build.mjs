import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const base = process.env.CLUBFLOW_PREVIEW || "http://127.0.0.1:4173/";
async function files(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    found.push(...(entry.isDirectory() ? await files(path) : [path]));
  }
  return found;
}
const checked = [];
for (const path of await files("dist")) {
  const local = await readFile(path);
  const relative = path.replaceAll("\\", "/").replace(/^dist\//, "");
  const response = await fetch(new URL(relative, base));
  const served = Buffer.from(await response.arrayBuffer());
  assert.equal(response.status, 200, relative);
  assert.ok(local.equals(served), `Served asset differs: ${relative}`);
  checked.push({
    path: relative,
    bytes: local.length,
    sha256: createHash("sha256").update(local).digest("hex"),
  });
}
const html = await readFile("dist/index.html", "utf8");
assert.ok(html.includes('name="viewport"'));
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g))
  assert.ok(!/^https?:\/\//.test(match[1]), `External dependency: ${match[1]}`);
const css = (
  await Promise.all(
    (await files("dist"))
      .filter((p) => p.endsWith(".css"))
      .map((p) => readFile(p, "utf8")),
  )
).join("\n");
assert.ok(!css.includes("!important"));
assert.ok(!/url\(\s*["']?https?:/i.test(css));
const pdf = await readFile("dist/assets/cv/sample-cv.pdf");
assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
const report = {
  method:
    "HTTP asset integrity and static dependency audit; does not execute JavaScript or prove browser offline rendering",
  server: base,
  outsideResourcesReferencedByHtmlOrCss: 0,
  assets: checked,
};
await writeFile(
  "checks/build-assets.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  `PASS: ${checked.length} served files match dist; HTML/CSS have no external resources; local CV is PDF.`,
);
