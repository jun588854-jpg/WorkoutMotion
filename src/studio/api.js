// A single normalized timeline for all assets, including equipment-only views.
(function (entries) {
  const list = Object.freeze(entries.map((x) => Object.freeze(x)));
  const byId = new Map(list.map((x) => [x.id, x]));
  function createWorkoutStudio(THREE, canvas) {
    if (canvas.width !== 1080 || canvas.height !== 1920)
      throw RangeError("Expected a 1080 × 1920 canvas");
    const engines = new Map();
    let disposed = false;
    const factories = {
      man: window.createWorkoutMan,
      training: window.createWorkoutTraining,
      woman: window.createWorkoutWoman,
      gym: window.createWorkoutMotion,
    };
    function draw(id, progress = 0, options = {}) {
      if (disposed) throw Error("Studio disposed");
      if (!byId.has(id)) throw RangeError("Unknown asset: " + id);
      if (!Number.isFinite(progress)) throw TypeError("Invalid progress");
      const [group, local] = id.split("/"),
        engine = group === "scene" ? "man" : group;
      if (!engines.has(engine))
        engines.set(engine, factories[engine](THREE, canvas));
      const renderer = engines.get(engine),
        u = Math.min(1, Math.max(0, progress));
      const ctx = canvas.getContext("2d");
      ctx.save();
      try {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (group === "gym") {
          const phase = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI);
          renderer.gym(local, {
            phase,
            perform: false,
            angle: 0.7 + 0.55 * Math.sin(2 * Math.PI * u),
            ...options,
          });
        } else renderer.draw(group === "scene" ? id : local, u, options);
        return canvas;
      } finally {
        ctx.restore();
      }
    }
    return {
      list,
      draw,
      dispose() {
        if (!disposed) {
          disposed = true;
          for (const e of engines.values()) e.dispose();
          engines.clear();
        }
      },
    };
  }
  createWorkoutStudio.list = list;
  window.createWorkoutStudio = createWorkoutStudio;
})(__WORKOUT_CATALOG__);
