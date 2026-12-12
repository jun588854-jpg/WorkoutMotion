// A single implicit skin joins the shoulder girdle, arms, trunk and legs.
// Each chain sweeps tapered cross sections. Blending happens once between
// chains; increasing the sampling density does not inflate the silhouette.
function createContinuousBody() {
  const cap = 64000;
  const geometry = new T.BufferGeometry();
  const positions = new T.Float32BufferAttribute(new Float32Array(cap * 3), 3);
  const normals = new T.Float32BufferAttribute(new Float32Array(cap * 3), 3);
  // Preserve which surface is on top when two limbs overlap in projection.
  const layers = new T.Float32BufferAttribute(new Float32Array(cap * 3), 3);
  geometry.setAttribute("layers", layers);
  const indices = new T.BufferAttribute(new Uint32Array(cap * 6), 1);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("normal", normals);
  geometry.setIndex(indices);
  geometry.userData.poseDependent = true;
  geometry.userData.continuousBody = true;
  studioMeshes.add(geometry);
  const uniforms = {
    ...muscleUniforms(),
    neighbours: coverOccluders,
    hip: { value: V() },
    up: { value: V() },
    back: { value: V() },
    knee: { value: V() },
    shoulder: { value: V() },
    elbow: { value: V() },
    armTarget: { value: V() },
    roundedHip: { value: 0 },
    zone: { value: 5 },
    detail: { value: 1 },
    armGlow: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `attribute vec3 layers;
      varying vec3 layer;
      varying vec3 worldPoint,N,localEye,localNormal;
      void main(){
        layer=layers;
        worldPoint=position;
        N=normalMatrix*normal;
        localNormal=normal;
        vec3 viewRay = isOrthographic ? vec3(0.,0.,1.) : -(modelViewMatrix*vec4(position,1.)).xyz;
        localEye=viewRay*normalMatrix;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:
      coverLightGLSL +
      muscleVolumeGLSL +
      `
 varying vec3 N,localEye,localNormal;uniform vec3 hip,up,back,knee,shoulder,elbow,armTarget;
 uniform float roundedHip,zone,detail,armGlow;
 void main(){
  vec3 n=normalize(N),normalWorld=normalize((vec4(n,0.)*viewMatrix).xyz),p=worldPoint;
  p.z=abs(p.z);normalWorld.z*=sign(worldPoint.z);
  if (bellyCount > 0) {
    vec3 eye=normalize(localEye);
    normalWorld=normalize(localNormal);
    normalWorld.z*=sign(worldPoint.z);
    eye.z*=sign(worldPoint.z);
    gl_FragColor=vec4(insideMuscles(p,normalWorld,eye,coverLight(n)),1.);
    return;
  }
  vec3 q=p-hip;float u=dot(q,up),b=dot(q,back),side=p.z;
  // Open fibres run from the upper, outer hip towards the thigh insertion.
  // Their ends dissolve across the surface, leaving the lower edge untraced.
  float mask=(1.-smoothstep(.63,1.,pow((u+.035)/.289,2.)+pow((side-.222)/.29,2.)))
    *smoothstep(-.079,.147,b+.42*(side-.17))*smoothstep(.008,.093,side);
  float phase=(b+1.56*u*u+.25*(side-.22)+.43*u*(side-.21))*102.;
  mask*=1.-smoothstep(.30,.42,b);
  if(roundedHip>.5){
    float radial=length(vec2(b+.125,(u+.012)*1.06));
    phase=(radial+.15*(side-.22))*133.;
    mask=smoothstep(.12,.30,radial)*(1.-smoothstep(.20,.33,abs(u+.012)))*smoothstep(-.04,.15,b+.31*(side-.16))*smoothstep(.018,.105,side)*(1.-smoothstep(.38,.51,b));
    if(roundedHip>1.5){
      // Curve around the outer hip without a vertical stripe on the sacrum.
      phase=(radial+.078*(side-.22)+.49*(side-.22)*(side-.22))*126.;
      mask*=smoothstep(.018,.112,side)*(1.-smoothstep(.11,.31,u));
    }
  }
  if(zone>1.)mask=0.;
  vec3 axis=normalize(knee-(roundedHip>2.5?thighRoot:hip)),foot=p-(roundedHip>2.5?thighRoot:vec3(hip.xy,.21));float along=dot(foot,axis);
  vec3 front=normalize(vec3(-axis.y,axis.x,0.));
  vec3 dir=zone==3.?vec3(0.,0.,-1.):zone==4.?-front:front;
  float leg=(1.-smoothstep(.54,1.,pow((along-.51)/.48,2.)+(1.-dot(dir,normalWorld))*1.36))
      *(1.-smoothstep(.23,.34,length(foot-axis*along)));
  if(zone>=1.&&zone<=4.&&leg>mask){mask=leg;phase=dot(normalWorld,cross(axis,dir))*19.+along*2.;}
  vec3 arm=normalize(elbow-shoulder),ap=p-shoulder;float d=dot(ap,arm);
  float armMask=armGlow*(1.-smoothstep(.6,1.,pow((d-.365)/.34,2.)+(1.-dot(armTarget,normalWorld))*1.3))
      *(1.-smoothstep(.185,.25,length(ap-arm*d)));
  if(armMask>mask){mask=armMask;phase=dot(normalWorld,cross(arm,armTarget))*19.+d*3.;}
  float line=pow(.5+.5*cos(phase),5.)*(1.-smoothstep(.9,3.,fwidth(phase)));
  vec3 base=coverLight(n),gold=vec3(.46,.137,.021)+line*detail*vec3(.89,.67,.29);
  gl_FragColor=vec4(base+mask*gold,1.);
 }`,
  });
  M.push(material);
  let field = new Float32Array(),
    part = new Float32Array(),
    owners = new Uint8Array(),
    ids = new Int32Array(),
    last = "";
  const edges = [];
  for (let axis = 0; axis < 3; axis++)
    for (let j = 0; j < 8; j++) if (!(j & (1 << axis))) edges.push([axis, j]);
  const sample = (p, r, w = r) => ({ p, r, w });
  // Average only along the four borders of each surface-net quad. Its
  // triangulation diagonal would otherwise pull the silhouette to one side.
  // Points facing one another across a fold never share a border.
  let sums;
  function softenSurface(count, nidx) {
    if (!sums) sums = new Float32Array(cap * 7);
    const p = positions.array,
      n = normals.array,
      idx = indices.array;
    function accumulate(i, j) {
      const dest = i * 7,
        src = j * 3;
      sums[dest] += p[src];
      sums[dest + 1] += p[src + 1];
      sums[dest + 2] += p[src + 2];
      sums[dest + 3] += n[src];
      sums[dest + 4] += n[src + 1];
      sums[dest + 5] += n[src + 2];
      sums[dest + 6]++;
    }
    for (let pass = 0; pass < 2; pass++) {
      sums.fill(0, 0, count * 7);
      for (let i = 0; i < nidx; i += 6) {
        // Each edge occurs once in each direction on the closed surface.
        accumulate(idx[i], idx[i + 1]);
        accumulate(idx[i + 1], idx[i + 2]);
        accumulate(idx[i + 2], idx[i + 5]);
        accumulate(idx[i + 5], idx[i]);
      }
      for (let i = 0; i < count; i++) {
        const offset = i * 7,
          v = i * 3,
          degree = sums[offset + 6];
        if (!degree) continue;
        for (let axis = 0; axis < 3; axis++) {
          p[v + axis] = mix(p[v + axis], sums[offset + axis] / degree, 0.34);
          n[v + axis] = mix(
            n[v + axis],
            sums[offset + 3 + axis] / degree,
            0.62,
          );
        }
        const length = Math.sqrt(n[v] ** 2 + n[v + 1] ** 2 + n[v + 2] ** 2);
        if (length > 1e-6) {
          n[v] /= length;
          n[v + 1] /= length;
          n[v + 2] /= length;
        }
      }
    }
  }
  function smoothMin(a, b, k) {
    const d = Math.max(k - Math.abs(a - b), 0);
    return Math.min(a, b) - (d * d) / (4 * k);
  }
  function shape({ H, D, K, A, b, k, a, d, el, hand, head }, zone, band) {
    const step = kineticMale ? 0.028 : 0.032;
    const key =
      String(kineticMale) +
      String(roundedMale) +
      String(sculptedMale) +
      [H, D, b, k, a, d, el, hand, head]
        .map((p) => p.toArray().join(","))
        .join("/");
    const spine = D.clone().sub(H).normalize(),
      front = V(spine.y, -spine.x, 0);
    const fem = k.clone().sub(b).normalize(),
      femFront = V(-fem.y, fem.x, 0).normalize();
    const bisector = spine.clone().sub(fem).normalize();
    bisector.z = 0;
    bisector.normalize();
    const rear = V(-bisector.y, bisector.x, 0);
    const pose = { H, D, b, k, a, d, el, hand };
    const anatomy = kineticMale
      ? kineticAnatomy(pose, spine, front, bisector, rear)
      : null;
    updateMuscles(uniforms, anatomy, pose, zone, band, bisector, rear);
    uniforms.thighRoot.value.copy(b);
    uniforms.roundedHip.value = kineticMale
      ? 3
      : sculptedMale
        ? 2
        : roundedMale
          ? 1
          : 0;
    uniforms.hip.value.copy(H);
    uniforms.up.value.copy(bisector);
    uniforms.back.value.copy(rear);
    uniforms.knee.value.copy(k);
    uniforms.shoulder.value.copy(d);
    uniforms.elbow.value.copy(el);
    uniforms.zone.value = muscleStyle === "off" ? 5 : zone;
    uniforms.detail.value = muscleStyle === "fiber" ? 1 : 0;
    uniforms.armGlow.value = band && muscleStyle !== "off" ? 1 : 0;
    if (band)
      uniforms.armTarget.value
        .copy(anatomy ? anatomy.inside : band.normal)
        .normalize()
        .multiplyScalar(anatomy && band.extensor ? -1 : 1);
    if (key !== last) {
      const lerp = (x, y, t) => x.clone().lerp(y, t);
      const spinePoint = (t, shift = 0) =>
        lerp(H, D, t).addScaledVector(front, shift);
      const thigh = (t, shift = 0) =>
        lerp(b, k, t).addScaledVector(femFront, shift);
      const calf = (t) => lerp(k, a, t),
        upper = (t) => lerp(d, el, t),
        lower = (t) => lerp(el, hand, t);
      const trunk = [
        sample(spinePoint(0.035), 0.195, 0.251),
        sample(spinePoint(0.235), 0.226, 0.301),
        sample(spinePoint(0.4), 0.23, 0.314),
        sample(spinePoint(0.57), 0.251, 0.372),
        sample(spinePoint(0.76, 0.012), 0.295, 0.442),
        sample(spinePoint(0.85, 0.012), 0.272, 0.444),
        sample(spinePoint(0.96, -0.019), 0.226, 0.389),
        sample(spinePoint(1.07, -0.012), 0.14, 0.151),
        sample(lerp(D, head, 0.7), 0.119, 0.133),
      ];
      const arm = [
        sample(lerp(D, d, 0.3).addScaledVector(spine, 0.085), 0.152, 0.148),
        sample(lerp(D, d, 0.65).addScaledVector(spine, 0.034), 0.166, 0.161),
        sample(upper(0.045), 0.184, 0.178),
        sample(upper(0.23), 0.169, 0.159),
        sample(upper(0.51), 0.153, 0.138),
        sample(upper(0.76), 0.119, 0.12),
        sample(el, 0.109, 0.109),
        sample(lower(0.24), 0.132, 0.121),
        sample(lower(0.49), 0.112, 0.109),
        sample(lower(0.77), 0.081, 0.086),
        sample(hand, 0.069, 0.078),
      ];
      if (sculptedMale) {
        // Separate the shoulder cap and biceps with a shallow taper.
        const humerus = el.clone().sub(d).normalize();
        const curl = kineticMale
          ? 0
          : cl((1 - humerus.dot(hand.clone().sub(el).normalize())) / 2);
        const bulge = V(-humerus.y, humerus.x, 0).normalize();
        arm.splice(
          1,
          5,
          sample(lerp(D, d, 0.61).addScaledVector(spine, 0.028), 0.162, 0.167),
          sample(upper(0.04), 0.199, 0.19),
          sample(upper(0.178), 0.188, 0.174),
          sample(upper(0.325), 0.149, 0.142),
          sample(
            upper(0.51).addScaledVector(bulge, 0.011 * curl),
            0.152 + 0.017 * curl,
            0.143,
          ),
          sample(upper(0.79), 0.121, 0.119),
        );
      }
      // The glute is the rear of the load-bearing leg, continuous with the
      // lumbar slope above and hamstrings below, rather than a separate solid.
      const leg = [
        sample(spinePoint(0.27, -0.061).setZ(0.152), 0.144, 0.147),
        sample(spinePoint(0.155, -0.095).setZ(0.164), 0.173, 0.169),
        sample(b.clone().addScaledVector(rear, 0.1), 0.197, 0.187),
        sample(thigh(0.18, -0.051), 0.216, 0.2),
        sample(thigh(0.38, -0.01), 0.23, 0.205),
        sample(thigh(0.6, 0.001), 0.212, 0.182),
        sample(thigh(0.83, 0.012), 0.16, 0.153),
        sample(k, 0.15, 0.144),
        sample(calf(0.19), 0.147, 0.142),
        sample(calf(0.36), 0.163, 0.152),
        sample(calf(0.56), 0.145, 0.136),
        sample(calf(0.77), 0.109, 0.108),
        sample(a, 0.096, 0.099),
      ];
      if (roundedMale) {
        // Fill the lower posterior arc across several sections. Its lateral
        // width follows the femur while its depth increases in hip flexion.
        const load = cl((1 + spine.dot(fem)) * 0.64);
        leg.splice(
          0,
          6,
          sample(spinePoint(0.3, -0.075).setZ(0.15), 0.166, 0.156),
          sample(
            spinePoint(0.168, -0.116).setZ(0.164),
            0.201 + 0.012 * load,
            0.182,
          ),
          sample(
            b
              .clone()
              .addScaledVector(rear, 0.088)
              .addScaledVector(spine, 0.023),
            0.222 + 0.025 * load,
            0.209,
          ),
          sample(thigh(0.105, -0.074), 0.23 + 0.018 * load, 0.218),
          sample(thigh(0.267, -0.056), 0.236 + 0.013 * load, 0.214),
          sample(thigh(0.45, -0.022), 0.231, 0.204),
          sample(thigh(0.6, 0.002), 0.205, 0.182),
        );
      }
      const all = [...trunk, ...leg, ...arm];
      const low = V(),
        high = V();
      for (const axis of ["x", "y", "z"]) {
        low[axis] =
          Math.floor(
            Math.min(
              ...all.map(({ p, r, w }) => p[axis] - Math.max(r, w) - 0.15),
            ) / step,
          ) * step;
        high[axis] =
          Math.ceil(
            Math.max(
              ...all.map(({ p, r, w }) => p[axis] + Math.max(r, w) + 0.15),
            ) / step,
          ) * step;
      }
      low.z = -high.z;
      const nx = Math.round((high.x - low.x) / step) + 1,
        ny = Math.round((high.y - low.y) / step) + 1,
        nz = Math.round((high.z - low.z) / step) + 1;
      const slab = nx * ny,
        total = slab * nz,
        mid = (nz - 1) / 2;
      if (field.length < total) {
        field = new Float32Array(total);
        part = new Float32Array(total);
        owners = new Uint8Array(total);
        ids = new Int32Array(total);
      }
      field.fill(2, 0, total);
      const torsoLength = H.distanceTo(D);
      function chain(
        nodes,
        blend,
        mirror,
        joint = null,
        attach = 0,
        transition = 0.09,
        axis = null,
      ) {
        const curve = new T.CatmullRomCurve3(
          nodes.map((n) => n.p),
          false,
          "catmullrom",
          0.35,
        );
        const radii = new T.CatmullRomCurve3(
          nodes.map((n, i) => V(n.r, i, n.w)),
          false,
          "catmullrom",
          0.35,
        );
        const rows = curve.getPoints(2 * (nodes.length - 1)).map((p, i) => {
          const r = radii.getPoint(i / (2 * (nodes.length - 1)));
          return sample(p, r.x, r.z);
        });
        part.fill(2, mid * slab, total);
        for (let i = 1; i < rows.length; i++) {
          const aa = rows[i - 1],
            bb = rows[i],
            zscale = (aa.r + bb.r) / (aa.w + bb.w);
          const P = aa.p,
            Q = bb.p,
            dx = Q.x - P.x,
            dy = Q.y - P.y,
            dz = (Q.z - P.z) * zscale;
          const L = Math.hypot(dx, dy, dz),
            slope = Math.max(-0.97, Math.min(0.97, (bb.r - aa.r) / L)),
            adj = slope / Math.sqrt(1 - slope * slope);
          const pad = Math.max(aa.r, aa.w, bb.r, bb.w) + blend + 0.055;
          const lo = (axis) =>
            Math.max(
              1,
              Math.floor((Math.min(P[axis], Q[axis]) - pad - low[axis]) / step),
            );
          const hi = (axis, lim) =>
            Math.min(
              lim - 2,
              Math.ceil((Math.max(P[axis], Q[axis]) + pad - low[axis]) / step),
            );
          const xmin = lo("x"),
            xmax = hi("x", nx),
            ymin = lo("y"),
            ymax = hi("y", ny),
            zmax = hi("z", nz);
          for (let iz = Math.max(mid, lo("z")); iz <= zmax; iz++) {
            const zz = (low.z + step * iz - P.z) * zscale;
            for (let iy = ymin; iy <= ymax; iy++) {
              const yy = low.y + step * iy - P.y,
                base = iz * slab + iy * nx;
              for (let ix = xmin; ix <= xmax; ix++) {
                const xx = low.x + step * ix - P.x,
                  along = (xx * dx + yy * dy + zz * dz) / L;
                const perp = Math.sqrt(
                  Math.max(0, xx * xx + yy * yy + zz * zz - along * along),
                );
                const t = Math.max(0, Math.min(1, (along + perp * adj) / L));
                const ex = xx - t * dx,
                  ey = yy - t * dy,
                  ez = zz - t * dz;
                const sd =
                  Math.sqrt(ex * ex + ey * ey + ez * ez) - mix(aa.r, bb.r, t);
                if (sd < part[base + ix]) part[base + ix] = sd;
              }
            }
          }
        }
        const relief =
          anatomy &&
          (!mirror
            ? anatomy.trunk
            : mirror === "leg"
              ? joint === b
                ? anatomy.upperLeg
                : anatomy.lowerLeg
              : joint === d
                ? anatomy.arm
                : anatomy.forearm);
        const owner = !mirror ? 3 : joint === b ? 1 : joint === d ? 2 : 0;
        // Both sides share a lattice plane. Soften the central cleft only
        // close to the midline and leave the two weight-bearing legs distinct.
        for (let z = mid; z < nz; z++)
          for (let j = 0; j < slab; j++) {
            const q = z * slab + j;
            let s = part[q];
            if (relief && Math.abs(s) < 0.13) {
              const fade = cl((0.13 - Math.abs(s)) / 0.05);
              s -=
                fade *
                relief(
                  low.x + (j % nx) * step,
                  low.y + Math.floor(j / nx) * step,
                  low.z + z * step,
                );
            }
            if (mirror === "leg" && z - mid < 4)
              s -=
                0.017 *
                Math.exp(-((z - mid) ** 2) * 0.72) *
                Math.max(0, 1 - Math.abs(s) * 8);
            const prev = field[q];
            let result = smoothMin(prev, s, blend);
            if (
              joint &&
              s < 0.17 &&
              (prev < 0.17 || (mirror === "leg" && z - mid < 3))
            ) {
              const X = low.x + (j % nx) * step,
                Y = low.y + Math.floor(j / nx) * step,
                Z = low.z + z * step;
              const dist =
                (X - joint.x) * axis.x +
                (Y - joint.y) * axis.y +
                (Z - joint.z) * axis.z;
              // When the trunk folds over the legs, projection on the femur
              // alone also selects the lumbar surface. Limit separation to
              // the thigh side of the bisector through the hip.
              let progress = dist;
              if (sculptedMale && joint === b) {
                const height = (X - H.x) * bisector.x + (Y - H.y) * bisector.y;
                progress = Math.min(dist, attach + 0.164 - 1.5 * height);
              }
              const t = cl((progress - attach) / transition),
                release = t * t * (3 - 2 * t);
              // Outside the anatomical attachment, preserve an air gap on
              // the bisector of two touching surfaces, even at maximum flexion.
              if (sculptedMale && mirror === "leg" && z - mid < 3) {
                // Only trim the leg. A midline cut through the combined field
                // would score the abdomen when the knees approach the chest.
                s = Math.max(s, mix(-0.22, 0.026 - Z, release));
                result = smoothMin(prev, s, blend);
              }
              const gap = 0.038 - 0.48 * Math.abs(prev - s);
              const free = Math.max(Math.min(prev, s), gap);
              result = mix(result, free, release);
              if (!sculptedMale && mirror === "leg" && z - mid < 3)
                result = Math.max(result, mix(-0.22, 0.024 - Z, release));
            }
            if (kineticMale && (!mirror || s < prev)) {
              owners[q] = owner;
              owners[(nz - 1 - z) * slab + j] = owner;
            }
            field[q] = result;
            field[(nz - 1 - z) * slab + j] = field[q];
          }
      }
      chain(trunk, 0.085, false);
      // Add shallow paired pectoral planes and a tapered hollow between the
      // shoulder blades directly to the trunk field before the arms blend in.
      if (!kineticMale)
        for (let z = mid; z < nz; z++)
          for (let y = 1; y < ny - 1; y++)
            for (let x = 1; x < nx - 1; x++) {
              const q = x + y * nx + z * slab;
              if (Math.abs(field[q]) > 0.09) continue;
              const X = low.x + x * step - H.x,
                Y = low.y + y * step - H.y,
                Z = low.z + z * step;
              const t = (X * spine.x + Y * spine.y) / torsoLength,
                f = X * front.x + Y * front.y;
              if (t < 0.43 || t > 1.1) continue;
              const gauss = (d, r) => Math.exp((-d * d) / (r * r));
              const pec =
                0.038 *
                  gauss(t - 0.78 - 0.08 * Z, 0.12) *
                  gauss(Z - 0.214, 0.18) -
                0.012 * gauss(t - 0.665, 0.04) * gauss(Z - 0.22, 0.17);
              const scap =
                0.024 * gauss(t - 0.79, 0.17) * gauss(Z - 0.238, 0.13) -
                0.015 * gauss(Z, 0.065) * gauss(t - 0.78, 0.22);
              field[q] -= (f > 0 ? pec : scap) * cl(Math.abs(f) / 0.2);
              field[x + y * nx + (nz - 1 - z) * slab] = field[q];
            }
      if (roundedMale) {
        const kneeIndex = leg.findIndex((n) => n.p === k);
        const elbowIndex = arm.findIndex((n) => n.p === el);
        chain(leg.slice(0, kneeIndex + 1), 0.145, "leg", b, 0.205, 0.12, fem);
        chain(
          leg.slice(kneeIndex),
          0.062,
          "leg",
          k,
          0.225,
          0.095,
          a.clone().sub(k).normalize(),
        );
        chain(
          arm.slice(0, elbowIndex + 1),
          0.115,
          "arm",
          d,
          0.22,
          0.1,
          el.clone().sub(d).normalize(),
        );
        chain(
          arm.slice(elbowIndex),
          0.055,
          "arm",
          el,
          0.19,
          0.09,
          hand.clone().sub(el).normalize(),
        );
      } else {
        chain(leg, 0.139, "leg");
        chain(arm, 0.103, "arm");
      }
      const stride = [1, nx, slab],
        corner = [0, 1, nx, nx + 1, slab, slab + 1, slab + nx, slab + nx + 1];
      let count = 0,
        nidx = 0;
      function face(i, a, b, out) {
        let v = ids[i],
          r = ids[i - a],
          s = ids[i - a - b],
          t = ids[i - b];
        const arr = indices.array;
        arr[nidx++] = v;
        arr[nidx++] = out ? r : t;
        arr[nidx++] = s;
        arr[nidx++] = v;
        arr[nidx++] = s;
        arr[nidx++] = out ? t : r;
      }
      for (let z = 1; z < nz - 2; z++)
        for (let y = 1; y < ny - 2; y++)
          for (let x = 1; x < nx - 2; x++) {
            const i = x + y * nx + z * slab,
              sign = field[i] < 0;
            let mixed = false;
            for (let c = 1; c < 8; c++)
              if (field[i + corner[c]] < 0 !== sign) {
                mixed = true;
                break;
              }
            if (!mixed) continue;
            let sx = 0,
              sy = 0,
              sz = 0,
              n = 0;
            for (const [axis, bits] of edges) {
              const q = i + corner[bits],
                l = field[q],
                r = field[q + stride[axis]];
              if (l < 0 === r < 0) continue;
              const t = l / (l - r);
              sx += axis === 0 ? t : bits & 1;
              sy += axis === 1 ? t : (bits >> 1) & 1;
              sz += axis === 2 ? t : bits >> 2;
              n++;
            }
            sx /= n;
            sy /= n;
            sz /= n;
            ids[i] = count;
            positions.setXYZ(
              count,
              low.x + (x + sx) * step,
              low.y + (y + sy) * step,
              low.z + (z + sz) * step,
            );
            let legWeight = 0,
              armWeight = 0,
              backWeight = 0;
            let dx = 0,
              dy = 0,
              dz = 0;
            for (let b = 0; b < 8; b++) {
              const q = i + corner[b],
                w =
                  (b & 1 ? sx : 1 - sx) *
                  (b & 2 ? sy : 1 - sy) *
                  (b & 4 ? sz : 1 - sz);
              if (kineticMale) {
                if (owners[q] === 1) legWeight += w;
                if (owners[q] === 2) armWeight += w;
                if (owners[q] === 3) backWeight += w;
              }
              dx += w * (field[q + 1] - field[q - 1]);
              dy += w * (field[q + nx] - field[q - nx]);
              dz += w * (field[q + slab] - field[q - slab]);
            }
            const inv = 1 / Math.max(1e-7, Math.hypot(dx, dy, dz));
            layers.setXYZ(count, legWeight, armWeight, backWeight);
            normals.setXYZ(count++, dx * inv, dy * inv, dz * inv);
            if (field[i + 1] < 0 !== sign) face(i, nx, slab, sign);
            if (field[i + nx] < 0 !== sign) face(i, slab, 1, sign);
            if (field[i + slab] < 0 !== sign) face(i, 1, nx, sign);
          }
      if (count >= cap || nidx > indices.count)
        throw Error("Body surface capacity");
      if (sculptedMale) softenSurface(count, nidx);
      geometry.setDrawRange(0, nidx);
      for (const a of [positions, normals, layers, indices])
        a.needsUpdate = true;
      geometry.boundingSphere = new T.Sphere(
        lerp(low, high, 0.5),
        low.distanceTo(high) * 0.5,
      );
      last = key;
    }
    obj(geometry, V(), 1, 1, 1).material = material;
  }
  return shape;
}
const continuousBody = createContinuousBody();
