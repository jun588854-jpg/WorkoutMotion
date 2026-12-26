(function () {
  const { sin, cos, min, max, PI, pow, exp, floor, sqrt } = Math,
    TAU = PI * 2,
    G = "#ffdf83",
    W = "#fff5d9",
    black = "#060708",
    sky = "#7ddce4";
  const pp = (x) => x - floor(x),
    rand = (x) => pp(sin(31.171 * x + 7.4) * 18232.1594),
    cl = (x) => max(0, min(1, x)),
    mix = (a, b, t) => a + (b - a) * t;
  function S(a, b, t) {
    let q = cl((t - a) / (b - a));
    return q * q * (3 - 2 * q);
  }
  function pop(t, d = 0.38) {
    let u = cl(t / d) - 1;
    return 1 + u * u * (2.5 * u + 1.5);
  }
  const cache = {};
  rooms = function (context, name, t) {
    let c = context;
    function save(fn) {
      c.save();
      fn();
      c.restore();
    }
    function move(x, y, z, r, fn, alpha = 1) {
      if (z <= 0 || alpha <= 0) return;
      save(() => {
        c.translate(x, y);
        c.rotate(r);
        c.scale(z, z);
        c.globalAlpha *= cl(alpha);
        fn();
      });
    }
    function grad(x, y, a, b, ...co) {
      let g = c.createLinearGradient(x, y, a, b);
      co.forEach((cc, i) => g.addColorStop(i / (co.length - 1), cc));
      return g;
    }
    const V = (y, b, ...co) => grad(0, y, 0, b, ...co),
      H = (x, a, ...co) => grad(x, 0, a, 0, ...co);
    function R(x, y, w, h, f, r = 0, s, l = 1) {
      if (r) {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fillStyle = f;
        c.fill();
        if (s) {
          c.lineWidth = l;
          c.strokeStyle = s;
          c.stroke();
        }
      } else {
        c.fillStyle = f;
        c.fillRect(x, y, w, h);
      }
    }
    function P(d, f, s, l = 1) {
      let p = new Path2D(d);
      if (f) {
        c.fillStyle = f;
        c.fill(p);
      }
      if (s) {
        c.lineWidth = l;
        c.strokeStyle = s;
        c.stroke(p);
      }
    }
    function O(x, y, w, h, f, s, l = 1, r = 0) {
      c.beginPath();
      c.ellipse(x, y, w, h, r, 0, TAU);
      if (f) {
        c.fillStyle = f;
        c.fill();
      }
      if (s) {
        c.lineWidth = l;
        c.strokeStyle = s;
        c.stroke();
      }
    }
    function L(x, y, a, b, w, color) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke();
    }
    function arc(x, y, r, start, end, w, col) {
      c.beginPath();
      c.arc(x, y, r, start, end);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    function fog(x, y, w, h, col, p = 1) {
      if (w <= 0 || h <= 0 || p <= 0) return;
      save(() => {
        c.translate(x, y);
        c.scale(w, h);
        let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, col);
        g.addColorStop(1, col.slice(0, 7) + "00");
        c.globalAlpha *= cl(p);
        R(-1, -1, 2, 2, g);
      });
    }
    function txt(a, x, y, n, col = W, b = 700, w = 900) {
      c.font = b + " " + n + "px Hans,sans-serif";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillStyle = col;
      c.fillText(a, x, y, w);
    }
    function build(key, w, h, fn) {
      if (!cache[key]) {
        let a = document.createElement("canvas");
        a.width = w;
        a.height = h;
        let old = c;
        c = a.getContext("2d");
        c.lineCap = "round";
        c.lineJoin = "round";
        fn();
        c = old;
        cache[key] = a;
      }
      return cache[key];
    }
    function particles(x, y, w, h, n, color, r = 2.5) {
      for (let i = 0; i < n; i++) {
        let z = rand(i * 7),
          u = x + w * rand(i) + 7 * sin(t * 0.47 + i),
          v = y + h * pp(rand(i + 78) - (0.07 + z * 0.04) * t);
        save(() => {
          c.globalAlpha *= 0.21 + 0.7 * z * z;
          O(u, v, r * z, r * z, color);
        });
      }
    }

    function backdrop(spot = "#425359", x = 497, y = 877) {
      R(-245, -200, 1580, 2410, black);
      fog(x, y, 663, 594, spot);
      fog(x, y - 79, 479, 541, "#d4d6cf0d");
    }
    function slate(x, y, r, accent, amt = 1) {
      fog(x, y, r + 121, 143, accent + "28", amt);
      O(x, y, r + 90, 77, null, "#ffffff0c", 1);
      O(x, y, r, 62, null, accent + "29", 1.2);
      O(x, y, 160, 32, "#00000062");
      fog(x, y, 216, 29, "#050507cc");
    }
    function beam(x, y, a, w, color, alpha) {
      move(
        x,
        y,
        1,
        a,
        () => {
          for (let j = 0; j < 19; j++) {
            const k = 0.4 + j * 0.047;
            c.beginPath();
            c.moveTo(-41, 0);
            c.lineTo(41, 0);
            c.lineTo(k * w, 911);
            c.lineTo(-k * w, 911);
            c.fillStyle = V(0, 911, color + "14", color + "07", color + "00");
            c.fill();
          }
        },
        alpha,
      );
    }
    function windows() {
      return build("blursky", 1480, 795, () => {
        let raw = build("windowlight", 1480, 795, () => {
          for (let j = 0; j < 21; j++) {
            let w = 86 + rand(j) * 113,
              y = 95 + rand(102 + j) * 267,
              x = rand(j + 109) * 1391;
            R(x, y, w, 789 - y, V(y, 789, "#111415", "#0a0c0e"));
            if (j % 3 === 0) {
              R(x + 11, y - 18, 51, 19, "#131519");
              O(x + 32, y - 25, 4, 4, "#ce4235");
            }
            for (let r = 0; r < 25; r++)
              for (let col = 0; col < (w - 21) / 25; col++) {
                let k = rand(j * 340 + col + r * 10),
                  xx = x + 8 + col * 25,
                  yy = y + 11 + r * 23;
                if (k > 0.62)
                  R(
                    xx,
                    yy,
                    11,
                    6,
                    k > 0.94
                      ? "#ffd191"
                      : k > 0.88
                        ? "#d7f6ff"
                        : k > 0.77
                          ? "#837552"
                          : "#597381",
                  );
              }
          }
        });
        save(() => {
          c.filter = "blur(6px)";
          c.drawImage(raw, 0, 0);
        });
        for (let j = 0; j < 80; j++) {
          let x = rand(j * 7) * 1480,
            y = 315 + rand(j + 42) * 364,
            h = 2 + rand(j + 51) * 6;
          O(x, y, h, h, j % 5 === 1 ? "#ffc9812a" : "#f6f3de17");
        }
      });
    }
    function office() {
      return build("office2", 1080, 1920, () => {
        backdrop("#2d3b40", 491, 867);
        save(() => {
          c.globalAlpha = 0.47;
          c.drawImage(windows(), -154, 342);
        });
        for (let x of [88, 317, 763, 997]) {
          R(x, 383, 18, 788, H(x, x + 18, "#242627", "#121414", "#080a0b"));
          L(x - 3, 384, x - 3, 1167, 1.3, "#65788948");
        }
        R(0, 987, 1080, 39, V(987, 1026, "#555554", "#1a1c1e", "#070809"));
        R(0, 1026, 1080, 891, "#080809");
        fog(470, 854, 462, 469, "#8dcad443");
        R(
          0,
          217,
          1080,
          974,
          H(
            0,
            1080,
            "#050707ee",
            "#13191e33",
            "#18282f58",
            "#0c0e1288",
            "#09090be4",
          ),
        );
        // Brushed metal task lamp, adjustable hinge and a real pool of falloff
        L(16, 1122, 111, 817, 19, "#090a0c");
        L(27, 1121, 122, 817, 3, "#797a73");
        L(110, 817, 229, 723, 21, "#131517");
        L(107, 810, 231, 715, 3, "#7c7a77");
        O(111, 817, 20, 20, H(91, 131, "#15171a", "#474742", "#212122"));
        O(111, 817, 8, 8, "#161616", "#605951", 2);
        move(229, 723, 1, -0.34, () => {
          R(-21, -30, 43, 27, H(-21, 22, "#212225", "#55514c", "#0f1113"), 4);
          P(
            "M-68 52 Q-53 -9 -19 -12 Q61 -20 79 52Z",
            H(-68, 79, "#272728", "#535250", "#1a1a1c", "#0e0f12"),
            "#635e54",
            1.5,
          );
          beam(6, 54, 0, 222, "#ffdd96", 0.58);
          O(6, 52, 72, 9, "#ffe49a", "#cec4a9", 2);
          O(6, 51, 66, 6, "#fffadc");
          fog(6, 63, 113, 52, "#ffe4ac89");
        });
      });
    }
    function desk() {
      R(-200, 1098, 1600, 1054, V(1098, 1331, "#212224", "#121214", "#08090a"));
      R(0, 1097, 1080, 4, H(0, 1080, "#ae8656", "#54585d", "#393a3a"));
      fog(211, 1123, 378, 109, "#ffcd7144");
      for (let j = 0; j < 29; j++)
        R(
          98 + rand(701 + j) * 1038,
          1106 + rand(j + 11) * 241,
          54 + rand(j + 98) * 241,
          1,
          "#fff2da09",
        );
      // Stoneware cup. White, narrow ceramic highlights.
      move(185, 1137, 1, 0.01, () => {
        O(0, 0, 87, 16, "#09090ab5");
        O(-57, -69, 32, 35, null, "#959382", 10);
        P(
          "M-56 -124 L-49 -13 Q-46 7 0 7 Q49 6 50 -11 L60 -124Z",
          H(-57, 60, "#8c8472", "#c3b699", "#c7beac", "#908876", "#615c58"),
        );
        O(2, -124, 58, 10, "#524b42", "#d7cfbd", 3);
        O(2, -121, 50, 6, "#1b1410");
        R(-31, -109, 4, 97, "#ffffe030", 3);
        for (let i = 0; i < 4; i++) {
          let h = pp(t * 0.48 + i * 0.26);
          move(
            -18 + 10 * i + 5 * sin(i + t * 3),
            -124 - h * 103,
            0.81,
            0.07 * sin(t * 1.6 + i),
            () => {
              P("M0 0 C-17 -25 28 -47 -8 -86", null, "#fff8db15", 5);
            },
            sin(PI * h),
          );
        }
      });
      move(869, 1134, 1, 0.029, () => {
        O(0, 1, 117, 12, "#080709bd");
        for (let i = 0; i < 3; i++) {
          let x = i * 4 - 106,
            y = -18 - i * 21;
          R(x, y, 183, 20, V(y, y + 20, "#676566", "#484747", "#141517"), 3);
          R(x + 1, y - 3, 190, 4, "#16191c", 2);
          for (let l = 0; l < 3; l++)
            R(x + 11, y + 3 + l * 4, 159, 1, "#abada92b");
        }
        L(-76, -72, 42, -59, 8, "#151515");
        L(-76, -75, 42, -62, 1.7, "#b7ad88");
      });
      // Anodised laptop shell
      fog(498, 1207, 401, 57, "#010203f3");
      move(493, 1189, 1, 0, () => {
        P(
          "M-223 1 L-249 -204 Q-252 -217 -237 -218 L231 -218 Q245 -218 243 -204 L220 1Z",
          grad(-251, -176, 213, 6, "#4c5055", "#363940", "#212328", "#2c3136"),
          "#73777a",
          2,
        );
        L(-233, -216, 232, -216, 1, "#b6b6b7");
        L(-221, -9, 219, -9, 3, "#181b20");
        P(
          "M-271 -6 H265 Q267 9 237 11 H-244 Q-272 11 -271 -6Z",
          V(-6, 11, "#60646a", "#3e4043", "#121315"),
        );
        R(-51, -6, 102, 5, "#121314", 3);
        O(0, -106, 21, 21, null, "#afb4b436", 2);
      });
      move(857, 1208, 1, 0.12, () => {
        R(-103, -32, 188, 74, "#08090b", 14, "#656871", 2);
        R(-100, -31, 182, 63, "#14181d", 11);
        R(-87, -19, 72, 4, "#626969", 2);
        R(-87, -8, 119, 4, "#44484a", 2);
        R(-87, 5, 97, 4, "#323537", 2);
      });
    }
    function atDesk(u, sport) {
      let q = sport ? S(0, 2.39, u) * 0.47 : S(0, 3.35, u),
        drop = sport ? 0 : S(4.36, 5.53, u);
      move(540 - 48 * q, 905 + 10 * q, 1 + 0.137 * q, 0, () => {
        c.translate(-540, -905);
        c.drawImage(office(), 0, 0);
        particles(126, 561, 750, 488, 32, "#ffdfae69", 1.9);
        R(
          312,
          853,
          360,
          389,
          H(312, 672, "#24272c", "#0c0d10", "#101215", "#242528"),
          46,
          "#494b4e",
          2,
        );
        if (!sport) hero(c, 483, 1395, 1.39, "sit", u, 0, { slump: drop });
        else if (u < 0.96)
          worry(472, 758, 1.19, 0, 0, () =>
            hero(c, 483, 1395, 1.39, "sit", u, 0.53, { slump: drop }),
          );
        else {
          const z = S(0.96, 1.63, u);
          worry(491 - 5 * z, 724 - 93 * z, 1.14, 0, 0, () =>
            hero(c, 483, 1533 - 94 * z, 1.31, "stand", u, 0.49 + 0.46 * z),
          );
        }
        fog(482, 941, 241, 158, "#8ddbfe16");
        desk();
        if (!sport) {
          const pct = 20 + roundSafe(18 * (1 - S(0.35, 1.85, u)));
          move(
            478,
            593 + 58 * drop,
            1,
            0,
            () => {
              let col = pct > 24 ? G : "#fa8458";
              fog(0, 0, 187, 99, col + "1b");
              R(-87, -24, 119, 48, "#0d0e11", 8, "#f6ecd6", 3);
              R(36, -8, 5, 16, "#e2d5bb", 2);
              R(-80, -17, (pct / 100) * 107, 34, col, 3);
              txt(pct + "%", 98, -1, 43, col, 750);
            },
            S(0.18, 0.71, u),
          );
          for (let i = 0; i < 2; i++) {
            let a = u - 2.73 - i * 0.79,
              tween = S(0, 0.27, a),
              cy = 741 + 93 * i;
            move(
              786 + 57 * (1 - tween),
              cy,
              1,
              0,
              () => {
                R(-125, -38, 256, 76, "#15171af7", 11, "#76767789", 1.3);
                R(-125, -24, 4, 48, i ? G : sky, 2);
                txt(
                  i ? "明早九点要用" : "方案改好了吗？",
                  3,
                  -2,
                  32,
                  "#fff7e7",
                  650,
                  216,
                );
              },
              tween * (1 - drop),
            );
          }
        }
      });
    }
    function roundSafe(n) {
      return Math.round(n);
    }

    function phone() {
      backdrop("#19343a");
      save(() => {
        c.globalAlpha = 0.21;
        c.drawImage(windows(), -134, 487);
      });
      let q = S(0.53, 2.41, t),
        a = S(0, 0.56, t),
        h = q < 0.55 ? 23 : 7;
      move(
        509,
        918 + 76 * (1 - a),
        0.87 + 0.12 * a + 0.031 * t,
        0.065 - 0.041 * t,
        () => {
          fog(0, 0, 466, 574, "#0f0f10f9");
          R(
            -219,
            -374,
            438,
            756,
            "#08090b",
            58,
            H(-219, 219, "#363532", "#e8e3d2", "#8c8b84", "#6f706f"),
            5,
          );
          R(
            -208,
            -362,
            416,
            733,
            V(-362, 371, "#232529", "#14171a", "#090a0b"),
            52,
          );
          R(-56, -343, 112, 28, "#060607", 20);
          O(37, -329, 7, 7, "#122335");
          txt("睡眠计划", 0, -252, 36, ivory(), 640);
          O(0, -21, 158, 158, null, "#353a3f", 13);
          arc(0, -21, 158, -PI / 2, -PI / 2 + 0.03 + 6.21 * q, 13, G);
          for (let i = 0; i < 60; i++)
            move(0, -21, 1, (i * PI) / 30, () =>
              L(
                0,
                -142,
                0,
                i % 5 ? -139 : -133,
                i % 5 ? 1 : 2,
                i % 5 ? "#64676b" : "#ddd6c1",
              ),
            );
          txt(q > 0.58 ? "起床" : "就寝", 0, -76, 31, "#a1a6ab", 530);
          txt(
            String(floor(h + 0.06) % 24).padStart(2, "0") + ":00",
            0,
            3,
            80,
            "#fffaf1",
            630,
            229,
          );
          txt("8 小时", 0, 72, 25, G, 600);
          R(-167, 178, 338, 1, "#45474b");
          txt("就寝", -98, 222, 24, "#b1b3b6", 520);
          txt("起床", 99, 222, 24, "#b1b3b6", 520);
          txt("23:00", -98, 268, 35, W, 690);
          txt("07:00", 98, 268, 35, G, 690);
          R(-64, 343, 128, 5, "#bcbcbe", 3);
        },
      );
    }
    function ivory() {
      return "#fff9e9";
    }
    // Height-field woven fabric. The soft head depression and fold creases are
    // shaded once, independently from the moving strip of dawn light.
    function cloth(top) {
      const w = top ? 606 : 920,
        h = top ? 368 : 621;
      return build(top ? "linen" : "cover", w, h, () => {
        const arr = new Float32Array(w * h),
          im = c.createImageData(w, h),
          d = im.data;
        let seed = 831;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let u = (2 * i) / w - 1,
              v = (2 * j) / h - 1,
              s = i + j * w;
            let p = u + 0.11 * sin(v * 2 + 0.23) + 0.02 * cos(8 * v),
              r = p * (1 - 0.18 * v);
            let z = top
              ? 56 * pow(max(0, (1 - u * u) * (1 - v * v)), 0.54) -
                43 * exp(-3.3 * (u * u + v * v)) +
                5 * sin(19 * p + 2 * v) * pow(v, 4) +
                4 * sin(25 * v + 1.1 * u) * pow(u, 6)
              : 51 * exp(-3.5 * u * u) * (1 - 0.27 * v) +
                9 * sin(r * 18 + v * 1.16) +
                7 * cos(7 * p - 3 * v) +
                2.5 * sin(38 * r + 4 * v * v) +
                4 * cos(v * 11 - 2 * r) +
                10 * exp(-5 * pow(v + 0.78, 2));
            if (!top) {
              let fold = v + 0.85 + 0.047 * sin(4 * u);
              z +=
                6 * exp(-fold * fold * 138) -
                3 * exp(-360 * (fold - 0.1) * (fold - 0.1));
            }
            arr[s] = z;
          }
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let s = j * w + i,
              k = s * 4,
              dx = (arr[max(0, s - 1)] - arr[min(arr.length - 1, s + 1)]) * 0.5,
              dy = (arr[max(0, s - w)] - arr[min(arr.length - 1, s + w)]) * 0.5;
            seed = (1664525 * seed + 1013904223) >>> 0;
            let normal =
                (0.35 - 0.45 * dx - 0.79 * dy) / sqrt(1 + dx * dx + dy * dy),
              base =
                (top ? 49 : 28) +
                normal * (top ? 87 : 44) +
                arr[s] * 0.16 +
                4 * (seed / 4294967296 - 0.5) +
                1.4 * ((i + j) % 2);
            d[k] = base * 0.92;
            d[k + 1] = base * 0.97;
            d[k + 2] = base * 1.04;
            d[k + 3] = 255;
          }
        c.putImageData(im, 0, 0);
      });
    }
    function bed() {
      let u = t - 3,
        rise = S(1.86, 4.24, u);
      backdrop("#222930");
      move(501, 912, 1 + 0.046 * u, 0.14 - 0.026 * u, () => {
        fog(0, 0, 600, 740, "#070708fe");
        R(
          -406,
          -493,
          812,
          1398,
          H(-406, 406, "#191a1c", "#404447", "#1b1c20"),
          51,
        );
        R(
          -389,
          -477,
          778,
          1398,
          H(-388, 388, "#363c41", "#1e2125", "#15181a"),
          45,
        );
        fog(0, -122, 405, 236, "#030405e3");
        move(-17, -145, 1, -0.09, () => {
          const shape =
            "M-296 -179 Q-37 -161 288 -179 Q276 -70 294 171 Q57 158 -294 176 Q-269 28 -296 -179Z";
          save(() => {
            c.clip(new Path2D(shape));
            c.drawImage(cloth(true), -303, -184);
          });
          P(shape, null, "#d2d2cb36", 1.1);
        });
        fog(-78, -114, 216, 169, "#040407fe");
        save(() => {
          c.beginPath();
          c.rect(-382, -380, 509, 564);
          c.clip();
          move(-82, -135 + 3 * sin(t * 2), 1, -0.46, () =>
            hero(c, 0, 0, 1.14, "sleep", t, 0, { angle: 0.14, tilt: 0.08 }),
          );
        });
        move(0, 101 + 5 * sin(t * 2), 1, 0, () => {
          const d =
            "M-440 -83 C-225 -114 -192 -38 10 -60 Q237 -73 414 -112 L420 575 H-440Z";
          save(() => {
            c.clip(new Path2D(d));
            c.drawImage(cloth(false), -460, -120);
          });
          P(d, null, "#b9b9b84a", 2);
          P(
            "M-437 -75 C-221 -106 -196 -31 12 -52 Q240 -66 415 -103",
            null,
            "#06070a44",
            2,
          );
        });
        fog(-341, -236, 355, 407, "#7fbfdc20", 1 - rise);
        save(() => {
          c.globalCompositeOperation = "screen";
          c.globalAlpha = 0.44 * rise;
          c.translate(-836 + 474 * rise, -614);
          c.rotate(-0.37);
          for (let j = 0; j < 3; j++)
            R(
              -97 + j * 263,
              0,
              227,
              1460,
              H(
                -97 + j * 263,
                130 + j * 263,
                "#ffcb7224",
                "#ffdda06a",
                "#ffdc9f63",
                "#ffc46516",
              ),
            );
        });
      });
      fog(164, 540, 815, 673, "#ffd78c45", rise);
      txt(
        rise < 0.6 ? "23:00" : "07:00",
        777,
        592,
        52,
        rise < 0.6 ? sky : G,
        680,
      );
      particles(113, 418, 778, 803, 38, "#ffd89194", 2.4);
    }
    // The two halves share one clock, the same room and time, and contrasting gestures.
    function bedsideAlarm(x, y, rings, off) {
      const a = 0.047 * sin(t * 54) * rings;
      move(x, y - 4 * rings * Math.abs(sin(t * 27)), 1, a, () => {
        fog(0, 8, 165, 56, "#000000d4");
        const digit = off ? "#ffe7a5" : rings > 0.1 ? "#ff977a" : "#8edbec";
        for (let j of [-1, 1]) {
          L(j * 72, 24, j * 82, 48, 9, "#494240");
          if (rings > 0)
            for (let k = 0; k < 2; k++)
              move(
                j * (127 + 17 * k),
                -14,
                1,
                0,
                () => {
                  L(0, 0, 4 * j, -7, 4, digit);
                  L(-4 * j, 20, 6 * j, 26, 4, digit);
                },
                rings * (0.71 + 0.29 * cos(22 * t + k)),
              );
        }
        R(
          -108,
          -46,
          216,
          90,
          V(-45, 45, "#aaa79f", "#656970", "#232630", "#121316"),
          22,
          "#ddd0bd81",
          2,
        );
        R(-101, -40, 202, 77, "#10121b", 18, "#8f847c", 1.25);
        R(-27, -51, 54, 5, "#bdb7aa", 2);
        fog(0, 0, 125, 72, digit + "31");
        txt("07:00", 0, -2, 51, digit, 625);
      });
    }
    function snooze() {
      const p = t / 2.72;
      backdrop("#183045");
      let x = 500;
      R(128, 290, 787, 805, V(310, 1094, "#223444", "#96c1d6", "#465768"));
      save(() => {
        c.beginPath();
        c.rect(128, 415, 787, 666);
        c.clip();
        c.globalAlpha = 0.51;
        c.drawImage(windows(), -44, 342, 1146, 792);
      });
      for (let k of [-1, 1])
        for (let j = 0; j < 11; j++) {
          let xx = x + k * (46 + 52 * j);
          R(
            xx - 26,
            285,
            54,
            800,
            H(xx - 26, xx + 26, "#0c1119", "#263340", "#121720"),
          );
        }
      R(-12, 1071, 1116, 17, V(1071, 1088, "#ac9675", "#46372e", "#131414"));
      fog(x, 895, 482, 409, "#4b617f88");
      const lift =
        0.56 * S(0.2, 0.6, t) * (1 - S(0.66, 1.12, t)) +
        0.35 * S(1.42, 1.67, t) * (1 - S(1.78, 2.35, t));
      hero(c, x, 1600 - 85 * lift, 1.57, "awake", t, lift, {
        angle: 1.03 + 0.32 * p,
        stretch: 0,
      });
      R(
        -4,
        1032,
        1096,
        690,
        V(1032, 1247, "#06091700", "#06091291", "#060708"),
      );
      R(-5, 1154, 1090, 325, V(1154, 1400, "#4a3830", "#1b191c", "#070809"));
      move(499, 1132, 1.58 + 0.6 * (1 - S(0.0, 0.8, t)), 0, () =>
        bedsideAlarm(0, 0, 1 - S(1.61, 2.18, t), false),
      );
    }
    function morning() {
      let u = t - 7.4,
        q = S(3.28, 4.04, u),
        light = S(0.56, 2.58, u);
      for (let i of [0, 1])
        save(() => {
          let edge = 505 - 514 * q,
            x = i ? 757 - 415 * q : 275 - 514 * q;
          if (!i && q >= 1) return;
          c.beginPath();
          c.rect(i ? edge : 0, 420, i ? 1080 - edge : max(0, edge), 978);
          c.clip();
          let clr = i ? G : sky;
          backdrop(i ? "#433a2a" : "#142c39", x, 899);
          let open = i ? 0.08 + 0.92 * light : 0.061;
          const r = 45 + open * 186;
          R(
            x - r,
            468,
            r * 2,
            573,
            V(
              485,
              1012,
              i ? "#b49568" : "#627984",
              i ? "#ffdb93" : "#7894a1",
              i ? "#dac5a7" : "#748994",
            ),
          );
          save(() => {
            c.beginPath();
            c.rect(x - r, 481, r * 2, 549);
            c.clip();
            c.globalAlpha = 0.29;
            c.drawImage(windows(), x - 482, 657, 1168, 558);
          });
          for (let k of [-1, 1]) {
            R(x + k * r - 4, 472, 8, 579, clr + "77");
            for (let j = 0; j < 7; j++) {
              const xx = x + k * (r + 22 + j * 38);
              R(
                xx - 20,
                454,
                40,
                606,
                H(
                  xx - 20,
                  xx + 20,
                  "#131821",
                  i ? "#51433a" : "#263340",
                  "#14181d",
                ),
              );
            }
          }
          R(
            x - 477,
            1035,
            960,
            15,
            V(1035, 1050, "#8f7a64", "#342f2c", "#131414"),
          );
          fog(x, 879, 495, 409, i ? "#ffb44386" : "#465d6582");
          if (i) {
            beam(x + 96, 467, 0.34, 318, "#ffde98", 0.57 * light);
            particles(x - 202, 564, 406, 511, 45, "#ffeaad9a", 2.7);
          }
          let arcLift = S(0.45, 1.88, u) * (1 - S(2.64, 4.19, u)),
            wake = i
              ? S(0.03, 0.91, u)
              : 0.44 * S(0.08, 0.58, u) * (1 - S(0.58, 1.34, u)) +
                0.19 * S(1.66, 1.99, u) * (1 - S(2.04, 2.45, u));
          const s = 1.115 + 0.154 * q;
          hero(c, x, 1438 + 83 * q + (1 - wake) * 55, s, "awake", u, wake, {
            angle: i ? 1.56 + 0.42 * q : 0.76,
            stretch: i ? arcLift : 0,
          });
          R(
            -12,
            1034,
            1120,
            750,
            V(1034, 1328, "#06070800", "#06070891", "#060708"),
          );
          if (q < 1)
            move(
              x,
              0,
              1,
              0,
              () => {
                const r = i ? 1 - S(0.32, 0.73, u) : 1 - S(2.54, 2.91, u);
                R(
                  -209,
                  1165,
                  418,
                  2,
                  H(-209, 209, clr + "00", clr + "ba", clr + "00"),
                );
                bedsideAlarm(0, 1117, r, i && r < 0.08);
                txt(i ? "睡得好" : "没睡好", 0, 1231, 46, clr, 695);
              },
              1 - q,
            );
        });
      if (q < 1)
        R(
          503 - 515 * q,
          483,
          2,
          829,
          V(483, 1312, "#e9decb00", "#e9decb89", "#e9decb00"),
        );
      let label = S(11.42, 11.91, t),
        n = S(11.8, 12.46, t);
      move(
        747,
        847 + (1 - label) * 24,
        1,
        0,
        () => {
          txt("成本", 0, -84, 44, W, 640);
          L(-100, -85, -67, -85, 2, "#b49358");
          L(67, -85, 100, -85, 2, "#b49358");
          move(
            0,
            56 - 23 * n,
            1,
            0,
            () => {
              fog(0, 0, 209, 202, "#ffba3623");
              txt("¥0", 0, -4, 137, "#ffdc89", 715);
            },
            n,
          );
        },
        label,
      );
    }
    // Split each orbit at its depth crossings, so the archived actor occludes the back half.
    function worry(x, y, sz, release, runTime, drawActor) {
      if (runTime >= 3.9) {
        drawActor();
        return;
      }
      const intro = 0.35 + 0.65 * S(0, 0.42, t);
      function strands(front) {
        for (let j = 0; j < 7; j++) {
          const v = runTime - 0.32 * j,
            free = S(0, 1.59, v),
            fade = 1 - S(0.83, 1.92, v);
          const loose = cl(release * (1.22 - 0.052 * j)),
            k = loose * 0.76 + free * 0.24;
          const w = 2.14 * j + t * (1.28 - 0.54 * loose),
            tilt = sin(1.92 * j + 0.43 * t);
          const stretch = 81 + 4 * j + loose * (105 + 9 * j),
            rise = 30 + 3 * j + loose * (26 + 4 * j);
          const rough = 1 - 0.88 * loose,
            rank = sin(j * 3.4) * (0.6 + loose);
          move(
            x,
            y,
            sz,
            0,
            () => {
              c.beginPath();
              for (let l = 0; l <= 96; l++) {
                const b = PI * ((front ? 0 : 1) + l / 96),
                  a = b / TAU;
                const twist = (j % 2 ? 1 : -1) * (b * (4 + (j % 3)) + w);
                const dx =
                  stretch * cos(b) +
                  rough * (18 * sin(twist) + 9 * cos(3 * b - w)) +
                  8 * sin(3 * b + w);
                const dy =
                  rise * sin(b) +
                  tilt * (26 + 12 * loose) * cos(b) +
                  rough * (17 * cos(twist) + 8 * sin(3 * b - w) - 17) +
                  11 * sin(2 * b + w);
                const tx = -112 - 510 * a - 200 * free,
                  ty =
                    45 +
                    rank * 66 +
                    68 * a +
                    sin(11 * a + w * 3) * 24 * (1 - free * 0.7);
                const px = mix(dx, tx, free),
                  py = mix(dy + rank * 14, ty, free);
                if (l === 0) c.moveTo(px, py);
                else c.lineTo(px, py);
              }
              const tr = S(0.18, 0.95, k);
              c.strokeStyle =
                "rgb(" +
                [mix(193, 255, tr), mix(218, 205, tr), mix(242, 118, tr)]
                  .map(Math.round)
                  .join(",") +
                ")";
              c.lineWidth = (front ? 2.46 : 2.1) + 0.48 * sin(j * 1.62);
              c.stroke();
              c.globalAlpha *= 0.105;
              c.lineWidth = 8;
              c.stroke();
            },
            intro *
              fade *
              (front ? 0.88 : 0.61) *
              (1 - 0.19 * loose) *
              (0.88 + 0.11 * cos(j)),
          );
        }
      }
      strands(false);
      drawActor();
      strands(true);
    }
    function gym() {
      let u = t - 2.9;
      backdrop("#333331", 509, 912);
      beam(331, 439, -0.24, 267, "#fbe5ba", 0.23);
      beam(777, 486, 0.19, 203, "#c6d2e7", 0.15);
      for (let k = 0; k < 3; k++) {
        L(46, 1087 + k * 66, 970, 1087 + k * 66, 1, "#d4c1980b");
      }
      slate(500, 1273, 349, G);
      particles(112, 531, 816, 643, 45, "#e4c786", 1.7);
      // Two curls, two permanent steps towards release, including the lowering phase.
      const release =
        0.44 * S(0.06, 0.97, u) + 0.46 * S(1.68, 2.6, u) + 0.1 * S(0, 3.3, u);
      worry(514 - 6 * release, 681, 0.93, release, 0, () =>
        hero(c, 500, 1269, 0.946, "lift", u, 0.74 + 0.18 * S(0, 3.24, u), {
          angle: 0.62 + 0.57 * S(0, 3.29, u),
        }),
      );
    }
    // The former confidence shot's gold source is fixed to the moving ribcage.
    function runner(x, stride, m, beats, drive) {
      const life = ((beats - 2.99) * 5) / 11,
        z = S(0.01, 0.51, life);
      let hx, hy;
      const look = {
        drive10: drive,
        onChest: (a, b) => {
          hx = a;
          hy = b;
        },
      };
      if (z <= 0.001) {
        hero(c, x, 1246, 1.04, "run", stride * 0.35, m, look);
        return;
      }
      const body = build("running-pass11", 1080, 1450, () => {}),
        g = body.getContext("2d");
      g.clearRect(0, 0, body.width, body.height);
      hero(g, x, 1246, 1.04, "run", stride * 0.35, m, look);
      if (!Number.isFinite(hx + hy))
        throw new Error("Missing chest projection");
      const breath = sin(life * 3.24),
        scale = 0.895;
      // The ripples expand behind the torso. The light source stays in front.
      fog(hx, hy, 444, 439, "#ab6e278d", z);
      fog(hx, hy, 354, 332, "#ffc85848", z);
      for (let j = 0; j < 3; j++) {
        let d = (life - 0.405 * j - 0.019) / 1.61;
        if (d < 0 || d >= 1) continue;
        const r = 23 + 443 * d;
        arc(
          hx,
          hy,
          r,
          -PI,
          PI,
          2.6,
          "rgba(249,200,122," +
            0.56 * (1 - d) * (1 - d) * S(0, 0.145, d) * z +
            ")",
        );
      }
      c.drawImage(body, 0, 0);
      move(hx, hy, scale, 0, () => {
        fog(0, 0, 317, 277, "#f8ab4f66", z);
        fog(0, 0, 99 + 28 * breath, 82 + 19 * breath, "#ffb224b6", z);
        fog(0, 0, 52 + 8 * breath, 47 + 7 * breath, "#ffd76df8", z);
        fog(0, 0, 23 + 3 * breath, 21 + 3 * breath, "#fff9dcf9", z);
        for (let i = 0; i < 51; i++) {
          const v = pp(rand(i) + life * (0.27 + 0.23 * rand(i + 37))),
            a = i * 0.577 + sin(t + i) * 0.021,
            r = 389 * v;
          move(
            r * cos(a),
            r * sin(a) * 0.78,
            1,
            a,
            () => L(0, 0, v * v * 55, 0, 1.8 + rand(i) * 1.23, "#ffdc81"),
            z * (1 - v) * 0.92 * (1 - S(328 * life, 328 * life + 65, r)),
          );
        }
      });
    }
    function run() {
      // Time in music beats. Integrate cadence, so the speed change cannot skip an arm swing.
      const u = t - 6.2,
        b = (u * 11) / 5;
      const ramp = (at, d) => {
        const n = cl((b - at) / d);
        return d * n * n * n * (1 - 0.5 * n) + max(0, b - at - d);
      };
      const stride = b + 0.85 * ramp(3, 1.5) + 0.15 * ramp(4.5, 2.5);
      const z = S(0.19, 2.84, b),
        sprint = S(3, 4.5, b),
        fast = 0.85 * sprint + 0.15 * S(4.5, 7, b);

      const x = 428 + 47 * z + 78 * S(3, 5.15, b) + 9 * S(5.15, 7.89, b),
        meters = stride * 357 - (x - 428);
      const phase = pp((meters * 0.112) / 1480) * 1480;
      c.save();
      c.translate(508, 915);
      c.scale(1 + fast * 0.077, 1 + fast * 0.077);
      c.translate(-508, -915);
      backdrop("#272929");
      save(() => {
        c.globalAlpha = 0.28 + 0.11 * fast;
        for (let i = -1; i < 2; i++)
          c.drawImage(windows(), -phase + i * 1480, 437);
      });
      R(0, 449, 1080, 938, H(0, 1080, "#050608c5", "#10111347", "#050607ba"));
      R(0, 1189, 1080, 811, V(1189, 1382, "#151617", "#080809"));
      for (let i = 0; i < 4; i++) {
        let j = pp((243 + 886 * i - 0.52 * meters) / 3544) * 3544 - 1102;
        move(j, 1190, 1, 0, () => {
          R(-9, -617, 18, 626, H(-9, 9, "#101215", "#464645", "#121314"), 2);
          R(-20, -102, 41, 103, H(-20, 21, "#262726", "#424343", "#131315"), 5);
          P("M0 -565Q3 -627 57 -627H139", null, "#333432", 11);
          R(64, -637, 136, 15, H(62, 200, "#403e38", "#1c1c1d"), 7);
          R(73, -622, 123, 6, "#eee7c7", 2);
          fog(132, -613, 194, 94, "#ffcf765a");
          fog(132, -559, 244, 177, "#e3a35d39");
          beam(131, -616, 0, 267, "#ffca76", 0.64);
          fog(160, 39, 411, 67, "#ffbc564b");
        });
      }
      for (let j = 0; j < 7; j++) {
        let q = pp((j * 321 - meters) / 2247) * 2247 - 278;
        L(q, 1278, q + 174, 1278, 3, "#e4e1d752");
      }
      fog(x, 1249, 227, 29, "#000000cf");
      fog(x, 899, 288, 410, "#e9b75a24");
      const freed = 0.105 + 0.68 * S(2.8, 4.47, b),
        foot = x + 57 - 357 * pp(stride);
      const flash = pow(1 - pp(stride), 2) * S(0.8, 1.74, u);
      fog(foot, 1244, 126, 32, "#ffad57c8", flash);
      for (let j = 0; j < 30; j++) {
        let trail = pp(j / 30 + stride * 0.63),
          xx = x - 22 - trail * 573,
          yy = 1249 - 67 * rand(j + 81) * sin(PI * trail);
        move(
          xx,
          yy,
          1,
          0,
          () => {
            L(
              0,
              0,
              -(24 + 27 * fast) * trail,
              1.5,
              2 + 1.64 * rand(j + 21),
              "#ffe7ab",
            );
          },
          (1 - trail) * freed * freed,
        );
      }
      for (let j = 0; j < 19; j++) {
        let p = pp(
            rand(j) +
              (stride * 0.34 + 0.066 * max(0, b - 3)) * (0.66 + 0.64 * rand(j)),
          ),
          xx = x - 136 - p * 471,
          yy = 744 + rand(j + 70) * 441;
        move(
          xx,
          yy,
          1,
          0,
          () =>
            L(
              0,
              0,
              -52 - p * 124 - 79 * fast,
              0,
              0.7 + rand(j) + 0.65 * fast,
              j % 2 ? "#c9d5dd53" : "#fec7776b",
            ),
          (0.14 + 0.72 * fast) * sin(PI * p),
        );
      }
      worry(
        x + 45,
        638 + 15 * cos(2 * (PI * stride - 1.08)),
        1,
        1,
        3.92 * cl(b / 2.92),
        () => runner(x, stride, 0.55 + 0.25 * z + 0.2 * fast, b, fast),
      );
      c.restore();
    }
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (name === "bedCue") {
      backdrop("#193849");
      {
        move(504, 878, 1.95 + 0.4 * t, -0.11 + 0.2 * t, () => {
          bedsideAlarm(0, 0, 0.91 - t * 0.67, false);
        });
      }
    }
    if (name === "work") atDesk(t, false);
    if (name === "snooze") snooze();
    if (name === "rest") {
      if (t < 3) phone();
      else if (t < 7.4) bed();
      else morning();
    }
    if (name === "sport") {
      if (t < 2.9) atDesk(t, true);
      else if (t < 6.2) gym();
      else run();
    }
    R(
      0,
      0,
      1080,
      570,
      V(0, 570, "#050607", "#050607f5", "#050607d0", "#06070800"),
    );
    R(
      0,
      1217,
      1080,
      703,
      V(1217, 1920, "#06070800", "#060708ef", "#050607", "#050607"),
    );
    R(
      0,
      0,
      1080,
      1920,
      H(0, 1080, "#0506079c", "#06070800", "#06070800", "#0506079c"),
    );
    for (let cut of name === "rest"
      ? [3, 7.4]
      : name === "sport"
        ? [2.9, 6.2]
        : []) {
      if (Math.abs(t - cut) < 0.19)
        fog(
          496,
          886,
          933,
          1111,
          "#ffdc9161",
          1 - S(0, 0.19, Math.abs(t - cut)),
        );
    }
    c.restore();
  };
})();
