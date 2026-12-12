# WorkoutMotion · 黑金健身实验室

用第 82 期《深蹲和臀推，哪个更练臀？》的三维小人做竖屏科普短片。人物、杠铃、训练凳、金色肌肉纹路和两种封面共用一套模型。

## v11 肌肉透视

解压[离线模型库](dist/WorkoutMotion-Library.zip)，打开 **compare.html**。拖动进度条，观察哑铃弯举时上臂前侧的两束肌肉如何缩短、隆起，再沿着手臂拉长。切换「版本对照」，可以同步查看 v10 和 v11 的全身或局部。拖动画面可以旋转机位。

![弯举、下压、深蹲、臀推和划船的局部肌肉透视](docs/kinetic-v11.jpg)

深蹲可以单独查看臀大肌、股四头肌、内收肌群和大腿后侧。划船从蹬腿到拉柄，依次突出大腿、背部和上臂。选择「灰模」可以关掉金色，直接查看肩、肘、腰、髋、膝的轮廓。

调用 `character: "kinetic"` 启用新版男性角色。它默认使用 `style: "xray"`，可以切回原有光纹。肌束是简化的三维示意，由动作和关节姿势控制。颜色和出现时机只用于引导观察，不能用于测量肌肉激活程度。原有角色和独立卧推工作台保持原设置。详见[动画接口](docs/library.md)。

## v10 封面男生

解压[离线模型库](dist/WorkoutMotion-Library.zip)，打开 **anatomy.html**。选深蹲和「轮廓」，把进度拖到最低点，再切换 v9 和 v10。斜后方能看到下背向臀部的过渡，侧面可以检查大腿与下腹的间隙。杠铃跟随上背倾斜，屈肘时肩部和上臂的轮廓也会随姿势改变。脚本使用 `character: "sculpted"`。

![深蹲最低点的三个机位，左为 v9，右为 v10](docs/squat-v10.png)

## v9 封面男生

深蹲时，臀部下缘有一段更长的圆弧，连接大腿根。躯干与四肢在肩和髋连接，屈髋、屈肘、屈膝时为靠近的肢体保留间隙。在肌肉观察室选择「轮廓」可查看灰模。脚本可用 `character: "rounded"` 调用。

![v9 深蹲侧面、斜后方与站姿](docs/rounded-v9.png)

## v8 封面男生

三个观察页面的「封面男生 · v8」使用同一张体表连接肩背、手臂、腰胯和双腿。选择自然站姿观察肩部，或在肌肉观察室中选择深蹲和「轮廓」观察下背到大腿的转折。脚本通过 `character: "continuous"` 调用。

## v7 封面男生

在模型库、肌肉观察室或器材馆中选择「封面男生 · v7」。自然站姿可以旋转观察，深蹲与臀推可以拖动进度。手臂和腿在屈伸时各自使用一张连续的曲面，模型会随姿势改变身体接触处的阴影。脚本通过 `character: "figure"` 调用。

## v6 经典男生

解压后打开 index.html，先看自然站姿。播放可旋转一周，拖动角度即可定格。在同一机位切换 v6、v5 和 v4，或进入肌肉观察室及器材馆查看训练动作。旧脚本省略 character 时沿用运动版。

```js
wm.actor({ character: "athletic", motion: "stand", angle: Math.PI / 2, tilt: 0 });
wm.clear();
wm.actor({ character: "athletic", motion: "squat", phase: 0.96, angle: 0.615 });
```

## v5 经典男生 · 82

打开 index.html 选深蹲或臀推，在「男性角色」里切换经典和运动版。肌肉观察室和器材馆沿用相同选项。经典版使用哑光炭灰材质、简化的足部和贴合体表的弧形高亮。高亮用于标明肌群位置，亮度不表示肌电数值。

使用 character 为 "classic" 可保留 v5 造型。

```js
wm.actor({character:"classic",motion:"squat",phase:0.962,angle:0.615,tilt:0.021});
wm.clear();
wm.gym("dumbbell",{character:"classic",perform:true,phase:0.7});
```

## v4 器材馆

解压 [离线模型库](dist/WorkoutMotion-Library.zip) 后打开 **gym.html**。器材馆收录 21 件器材，分为自由重量、力量器械、有氧训练和小器械。点缩略图切换，拖动画面旋转，拖动进度条定格。「透明 PNG」会保存 1080 × 1080 的模型图，不带页面文字或地面光影。

