const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const pp = await import("puppeteer-core");
  const browser = await pp.launch({
    executablePath:
      process.env.CHROME_PATH ||
      [
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ].find(fs.existsSync),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(
        path.resolve(process.env.BENCH_DIR || "out/library", "anatomy.html"),
      ).href,
    );
    assert.deepEqual(errors, []);

    const result = await page.evaluate(() => {
      play(false);
      const values = [];
      const silhouette = (character, style) => {
        wm.clear();
        wm.actor({
          character,
          style,
          phase: 0.96,
          angle: 0.615,
          highlight: "both",
        });
        return wm
          .snapshot()
          .children.map((m) =>
            [
              m.geometry.attributes.position.count,
              ...m.position.toArray(),
              ...m.scale.toArray(),
            ].join(","),
          )
          .join("/");
      };
      // The elbow and knee keep a single finite, outward-facing skin at both ends of travel.
      for (const motion of ["squat", "thrust", "stand"]) {
        for (const phase of [0, 0.5, 1]) {
          wm.actor({ character: "figure", motion, phase });
          const limbs = wm
            .snapshot()
            .children.filter((o) => o.geometry.hasAttribute("progress"));
          if (limbs.length !== 4)
            throw Error("Expected four articulated limbs");
          for (const { geometry: g } of limbs) {
            const n = g.attributes.normal.array,
              p = g.attributes.position.array;
            if (!n.every(Number.isFinite) || !p.every(Number.isFinite))
              throw Error("Non-finite limb geometry");
          }
          for (const [upper, fore, sole, grip, support] of window.audit) {
            if (
              Math.abs(upper - 0.755) > 1e-4 ||
              Math.abs(fore - 0.715) > 1e-4 ||
              Math.max(Math.abs(sole), Math.abs(grip), Math.abs(support)) >
                0.001
            )
              throw Error("v7 contact or arm lengths");
          }
        }
      }
      function checkBenchContact(body, pad, vertices, phase) {
        if (!pad) throw Error("Missing hip-thrust bench");
        body.updateMatrixWorld();
        const { min, max } = new THREE.Box3().setFromObject(pad);
        const ray = new THREE.Raycaster();
        ray.ray.direction.set(0, -1, 0);
        const p = new THREE.Vector3();
        let clearance = Infinity;
        // Raycast against the rounded cushion, including the sloping edge
        // under the shoulder blades. A flat bounding box overstates contact.
        for (const i of vertices) {
          p.fromBufferAttribute(
            body.geometry.attributes.position,
            i,
          ).applyMatrix4(body.matrixWorld);
          if (
            p.x < min.x ||
            p.x > max.x ||
            p.z < min.z ||
            p.z > max.z ||
            p.y > max.y + 0.02
          )
            continue;
          ray.ray.origin.set(p.x, max.y + 0.1, p.z);
          const top = ray.intersectObject(pad, false)[0];
          if (top) clearance = Math.min(clearance, p.y - top.point.y);
        }
        if (!(Math.abs(clearance) <= 0.02))
          throw Error("Hip-thrust bench clearance: " + [phase, clearance]);
      }
      function checkBody(character, motion, phase) {
        const label = [character, motion, phase].join(" ");
        const meshes = wm.snapshot().children;
        const surfaces = meshes.filter(
          (m) => m.geometry.userData.continuousBody,
        );
        if (surfaces.length !== 1)
          throw Error("Missing continuous body: " + label);
        const g = surfaces[0].geometry,
          parent = new Map();
        function root(i) {
          while (parent.get(i) !== i) {
            parent.set(i, parent.get(parent.get(i)));
            i = parent.get(i);
          }
          return i;
        }
        const idx = g.index.array;
        for (let i = 0; i < g.drawRange.count; i += 3) {
          const a = idx[i],
            b = idx[i + 1],
            c = idx[i + 2];
          for (const v of [a, b, c]) if (!parent.has(v)) parent.set(v, v);
          parent.set(root(b), root(a));
          parent.set(root(c), root(a));
        }
        if (
          parent.size < 1000 ||
          new Set([...parent.keys()].map(root)).size !== 1
        )
          throw Error("Disconnected torso or limbs: " + label);
        for (const i of parent.keys()) {
          for (const attr of [g.attributes.position, g.attributes.normal])
            if (!Number.isFinite(attr.getX(i) + attr.getY(i) + attr.getZ(i)))
              throw Error("Non-finite body vertex: " + label);
        }
        if (character === "kinetic" && motion === "thrust") {
          const pad = meshes.find(
            (m) => m.geometry.type === "BoxGeometry" && m.scale.x > 1,
          );
          checkBenchContact(surfaces[0], pad, parent.keys(), phase);
        }
        return surfaces[0];
      }
      for (const [motion, phase] of [
        ["stand", 0],
        ["squat", 0],
        ["squat", 0.55],
        ["squat", 0.98],
        ["squat", 1],
        ["thrust", 0],
        ["thrust", 0.25],
        ["thrust", 0.5],
        ["thrust", 0.75],
        ["thrust", 1],
      ]) {
        for (const character of ["sculpted", "kinetic"]) {
          wm.actor({ character, motion, phase, style: "off" });
          checkBody(character, motion, phase);
        }
      }
      // During deep flexion, each ray starts and ends inside a different
      // body part. It must exit the first surface before entering the next.
      function checkSquat(character, phase) {
        wm.actor({ character, motion: "squat", phase, style: "off" });
        const meshes = wm.snapshot().children;
        const body = meshes.find((m) => m.geometry.userData.continuousBody);
        body.material.side = THREE.DoubleSide;
        body.updateMatrixWorld();
        function checkGap(label, start, end) {
          const delta = end.clone().sub(start);
          const ray = new THREE.Raycaster(
            start,
            delta.clone().normalize(),
            0,
            delta.length(),
          );
          const hits = ray.intersectObject(body, false);
          if (hits.length < 2 || hits.at(-1).distance - hits[0].distance < 0.02)
            throw Error(
              "Fused surfaces in " + character + " at " + phase + ": " + label,
            );
        }
        const { hip, knee, shoulder, elbow } = body.material.uniforms;
        const chest = shoulder.value.clone().setZ(0);
        const side = Math.sign(knee.value.z);
        const thigh = hip.value
          .clone()
          .setZ(side * 0.208)
          .lerp(knee.value, 0.49);
        const ankle = new THREE.Vector3(0, 0.21665, side * 0.255);
        const shaft = meshes.find(
          (m) => m.geometry.type === "CylinderGeometry" && m.scale.y > 3,
        );
        const grip = shaft.position.clone().setZ(side * 0.85);
        const arm = shoulder.value.clone().lerp(elbow.value, 0.58);
        checkGap(
          "abdomen and thigh",
          hip.value.clone().lerp(chest, 0.43),
          thigh,
        );
        checkGap("inner thighs", thigh, thigh.clone().setZ(-thigh.z));
        checkGap("thigh and calf", thigh, knee.value.clone().lerp(ankle, 0.52));
        checkGap("arm and chest", arm, chest.clone().lerp(hip.value, 0.35));
        checkGap("arm and forearm", arm, elbow.value.clone().lerp(grip, 0.6));
        if (character === "sculpted" || character === "kinetic") {
          const up = chest.clone().sub(hip.value).normalize();
          const forward = new THREE.Vector3(up.y, -up.x, 0);
          // The split between the thighs should never cut into the lower abdomen.
          for (const t of [0.28, 0.32, 0.36]) {
            const center = hip.value.clone().lerp(chest, t);
            const ray = new THREE.Raycaster(center, forward, 0, 0.35);
            const hit = ray.intersectObject(body, false)[0];
            if (!hit || hit.distance < 0.18)
              throw Error("Abdominal crease at squat phase " + phase);
          }
        }
      }
      checkSquat("rounded", 1);
      for (const phase of [0.8, 0.9, 0.96, 1])
        for (const character of ["sculpted", "kinetic"])
          checkSquat(character, phase);

      // Measure the skin itself, independent of camera, highlights and handle.
      // Project the forearm onto the plane across the upper arm to find the
      // inside of the curl, then sample three points over the muscle belly.
      function bicepsRadius(character, phase, style = "off") {
        const { hands } = wm.gym("dumbbell", { character, phase, style });
        const body = checkBody(character, "dumbbell", phase);
        body.material.side = THREE.DoubleSide;
        body.updateMatrixWorld();
        const { shoulder, elbow } = body.material.uniforms;
        const hand = hands.find((h) => h.z * elbow.value.z > 0);
        const axis = elbow.value.clone().sub(shoulder.value).normalize();
        const inward = hand
          .clone()
          .sub(elbow.value)
          .projectOnPlane(axis)
          .normalize();
        let sum = 0;
        for (const t of [0.44, 0.52, 0.6]) {
          const p = shoulder.value.clone().lerp(elbow.value, t);
          const ray = new THREE.Raycaster(p, inward, 0, 0.28);
          const hit = ray.intersectObject(body, false)[0];
          if (!hit || hit.distance < 0.09)
            throw Error("Missing upper arm: " + [character, phase, t]);
          sum += hit.distance;
        }
        return sum / 3;
      }
      const extended = bicepsRadius("kinetic", 0);
      const halfway = bicepsRadius("kinetic", 0.5);
      const curled = bicepsRadius("kinetic", 1);
      const baseline =
        bicepsRadius("sculpted", 1) - bicepsRadius("sculpted", 0);
      // Uniformly thickening the arm should not qualify as contraction.
      if (
        !(extended < halfway && halfway < curled) ||
        curled - extended < baseline + 0.004
      )
        throw Error(
          "No biceps deformation: " + [extended, halfway, curled, baseline],
        );
      if (Math.abs(curled - bicepsRadius("kinetic", 1, "fiber")) > 1e-5)
        throw Error("Highlight changed arm shape");
      const athletic = silhouette("athletic", "fiber");
      if (
        athletic !== silhouette("athletic", "off") ||
        athletic === silhouette("classic", "fiber")
      )
        throw Error("v6 character");
      const classic = silhouette("classic", "fiber");
      if (classic !== silhouette("classic", "off"))
        throw Error("Highlight changed silhouette");
      const sport = silhouette("sport", "fiber");
      if (classic === sport || sport !== silhouette(undefined, "fiber"))
        throw Error("Character preset regression");
      if ($("character").value !== "sculpted") throw Error("Default character");
      $("character").value = "sport";
      $("character").dispatchEvent(new Event("input"));
      paint();
      $("character").value = "sculpted";
      $("character").dispatchEvent(new Event("input"));
      if (!dirty) throw Error("Paused character switch");

      // A frozen shot should not change when the next pose rebuilds the hip mesh.
      let frozen, first;
      for (const [motion, highlight] of [
        ["squat", "glutes"],
        ["squat", "inner"],
        ["thrust", "glutes"],
      ]) {
        for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
          wm.actor({ motion, phase, highlight, equipmentVisible: false });
          const hip = wm
            .snapshot()
            .children.find((o) => o.geometry.userData.poseDependent).geometry;
          const coords = hip.attributes.position.array,
            idx = hip.index.array;
          if (!frozen) {
            frozen = coords;
            first = coords.slice();
          }
          if (hip.drawRange.count < 6000) throw Error("Missing pelvic surface");
          for (let i = 0; i < hip.drawRange.count; i += 3) {
            for (let j = 0; j < 3; j++) {
              const a = idx[i + j] * 3,
                b = idx[i + ((j + 1) % 3)] * 3;
              const length = Math.hypot(
                coords[a] - coords[b],
                coords[a + 1] - coords[b + 1],
                coords[a + 2] - coords[b + 2],
              );
              if (!Number.isFinite(length) || length > 0.055)
                throw Error(
                  "Unexpected mesh edge " + [motion, highlight, phase, length],
                );
            }
          }
        }
      }
      if (!first.every((v, i) => v === frozen[i]))
        throw Error("Previous frame mutated");
      for (const tab of $("motion").children) {
        tab.click();
        for (const group of $("groups").children) {
          group.click();
          const colors = [];
          for (const mode of $("style").children) {
            mode.click();
            tick = 0.36;
            paint();
            const data = ctx.getImageData(0, 0, 1080, 1080).data;
            let count = 0;
            for (let i = 0; i < data.length; i += 16)
              if (data[i] > 135 && data[i] > data[i + 2] * 1.8) count++;
            colors.push(count);
          }
          values.push([target, ...colors]);
        }
      }
      $("full").click();
      paint();
      $("near").click();
      $("angle").value = -110;
      $("angle").dispatchEvent(new Event("input"));
      paint();
      $("progress").value = 750;
      $("progress").dispatchEvent(new Event("input"));
      paint();
      let url;
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        url = this.href;
      };
      $("save").click();
      HTMLAnchorElement.prototype.click = click;
      return {
        values,
        angle: $("deg").value,
        tick,
        paused: !playing,
        png: url.startsWith("data:image/png;base64,") && url.length > 10000,
      };
    });
    assert.equal(result.values.length, 10);
    for (const [name, fiber, solid, off] of result.values) {
      assert.ok(
        fiber > off + 40 && solid > off + 40,
        JSON.stringify({ name, fiber, solid, off }),
      );
    }
    assert.equal(result.angle, "-110°");
    assert.equal(result.tick, 0.75);
    assert.ok(result.paused && result.png);
    assert.deepEqual(errors, []);
    console.log("Muscle studio OK, 10 presets x 3 styles, camera, scrub, PNG");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
