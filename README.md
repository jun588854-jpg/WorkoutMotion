# WorkoutMotion · 健身动作与场景库

[下载离线包](https://github.com/jun588854-jpg/WorkoutMotion/raw/main/dist/WorkoutMotion-Library.zip) · [全部素材 ID](docs/catalog.md) · [调用示例](docs/library.md) · [卧推与双封面](docs/bench.md)

解压后打开 **studio.html**。输入“跑步”“清晨”或“卧推”，点选动作，拖到需要的姿势，复制调用代码或导出 PNG。制作分镜时把代码中的进度替换为镜头进度。预览和调用共用同一个模型入口。

![动作与动态场景预览](docs/studio.jpg)

## 从哪开始

| 想做的镜头 | 入口 |
|---|---|
| 男模、女模、训练动作、生活场景和器材 | studio.html |
| 调整镜头、观察深蹲和臀推、导出人物图 | index.html |
| 查看肌肉透视、局部肌束和发力示意 | anatomy.html |
| 单看器械或演示动作 | gym.html |
| 女生卧推、安全架、握杆、双封面 | bench.html |

每个素材 ID 只对应一份当前实现。男模统一从 kinetic 调用，旧的男性角色参数自动指向当前模型。生理高亮用于演示，不能测量肌肉激活程度。女模可独立调用坐下、起身、行走、打字、训练等动作。

![训练动作、人物和器材总览](docs/contact.jpg)

## 本机复用

在仓库目录执行 **npm ci**。依赖安装后会生成 out/library，直接打开其中的 studio.html。已经安装依赖时运行 **npm run library** 即可重建。运行 **npm test** 检查动作渲染、器械、旧参数兼容和分镜，运行 **npm run pack:library** 更新唯一离线包，打包需 Python 3。Three.js 随离线包分发，许可见包内 THREE-LICENSE.txt。

## 在 Windows 上开工

双击 **Start.cmd**，选 1 看预览、2 导出视频、3 新建一期。新建后打开 episodes 目录里对应的 JSON，改好内容并保存，再选 1 检查分镜。导出时可把有使用权的音乐文件拖到窗口。首次运行会安装 npm 依赖。

环境按 Node.js 24、Edge 或 Chrome、带 FFprobe 的 FFmpeg、思源黑体或微软雅黑配置。仅第 82 期的配乐混音还需要 Python 3 和 NumPy。找不到浏览器时将 CHROME_PATH 设为浏览器可执行文件的绝对路径。

## 命令行

~~~powershell
npm ci
npm test
npm run new -- 83
# 修改 episodes/83.json 后再预览
npm run preview -- 83
npm run render -- 83 "D:\Music\bgm.mp3"
~~~

- 打开 out/83/index.html，点击播放或拖进度条看无声预览。无需启动服务器。
- proof.jpg 是分镜总览。3x4.png 和 4x3.png 分别为 1080×1440 与 1440×1080。两张图均由模型渲染。
- film.mp4 为 1080×1920、30 fps 的 H.264 视频。省略音乐路径时导出无声版。有音乐时输出 AAC，短音乐会循环。默认使用 CPU 编码，有 NVIDIA 编码器时可先执行 `$env:NVENC="1"`。
- 同一期重新渲染会覆盖该期输出。新建命令拒绝覆盖已有配置。

## 两种使用方式

**通用模板** 见 [template.json](episodes/template.json)。按顺序排列镜头，秒数相加就是全片时长。标题分两行，单行建议不超过 10 个汉字。改选题时记得同时替换研究数据、结论和来源。

| type | 画面 | 额外字段 |
|---|---|---|
| duo | 上下两个动作 | 用于开场 |
| squat | 杠铃深蹲 | highlight 可选 both、quads、inner，默认臀部 |
| thrust | 杠铃臀推 | reps 控制完整动作次数，默认 1 |
| groups | 两组人数动画 | groups 填两个组名及人数，各 1 到 100 |
| reveal | 金色扩散、关键词揭晓 | 让此镜头起点对准音乐重拍 |
| credits | 研究说明和出处 | notes 填 1 到 5 行，优先保留动画示意说明 |

**第 82 期复现** 采用独立的 [研究分镜](src/study.js)，包含肌电波形、磁共振、组间差值和片尾。画面依赖本期论文的数据，不能直接替换标题来套用另一项实验。原音乐不随仓库分发。

~~~powershell
python -m pip install numpy
npm run render -- 82 "D:\Music\E20秒26有转场.mp3"
~~~

第 82 期按 46.2 秒编排。17.72 秒提问，20.43 秒揭晓，39.46 秒进入研究说明。换不同节奏的音乐需同步调整 src/study.js 和 src/mix.py。通用模板只做音量调整和片尾淡出。

## 制作下一期

1. 先向原论文核对研究对象、组数、周期、测量方式、单位和结论。分清个人示例与组均值、短期信号与长期变化。
2. 用一句问题开场，展示对照条件，给出预测依据，在重拍揭晓。后半段补充差异和适用范围。结尾留约 6 秒给研究来源、样本和动画说明，不放选择题。
3. 先看双封面和完整动作周期，再看重拍前后、数字和片尾。程序会检查杠铃片与杆的连接、上臂和前臂长度、手部握点、脚底及凳面接触，并核对成片帧数及分辨率。这些检查不能替代人工检查穿模、字幕遮挡或运动科学结论。
4. 先查[目录](docs/catalog.md)复用动作。只有缺少的动作才需要另写关节和器材约束。第 82 期模板内置深蹲与臀推。女生卧推使用独立的 bench.js 和双封面。

## 素材和归属

Plotkin 等（2023），[Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift](https://doi.org/10.3389/fphys.2023.1279170)，Frontiers in Physiology。配套[图 4](assets/fig4.jpg) 和[图 5](assets/fig5.jpg) 依 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。视频裁切并反色显示图 4C 的一例波形，裁切图 5E 的训练前后影像。区间图按正文数据重绘。

原曲、导出成片和本机配置不随仓库分发。发布成片前请另行核实所选音乐的使用权。
