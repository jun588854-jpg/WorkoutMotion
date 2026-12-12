const fs = require("node:fs"),
  path = require("node:path"),
  { spawn, execFileSync } = require("node:child_process"),
  { once } = require("node:events"),
  { pathToFileURL } = require("node:url");
process.chdir(__dirname + "/..");
const read = (f) => fs.readFileSync(f, "utf8");
const [task = "preview", id = "82", music] = process.argv.slice(2);
if (
  !/^[a-zA-Z0-9_-]+$/.test(id) ||
  !["render", "preview", "new"].includes(task)
)
  throw Error("Use preview | render | new and a simple episode ID");
const input = "episodes/" + id + ".json";
if (task === "new") {
  fs.copyFileSync("episodes/template.json", input, fs.constants.COPYFILE_EXCL);
  console.log(input);
  process.exit(0);
}
const ep = JSON.parse(read(input)),
  study = ep.mode === "study";
const pair = (x) =>
  Array.isArray(x) &&
  x.length === 2 &&
  x.every((y) => typeof y === "string" && y.trim());
if (!pair(ep.title)) throw Error("Two title lines required");
if (!study) {
  let start = 0;
  ep.snapshots = [];
  if (!ep.scenes?.length) throw Error("No scenes");
  for (const s of ep.scenes) {
    if (
      !["duo", "squat", "thrust", "groups", "reveal", "credits"].includes(
        s.type,
      ) ||
      !Number.isFinite(s.seconds) ||
      s.seconds < 1 ||
      !pair(s.lines)
    )
      throw Error("Check scene: " + JSON.stringify(s));
    if (
      s.type === "groups" &&
      !(
        s.groups?.length === 2 &&
        s.groups.every(
          ([name, n]) => name && Number.isInteger(n) && n > 0 && n <= 100,
        )
      )
    )
      throw Error("Two groups of 1–100 each required");
    if (s.type === "credits" && !(s.notes?.length > 0 && s.notes.length <= 5))
      throw Error("Use 1–5 credit lines");
    ep.snapshots.push(start + s.seconds * 0.6);
    start += s.seconds;
  }
  ep.duration = start;
}
const out = "out/" + id;
fs.mkdirSync(out, { recursive: true });
let source = read(study ? "src/study.js" : "src/template.js");
if (study)
  for (let n of [4, 5])
    source = source.replace(
      "fig" + n + ".jpg",
      "data:image/jpeg;base64," +
        fs.readFileSync("assets/fig" + n + ".jpg").toString("base64"),
    );
let html =
  '<meta charset=utf-8><title>WorkoutMotion</title><style>body{background:#151515;text-align:center;color:white;margin:0}canvas{height:91vh}input{width:40vw}</style><canvas id="film" width="1080" height="1920"></canvas><div><button id="go">播放 / 暂停</button> <input type="range" id="seek" min="0" step=".01"><output id="stamp"></output></div><script>' +
  read("node_modules/three/build/three.min.js") +
  "</script><script>const episode=" +
  JSON.stringify(ep).replaceAll("<", "\\u003c") +
  ";\n" +
  read("src/rig.js") +
  read("src/finish.js") +
  read("src/muscle.js") +
  read("src/pelvis.js") +
  read("src/equipment.js") +
  read("src/figure.js") +
  read("src/kinetic.js") +
  read("src/muscle-volume.js") +
  read("src/continuous-body.js") +
  read("src/effects.js") +
  "\n" +
  source +
  "\n" +
  read("src/cover.js") +
  "\n" +
  read("src/player.js") +
  "</script>";
fs.writeFileSync(out + "/index.html", html);
const run = (...args) =>
  execFileSync(
    "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", ...args],
    { stdio: "inherit" },
  );
