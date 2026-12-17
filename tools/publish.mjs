// Run only after confirming the destination and public release rights.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const repo = process.argv[2];
if (!/^[\w-]+\/PawQuest$/.test(repo || ""))
  throw Error("Specify owner/PawQuest");
function api(path, data, method = "POST") {
  const args = ["api", "repos/" + repo + "/" + path];
  if (data) args.push("--method", method, "--input", "-");
  return JSON.parse(
    execFileSync("gh", args, {
      input: data && JSON.stringify(data),
      maxBuffer: 5e6,
      encoding: "utf8",
    }) || "null",
  );
}
const branch = "main";
const parent = api("git/ref/heads/" + branch).object.sha;
const old = api("git/trees/" + parent + "?recursive=1").tree;
const tree = [];
function add(path, file = path) {
  const bytes = file ? readFileSync(file) : Buffer.alloc(0);
  const hash = createHash("sha1")
    .update("blob " + bytes.length + "\0")
    .update(bytes)
    .digest("hex");
  const sha =
    tree.find((b) => b.sha === hash)?.sha ||
    old.find((b) => b.sha === hash)?.sha ||
    api("git/blobs", { content: bytes.toString("base64"), encoding: "base64" })
      .sha;
  if (hash !== sha) throw Error(path);
  tree.push({ path, mode: "100644", type: "blob", sha });
  console.log(path);
}
for (const f of [
  "index.html",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "README.md",
  "LICENSE",
  "tools/export.py",
  "tools/plan.mjs",
  "tools/regions.py",
  "src/Regions.tsx",
  "public/towns.json",
  "public/countries.json",
  "public/cities.json",
  "tools/publish.mjs",
  "tests/check.mjs",
  "tests/eval.py",
  "public/dog.onnx",
  "public/trail.svg",
  "src/Portrait.tsx",
  "src/BreedFigures.tsx",
  "src/portraits-trial.png",
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => "src/portraits-" + n + ".png"),
  "src/app.tsx",
  "src/names.json",
  "src/core.ts",
  "src/map.tsx",
  "src/detect.ts",
  "src/style.css",
])
  add(f);
for (const f of [
  "index.html",
  "dog.onnx",
  "trail.svg",
  "towns.json",
  "countries.json",
  "cities.json",

  ...readdirSync("dist/assets")
    .filter(
      (x) =>
        /^[\w.-]+\.(css|js|wasm)$/.test(x) ||
        /^portraits-(trial|[1-9]|10)-[\w-]+\.png$/.test(x),
    )
    .map((x) => "assets/" + x),
])
  add("docs/" + f, "dist/" + f);
add("docs/.nojekyll", null);
for (const item of old)
  if (
    [
      "src/Account.tsx",
      "public/illustrations.png",
      "docs/illustrations.png",
    ].includes(item.path) ||
    (/^docs\/assets\/[\w.-]+\.(css|js|wasm|png)$/.test(item.path) &&
      !tree.some((x) => x.path === item.path))
  )
    tree.push({ path: item.path, type: "blob", mode: "100644", sha: null });
const root = api("git/trees", { base_tree: parent, tree });
const commit = api("git/commits", {
  message:
    "Release PawQuest " + JSON.parse(readFileSync("package.json")).version,
  tree: root.sha,
  parents: [parent],
});
api("git/refs/heads/" + branch, { sha: commit.sha }, "PATCH");
console.log(commit.sha);
