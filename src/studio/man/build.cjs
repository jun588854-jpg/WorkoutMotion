const fs = require("fs"),
  path = require("path");
module.exports = function (source, size = 1024) {
  const read = (f) =>
    fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r/g, "");
  let src = source.replace(/\r/g, "");
  function patch(key, replacement) {
    if (!src.includes(key))
      throw Error("WorkoutMotion version mismatch: " + key);
    src = src.replace(key, () => replacement);
  }
  patch("{ H, D, b, k, d, el },", "{ H, D, b, k, a, d, el },");
  patch("R.setSize(1616, 1616);", "R.setSize(" + size + "," + size + ");");
  patch(
    "if (h) {\n    head.y",
    "if(seated?.headDir)head.copy(D).addScaledVector(seated.headDir,.592);\n  if (h) {\n    head.y",
  );
  patch(
    ").rotation.z = figureMale ?",
    ").rotation.z = seated?.headAngle ?? (figureMale ?",
  );
  patch(": h ? 0.83 : 0.11;", ": h ? 0.83 : 0.11);");
  patch(
    "    const grip = (x, y, z) => hand.clone()",
    "    if(seated?.palm){seated.palm(hand,s,el);continue;}\n    const grip = (x, y, z) => hand.clone()",
  );
  patch(
    "const reach = cl(0.5 + humerus.dot(front) * 0.65);",
    "const armReach = cl(0.5 + humerus.dot(front) * 0.65);",
  );
  patch(
    "const center = 0.22 - 0.04 * reach;",
    "const reach = .55+(armReach-.55)*ramp(z,.055,.226); const center = 0.22 - 0.04 * reach;",
  );
  patch(
    "a = off(A, seated ?",
    "a = off(s<0&&seated?.Aneg?seated.Aneg:A, seated ?",
  );
  patch(
    "k = off(\n        K,",
    "k = off(\n        s<0&&seated?.Kneg?seated.Kneg:K,",
  );
  patch(
    "        seated.footAngle,",
    "        s<0&&seated?.footAngleNeg!==undefined?seated.footAngleNeg:seated.footAngle,",
  );
  patch("const cap = 64000;", "const cap = 113000;");

  const core = [
    "poses",
    "motion",
    "chair",
    "bedside",
    "hero",
    "duffel",
    "clock",
  ]
    .map((n) => read(n + ".js"))
    .join("\n");
  const scenes = ["graphics", "rooms", "flight", "sleep", "departure", "api"]
    .map((n) => read(n + ".js"))
    .join("\n");
  const catalog = JSON.stringify(JSON.parse(read("catalog.json")));
  const body = "const coreApi={gym,inventory,actor,";
  patch("return {gym,inventory,actor,", body);
  src = src
    .trim()
    .replace(
      /}\s*;?$/,
      ";\nreturn (function(){\n" +
        core +
        "\nreturn (function(out,hero,catalog,gl){let rooms;\n" +
        scenes +
        "\n})(film,render52," +
        catalog +
        ",R)\n})()\n};",
    );
  src = src.replace("window.createWorkoutMotion=", "window.createWorkoutMan=");
  new Function(src);
  return src;
};
