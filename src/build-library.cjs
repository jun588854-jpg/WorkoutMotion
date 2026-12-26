const fs = require("node:fs");
process.chdir(__dirname + "/..");
const read = (n) => fs.readFileSync(n, "utf8");
const parts = [
  "rig",
  "finish",
  "muscle",
  "pelvis",
  "equipment",
  "figure",
  "kinetic",
  "muscle-volume",
  "continuous-body",
  "effects",
  "gym",
  "library",
]
  .map((k) => read("src/" + k + ".js"))
  .join("\n");
const lib =
  "window.createWorkoutMotion=function(THREE,film){\n" +
  parts +
  `
return {gym,inventory,actor,equipment,snapshot,backdrop,kinetic,strip,sweep,rings,halo,label,clear(){c.clearRect(0,0,film.width,film.height)},dispose(){R.dispose();for(const g of new Set([geo,cyl,box,skull,shoe,calf,pad,plate,...studioMeshes]))g.dispose();plateFinish.dispose();M.forEach(m=>m.dispose())}}
}`;
fs.mkdirSync("out/library", { recursive: true });
fs.writeFileSync("out/library/workout-motion.js", lib);
fs.copyFileSync(
  "node_modules/three/build/three.min.js",
  "out/library/three.min.js",
);
fs.copyFileSync("node_modules/three/LICENSE", "out/library/THREE-LICENSE.txt");
fs.copyFileSync("src/gym.html", "out/library/gym.html");
fs.copyFileSync("src/gallery.html", "out/library/index.html");
console.log("out/library/index.html");
const benchParts = [
  "core",
  "sculpt",
  "model",
  "../finish",
  "../muscle",
  "../pelvis",
  "micro",
  "film",
  "cover",
  "product",
  "api",
]
  .map((name) => read("src/bench/" + name + ".js"))
  .join("\n");
fs.writeFileSync(
  "out/library/bench.js",
  "window.createBenchStudio=function(THREE,film){\n" + benchParts + "\n};\n",
);
fs.copyFileSync("src/bench/index.html", "out/library/bench.html");

fs.copyFileSync("src/anatomy.html", "out/library/anatomy.html");
// Clean only the retired comparison page, never user-created renders.
fs.rmSync("out/library/compare.html", { force: true });
const bundles = [],
  catalog = [];
for (const group of ["man", "woman", "training"]) {
  const folder = "./studio/" + group;
  const entries = require(folder + "/catalog.json");
  bundles.push(require(folder + "/build.cjs")(lib, 1024));
  for (const asset of entries)
    catalog.push({
      ...asset,
      id: asset.id.startsWith("scene/") ? asset.id : group + "/" + asset.id,
    });
}
const gym = read("src/gym.js").split("const gymParts")[0];
const models = new Function(gym + "\nreturn inventory")();
for (const [id, [label]] of Object.entries(models))
  catalog.push({ id: "gym/" + id, label, duration: 3 });
if (new Set(catalog.map((x) => x.id)).size !== catalog.length)
  throw Error("Duplicate asset ID");
for (const row of catalog)
  if (!row.label || !(row.duration > 0))
    throw Error("Invalid asset: " + row.id);
bundles.push(
  read("src/studio/api.js").replace(
    "__WORKOUT_CATALOG__",
    JSON.stringify(catalog),
  ),
);
const studio = bundles.join("\n;\n");
new Function(studio);
fs.writeFileSync("out/library/studio.js", studio);
fs.copyFileSync("src/studio.html", "out/library/studio.html");
fs.writeFileSync(
  "out/library/catalog.json",
  JSON.stringify(catalog, null, 2) + "\n",
);
const names = {
  man: "男模",
  woman: "女模",
  scene: "动态场景",
  training: "专项训练",
  gym: "独立器材",
};
let index =
  "# 可调用素材\n\n共 " +
  catalog.length +
  " 项。用名称搜索本页，复制 ID 即可。调用方式见 [使用说明](library.md)。时长为默认秒数，可按分镜调整。\n";
for (const [group, label] of Object.entries(names)) {
  const entries = catalog.filter((a) => a.id.startsWith(group + "/"));
  index +=
    "\n## " +
    label +
    "（" +
    entries.length +
    "）\n\n| ID | 内容 | 秒 |\n|---|---|---:|\n";
  for (const entry of entries)
    index +=
      "| \x60" +
      entry.id +
      "\x60 | " +
      entry.label +
      " | " +
      entry.duration +
      " |\n";
}
fs.writeFileSync("docs/catalog.md", index);
console.log("out/library/studio.html", catalog.length, "assets");

if (process.argv.includes("--pack")) {
  const { execFileSync } = require("node:child_process");
  const win = process.platform === "win32";
  execFileSync(win ? "py" : "python3",
    [...(win ? ["-3"] : []), "src/pack-library.py"],
    { stdio: "inherit" });
}
