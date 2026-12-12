// The knee and elbow use one swept surface through both bones. The section
// frame follows the bend so the outside stays rounded in a loaded pose.
const figureHead = sculpt((x, y, z) => {
  const chin = Math.max(0, -y);
  return [x * (1 - 0.22 * chin) + 0.15 * chin, y, z * (1 - 0.27 * chin)];
});
studioMeshes.add(figureHead);
const figureProfiles = {
  leg: [
    [-0.13, 0.012, 0.025],
    [-0.06, 0.16, 0.161],
    [0.07, 0.241, 0.222],
    [0.27, 0.264, 0.233],
    [0.49, 0.249, 0.22],
    [0.73, 0.199, 0.184],
    [0.9, 0.168, 0.157],
    [1, 0.157, 0.153],
    [1.14, 0.16, 0.148],
    [1.33, 0.179, 0.164],
    [1.48, 0.168, 0.15],
    [1.72, 0.131, 0.117],
    [1.93, 0.108, 0.103],
    [2, 0.103, 0.099],
    [2.1, 0.015, 0.018],
  ],
  arm: [
    [-0.25, 0.013, 0.015],
    [-0.215, 0.106, 0.099],
    [-0.115, 0.179, 0.176],
    [0.024, 0.205, 0.186],
    [0.19, 0.191, 0.183],
    [0.4, 0.167, 0.155],
    [0.62, 0.153, 0.141],
    [0.83, 0.131, 0.123],
    [1, 0.12, 0.114],
    [1.17, 0.127, 0.126],
    [1.34, 0.14, 0.129],
    [1.55, 0.12, 0.114],
    [1.77, 0.095, 0.09],
    [1.94, 0.078, 0.08],
    [2.055, 0.051, 0.05],
    [2.09, 0.01, 0.01],
  ],
};
const figureLimbs = new Map();
function buildLimb(kind) {
  const rows = figureProfiles[kind],
    shape = new T.CatmullRomCurve3(
      rows.map(([u, d, w]) => V(d, u, w)),
      false,
      "catmullrom",
      0.36,
    );
  const rings = shape.getPoints((rows.length - 1) * 4);
  const sides = 40,
    radial = Array.from({ length: sides }, (_, i) => [
      cos((i * 2 * pi) / sides),
      sin((i * 2 * pi) / sides),
    ]);
  const mesh = new T.BufferGeometry(),
    count = rings.length * sides,
    idx = [];
  const pos = new T.Float32BufferAttribute(new Float32Array(count * 3), 3);
  pos.setUsage(T.DynamicDrawUsage);
  const along = new Float32Array(count);
  for (let i = 0; i < rings.length; i++)
    for (let j = 0; j < sides; j++) {
      const at = i * sides + j,
        next = i * sides + ((j + 1) % sides);
      along[at] = rings[i].y;
      if (i) idx.push(at - sides, next - sides, at, next - sides, next, at);
    }
  mesh.setAttribute("position", pos);
  mesh.setAttribute("progress", new T.BufferAttribute(along, 1));
  mesh.setIndex(idx);
  mesh.userData.poseDependent = true;
  studioMeshes.add(mesh);
  const material = new T.ShaderMaterial({
    uniforms: {
      neighbours: coverOccluders,
      target: { value: V() },
      detail: { value: 0 },
      lit: { value: 0 },
      flex: { value: 0 },
      across: { value: V() },
    },
    vertexShader: `varying vec3 worldPoint;attribute float progress;varying vec3 N,localN;varying float u;
    void main(){worldPoint=(modelMatrix*vec4(position,1.)).xyz;N=normalMatrix*normal;localN=normal;u=progress;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      coverLightGLSL +
      `varying vec3 N,localN;varying float u;uniform vec3 target,across;uniform float lit,detail,flex;
    void main(){
      vec3 n=normalize(localN);float y=(u-.47)*2.25;
      float mask=1.-smoothstep(.58,1.,y*y+(1.-dot(n,target))*1.5);
      float phase=dot(n,across)*19.+1.7*y*y+1.3*y;
      float stripe=pow(.5+.5*cos(phase),6.)*(1.-smoothstep(.8,3.,fwidth(phase)));
      vec3 light=vec3(.62,.203,.028)+detail*stripe*vec3(.85,.61,.28);
      gl_FragColor=vec4(coverLight(normalize(N))+mask*lit*(.8+.2*flex)*light,1.);
    }`,
  });
  M.push(material);
  return { mesh, pos, rings, radial, material };
}
function drawLimb(kind, side, start, joint, end, band) {
  const key = kind + side;
  if (!figureLimbs.has(key)) figureLimbs.set(key, buildLimb(kind));
  const { mesh, pos, rings, radial, material } = figureLimbs.get(key);
  const first = joint.clone().sub(start),
    second = end.clone().sub(joint);
  const lead = first.clone().normalize(),
    trail = second.clone().normalize();
  const cut = kind === "arm" ? 0.235 : 0.225;
  const begin = joint.clone().addScaledVector(first, -cut),
    finish = joint.clone().addScaledVector(second, cut);
  const center = V(),
    tangent = V(),
    sideAxis = V(),
    depth = V();
  const lastSide = V(0, 0, 1);
  let idx = 0;
  for (const ring of rings) {
    const t = ring.y;
    if (t < 1 - cut) {
      center.copy(start).addScaledVector(first, t);
      tangent.copy(lead);
    } else if (t > 1 + cut) {
      center.copy(joint).addScaledVector(second, t - 1);
      tangent.copy(trail);
    } else {
      const k = (t - 1 + cut) / (2 * cut);
      center
        .copy(begin)
        .multiplyScalar((1 - k) ** 2)
        .addScaledVector(joint, 2 * (1 - k) * k)
        .addScaledVector(finish, k * k);
      tangent.copy(first).lerp(second, k).normalize();
    }
    sideAxis
      .copy(lastSide)
      .addScaledVector(tangent, -lastSide.dot(tangent))
      .normalize();
    lastSide.copy(sideAxis);
    depth.crossVectors(sideAxis, tangent).normalize();
    for (const [cs, sn] of radial) {
      const d = ring.x * cs,
        w = ring.z * sn;
      pos.setXYZ(
        idx++,
        center.x + depth.x * d + sideAxis.x * w,
        center.y + depth.y * d + sideAxis.y * w,
        center.z + depth.z * d + sideAxis.z * w,
      );
    }
  }
  pos.needsUpdate = true;
  mesh.computeVertexNormals();
  mesh.computeBoundingSphere();
  const u = material.uniforms;
  u.lit.value = band && muscleStyle !== "off" ? 1 : 0;
  if (band) {
    u.target.value.copy(band.normal).normalize();
    u.across.value.crossVectors(lead, u.target.value).normalize();
    u.flex.value = band.flex;
  }
  u.detail.value = muscleStyle === "fiber" ? 1 : 0;
  obj(mesh, V(), 1, 1, 1).material = material;
}

function coverGrip(wrist, side, thrust) {
  const point = (x, y, z) => wrist.clone().add(V(x, y, z * side));
  const palm = ball(point(-0.033, 0.009, 0), 0.104, 0.092, 0.121);
  palm.rotation.z = thrust ? 0.16 : -0.22;
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.052;
    const offset = 0.012 * Math.cos((i - 1) * 0.82);
    const knuckle = point(-0.05, 0.062 + offset, z);
    const mid = point(0.029, 0.087 + offset, z + 0.003);
    const tip = point(0.069, 0.001 + offset, z - 0.001);
    seg(knuckle, mid, 0.035, 0.028);
    seg(mid, tip, 0.032, 0.027);
  }
  seg(point(-0.056, -0.037, -0.078), point(0.047, -0.052, -0.07), 0.042, 0.038);
}

const coverSkin = new T.ShaderMaterial({
  uniforms: { neighbours: coverOccluders },
  vertexShader:
    "varying vec3 worldPoint,N;void main(){worldPoint=(modelMatrix*vec4(position,1.)).xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:
    coverLightGLSL +
    "varying vec3 N;void main(){gl_FragColor=vec4(coverLight(normalize(N)),1.);}",
});
M.push(coverSkin);
function occluder(i, point, r) {
  coverOccluders.value[i].set(point.x, point.y, point.z, r);
}
const coverTrunk = athleticBody.trunk.clone();
studioMeshes.add(coverTrunk);
{
  const p = coverTrunk.attributes.position;
  const bump = (v, c, r) => Math.exp(-(((v - c) / r) ** 2));
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      x = p.getX(i),
      z = p.getZ(i),
      side = Math.abs(z);
    const pec =
      bump(y, 0.826, 0.132) *
        (0.054 * bump(side, 0.244, 0.136) - 0.022 * bump(side, 0.038, 0.075)) -
      0.017 *
        bump(y, 0.695 + 0.052 * (side - 0.2), 0.041) *
        bump(side, 0.26, 0.19);
    const scapula = -0.022 * bump(y, 0.82, 0.15) * bump(side, 0.24, 0.13);
    const rib = 0.027 * bump(y, 0.68, 0.22) * bump(side, 0.418, 0.14);
    p.setXYZ(
      i,
      x +
        (x > 0 ? pec - 0.047 * bump(y, 0.845, 0.089) : scapula) *
          cl(Math.abs(x) / 0.19),
      y,
      z + Math.sign(z) * rib,
    );
  }
  coverTrunk.computeVertexNormals();
}
function restingHand(wrist, s) {
  const point = (x, y, z) => wrist.clone().add(V(x, y, s * z));
  const palm = ball(point(0.016, -0.048, 0), 0.093, 0.139, 0.056);
  palm.rotation.z = 0.085;
  for (let i = 0; i < 4; i++) {
    const x = 0.071 - i * 0.039,
      l = [0.101, 0.119, 0.112, 0.083][i];
    const base = point(x, -0.132, 0),
      joint = point(x + 0.006, -0.132 - l * 0.66, -0.008),
      tip = point(x + 0.01, -0.13 - l, -0.023);
    seg(base, joint, 0.024, 0.024);
    seg(joint, tip, 0.02, 0.02);
  }
  seg(point(0.082, -0.039, -0.008), point(0.12, -0.135, -0.036), 0.032, 0.03);
}
