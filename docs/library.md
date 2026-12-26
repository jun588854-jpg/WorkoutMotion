# 动作与场景接口

从 [素材目录](catalog.md) 搜索名称或 ID。下载 [离线包](../dist/WorkoutMotion-Library.zip) 后解压，把示例保存为同目录的 HTML 文件即可运行。全库共用 1080 × 1920 画布。建议一条时间线只创建一个实例。

~~~html
<canvas id="shot" width="1080" height="1920" style="height:90vh"></canvas>
<script src="three.min.js"></script>
<script src="workout-motion.js"></script>
<script src="studio.js"></script>
<script>
const studio = createWorkoutStudio(THREE, document.querySelector('#shot'))
const id = 'scene/sprint'
const seconds = studio.list.find(row => row.id === id).duration
const start = performance.now()
function frame(now) {
  const progress = Math.max(0, (now - start) / 1000 / seconds) % 1
  studio.draw(id, progress)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
</script>
~~~

**draw** 每次清空专用画布并返回该画布。帧进度在 0 到 1 之间，剪辑时可自行重定时。合成多层时，逐层将返回画布绘制到另一张总画布。**studio.dispose()** 在整条时间线结束后调用。动态训练场景依赖浏览器 WebGL 与本地构建出的函数，建议用 Edge 或 Chrome 打开。

~~~js
studio.draw('man/run', 0.45, { clean: true })
studio.draw('woman/type', 0.5)
studio.draw('training/bench', 0.4)
studio.draw('scene/sleep', 0.62)
studio.draw('gym/dumbbell', 0.75, {perform: true})
~~~

单独人物、训练、器材可调机位。男模可传 x、y、scale、angle、tilt，专项训练的参数见[训练说明](../src/studio/training/README.md)。场景含完整背景和运镜。画布以外的预览页底色不会烘焙到透明人物图中。底层使用程序化 Three.js 模型，无需另外下载人物文件。

## 更多机位与肌肉高亮

下载并解压仓库 dist 目录里的 ZIP。将下面内容保存为同目录的 example.html，双击即可运行。相机角度单位为弧度，时间为秒，坐标基于 1080×1920 画布。

~~~html
<canvas id="screen" width="1080" height="1920" style="height:90vh"></canvas>
<script src="three.min.js"></script>
<script src="workout-motion.js"></script>
<script>
const wm = createWorkoutMotion(THREE, document.querySelector('#screen'))
function frame(ms) {
  const t = ms / 1000
  wm.backdrop()
  wm.actor({ motion: 'squat', phase: .5 + .48 * Math.cos(t * 2.6),
    seconds: t, angle: .9, highlight: 'both' })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
</script>
~~~

### 局部肌肉透视

```js
function curl(t) {
  const phase = .5 - .5 * Math.cos(t * Math.PI / 2);
  wm.clear();
  wm.gym('dumbbell', {
    character: 'kinetic', style: 'xray', phase,
    opacityUnderSkin: Math.min(1, t * 2), angle: .62
  });
}
```

每帧传入从 0 开始的秒数。例子里透视层在半秒内显现，角色每四秒完成一次弯举。用 `opacityUnderSkin` 控制透视层的不透明度，范围为 0 到 1，省略时为 1。`style` 还支持 `fiber`、`solid`、`off`，分别切回表面光纹、分区和灰模。站姿始终关闭透视。

| 接口 | 动作 | 透视示意 |
| --- | --- | --- |
| wm.gym | dumbbell、ez | 上臂前侧 |
| wm.gym | cable | 上臂后侧 |
| wm.gym | rower | 大腿前侧、背阔肌、上臂前侧随动作分段显现 |
| wm.gym | rack、kettle | 臀腿联动 |
| wm.actor | squat | highlight 取 both、glutes、quads、inner 或 hamstrings |
| wm.actor | thrust | 默认标出臀大肌 |

`src/kinetic.js` 在体表融合之前依据姿势调整肩、胸背、手臂、臀腿的轮廓。`src/muscle-volume.js` 用局部坐标定义肌腹体积。着色器从可见皮肤向内求交，按深度、遮挡和所在部位显示肌束。运动中长短和宽度变化为视觉模拟。未引入外部解剖模型或肌电数据。此功能用于当前男性角色。

## 按需取用

- 人物用 wm.actor。motion 取 squat 或 thrust。phase 为 0 到 1，分别是站直至下蹲、臀推顶端至下放。seconds 控制光纹时间。返回髋、膝、肩和杠铃中心的二维投影，可用于连接标注线。
- 深蹲高亮可选 glutes、both、quads、inner、hamstrings。臀推使用 glutes。人物手部按杆位置求解，腿部按动作计算，器械与人物同步。
- 器材用 wm.equipment('barbell', {angle:1.1, scale:245})。也可换为 bench 或 plate。单片建议 scale 为 1000，凳子约 395。x、y 设置屏幕中心，tilt 控制俯仰。
- 每次绘制后立即调用 wm.snapshot() 可取得刚才绘制对象的 THREE.Group，用 scene.add(group) 放入自己的场景。快照独立保存当下的姿势、动态网格和材质，共用静态几何。连续动画用 actor 的 phase 驱动。项目未生成带骨骼绑定的 FBX、GLB 或 Blender 文件。
- wm.clear() 清空到透明，wm.backdrop() 画黑色背景。actor 自带地面光影。wm.dispose() 用于整个实例停止使用后释放资源。
- wm.kinetic('标题', 260, 88, '#fffaf4', t) 逐字弹入。wm.strip('结论', 375, 105, t) 从中心揭字。wm.rings(t, 540, 960) 扩散，wm.sweep(500 + 450*t) 扫描，wm.halo(540, 960, 320, '#ffae3344') 打光。t 为该特效开始后的秒数。

![局部肌肉高亮](muscles.jpg)
