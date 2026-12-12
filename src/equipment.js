function bar(b) {
  let p = (z) => V(b.x, b.y, z);
  seg(p(-1.75), p(1.75), 0.053, 0.053, 3, cyl, 0);
  for (let s of [-1, 1]) {
    for (let [z, r, h, k] of [
      [1.305, 0.093, 0.105, 3],
      [1.42, 0.345, 0.145, 2],
      [1.51, 0.337, 0.065, 2],
      [1.556, 0.106, 0.054, 3],
      [1.64, 0.07, 0.21, 3],
    ])
      seg(
        p(s * z - h / 2),
        p(s * z + h / 2),
        r,
        r,
        k,
        k === 2 ? plate : cyl,
        0,
      );
  }
}
let pad = new T.BoxGeometry(1, 1, 1, 32, 12, 20);
{
  let a = pad.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let v = V(a.getX(i) * 1.72, a.getY(i) * 0.21, a.getZ(i) * 1.16),
      b = v.clone().clamp(V(-0.795, -0.04, -0.515), V(0.795, 0.04, 0.515));
    v.sub(b).setLength(0.065).add(b);
    a.setXYZ(i, v.x / 1.72, v.y / 0.21, v.z / 1.16);
  }
  pad.computeVertexNormals();
}
function bench() {
  obj(
    pad,
    V(
      classicMale ? -1.21 : -1.5,
      figureMale ? 0.971 : classicMale ? 1.018 : 1.043,
      0,
    ),
    classicMale ? 1.08 : 1.63,
    classicMale ? 0.26 : 0.21,
    0.87,
    2,
  );
  for (let x of classicMale ? [-1.54, -0.9] : [-2.05, -0.9]) {
    obj(classicMale ? pad : box, V(x, 0.504, 0), 0.16, 1.01, 0.16, 2);
    obj(classicMale ? pad : box, V(x, 0.067, 0), 0.27, 0.13, 1.17, 2);
  }
}

// Smooth tapered silhouettes keep the joints readable when the camera rotates.
const trunk = sectionMesh([
  [0.035, 0.028, 0.045],
  [0.115, 0.189, 0.257],
  [0.2, 0.226, 0.298],
  [0.282, 0.225, 0.289],
  [0.36, 0.222, 0.283],
  [0.52, 0.251, 0.326],
  [0.69, 0.292, 0.394, 0.018],
  [0.845, 0.306, 0.441, 0.028],
  [0.934, 0.258, 0.429, 0.012],
  [1.021, 0.172, 0.294],
  [1.082, 0.127, 0.151],
  [1.095, 0.04, 0.06],
]);
function revolve(rows) {
  return sectionMesh(rows.map(([h, r]) => [h, r, r]));
}
const shinShape = revolve([
  [-0.09, 0.001],
  [0, 0.101],
  [0.2, 0.109],
  [0.45, 0.14],
  [0.65, 0.177],
  [0.76, 0.17],
  [0.91, 0.142],
  [1, 0.133],
  [1.116, 0.001],
]);
const thighShape = revolve([
  [-0.123, 0.001],
  [0, 0.14],
  [0.14, 0.156],
  [0.32, 0.185],
  [0.53, 0.208],
  [0.695, 0.214],
  [0.8, 0.204],
  [0.92, 0.176],
  [1.052, 0.005],
]);
const upperArmShape = revolve([
  [-0.118, 0.001],
  [0, 0.102],
  [0.165, 0.119],
  [0.42, 0.144],
  [0.65, 0.136],
  [0.838, 0.168],
  [0.995, 0.174],
  [1.158, 0.129],
  [1.217, 0.001],
]);
const lowerArmShape = revolve([
  [-0.084, 0.001],
  [0.05, 0.083],
  [0.28, 0.098],
  [0.62, 0.129],
  [0.79, 0.128],
  [1, 0.098],
  [1.115, 0.001],
]);

