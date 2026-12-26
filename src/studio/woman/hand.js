// Surface nets around a soft palm and individually articulated fingers.
// Local coordinates run forward, up the torso, and out from the side.
const handMaterial51 = new T.ShaderMaterial({
  uniforms: {
    neighbours: coverOccluders,
    bone51: { value: new T.Vector4() },
    grip51: { value: 0 },
  },
  side: T.DoubleSide,
  vertexShader:
    "varying vec3 N,worldPoint;void main(){worldPoint=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:
    coverLightGLSL +
    `varying vec3 N;uniform vec4 bone51;uniform float grip51;void main(){
   vec3 n=normalize(N);
   vec3 base=coverLight(n);
   float light=pow(max(0.,dot(n,normalize(vec3(.48,.83,.24)))),2.);
   vec2 toPos=worldPoint.xy-bone51.xy;
   float forwards=dot(toPos,bone51.zw);
   float y=dot(toPos,vec2(-bone51.w,bone51.z));
   float radial=abs(worldPoint.z);
   float edge=pow(1.-abs(n.z),3.);
   float touch=(1.-smoothstep(.18,.316,radial))*smoothstep(.091,.182,forwards);
   base-=(.17+.29*touch+.41*(1.-smoothstep(.40,.492,y))*(1.-touch))*vec3(.59,.605,.64)*edge*(.74+.26*n.y);
   vec3 hand=base*vec3(.91,1.,1.12)+vec3(.017,.023,.045)+light*vec3(.107,.109,.115);
   hand+=vec3(.112,.108,.095)*max(0.,n.y)*smoothstep(.046,.24,forwards);
   hand+=vec3(.054,.046,.036)*smoothstep(.32,.79,n.x)*smoothstep(.025,.24,forwards);
   hand*=1.-.176*touch*grip51;
   float soft=1.-smoothstep(.375,.434,y);
   hand=mix(hand,vec3(.127,.14,.18)+.5*hand,.38*soft);
   gl_FragColor=vec4(max(hand,vec3(.076,.078,.091)),1.);
 }`,
});
const handBuffers51 = {};
function hand51(w, el, s, q, spine, front, reach) {
  handMaterial51.uniforms.bone51.value.set(
    w.x - front.x * (0.021 + 0.014 * q) - spine.x * (0.484 + 0.003 * q),
    w.y - front.y * (0.021 + 0.014 * q) - spine.y * (0.484 + 0.003 * q),
    front.x,
    front.y,
  );
  handMaterial51.uniforms.grip51.value = q;
  const step = 0.0052,
    nx = 91,
    ny = 83,
    nz = 94,
    sl = nx * ny,
    x0 = -0.139,
    y0 = -0.218,
    z0 = -0.337,
    Nmax = 45000;
  let b = handBuffers51[s];
  if (!b) {
    const g = new T.BufferGeometry(),
      pos = new T.BufferAttribute(new Float32Array(3 * Nmax), 3),
      nrm = new T.BufferAttribute(new Float32Array(3 * Nmax), 3),
      ix = new T.BufferAttribute(new Uint32Array(6 * Nmax), 1);
    g.setAttribute("position", pos);
    g.setAttribute("normal", nrm);
    g.setIndex(ix);
    b = handBuffers51[s] = {
      g,
      pos,
      nrm,
      ix,
      F: new Float32Array(sl * nz),
      id: new Int32Array(sl * nz),
      P: new Float32Array(sl * nz),
    };
  }
  const { g, pos, nrm, ix, F, id, P } = b;
  F.fill(1);
  const bl = (a, b, k) =>
    Math.min(a, b) - Math.max(0, k - Math.abs(a - b)) ** 2 / (4 * k);
  // Capsules along a curved axis with continuous taper.
  function line(rows, blend) {
    let xl = nx,
      xh = 0,
      yl = ny,
      yh = 0,
      zl = nz,
      zh = 0;
    P.fill(1);
    const arc = new T.CatmullRomCurve3(
      rows.map((r) => V(...r.slice(0, 3))),
      false,
      "catmullrom",
      0.4,
    );
    const samples = 3 * (rows.length - 1);
    let a = arc.getPoint(0),
      ra = rows[0][3];
    for (let l = 1; l <= samples; l++) {
      const b = arc.getPoint(l / samples),
        i = Math.floor((l - 1) / 3),
        rb = mix(rows[i][3], rows[i + 1][3], l / 3 - i);
      const pad = Math.max(ra, rb) + blend + 0.014;
      const lt = (x, y, start) =>
        Math.max(0, Math.floor((Math.min(x, y) - pad - start) / step));
      const rt = (x, y, start, n) =>
        Math.min(n - 1, Math.ceil((Math.max(x, y) + pad - start) / step));
      const x1 = lt(a.x, b.x, x0),
        x2 = rt(a.x, b.x, x0, nx),
        y1 = lt(a.y, b.y, y0),
        y2 = rt(a.y, b.y, y0, ny),
        z1 = lt(a.z, b.z, z0),
        z2 = rt(a.z, b.z, z0, nz);
      xl = Math.min(xl, x1);
      xh = Math.max(xh, x2);
      yl = Math.min(yl, y1);
      yh = Math.max(yh, y2);
      zl = Math.min(zl, z1);
      zh = Math.max(zh, z2);
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z,
        dr = rb - ra,
        inv = 1 / (dx * dx + dy * dy + dz * dz);
      for (let k = z1; k <= z2; k++)
        for (let j = y1; j <= y2; j++) {
          let z = z0 + k * step - a.z,
            y = y0 + j * step - a.y,
            v = dz * z + dy * y;
          let idx = k * sl + j * nx + x1;
          for (let i = x1; i <= x2; i++, idx++) {
            const x = x0 + i * step - a.x,
              t = Math.min(1, Math.max(0, (v + dx * x) * inv));
            const xx = x - t * dx,
              yy = y - t * dy,
              zz = z - t * dz;
            P[idx] = Math.min(
              P[idx],
              Math.sqrt(xx * xx + yy * yy + zz * zz) - (ra + dr * t),
            );
          }
        }
      a = b;
      ra = rb;
    }
    for (let k = zl; k <= zh; k++)
      for (let j = yl; j <= yh; j++) {
        let t = k * sl + j * nx + xl,
          end = t + xh - xl;
        for (; t <= end; t++) F[t] = bl(F[t], P[t], blend);
      }
  }
  const off = el.clone().sub(w).normalize().multiplyScalar(0.075);
  const loose = 1 - q;
  // Radial and ulnar arc of palm. The heel continues behind the cuff.
  line(
    [
      [off.dot(front), off.dot(spine), s * off.z, 0.053],
      [0.007, 0.002, 0.001, 0.061],
      [0.057, -0.002, -0.008, 0.062],
      [0.099, -0.014, -0.029, 0.047],
      [0.131, -0.028, -0.041, 0.031],
    ],
    0.018,
  );
  line(
    [
      [0.017, -0.013, 0, 0.047],
      [0.067, -0.049, -0.012, 0.046],
      [0.112, -0.064, -0.039, 0.032],
    ],
    0.021,
  );
  const far = s < 0;
  // Thumb folds down and toward the side without extending the silhouette.
  line(
    [
      [0.04, 0.014, -0.002, 0.048],
      [0.085, 0.047 + loose * 0.013, -0.016, 0.047],
      [0.128, 0.065 + loose * 0.035, -0.048, 0.034],
      [0.168, 0.07 + loose * 0.057, -0.115, 0.029],
      [
        0.187 + 0.027 * loose,
        0.039 + loose * 0.093,
        -0.191 + 0.017 * loose,
        0.024,
      ],
    ],
    0.017,
  );
  const joints = [
    [
      [0.118, -0.021, -0.025, 0.027],
      [0.172, -0.035, -0.046, 0.024],
      [0.21, -0.042, -0.096, 0.022],
      [0.217, -0.023, -0.175, 0.02],
    ],
    [
      [0.113, -0.06, -0.022, 0.026],
      [0.167, -0.073, -0.047, 0.024],
      [0.208, -0.08, -0.092, 0.021],
      [0.221, -0.07, -0.168, 0.019],
    ],
    [
      [0.09, -0.08, -0.02, 0.023],
      [0.143, -0.113, -0.044, 0.022],
      [0.186, -0.125, -0.092, 0.019],
      [0.199, -0.109, -0.143, 0.017],
    ],
    [
      [0.063, -0.091, -0.016, 0.02],
      [0.098, -0.141, -0.038, 0.018],
      [0.139, -0.157, -0.073, 0.016],
      [0.161, -0.146, -0.114, 0.015],
    ],
  ];
  for (let digit = 0; digit < 4; digit++) {
    let line4 = joints[digit].map(([x, y, z, r], l) => [
      x + (0.029 * loose * l) / 3,
      y - ((0.051 - 0.008 * digit) * loose * l) / 3,
      z + (0.019 * loose * l) / 3,
      r,
    ]);
    line(
      [[0.045, -0.02 - digit * 0.013, -0.01, 0.033], ...line4],
      digit === 0 ? 0.017 : 0.012,
    );
  }
  const corner = [0, 1, nx, nx + 1, sl, sl + 1, sl + nx, sl + nx + 1],
    steps = [1, nx, sl];
  let n = 0,
    ixn = 0;
  function quad(t, dx, dy, positive) {
    let a = id[t],
      b = id[t - dx],
      c = id[t - dx - dy],
      d = id[t - dy];
    if (positive !== s > 0) {
      let k = b;
      b = d;
      d = k;
    }
    const ar = ix.array;
    ar[ixn++] = a;
    ar[ixn++] = b;
    ar[ixn++] = c;
    ar[ixn++] = a;
    ar[ixn++] = c;
    ar[ixn++] = d;
  }
  for (let k = 1; k < nz - 2; k++)
    for (let j = 1; j < ny - 2; j++)
      for (let i = 1; i < nx - 2; i++) {
        const t = k * sl + j * nx + i,
          neg = F[t] < 0;
        if (Math.abs(F[t]) > 0.016) continue;
        let a = 0,
          u = 0,
          v = 0,
          wz = 0;
        for (let bit = 0; bit < 8; bit++) {
          const idx = t + corner[bit],
            val = F[idx];
          for (let axis = 0; axis < 3; axis++) {
            if ((1 << axis) & bit) continue;
            const val2 = F[idx + steps[axis]];
            if (val < 0 === val2 < 0) continue;
            const f = val / (val - val2);
            a++;
            u += axis === 0 ? f : bit & 1;
            v += axis === 1 ? f : (bit >> 1) & 1;
            wz += axis === 2 ? f : (bit >> 2) & 1;
          }
        }
        if (!a) continue;
        u /= a;
        v /= a;
        wz /= a;
        let dx = 0,
          dy = 0,
          dz = 0;
        for (let bit = 0; bit < 8; bit++) {
          const at = t + corner[bit],
            weight =
              (bit & 1 ? u : 1 - u) *
              (bit & 2 ? v : 1 - v) *
              (bit & 4 ? wz : 1 - wz);
          dx += weight * (F[at + 1] - F[at - 1]);
          dy += weight * (F[at + nx] - F[at - nx]);
          dz += weight * (F[at + sl] - F[at - sl]);
        }
        let x = x0 + step * (i + u),
          y = y0 + step * (j + v),
          z = z0 + step * (k + wz);
        if (far) {
          x *= 0.24;
          dx /= 0.24;
        }
        let inv =
          1 / Math.max(0.000001, Math.sqrt(dx * dx + dy * dy + dz * dz));
        id[t] = n;
        pos.setXYZ(
          n,
          w.x + front.x * x + spine.x * y,
          w.y + front.y * x + spine.y * y,
          w.z + s * z,
        );
        nrm.setXYZ(
          n++,
          (front.x * dx + spine.x * dy) * inv,
          (front.y * dx + spine.y * dy) * inv,
          s * dz * inv,
        );
        if (F[t + 1] < 0 !== neg) quad(t, nx, sl, neg);
        if (F[t + nx] < 0 !== neg) quad(t, sl, 1, neg);
        if (F[t + sl] < 0 !== neg) quad(t, 1, nx, neg);
      }
  if (n >= Nmax || ixn > ix.count)
    throw Error("hand overflow " + n + " / " + ixn);
  // Remove sub-pixel creases at the transition from palm to knuckles.
  const sums = new Float32Array(n * 7);
  const p = pos.array,
    nn = nrm.array,
    ids = ix.array;
  function pair(i, j) {
    for (let k = 0; k < 3; k++) {
      sums[7 * i + k] += p[j * 3 + k];
      sums[7 * i + k + 3] += nn[j * 3 + k];
      sums[7 * j + k] += p[i * 3 + k];
      sums[7 * j + k + 3] += nn[i * 3 + k];
    }
    sums[7 * i + 6]++;
    sums[7 * j + 6]++;
  }
  for (let run = 0; run < 3; run++) {
    sums.fill(0);
    for (let i = 0; i < ixn; i += 6) {
      pair(ids[i], ids[i + 1]);
      pair(ids[i + 1], ids[i + 2]);
    }
    for (let i = 0; i < n; i++) {
      const cnt = sums[7 * i + 6];
      if (!cnt) continue;
      let n2 = 0;
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c;
        p[k] = mix(p[k], sums[7 * i + c] / cnt, 0.45);
        nn[k] = mix(nn[k], sums[7 * i + c + 3] / cnt, 0.635);
        n2 += nn[k] * nn[k];
      }
      const nm = Math.sqrt(n2) || 1;
      for (let c = 0; c < 3; c++) nn[3 * i + c] /= nm;
    }
  }
  pos.needsUpdate = true;
  nrm.needsUpdate = true;
  ix.needsUpdate = true;
  g.setDrawRange(0, ixn);
  g.boundingSphere = new T.Sphere(w.clone(), 0.66);
  obj(g, V(0, 0, 0), 1, 1, 1).material = handMaterial51;
}
