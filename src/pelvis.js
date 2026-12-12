// One continuous surface for waist, pelvis and both thigh roots.
// Local +Y bisects the trunk and reversed femur. -X faces the back.
// A regular surface net keeps the central fold and the leg openings continuous.
function createPelvis() {
  const step = 0.019,
    n = 69,
    slice = n * n,
    mid = (n - 1) / 2,
    size = n * slice;
  const field = new Float32Array(size),
    ids = new Int32Array(size);
  const mesh = new T.BufferGeometry(),
    cap = 24576;
  const pos = new T.BufferAttribute(new Float32Array(cap * 3), 3);
  const norm = new T.BufferAttribute(new Float32Array(cap * 3), 3);
  const triangles = new T.BufferAttribute(new Uint32Array(cap * 6), 1);
  mesh.setAttribute("position", pos);
  mesh.setAttribute("normal", norm);
  mesh.setIndex(triangles);
  mesh.boundingSphere = new T.Sphere(V(), 1.2);
  mesh.userData.poseDependent = true;
  studioMeshes.add(mesh);
  const material = new T.ShaderMaterial({
    uniforms: {
      classic: { value: 0 },
      neighbours: coverOccluders,
      enabled: { value: 1 },
      fiber: { value: 1 },
      bend: { value: 0 },
    },
    vertexShader: `varying vec3 worldPoint,N,P;
 void main(){worldPoint=(modelMatrix*vec4(position,1.)).xyz;P=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      charcoalGLSL +
      coverLightGLSL +
      `uniform float classic;varying vec3 N,P;uniform float enabled,fiber,bend;
 void main(){
   vec3 n=normalize(N);
   float rim=pow(max(0.,1.-abs(n.z)),2.4);
   float l=max(0.,dot(n,normalize(vec3(-.52,.84,.45))));
   vec3 graphite=vec3(.103,.113,.142)+vec3(.25,.27,.32)*l*l+vec3(.54,.60,.71)*rim*(.69+.31*n.y)+vec3(.22,.17,.105)*pow(max(0.,dot(n,normalize(vec3(.88,.48,.11)))),4.);
   float side=abs(P.z),back=-P.x,t=(P.y-.018*bend)/(1.+.21*bend);
   float seam=smoothstep(.001,.023,side);
   // A broad, curved origin tapers down and out towards the femur.
   float spread=side+.12*(.29-back);
   float gap=.004+.048*smoothstep(.08,.255,abs(t));
   float w=(spread-.216+.065*t)/.277;
   float v=(t+.45*spread+.38*spread*spread-.062)/(1.-.45*spread);
   float arc=(t+.22*(spread-.228)-.008)/.225;
   float outline=arc*arc+w*w*.75;
   float mask=(1.-smoothstep(.85,1.10,outline))*smoothstep(gap,gap+.024,side);
   mask*=smoothstep(.008,.057,back+.38*(side-.23)-.15*abs(t));
   float phase=v*119.+.48*sin(v*37.+spread*6.);
   float line=pow(.5+.5*cos(phase),5.)*(1.-smoothstep(.55,2.8,fwidth(phase)));
   float fine=pow(.5+.5*cos(phase*3.+sin(v*33.)),3.)*(1.-smoothstep(.25,1.,fwidth(phase)));
   float soft=.21+.4*l+.135*(1.-bend)+.18*n.z;
   vec3 gold=mix(vec3(.48,.084,.018),vec3(1.,.505,.063),soft);
   gold+=vec3(.27,.20,.095)*l*l+.26*rim;
   gold+=fiber*(vec3(.46,.34,.166)*line+.107*fine-.055*cos(phase*2.));
   gold*=(.77+.23*seam)*(1.-.24*smoothstep(.39,1.,outline));

   if(classic>.5){
     graphite=classic>1.5?coverLight(n):charcoal(n);
     float radius=back+1.45*t*t+.05*(side-.20);if(classic>1.5)radius=back+2.34*t*t+.16*(side-.2);
     float a=radius*(classic>1.5?115.:152.);
     float ridge=pow(.5+.5*cos(a),9.)*(1.-smoothstep(1.,3.5,fwidth(a)));
     float aura=pow(.5+.5*cos(a),1.75);
     float wrap=smoothstep(-.064,.103,back+.32*(side-.22))*(1.-smoothstep(.14,.295,abs(t)));
     if(classic>1.5)wrap=smoothstep(-.084,.132,back+.29*(side-.22))*(1.-smoothstep(.12,.308,abs(t)));mask=wrap*smoothstep(.002,.045,side);
     gold=graphite+vec3(.64,.215,.029)*(.85+.15*bend)+fiber*(vec3(.38,.153,.037)*aura+vec3(.78,.64,.34)*ridge);
   }
   gl_FragColor=vec4(mix(graphite,gold,enabled*mask),1.);
 }`,
  });
  const id = M.push(material) - 1,
    offset = [1, n, slice],
    edges = [];
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 8; b++)
      if (!(b & (1 << a)))
        edges.push([a, b, (b & 1) + ((b >> 1) & 1) * n + (b >> 2) * slice]);
  function joinField(a, b, w) {
    const v = Math.max(w - Math.abs(a - b), 0);
    return Math.min(a, b) - (v * v) / (4 * w);
  }
  function rebuild(sinHalf, cosHalf, spread, stance, bend) {
    // Evaluate one side, then reflect it. Blend the glute with the waist
    // broadly, but keep the transition under the seat tighter.
    const rad = figureMale
        ? 0.219 - 0.023 * bend
        : athleticMale
          ? 0.178 - 0.032 * bend
          : 0.191 - 0.045 * bend,
      len = figureMale ? 0.284 + 0.046 * bend : 0.255 + 0.043 * bend;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = (i - mid) * step,
          y = (j - mid) * step;
        const top = x * sinHalf + y * cosHalf,
          down = x * sinHalf - y * cosHalf;
        const wa = x * cosHalf - y * sinHalf,
          th = x * cosHalf + y * sinHalf;
        const waistSq =
          (wa / 0.235) ** 2 +
          (Math.max(0, top - 0.235, -top + 0.105) / 0.327) ** 2;
        const coreSq = ((x + 0.009) / 0.228) ** 2 + ((y - 0.034) / 0.249) ** 2;
        const seatSq =
          ((x + 0.111 - 0.038 * bend) / rad) ** 2 +
          ((y + 0.002 - 0.018 * bend) / len) ** 2;
        const midZ =
          (athleticMale ? 0.17 : 0.184) - 0.056 * y + (stance - 0.226) * 0.4;
        const legSq = th * th + Math.max(0, down - 0.293, -down) ** 2,
          legZ = stance + spread * Math.max(0, down);
        const base = i + j * n + mid * slice;
        for (let k = 0; k <= mid; k++) {
          const z = k * step;
          const core =
            (Math.sqrt(coreSq + (z / (athleticMale ? 0.353 : 0.376)) ** 2) -
              1) *
            0.237;
          const waist =
            (Math.sqrt(waistSq + (z / (athleticMale ? 0.337 : 0.309)) ** 2) -
              1) *
            0.246;
          const thigh =
            Math.sqrt(legSq + (z - legZ) ** 2) - (athleticMale ? 0.202 : 0.215);
          const seat =
            (Math.sqrt(
              seatSq + ((z - midZ) / (athleticMale ? 0.202 : 0.211)) ** 2,
            ) -
              1) *
            0.206;
          const other =
            (Math.sqrt(
              seatSq + ((z + midZ) / (athleticMale ? 0.202 : 0.211)) ** 2,
            ) -
              1) *
            0.206;
          let d = joinField(core, waist, athleticMale ? 0.16 : 0.105);
          d = joinField(d, thigh, athleticMale ? 0.146 : 0.123);
          d = joinField(
            d,
            joinField(seat, other, figureMale ? 0.094 : 0.068),
            0.103,
          );
          field[base + k * slice] = field[base - k * slice] = d;
        }
      }
    let count = 0,
      idx = 0;
    function quad(i, a, b, out) {
      const v = ids[i],
        r = ids[i - a],
        s = ids[i - a - b],
        t = ids[i - b];
      const ar = triangles.array;
      ar[idx++] = v;
      ar[idx++] = out ? r : t;
      ar[idx++] = s;
      ar[idx++] = v;
      ar[idx++] = s;
      ar[idx++] = out ? t : r;
    }
    for (let z = 1; z < n - 2; z++)
      for (let y = 1; y < n - 2; y++)
        for (let x = 1; x < n - 2; x++) {
          const i = x + y * n + z * slice;
          const a = field[i],
            b = field[i + 1],
            c = field[i + n],
            d = field[i + n + 1],
            e = field[i + slice],
            f = field[i + slice + 1],
            g = field[i + slice + n],
            h = field[i + slice + n + 1];
          if (
            Math.min(a, b, c, d, e, f, g, h) >= 0 ||
            Math.max(a, b, c, d, e, f, g, h) < 0
          )
            continue;
          let xx = 0,
            yy = 0,
            zz = 0,
            total = 0;
          for (let q = 0; q < 12; q++) {
            const edge = edges[q],
              ax = edge[0],
              bits = edge[1],
              v = i + edge[2],
              l = field[v],
              r = field[v + offset[ax]];
            if (l < 0 === r < 0) continue;
            const t = l / (l - r);
            xx += ax === 0 ? t : bits & 1;
            yy += ax === 1 ? t : (bits >> 1) & 1;
            zz += ax === 2 ? t : bits >> 2;
            total++;
          }
          ids[i] = count;
          pos.setXYZ(
            count,
            (x + xx / total - mid) * step,
            (y + yy / total - mid) * step,
            (z + zz / total - mid) * step,
          );
          let dx = 0,
            dy = 0,
            dz = 0;
          // Interpolate central differences at the actual vertex, not the cell centre.
          const fx = xx / total,
            fy = yy / total,
            fz = zz / total;
          for (let v = 0; v < 8; v++) {
            const q = i + (v & 1) + ((v >> 1) & 1) * n + (v >> 2) * slice;
            const weight =
              (v & 1 ? fx : 1 - fx) *
              (v & 2 ? fy : 1 - fy) *
              (v & 4 ? fz : 1 - fz);
            dx += weight * (field[q + 1] - field[q - 1]);
            dy += weight * (field[q + n] - field[q - n]);
            dz += weight * (field[q + slice] - field[q - slice]);
          }
          const px = (x + fx - mid) * step,
            py = (y + fy - mid) * step,
            pz = (z + fz - mid) * step;
          const top = px * sinHalf + py * cosHalf,
            down = px * sinHalf - py * cosHalf;
          const trunkBlend = cl((top - 0.246) / 0.088),
            legBlend = cl((down - 0.245) / 0.074);
          if (trunkBlend > 0 && top > down) {
            const r = px * cosHalf - py * sinHalf;
            const ax = athleticMale
              ? -0.048
              : 0.038 + (0.039 * Math.abs(pz)) / 0.3;
            dx = mix(
              dx,
              ((r / (athleticMale ? 0.244 : 0.227)) * cosHalf + ax * sinHalf) *
                2 *
                step,
              trunkBlend,
            );
            dy = mix(
              dy,
              ((-r / (athleticMale ? 0.244 : 0.227)) * sinHalf + ax * cosHalf) *
                2 *
                step,
              trunkBlend,
            );
            dz = mix(
              dz,
              (pz / (athleticMale ? 0.337 : 0.294)) *
                (athleticMale ? 0.727 : 0.773) *
                2 *
                step,
              trunkBlend,
            );
          } else if (legBlend > 0) {
            const r = px * cosHalf + py * sinHalf,
              lz = Math.abs(pz) - stance - down * spread;
            dx = mix(
              dx,
              ((r * cosHalf - lz * spread * sinHalf) / 0.215) * 2 * step,
              legBlend,
            );
            dy = mix(
              dy,
              ((r * sinHalf + lz * spread * cosHalf) / 0.215) * 2 * step,
              legBlend,
            );
            dz = mix(dz, ((Math.sign(pz) * lz) / 0.215) * 2 * step, legBlend);
          }
          const inv = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz + 1e-15);
          norm.setXYZ(count++, dx * inv, dy * inv, dz * inv);
          if (a < 0 !== b < 0) quad(i, n, slice, a < 0);
          if (a < 0 !== c < 0) quad(i, slice, 1, a < 0);
          if (a < 0 !== e < 0) quad(i, 1, n, a < 0);
        }
    if (count > cap || idx > triangles.count)
      throw Error("Pelvis surface capacity");
    mesh.setDrawRange(0, idx);
    for (const attr of [pos, norm, triangles]) attr.needsUpdate = true;
  }
  let last = "";
  return (H, K, axis, zone, phase, thrust, fabric = false) => {
    const leg = K.clone().sub(H).normalize(),
      up = axis.clone().sub(leg).normalize();
    const half = axis.dot(up),
      s = axis.x * up.y - axis.y * up.x;
    let stance = fabric ? 0.201 : zone === 3 ? 0.29 : hipSpan(),
      spread = fabric ? 0.07 : thrust ? 0.094 : zone === 3 ? 0.24 : 0.041;
    if (athleticMale && zone !== 3) spread += 0.018;
    const key = [s, stance, spread, phase, athleticMale, figureMale].join("/");
    if (last !== key) {
      rebuild(s, half, spread, stance, phase);
      last = key;
    }
    material.uniforms.classic.value = figureMale ? 2 : classicMale ? 1 : 0;
    material.uniforms.enabled.value = zone < 2 && muscleStyle !== "off" ? 1 : 0;
    material.uniforms.fiber.value = muscleStyle === "fiber" ? 1 : 0;
    material.uniforms.bend.value = phase;
    const scale = fabric ? 0.433 : 1;
    obj(mesh, H, scale, scale, scale, fabric ? 6 : id).rotation.z = Math.atan2(
      -up.x,
      up.y,
    );
  };
}
const pelvis = createPelvis();
