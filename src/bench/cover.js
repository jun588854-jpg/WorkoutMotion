function cover(land) {
  let o = canvas(land ? 1440 : 1080, land ? 1080 : 1440),
    g = o.getContext("2d");
  t = 1.4;
  gym(1.03);
  fade(0, 1000, 0.94);
  if (!land) {
    start();
    bench77();
    bar(girl("press", 0.91, 1));
    draw(V(0.019, 0.635, 0), -0.46, 0.46, 512, 570, 1016);
    txt("练卧推", 540, 276, 145, W);
    txt("能多推一次吗？", 540, 449, 151, gold, 988);
    g.drawImage(film, 0, 137, 1080, 1440, 0, 0, 1080, 1440);
  } else {
    g.fillStyle = "#040405";
    g.fillRect(0, 0, 1440, 1080);
    c.clearRect(0, 0, 1080, 1920);
    start();
    bench77();
    bar(girl("press", 0.89, 1));
    draw(V(0.01, 0.643, 0), -0.43, 0.44, 482, 570, 970);
    g.drawImage(film, 0, 430, 1080, 1080, 412, 56, 1013, 1013);
    let mask = g.createLinearGradient(0, 0, 927, 0);
    mask.addColorStop(0, "#040405f8");
    mask.addColorStop(0.48, "#040405eb");
    mask.addColorStop(1, "#04040500");
    g.fillStyle = mask;
    g.fillRect(0, 0, 1440, 1080);
    c.clearRect(0, 0, 1080, 1920);
    txt("练卧推", 336, 358, 156, W, 576);
    txt("能多推", 336, 543, 155, gold, 576);
    txt("一次吗？", 351, 724, 155, gold, 576);
    g.drawImage(film, 0, 0);
  }
  return o.toDataURL("image/png");
}
