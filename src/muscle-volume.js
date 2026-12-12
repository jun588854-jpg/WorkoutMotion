// Short orthographic rays see only the selected muscle bellies beneath the skin.
// Each frame stores a local inverse basis and a few shading parameters per lobe.
// The same frames drive the relief and the internal view. No screen-space decals.
const maxBellies = 6;
let xrayOpacity = 1;
function muscleUniforms() {
  const vectors = () => ({
    value: Array.from({ length: maxBellies }, () => new T.Vector4()),
  });
  return {
    opacityUnderSkin: { value: 1 },
    bellyMask: vectors(),
    bellyCenter: vectors(),
    bellyLength: vectors(),
    bellyWidth: vectors(),
    bellyFace: vectors(),
    bellyCount: { value: 0 },
    thighRoot: { value: V() },
  };
}
function updateMuscles(
  u,
  anatomy,
  { H, D, b, k, d, el },
  zone,
  band,
  up,
  rear,
) {
  u.bellyCount.value = 0;
  u.opacityUnderSkin.value = xrayOpacity;
  if (!anatomy || muscleStyle !== "xray") return;
  const { flex, hipBend, kneeBend, inside, humerus, thigh, kneeFront } =
    anatomy;
  const outside = V(0, 0, 1);
  const row = band?.rowPhase;
  let visibility = 1;
  function add(
    p,
    axis,
    face,
    length,
    width,
    depth,
    load,
    sweep = 0,
    fan = 0,
    part = "thigh",
  ) {
    if (visibility <= 0) return;
    const i = u.bellyCount.value++;
    if (i >= maxBellies) throw Error("Too many active muscle volumes");
    const y = axis.clone().normalize(),
      x = y.clone().cross(face).normalize(),
      z = x.clone().cross(y);
    const pack = (slot, v, r, w) =>
      slot.value[i].set(v.x / r, v.y / r, v.z / r, w);
    pack(u.bellyCenter, p, 1, load);
    pack(u.bellyLength, y, length, sweep);
    pack(u.bellyWidth, x, width, fan);
    // Keep the strand count constant when a muscle changes width.
    const pitch =
      part === "arm"
        ? 0.074
        : part === "glute"
          ? 0.205
          : part === "thigh"
            ? 0.105
            : 0.142;
    pack(u.bellyFace, z, depth, pitch);
    const layer =
      part === "arm"
        ? [0, 1, 0]
        : part === "back"
          ? [0, 0, 1]
          : part === "glute"
            ? [1, 0, 0.57]
            : [1, 0, 0];
    u.bellyMask.value[i].set(...layer, visibility);
  }
  const rotate = (f, s, t) =>
    f.clone().multiplyScalar(Math.cos(t)).addScaledVector(s, Math.sin(t));
  if (band) {
    if (row != null) visibility = ease((row - 0.49) / 0.26);
    const press = band.extensor;
    const face = inside.clone().multiplyScalar(press ? -1 : 1);
    const lateral = humerus.clone().cross(inside).normalize();
    if (lateral.z < 0) lateral.negate();
    const bend = press ? 1 - flex : flex;
    const load = 0.31 + 0.69 * cl(band.flex);
    // Paired heads taper into a common distal tendon. Shortening rolls the peak
    // proximally while the cross-section widens. Extension reverses the motion.
    for (const outer of [1, -1]) {
      const dir = rotate(face, lateral, outer * (press ? 0.635 : 0.545));
      const p = d
        .clone()
        .lerp(el, (press ? 0.46 : 0.55) - 0.051 * bend + 0.015 * outer)
        .addScaledVector(dir, 0.078 + 0.023 * bend);
      const line = humerus.clone().addScaledVector(lateral, -outer * 0.086);
      add(
        p,
        line,
        dir,
        (press ? 0.301 : 0.315) - 0.07 * bend + 0.012 * outer,
        0.068 + 0.013 * bend,
        0.063 + 0.018 * bend,
        load,
        outer * 0.16,
        press ? 0.35 : 0.06,
        "arm",
      );
    }
  }
  if (zone === 0 || zone === 1) {
    const load = 0.48 + 0.52 * (1 - hipBend);
    const p = b
      .clone()
      .addScaledVector(rear, 0.098)
      .addScaledVector(up, -0.012);
    // A single broad fan wraps from the pelvis to the side of the thigh.
    const line = up
      .clone()
      .multiplyScalar(1.06)
      .addScaledVector(rear, 0.59)
      .addScaledVector(outside, -0.31);
    add(
      p,
      line,
      rotate(rear, outside, 0.75),
      0.275 + 0.067 * hipBend,
      0.211,
      0.199 - 0.016 * hipBend,
      load,
      -0.61,
      0.87,
      "glute",
    );
  }
  // The row transfers attention from leg drive to back and finally arms.
  if (row != null) {
    visibility = ease((row - 0.23) / 0.35);
    const spine = D.clone().sub(H).normalize(),
      back = V(-spine.y, spine.x, 0);
    const reach = 1 - band.flex;
    const p = H.clone()
      .lerp(D, 0.6 + 0.018 * reach)
      .addScaledVector(back, 0.139)
      .addScaledVector(outside, 0.207);
    const line = spine.clone().addScaledVector(outside, 0.399 + 0.096 * reach);
    add(
      p,
      line,
      rotate(back, outside, 0.58),
      0.373 + 0.044 * reach,
      0.159,
      0.085 - 0.013 * reach,
      0.85 - 0.32 * reach,
      0.2,
      0.68,
      "back",
    );
    visibility = 1 - ease((row - 0.47) / 0.265);
  }
  const side = thigh.clone().cross(kneeFront).normalize();
  if (zone === 1 || zone === 2) {
    // The medial teardrop reaches closer to the knee than the lateral head.
    const load = 0.5 + 0.5 * (1 - kneeBend);
    for (const [theta, along, len, width, splay] of [
      [0, 0.469, 0.376, 0.092, 0],
      [1.03, 0.502, 0.368, 0.116, -0.1],
      [-0.94, 0.628, 0.273, 0.094, 0.115],
    ]) {
      const dir = rotate(kneeFront, side, theta);
      add(
        b
          .clone()
          .lerp(k, along + 0.033 * kneeBend)
          .addScaledVector(dir, 0.115),
        thigh.clone().addScaledVector(side, splay),
        dir,
        len + 0.042 * kneeBend,
        width + 0.011 * load,
        0.092 - 0.011 * kneeBend,
        load,
        theta * 0.18,
        theta === 0 ? 0.1 : 0.42,
      );
    }
  }
  if (zone === 3 || zone === 4) {
    const inner = zone === 3;
    const stretch = inner
      ? hipBend
      : cl(0.38 + 0.78 * hipBend - 0.55 * kneeBend);
    for (const sign of [1, -1]) {
      const dir = rotate(
        kneeFront,
        side,
        (inner ? -1.48 : Math.PI) + sign * 0.61,
      );
      add(
        b
          .clone()
          .lerp(k, (inner ? 0.39 : 0.49) + sign * 0.041)
          .addScaledVector(dir, 0.117),
        thigh.clone().addScaledVector(side, inner ? 0.15 : sign * 0.085),
        dir,
        (inner ? 0.29 : 0.331) + stretch * 0.063,
        0.102,
        0.09 - 0.014 * stretch,
        0.91 - 0.34 * stretch,
        0.22 * sign,
        0.26,
      );
    }
  }
}
const muscleVolumeGLSL = `
 varying vec3 layer;
 uniform int bellyCount;
 uniform float opacityUnderSkin;
 uniform vec3 thighRoot;
 uniform vec4 bellyMask[${maxBellies}],bellyCenter[${maxBellies}],bellyLength[${maxBellies}],bellyWidth[${maxBellies}],bellyFace[${maxBellies}];
 vec3 insideMuscles(vec3 p, vec3 skin, vec3 eye, vec3 graphite){
   float nearest=.32, opacity=0.;
   vec3 light=normalize(vec3(.3,.85,.55)+eye*.65);
   vec3 lit=vec3(0.);
   for(int i=0; i<${maxBellies}; i++){
     if(i>=bellyCount)break;

     bool glute=bellyWidth[i].w>.8;
     float owner=smoothstep(.08,.89,dot(layer,bellyMask[i].xyz))*bellyMask[i].w;
     if(owner<=.001)continue;
     vec3 ex=bellyWidth[i].xyz,ey=bellyLength[i].xyz,ez=bellyFace[i].xyz;
     vec3 delta=p-bellyCenter[i].xyz;
     vec3 q=vec3(dot(delta,ex),dot(delta,ey),dot(delta,ez));
     vec3 ray=-vec3(dot(eye,ex),dot(eye,ey),dot(eye,ez));
     float aa=dot(ray,ray), bb=dot(ray,q), disc=bb*bb-aa*(dot(q,q)-1.);
     if(disc<=0.)continue;
     float t=(-bb-sqrt(disc))/aa;
     if(t<-.068 || t>nearest)continue;
     vec3 h=q+ray*t;
     vec3 n=normalize(h.x*ex+h.y*ey+h.z*ez);
     float front=smoothstep(-.47,.05,dot(skin,normalize(ez)));
     float path=1.-smoothstep(.056,glute?.281:.192,t);
     float alpha=owner*smoothstep(0.,.223,disc/aa)*front*path*smoothstep(-.068,-.004,t);
     if(bellyMask[i].z>.95)alpha*=1.-smoothstep(.73,1.08,abs(h.x)*(.93+h.y*.46));
     if(alpha<.005)continue;
     float y=h.y;
     // The pale end of each bundle gathers into a tendon. Strands follow
     // the changing width of the belly rather than sliding over the surface.
     float u=atan(h.x,h.z+.0001);
     float v=u*(1.-bellyWidth[i].w*(glute?.166:.32)*y)+bellyLength[i].w*(y*y-(glute?0.:.26));
     float phase=v*bellyFace[i].w*(glute?130.:230.)+.55*sin(8.*v+2.*y)+.14*sin(25.*v-2.*y);
     float strand=pow(max(0.,.5+.5*cos(phase)),5.);
     float thread=.5+.5*cos(3.12*phase+1.22*y);
     float aaLine=1.-smoothstep(1.4,4.4,fwidth(phase));
     float line=mix(.16,strand,aaLine)+.23*thread*aaLine;
     line*=.935+.065*sin(phase*.438+sin(y*4.));
     // Fade the thin edges into a dark sheath while preserving the outer rim.
     float diffuse=.55+.45*dot(n,light);
     float facing=clamp(dot(n,eye),0.,1.);
     float sheen=pow(max(0.,dot(n,normalize(eye+light))),8.);
     float load=bellyCenter[i].w;
     float tendon=smoothstep(glute?.79:.63,.99,abs(y)+.039*cos(phase));
     float falloff=smoothstep(-.021,.128,t);
     vec3 amber=mix(vec3(.31,.043,.008),vec3(.99,.394,.046),diffuse*diffuse);
     vec3 flesh=amber*(.7+load*.29)+vec3(.67,.474,.211)*(line+.27*sheen);
     flesh=mix(flesh,vec3(1.,.734,.365)*(.59+.34*line),tendon);
     flesh*= (.41+.59*sqrt(facing))*(1.-.35*falloff);
     nearest=t;
     lit=flesh;
     opacity=alpha;
   }
   float edge=smoothstep(.06,.61,dot(skin,eye));
   return graphite+opacityUnderSkin*opacity*edge*(lit*.88-graphite*.36);
 }
`;