const charcoalSkin = new T.ShaderMaterial({
  vertexShader:
    "varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:
    charcoalGLSL +
    "varying vec3 N; void main(){gl_FragColor=vec4(charcoal(normalize(N)),1.);}",
});
const studioSteel = new T.ShaderMaterial({
  vertexShader: charcoalSkin.vertexShader,
  fragmentShader:
    "varying vec3 N;void main(){vec3 n=normalize(N);float l=max(0.,dot(n,normalize(vec3(-.5,.85,.2))));gl_FragColor=vec4(vec3(.26+.24*l+.29*pow(1.-abs(n.z),2.4)+.075*sin(7.*n.y)),1.);}",
});
M.push(charcoalSkin, studioSteel);
const studioBody = {
  trunk: sectionMesh([
    [0.032, 0.02, 0.04],
    [0.18, 0.212, 0.287],
    [0.31, 0.233, 0.304],
    [0.42, 0.239, 0.315],
    [0.58, 0.269, 0.36],
    [0.72, 0.315, 0.412, 0.016],
    [0.845, 0.338, 0.453, 0.032],
    [0.94, 0.287, 0.456, 0.016],
    [1.012, 0.19, 0.376],
    [1.077, 0.138, 0.185],
    [1.1, 0.028, 0.052],
  ]),
  thigh: revolve([
    [-0.143, 0.001],
    [-0.105, 0.103],
    [0, 0.157],
    [0.17, 0.185],
    [0.39, 0.224],
    [0.62, 0.238],
    [0.77, 0.228],
    [0.88, 0.208],
    [0.97, 0.166],
    [1.074, 0.001],
  ]),
  shin: revolve([
    [-0.118, 0.001],
    [0, 0.113],
    [0.16, 0.116],
    [0.34, 0.137],
    [0.59, 0.181],
    [0.71, 0.183],
    [0.85, 0.165],
    [0.98, 0.154],
    [1.108, 0.068],
    [1.13, 0.001],
  ]),
  upper: revolve([
    [-0.15, 0.001],
    [-0.104, 0.086],
    [0, 0.125],
    [0.2, 0.141],
    [0.46, 0.16],
    [0.61, 0.162],
    [0.825, 0.192],
    [0.982, 0.195],
    [1.132, 0.163],
    [1.22, 0.095],
    [1.255, 0.001],
  ]),
  lower: revolve([
    [-0.105, 0.001],
    [0, 0.088],
    [0.21, 0.099],
    [0.46, 0.128],
    [0.67, 0.149],
    [0.82, 0.147],
    [1, 0.123],
    [1.105, 0.087],
    [1.154, 0.001],
  ]),
  foot: sectionMesh(
    [
      [-0.166, 0.001, 0.001, 0.1],
      [-0.147, 0.081, 0.076, 0.104],
      [-0.092, 0.136, 0.119, 0.136],
      [0.01, 0.156, 0.133, 0.156],
      [0.119, 0.129, 0.131, 0.129],
      [0.236, 0.094, 0.137, 0.094],
      [0.368, 0.077, 0.133, 0.077],
      [0.448, 0.062, 0.09, 0.07],
      [0.481, 0.033, 0.047, 0.062],
      [0.49, 0.001, 0.001, 0.061],
    ],
    "x",
  ),
};
// A continuous sole, with a broad contact patch at the floor.
{
  const foot = studioBody.foot,
    p = foot.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(i, Math.max(0, p.getY(i) * 1.055 - 0.013));
  foot.computeVertexNormals();
}

