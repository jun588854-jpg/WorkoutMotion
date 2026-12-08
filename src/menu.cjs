const rl = require("node:readline/promises").createInterface({
  input: process.stdin,
  output: process.stdout,
});
const fs = require("node:fs"),
  { execFileSync, spawn } = require("node:child_process");
async function main() {
  console.log(
    "WorkoutMotion  /  黑金健身实验室\n1  预览和双封面    2  导出视频    3  新建一期",
  );
  const task = { 1: "preview", 2: "render", 3: "new" }[
    (await rl.question("选择操作 [1] ")).trim() || "1"
  ];
  if (!task) throw Error("请输入 1、2 或 3");
  console.log("已有配置  " + fs.readdirSync("episodes").join("   "));
  const id =
    (await rl.question(task === "new" ? "新编号 " : "期号 [82] ")).trim() ||
    (task === "new" ? "" : "82");
  if (!/^[a-zA-Z0-9_-]+$/.test(id))
    throw Error("请填写英文、数字、短横线或下划线");
  const args = ["src/cli.cjs", task, id];
  if (task === "render") {
    const song = (await rl.question("拖入音乐文件，或直接回车导出无声版 "))
      .trim()
      .replace(/^"|"$/g, "");
    if (song) args.push(song);
  }
  execFileSync(process.execPath, args, { stdio: "inherit" });
  if (process.platform === "win32")
    spawn(
      "explorer.exe",
      [require("node:path").resolve(task === "new" ? "episodes" : "out/" + id)],
      { detached: true, stdio: "ignore" },
    ).unref();
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
