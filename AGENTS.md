# WorkoutMotion

- 新镜头先用关键词查 docs/catalog.md 或 out/library/catalog.json，再看 docs/library.md 的单个调用示例。优先复用 createWorkoutStudio，直接按镜头进度传入稳定 ID，不必读取全部工程或重新建模。
- 只维护一个当前实现。替换素材沿用 ID 和入口，已有男性角色统一走 kinetic。新增动作只增加必要的姿势或场景模块，保留无关器材、动作与女模。
- 此仓库公开。仅放通用模型和无品牌素材。排除客户原图、广告脚本、音乐、口播、临时文件、个人路径与凭据。
- 更新后运行 npm test 和 npm run pack:library，检查 docs/catalog.md 和唯一的 dist/WorkoutMotion-Library.zip。只提交与任务相关的文件。