![器材馆的六组动作示意](docs/gym.jpg)

标记「动作」的六件器材可切换人物演示和单独展示。可调训练凳、动感单车、跑步机有机械运动演示。其余器材可旋转观察。颜色仅标示动作涉及的部分肌群。页面下方可复制当前镜头的调用代码。

```js
// 与模型库共用 1080 × 1920 画布，角度为弧度，phase 取 0 到 1。
const wm = createWorkoutMotion(THREE, canvas);
wm.clear();
wm.gym("rower", { perform: true, phase: 0.8, angle: 0.32, shadow: false });
const available = Object.keys(wm.inventory);
```

人物示范可选 `dumbbell`、`kettle`、`ez`、`rack`、`cable`、`rower`。设置 `perform: false` 仅显示器材，设置 `style: "off"` 关闭肌肉高亮。人物往复动作让 phase 从 0 到 1 再回到 0，动感单车和跑步机则循环从 0 到 1。

## 肌肉观察室

解压 [离线模型库](dist/WorkoutMotion-Library.zip)，打开 **anatomy.html**。选择深蹲、臀推或卧推，切换肌群与机位，可以慢放、定格、隐藏杠铃或保存当前方形画面。橙金色纤维是动作示意，不能用于比较肌电强度或训练效果。

v3 将腰、臀和近端大腿连接为连续曲面，肌纤维直接绘制在表面。打开 anatomy.html 后选「深蹲 → 臀肌」，切换「轮廓」可对照动作。女生照镜子时的站姿也使用了这套曲面。

![臀部模型 v2 与 v3 对照](docs/anatomy.jpg)

两个工作台都支持 `style` 参数，取值为 `fiber`（纤维）、`solid`（分区）或 `off`（轮廓）。`equipmentVisible: false` 隐藏杠铃和卧推架，保留训练凳。深蹲可通过 `highlight: "hamstrings"` 选择大腿后侧。卧推可通过 `target` 选择 `chest`、`shoulder`、`triceps` 或 `all`。

## 女生卧推与产品动效

下载 [离线模型库 ZIP](dist/WorkoutMotion-Library.zip)，解压后打开 **bench.html**，或从首页进入「女生卧推与产品动效」。可以拖动卧推高度和机位，切换肌肉高亮，保存透明 PNG，导出两种封面。点击镜头名称可定位到撕袋、配方拆解、瓶身放大等动画。

![女生卧推、照镜子与包装演示](docs/bench.jpg)

46.2 秒无声示例保留 20.26 秒的发力转场。示例采用通用图形，可在页面内换成本地透明图片，刷新后复原。参见 [调用方法与素材规格](docs/bench.md)。


## 先用模型库

下载 [WorkoutMotion-Library.zip](dist/WorkoutMotion-Library.zip)，解压后双击 **index.html**。无需安装 Node.js 或联网。拖动相机与动作进度，切换肌群、选择动效，或保存带透明背景的 PNG。页面底部会显示当前参数的调用代码。

![深蹲、臀推、杠铃、杠铃片与训练凳](docs/models.jpg)

模型采用 Three.js 参数化几何、关节位置计算和着色器。想在其他视频里直接复用，复制解压后的 three.min.js、workout-motion.js 和 THREE-LICENSE.txt，按 [接口示例](docs/library.md) 调用。它们能独立于本期的论文、标题、配乐运行。


![第 82 期分镜](docs/storyboard.jpg)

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
4. 新动作需要在 [rig.js](src/rig.js) 中实现骨架运动及器械接触，再接入 template.js 和 cover.js。第 82 期模板内置深蹲与臀推。女生卧推使用独立的 bench.js 和双封面。

## 素材和归属

Plotkin 等（2023），[Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift](https://doi.org/10.3389/fphys.2023.1279170)，Frontiers in Physiology。配套[图 4](assets/fig4.jpg) 和[图 5](assets/fig5.jpg) 依 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。视频裁切并反色显示图 4C 的一例波形，裁切图 5E 的训练前后影像。区间图按正文数据重绘。

原曲、导出成片和本机配置不随仓库分发。发布成片前请另行核实所选音乐的使用权。
