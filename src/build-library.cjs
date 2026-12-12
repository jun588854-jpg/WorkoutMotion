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
fs.copyFileSync("src/compare.html", "out/library/compare.html");