async function main() {
  const puppeteer = await import("puppeteer-core");
  const executablePath = [
    process.env.CHROME_PATH,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find((p) => p && fs.existsSync(p));
  if (!executablePath) throw Error("Set CHROME_PATH to Chrome or Edge");
  const b = await puppeteer.launch({
    executablePath,
    args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  let encoder;
  try {
    const page = await b.newPage();
    let error;
    page.on("pageerror", (e) => (error = e));
    await page.goto(pathToFileURL(path.resolve(out, "index.html")).href);
    if (error) throw error;
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (episode.mode === "study")
        await Promise.all([img4.decode(), img5.decode()]);
    });
    const bytes = (s) => Buffer.from(s.split(",")[1], "base64");
    for (const wide of [false, true])
      fs.writeFileSync(
        out + (wide ? "/4x3.png" : "/3x4.png"),
        bytes(await page.evaluate((w) => cover(w), wide)),
      );
    const frame = async (t) =>
      bytes(
        await page.evaluate((t) => {
          draw(t);
          return film.toDataURL("image/jpeg", 0.96);
        }, t),
      );
    const audit = async () => {
      let ok = await page.evaluate(() =>
        (window.audit || []).every(([a, b, f, h, s]) =>
          [a - 0.755, b - 0.715, f, h, s].every((d) => Math.abs(d) < 1e-5),
        ),
      );
      if (!ok) throw Error("Rig contact check failed");
    };
    for (let i = 0; i < ep.snapshots.length; i++)
      fs.writeFileSync(
        out + "/frame" + i + ".jpg",
        await frame(ep.snapshots[i]),
      );
    await audit();
    const cols = Math.min(4, ep.snapshots.length);
    run(
      "-i",
      out + "/frame%d.jpg",
      "-vf",
      "scale=270:480,tile=" +
        cols +
        "x" +
        Math.ceil(ep.snapshots.length / cols),
      "-frames:v",
      "1",
      out + "/proof.jpg",
    );
    if (task === "preview") return;
    const frames = Math.round(ep.duration * 30);
    let audio = [];
    if (music) {
      if (!fs.existsSync(music)) throw Error("BGM not found");
      if (study) {
        execFileSync(
          process.env.PYTHON || "python",
          ["src/mix.py", music, out + "/mix.wav"],
          { stdio: "inherit" },
        );
        audio = ["-i", out + "/mix.wav"];
      } else
        audio = [
          "-stream_loop",
          "-1",
          "-i",
          music,
          "-af",
          "volume=0.68,afade=t=out:st=" +
            Math.max(0, ep.duration - 0.7) +
            ":d=.7".replace(".7", "0.7"),
        ];
    }
    const codec =
      process.env.NVENC === "1"
        ? ["h264_nvenc", "-preset", "p5", "-cq", "16"]
        : ["libx264", "-preset", "veryfast", "-crf", "16"];
    encoder = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "30",
        "-i",
        "-",
        ...audio,
        "-t",
        String(frames / 30),
        "-c:v",
        ...codec,
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
        out + "/film.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = once(encoder, "close");
    encoder.stdin.on("error", () => {});
    for (let i = 0; i < frames; i++) {
      const data = await frame(i / 30);
      if (encoder.exitCode !== null || encoder.stdin.destroyed)
        throw Error("FFmpeg stopped");
      if (!encoder.stdin.write(data)) await once(encoder.stdin, "drain");
      if (i % 150 === 0) console.log(i, frames);
    }
    encoder.stdin.end();
    if ((await done)[0] !== 0) throw Error("Encoding failed");
    await audit();
    const info = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-show_streams",
        "-of",
        "json",
        out + "/film.mp4",
      ]),
    );
    const video = info.streams.find((s) => s.codec_type === "video");
    if (
      Number(video.nb_frames) !== frames ||
      video.width !== 1080 ||
      video.height !== 1920 ||
      (music && !info.streams.some((s) => s.codec_type === "audio"))
    )
      throw Error("Output validation failed");
  } finally {
    if (encoder && encoder.exitCode === null) encoder.kill();
    await b.close();
  }
}
main()
  .then(() => console.log(path.resolve(out)))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
