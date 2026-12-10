# 女生卧推与产品动效

运行 `npm run library` 后打开 `out/library/bench.html`。离线压缩包里也有相同入口。模型包含连续曲面四肢、马尾、手指、训练凳、安全架、握杆和杠铃片。示例时间轴与原有第 82 期模板各自独立。

## 在自己的页面中调用

复制同目录的 three.min.js、THREE-LICENSE.txt、bench.js，然后在网页中写入以下内容。

~~~html
<canvas id="film" style="width:360px"></canvas>
<script src="three.min.js"></script>
<script src="bench.js"></script>
<script>
  const panel = createBenchStudio(THREE, document.getElementById('film'))
  panel.pose({lift: 0.8, angle: -0.55, zoom: 520, highlight: true, transparent: true})
  // panel.frame(20.26)  // 按秒绘制指定帧
  // const png = panel.cover(false)  // false 为 3:4，true 为 4:3
</script>
~~~

输出画布为 1080 × 1920。lift 从 0 到 1，angle 为弧度。封面调用会重绘画布，保存后再次调用 pose 或 frame 即可恢复。制作逐帧动画时用 `panel.frame(i / 30)`，帧号从 0 到 1385。

## 替换素材

用 `panel.replace("jar", image)` 传入已解码的图片或 Canvas。替换后再次绘制。页面选择器只在本机内存中处理素材。准备透明底、无额外留白的正面图。

| 参数 | 素材 | 参考宽高 |
| --- | --- | --- |
| jar | 瓶身 | 1069 × 1948 |
| sachet | 撕口小袋 | 469 × 530 |
| candy | 单颗 | 320 × 320 |
| comparison | 同屏对比物 | 500 × 320 |
| fruit | 口味图 | 320 × 320 |

瓶身放大镜默认截取左上角 (767, 1144)、大小 285 × 282 的区域。标签位置变化时，在 src/bench/product.js 同步调整 point6 的截图范围和 target6 的手指目标。画面与台词分别在 src/bench/film.js、product.js、cover.js 内，修改后重新运行构建命令。压缩包不含商业包装、商单文案、音乐、字体或成片。发布前自行核对素材授权与产品信息。
