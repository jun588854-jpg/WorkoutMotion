function cover(wide) {
  time = 0;
  backdrop();
  const [first, last] = episode.title;
  if (wide) {
    view(0, 0.98, 510, 146, 0.9, 0, 0.16, 0.055, 795);
    view(1, 0.02, 933, 132, 0.31, 0, 0, 0.07, 601);
    label(first, 287, 527, 81, W, 516);
    label(last, 287, 650, 88, G, 522);
  } else {
    view(0, 0.98, 797, 218, 0.92, 0, 0.13, 0.055, 410);
    view(1, 0.02, 1418, 202, 0.31, 0, 0, 0.07, 510);
    label(first, 540, 392, 109, W);
    label(last, 540, 536, 124, G);
  }
  let out = document.createElement("canvas");
  out.width = wide ? 1440 : 1080;
  out.height = wide ? 1080 : 1440;
  out
    .getContext("2d")
    .drawImage(
      film,
      0,
      wide ? 309 : 240,
      1080,
      wide ? 810 : 1440,
      0,
      0,
      out.width,
      out.height,
    );
  return out.toDataURL("image/png");
}
