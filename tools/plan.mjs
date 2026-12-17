import fs from "node:fs";
import { createHash } from "node:crypto";
const file = "系統企劃書.md";
if (!fs.existsSync(file)) process.exit(0);
const hash = (s) =>
  createHash("sha256").update(s.replaceAll("\r\n", "\n")).digest("hex");
let s = fs.readFileSync(file, "utf8");
const version = s.match(/文件版本 \| v([\d.]+)/)[1];
const date = s.match(/最後更新 \| ([\d-]+)/)[1];
const [kind, ...rest] = process.argv.slice(2);
const previous = fs.existsSync(".plan.json")
  ? JSON.parse(fs.readFileSync(".plan.json"))
  : null;
const json = (f) => JSON.parse(fs.readFileSync(f));
if (!kind) {
  if (
    !previous ||
    previous.hash !== hash(s) ||
    version !== previous.version ||
    version !== json("package.json").version ||
    version !== json("package-lock.json").version ||
    !s.includes("| v" + version + " | " + date + " |")
  )
    throw Error(
      '企劃已異動，請先執行 node tools/plan.mjs patch "修改摘要" 或使用 minor / major',
    );
} else {
  const index = ["major", "minor", "patch"].indexOf(kind);
  if (index < 0 || !rest.length || (previous && previous.hash === hash(s)))
    throw Error("請先修改企劃內容並提供版本類型與摘要");
  const parts = version.split(".").map(Number);
  parts[index]++;
  const next = parts.map((v, i) => (i > index ? 0 : v)).join(".");
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Taipei",
  });
  const header = "| --- | --- | --- | --- |";
  s = s
    .replace("文件版本 | v" + version, "文件版本 | v" + next)
    .replace("最後更新 | " + date, "最後更新 | " + today)
    .replace(
      header,
      header +
        "\n| v" +
        next +
        " | " +
        today +
        " | " +
        rest.join(" ").replaceAll("|", "／") +
        " | 已更新 |",
    );
  fs.writeFileSync(file, s);
  for (const f of ["package.json", "package-lock.json"]) {
    const p = json(f);
    p.version = next;
    if (p.packages) p.packages[""].version = next;
    fs.writeFileSync(f, JSON.stringify(p, null, 2) + "\n");
  }
  fs.writeFileSync(
    ".plan.json",
    JSON.stringify({ version: next, hash: hash(s) }),
  );
  console.log(next, today);
}