// Project a band of fibres onto the actual limb, in bone-local coordinates.
// The same surface is used with the lights off, so changing the target never changes the outline.
const studioBands = new Map();
function surfaceBand(o, key, normal, flex, narrow = false) {
  if (muscleStyle === "off") return;
  if (!studioBands.has(key)) {
    const mat = new T.ShaderMaterial({
      uniforms: {
        direction: { value: V() },
        detail: { value: 1 },
        flex: { value: 0 },
        narrow: { value: 0 },
      },
      vertexShader:
        "varying vec3 N,P;void main(){N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        charcoalGLSL +
        `
   varying vec3 N,P;
   uniform vec3 direction;
   uniform float flex,detail,narrow;
   void main(){
     vec3 base=charcoal(normalize(N));
     vec2 radial=normalize(P.xz);
     float facing=dot(radial,direction.xz);
     float across=dot(radial,vec2(-direction.z,direction.x));
     float y=(P.y-.465)*2.25;
     float border=1.-smoothstep(.68,1.,y*y+(1.-facing)*(1.17+narrow*.96));
     float phase=across*21.+1.8*y*y+1.3*y;
     float fiber=pow(.5+.5*cos(phase),6.)*(1.-smoothstep(.75,3.,fwidth(phase)));
     vec3 lit=vec3(.66,.22,.034)+detail*vec3(.82,.61,.26)*fiber;
     gl_FragColor=vec4(base+border*lit*(.78+.22*flex),1.);
   }`,
    });
    studioBands.set(key, mat);
    M.push(mat);
  }
  const mat = studioBands.get(key),
    u = mat.uniforms;
  u.direction.value.copy(normal).applyQuaternion(o.quaternion.clone().invert());
  u.direction.value.y = 0;
  u.direction.value.normalize();
  u.detail.value = muscleStyle === "fiber" ? 1 : 0;
  u.flex.value = flex;
  u.narrow.value = narrow ? 1 : 0;
  o.material = mat;
}

// A continuous neck-to-deltoid slope and a longer lat taper for upright shots.
const athleticBody = {
  trunk: sectionMesh([
    [0.02, 0.035, 0.07],
    [0.115, 0.186, 0.284],
    [0.196, 0.232, 0.346],
    [0.278, 0.246, 0.338],
    [0.36, 0.248, 0.339],
    [0.465, 0.254, 0.355],
    [0.56, 0.274, 0.414],
    [0.674, 0.303, 0.472, 0.004],
    [0.782, 0.332, 0.499, 0.015],
    [0.86, 0.332, 0.515, 0.016],
    [0.943, 0.301, 0.528, 0.009],
    [1.004, 0.245, 0.524],
    [1.085, 0.188, 0.46],
    [1.124, 0.159, 0.329],
    [1.158, 0.142, 0.185],
    [1.19, 0.137, 0.141],
    [1.21, 0.022, 0.03],
  ]),
  upper: revolve([
    [-0.15, 0.001],
    [-0.104, 0.088],
    [0, 0.124],
    [0.2, 0.144],
    [0.43, 0.164],
    [0.58, 0.166],
    [0.73, 0.183],
    [0.86, 0.203],
    [0.981, 0.201],
    [1.069, 0.169],
    [1.136, 0.11],
    [1.163, 0.066],
    [1.179, 0.001],
  ]),
  thigh: revolve([
    [-0.143, 0.001],
    [-0.105, 0.103],
    [0, 0.157],
    [0.17, 0.182],
    [0.39, 0.213],
    [0.62, 0.217],
    [0.77, 0.207],
    [0.88, 0.188],
    [0.97, 0.148],
    [1.074, 0.001],
  ]),
};

// Shallow paired planes in the chest and back. Keep the outline smooth under the rim light.
{
  const mesh = athleticBody.trunk,
    p = mesh.attributes.position;
  const gauss = (v, c, r) => Math.exp(-(((v - c) / r) ** 2));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = Math.abs(p.getZ(i));
    const front =
      gauss(y, 0.808, 0.099) *
        (0.043 * gauss(z, 0.216, 0.16) - 0.015 * gauss(z, 0, 0.069)) -
      0.012 * gauss(y, 0.677, 0.043);
    const back =
      gauss(y, 0.815, 0.19) *
      (0.033 * gauss(z, 0, 0.081) - 0.031 * gauss(z, 0.246, 0.172));
    p.setX(i, x + (x > 0 ? front : back) * cl(Math.abs(x) / 0.205));
  }
  mesh.computeVertexNormals();
}
