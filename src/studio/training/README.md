# 健身动作

在已加载 Three.js 和本模块构建产物的页面上创建一个渲染器。画布建议使用透明的 1080 × 1920 像素。每次绘制都会清空画布，进度 0 到 1 对应一次完整动作。

```js
const training = window.createWorkoutTraining(THREE, canvas)
training.draw('bench', 0.5)
training.draw('jump', 0.63)
training.draw('ruck', 0.4, { angle: -0.55, scale: 210 })
training.dispose()
```

- 从 `catalog.json` 查动作名、ID 和建议时长，单位为秒。切换动作时复用同一个实例。
- `presets.json` 每行依次是动作族、内部姿势、进度曲线、水平视角、俯仰偏移、中心 X、中心 Y、视野宽度、缩放和可选参数。视角以弧度计。曲线 `rep` 和 `lower` 包含返回动作，`cycle` 使用原始时间。
- 通过 `angle`、`tilt`、`scale`、`x`、`y` 覆盖默认机位。跳远默认跟随重心，指定 `center` 后使用固定机位。跑步机的呼吸面罩可用 `sensor: true` 开启。
- `scenes/` 存各动作的关节、器材和必要的肌肉着色逻辑，`shared/` 存通用步态和渲染函数。`rigs.json` 定义动作族使用的文件和绑定编号，和 `bindings.json` 的数组下标一一对应。新增绑定请追加到末尾。
- `build.cjs` 接收主项目生成的引擎源码和渲染分辨率，返回可加载的浏览器脚本。每次构建都会检查所有绑定。运行时仅编译本地构建产物内的代码，页面需要允许动态函数。
