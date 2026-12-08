const slider = document.querySelector("#seek"),
  stamp = document.querySelector("#stamp");
slider.max = episode.duration - 0.001;
let playing = false,
  at = 0;
function show(t) {
  slider.value = t;
  stamp.value = t.toFixed(2) + " s";
  draw(t);
  window.audit = [];
}
function loop() {
  if (!playing) return;
  let t = (performance.now() - at) / 1000;
  if (t >= episode.duration) {
    playing = false;
    return;
  }
  show(t);
  requestAnimationFrame(loop);
}
slider.oninput = () => {
  playing = false;
  show(+slider.value);
};
document.querySelector("#go").onclick = () => {
  playing = !playing;
  if (playing) {
    at =
      performance.now() -
      (+slider.value >= episode.duration - 0.1 ? 0 : +slider.value * 1000);
    loop();
  }
};
window.onload = () => show(0.65);
