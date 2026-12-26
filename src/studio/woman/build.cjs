const fs = require("node:fs");
const path = require("node:path");
const read = (f) =>
  fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r/g, "");
module.exports = function build(baseSource, resolution = 1024) {
  if (!Number.isInteger(resolution) || resolution < 1)
    throw RangeError("resolution must be a positive integer");
  const size = resolution;
  let lib = baseSource.replace(/\r/g, "");
  function patch(before, after) {
    if (!lib.includes(before)) throw Error(before);
    lib = lib.replace(before, () => after);
  }
  patch("window.createWorkoutMotion=", "window.createWorkoutWoman=");
  // Each instance owns its state. The shared engine's browser diagnostics
  // should never clobber the diagnostics of a second rig on the page.
  lib = lib
    .replace(
      /if \(!window\.audit\) window\.audit = \[\];\s*window\.audit\.push\(\[[\s\S]*?\]\);/,
      "",
    )
    .replaceAll("window.audit = [];", "");
  patch("R.setSize(1616, 1616);", "R.setSize(" + size + ", " + size + ");");
  patch(
    "if (h) {\n    head.y",
    "if(seated?.headDir)head.copy(D).addScaledVector(seated.headDir,.565);\n  if (h) {\n    head.y",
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
  patch("return athleticMale ? 0.477", "return athleticMale ? 0.409");
  patch("return athleticMale ? 0.208", "return athleticMale ? 0.223");
  patch(
    "const all = [...trunk, ...leg, ...arm];",
    "shape51(trunk,leg,arm);const all = [...trunk, ...leg, ...arm];",
  );
  patch(
    "    ...muscleUniforms(),",
    "    ...muscleUniforms(), spine51:{value:V()}, pinch51:{value:-1},",
  );
  patch(
    "    uniforms.up.value.copy(bisector);",
    "    uniforms.spine51.value.copy(spine); uniforms.pinch51.value=current51?.pinch??-1; uniforms.up.value.copy(bisector);",
  );
  patch(
    " uniform float roundedHip,zone,detail,armGlow;",
    " uniform vec3 spine51; uniform float pinch51; uniform float roundedHip,zone,detail,armGlow;",
  );
  patch(
    "  if (bellyCount > 0) {",
    "  vec3 base=coverLight(n);vec3 armDir=normalize(elbow-shoulder);float d51=dot(p-shoulder,armDir);" +
      read("apparel.glsl") +
      "\n  if (bellyCount > 0) {",
  );
  patch(
    "insideMuscles(p,normalWorld,eye,coverLight(n))",
    "insideMuscles(p,normalWorld,eye,cloth)",
  );
  patch("vec3 base=coverLight(n),gold=vec3", "vec3 gold=vec3");
  patch(
    "gl_FragColor=vec4(base+mask*gold,1.);",
    "gl_FragColor=vec4(cloth+mask*gold,1.);",
  );
  patch(
    "  const rotate = (f, s, t) =>",
    "  if(current51?.upper)return upperMuscles51({H,D,b,k,d,el,up,rear,anatomy,add});\n  const rotate = (f, s, t) =>",
  );
  patch(
    "      geometry.setDrawRange(0, nidx);",
    "      if(current51?.walk)stride51(positions,normals,layers,count,H,D,K);\n      geometry.setDrawRange(0, nidx);",
  );
  patch(
    "    let hand = off(",
    "    if(seated?.shoe)seated.shoe(shoeStart,j,s);\n    let hand = off(",
  );
  patch(
    "      chain(trunk, 0.085, false);",
    "      chain(trunk, 0.085, false);\n      const softSide=current51?.pinch>=0 ? sculptRoll51({field,low,step,nx,ny,nz,mid,slab,H,spine,front,smoothMin}):null;",
  );
  patch(
    "      const stride = [1, nx, slab],",
    "      if(softSide)softSide();\n      const stride = [1, nx, slab],",
  );
  patch("const cap = 64000;", "const cap = 136000;");
  patch(
    "const step = kineticMale ? 0.028 : 0.032;",
    "const step = (current51?.pinch>=0 && current51?.reach>.95) ? .018 : kineticMale ? 0.028 : 0.032;",
  );

  const file = [
    "hand.js",
    "extras.js",
    "poses.js",
    "anatomy.js",
    "scene.js",
    "api.js",
  ]
    .map(read)
    .join("\n");
  const catalog = JSON.stringify(JSON.parse(read("catalog.json")));
  patch(
    "return {gym,inventory,actor,",
    "const womanCatalog=" +
      catalog +
      ";\n" +
      file +
      "\nconst sharedRig={gym,inventory,actor,",
  );
  lib = lib
    .trim()
    .replace(/}\s*;?$/, ";\nreturn {draw:drawWoman,dispose:disposeWoman};\n};");
  new Function(lib);
  return lib;
};
