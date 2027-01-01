import { finishProject } from "./finishing";
import * as T from "three";
// Each prop unfolds from a pivot on the surface of the lid.
function makeLayer(id, kind, i, j, box, state) {
  const group = new T.Group(),
    props = [],
    motions = [];
  const base = kind === "base";
  const navy = 0x202444,
    white = 0xfff5e0,
    red = 0xfa4244,
    yellow = 0xffb829,
    mint = 0x24deb7,
    blue = 0x3453fc,
    purple = 0x8746ee;
  const accent = [yellow, mint, red][i] ?? blue;
  function prop(x, z, delay = 0) {
    const g = new T.Group();
    group.add(g);
    g.position.set(x, 0, z);
    props.push({ g, delay });
    return g;
  }
  function light(m) {
    m.material.emissive.copy(m.material.color);
    m.material.emissiveIntensity = 0.56;
    return m;
  }
  function disc(g, c, x, y, z, r) {
    const m = new T.Mesh(
      new T.CylinderGeometry(r, r, 0.08, 32),
      new T.MeshStandardMaterial({ color: c }),
    );
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function tree(x, z, h) {
    const g = prop(x, z, 0.2);
    box(g, 0x975537, 0, 0.3, 0, 0.15, 0.6, 0.15);
    for (let n = 0; n < 3; n++)
      box(
        g,
        [0x11864b, 0x38b65a, 0x9ed942][n],
        0,
        0.45 + n * h * 0.3,
        0,
        0.67 - n * 0.15,
        h * 0.4,
        0.67 - n * 0.15,
        0.06,
      );
  }
  function display(g, y, z, w, h, kind) {
    box(g, navy, 0, y, z, w, h, 0.19, 0.085);
    const screen = new T.Group();
    g.add(screen);
    screen.position.set(0, y, z + 0.1);
    screen.scale.set(w / 3, h / 1.6, 1);
    box(screen, kind === "sun" ? 0xff7373 : 0x131a39, 0, 0, 0, 2.8, 1.4, 0.03);
    if (kind === "sun") {
      const sun = light(disc(screen, 0xffd456, 0.56, 0.2, 0.05, 0.41));
      motions.push((t) => (sun.position.y = 0.23 - 0.25 * Math.cos(t * 2)));
      for (let n = 0; n < 3; n++)
        for (let k = -6; k <= 6; k++) {
          const h = 0.75 - 0.21 * n + 0.27 * Math.cos(k * 0.8 + n * 2);
          box(
            screen,
            [0xbd4585, 0x703799, 0x392b7a][n],
            k * 0.212,
            -0.68 + h / 2,
            0.12 + n * 0.05,
            0.215,
            h,
            0.04,
          );
        }
    } else if (kind === "play") {
      for (let n = 0; n < 12; n++)
        box(
          screen,
          n < 6 ? red : yellow,
          ((n % 6) - 2.5) * 0.414,
          0.48 - 0.24 * Math.floor(n / 6),
          0.05,
          0.37,
          0.16,
          0.06,
        );
      const ball = light(disc(screen, white, 0, 0, 0.06, 0.11)),
        bat = box(screen, mint, 0, -0.51, 0.05, 0.82, 0.13, 0.04);
      motions.push((t) => {
        bat.position.x = ball.position.x = Math.sin(t * 3) * 0.9;
        ball.position.y = -0.34 + Math.abs(Math.cos(t * 5)) * 0.45;
      });
    } else if (kind === "music") {
      for (let n = -6; n <= 6; n++) {
        const bar = light(
          box(
            screen,
            [mint, yellow, red][(n + 6) % 3],
            n * 0.2,
            0,
            0.04,
            0.13,
            1,
            0.04,
          ),
        );
        motions.push(
          (t) => (bar.scale.y = 0.21 + 0.9 * Math.abs(Math.sin(n * 2 + t * 5))),
        );
      }
    } else
      for (let n = 0; n < 5; n++) {
        const line = light(
          box(
            screen,
            [mint, red, yellow, mint, blue][n],
            0,
            0.5 - 0.25 * n,
            0.05,
            1,
            0.13,
            0.045,
          ),
        );
        motions.push((t) => {
          line.scale.x =
            (1 + (n % 3) * 0.48) *
            (0.5 + 0.5 * T.MathUtils.clamp(3 * t - n, 0, 1));
          line.position.x = -1.19 + 0.18 * (n % 2) + line.scale.x / 2;
        });
      }
  }
  if (kind === "finish") {
    finishProject(id, j, {
      prop,
      box,
      disc,
      light,
      motions,
      navy,
      white,
      red,
      yellow,
      mint,
      blue,
      purple,
    });
  } else if (id === "home") {
    if (base) {
      const g = prop(-0.28, -0.26);
      box(g, white, 0, 0.63, 0, 2, 1.26, 1.68);
      for (let k = 0; k < 6; k++) {
        box(g, white, 0, 1.29 + 0.135 * k, 0, 1.88 - k * 0.32, 0.16, 1.65);
        for (const s of [-1, 1])
          box(
            g,
            red,
            s * (1.06 - k * 0.18),
            1.28 + 0.135 * k,
            0,
            0.42,
            0.19,
            2.04,
          );
      }
      box(g, 0x94393d, 0.61, 1.9, -0.44, 0.36, 0.76, 0.36);
      box(g, navy, 0.61, 2.29, -0.44, 0.44, 0.11, 0.44);
      box(g, 0x285581, 0.43, 0.5, 0.86, 0.52, 1, 0.08);
      disc(g, yellow, 0.56, 0.5, 0.92, 0.056);
      for (const s of [-1, 1]) {
        const window = light(
          box(g, yellow, -0.52 + s * 0.18, 0.76, 0.87, 0.32, 0.55, 0.08),
        );
        motions.push(
          (t) =>
            (window.material.emissiveIntensity =
              0.7 + 0.54 * Math.sin(t * 4) + 1.4 * state.beat),
        );
      }
      for (let n = 0; n < 3; n++)
        box(g, white, 0.43, 0.05, 0.81 + 0.36 * n, 0.66, 0.1, 0.28);
      // The chimney puffs as the house powers up.
      for (let n = 0; n < 3; n++) {
        const puff = box(g, white, 0, 0, -0.44, 0.38, 0.38, 0.38, 0.09);
        motions.push(() => {
          const p = (state.elapsed - 0.12 - n * 0.16) / 1.1;
          puff.visible = p > 0 && p < 1;
          if (!puff.visible) return;
          puff.position.set(0.61 + p * p * 1.32, 2.34 + p * 1.02, -0.44);
          puff.scale.setScalar(Math.sin(Math.PI * p));
          puff.rotation.z = p * 2;
        });
      }
      tree(-1.48, 0.62, 1.2);
      tree(1.38, -0.94, 1.55);
    } else {
      const post = prop(1.23, 0.84, 0.28);
      box(post, navy, 0, 0.69, 0, 0.12, 1.38, 0.12);
      const top = light(
        box(post, accent, 0, 1.42, 0, 0.53, i === 2 ? 0.95 : 0.55, 0.49, 0.12),
      );
      box(post, navy, 0, 1.72 + (i === 2 ? 0.2 : 0), 0, 0.64, 0.12, 0.62);
      if (i === 1) {
        disc(post, navy, 0, 1.42, 0.25, 0.2);
        disc(post, blue, 0, 1.42, 0.32, 0.1);
        motions.push((t) => (post.rotation.y = Math.sin(t * 4) * 0.8));
      }
      if (i === 2) box(post, white, 0, 1.39, 0.26, 0.11, 0.62, 0.05);
      motions.push(
        (t) => (top.material.emissiveIntensity = 0.64 + 0.6 * Math.sin(t * 5)),
      );
    }
  } else if (id === "media") {
    if (base) {
      const g = prop(0, -0.83);
      box(g, navy, 0, 0.26, 0, 0.24, 0.52, 0.18);
      display(g, 1.34, 0, 3.36, 1.91, "sun");
      motions.push(() => (g.rotation.x = -0.14 * state.beat));
    } else if (kind === "audio") {
      const eq = prop(0, -0.83);
      display(eq, 1.34, 0.28, 3.36, 1.91, "music");
      for (const s of [-1, 1]) {
        const speaker = prop(s * 1.28, 0.55, 0.16);
        box(speaker, navy, 0, 0.69, 0, 0.76, 1.38, 0.7, 0.08);
        for (const y of [0.43, 1]) {
          disc(speaker, white, 0, y, 0.36, 0.27);
          const cone = disc(speaker, navy, 0, y, 0.43, 0.2);
          motions.push(
            (t) =>
              (cone.position.z =
                0.44 + 0.04 * Math.sin(t * 18) + 0.22 * state.beat),
          );
        }
      }
    } else if (i > 0) {
      const deck = prop(0, 0.65, 0.28);
      box(deck, i === 1 ? red : mint, 0, 0.24, 0, 1.56, 0.48, 1.33);
      if (i === 1) {
        disc(deck, navy, 0, 0.54, 0, 0.61).rotation.x = 0;
        disc(deck, yellow, 0, 0.6, 0, 0.2).rotation.x = 0;
        const mark = box(deck, white, 0, 0.59, 0, 0.05, 0.03, 0.99);
        motions.push((t) => (mark.rotation.y = t * 4));
      } else
        for (let n = -2; n <= 2; n++) {
          box(deck, navy, n * 0.25, 0.49, 0, 0.05, 0.04, 0.91);
          const knob = box(deck, white, n * 0.25, 0.56, 0, 0.2, 0.12, 0.18);
          motions.push((t) => (knob.position.z = 0.34 * Math.sin(n + t * 4)));
        }
    } else
      for (let k = 0; k < 2; k++)
        for (let n = -1; n <= 1; n++) {
          const seat = prop(
            n * 0.93,
            0.19 + k * 0.85,
            0.13 + (n + 1) * 0.07 + k * 0.1,
          );
          box(seat, 0xa52440, 0, 0.24, 0, 0.83, 0.43, 0.73, 0.1);
          box(seat, red, 0, 0.57, 0.27, 0.83, 0.76, 0.26, 0.11);
          const hinge = new T.Group();
          seat.add(hinge);
          hinge.position.set(0, 0.45, 0.14);
          box(hinge, red, 0, 0, -0.28, 0.77, 0.23, 0.58, 0.08);
          motions.push(() => {
            const age = state.elapsed - 0.22 - (n + 1) * 0.11 - k * 0.23;
            hinge.rotation.x =
              age > 0 && age < 0.64
                ? 1.28 * Math.sin((Math.PI * age) / 0.64)
                : 0;
          });
        }
  } else if (id === "files") {
    if (!base && i === 3) {
      const phone = prop(0, 1.24);
      display(phone, 0.79, 0, 0.82, 1.47, "sun");
      box(phone, white, 0, 0.15, 0.17, 0.24, 0.04, 0.03);
    } else if (!base) {
      const folder = prop((i - 1) * 1.09, 1.03);
      box(folder, accent, 0, 0.52, 0, 0.94, 0.76, 0.22, 0.05);
      box(folder, accent, -0.23, 0.94, 0, 0.45, 0.16, 0.2);
      if (i === 1) {
        disc(folder, yellow, 0.18, 0.67, 0.14, 0.115);
        box(folder, white, -0.1, 0.4, 0.13, 0.48, 0.24, 0.06).rotation.z = 0.4;
      } else if (i === 0) {
        for (let n = 0; n < 3; n++)
          box(folder, white, 0, 0.33 + 0.17 * n, 0.13, 0.58, 0.08, 0.05);
      } else
        box(folder, white, 0, 0.5, 0.14, 0.37, 0.37, 0.06).rotation.z = 0.785;
    } else
      for (let k = -1; k <= 1; k++) {
        const g = prop(k * 1.09, -0.39, 0.12 * (k + 1)),
          rows = k === 0 ? 3 : 2;
        box(g, navy, 0, rows * 0.35, 0, 1.07, rows * 0.7, 1.31);
        for (let n = 0; n < rows; n++) {
          const drawer = new T.Group();
          g.add(drawer);
          drawer.position.y = 0.36 + n * 0.69;
          box(
            drawer,
            [blue, mint, yellow][k + 1],
            0,
            0,
            0.69,
            0.99,
            0.62,
            0.14,
          );
          box(drawer, navy, 0, 0.03, 0.79, 0.48, 0.11, 0.09);
          if (n === rows - 1) {
            box(drawer, navy, 0, -0.23, 0.13, 0.9, 0.09, 1);
            for (let f = 0; f < 3; f++)
              box(
                drawer,
                f === 1 ? accent : white,
                0,
                0.21,
                0.19 + f * 0.17,
                0.8,
                0.74,
                0.09,
              );
            motions.push(
              (t) =>
                (drawer.position.z =
                  0.12 +
                  state.weights[k + 1] * (0.74 + 0.38 * state.beat) +
                  0.1 * Math.sin(t * 4 + k * 2)),
            );
          }
        }
      }
  } else if (id === "dev") {
    if (base) {
      const bot = prop(-0.58, -0.29);
      box(bot, white, 0, 0.57, 0, 1.02, 1.14, 0.84, 0.16);
      const head = new T.Group();
      bot.add(head);
      head.position.y = 1.72;
      box(head, white, 0, 0, 0, 1.84, 1.26, 1.29, 0.24);
      box(head, navy, 0, 0, 0.56, 1.59, 0.92, 0.28, 0.14);
      for (const s of [-1, 1]) {
        light(box(head, mint, s * 0.32, 0, 0.71, 0.19, 0.45, 0.07, 0.064));
        box(head, blue, s * 0.95, 0, 0, 0.19, 0.57, 0.55);
        const fist = box(
          bot,
          accent,
          s * 0.52,
          0.56,
          0.78,
          0.39,
          0.39,
          0.4,
          0.11,
        );
        motions.push(
          (t) => (fist.position.y = 0.57 + 0.13 * Math.sin(t * 13) * s),
        );
      }
      motions.push((t) => {
        head.rotation.y = 0.25 + 0.25 * Math.sin(t * 3) + 0.61 * state.beat;
        head.rotation.z = -0.24 * state.beat;
        head.position.y = 1.72 + 0.23 * state.beat;
      });
      box(bot, navy, 0, 0.17, 1.06, 1.65, 0.25, 0.65);
      for (let n = -3; n <= 3; n++)
        box(bot, white, n * 0.21, 0.32, 1.06, 0.16, 0.09, 0.28);
    } else {
      const monitor = prop(1.12, 0.28, 0.22);
      monitor.rotation.y = -0.37;
      box(monitor, navy, 0, 0.4, 0, 0.16, 0.8, 0.16);
      display(monitor, 1.08, 0, 1.42, 1.14, ["code", "music", "sun"][i]);
    }
  } else if (id === "game") {
    if (base || i === 1) {
      const k = base ? 0 : 1;
      const g = prop(i === 1 ? k * 1.65 - 0.825 : 0, -0.28, k * 0.2);
      if (base) motions.push(() => (g.position.x = -0.825 * state.weights[1]));
      box(g, k ? red : blue, 0, 1.22, 0, 1.54, 2.44, 1.31, 0.09);
      display(g, 1.68, 0.68, 1.49, 1.05, "play");
      const coin = disc(g, yellow, 0, 0, 0.57, 0.32);
      coin.name = "coin";
      box(coin, 0xbe6711, 0, -0.05, 0, 0.09, 0.04, 0.38);
      motions.push(() => {
        const p = (state.elapsed - 0.12 - k * 0.16) / 0.94;
        coin.visible = p > 0 && p < 1;
        if (!coin.visible) return;
        coin.position.y = 2.25 + 4 * p * (1 - p);
        coin.rotation.set(Math.PI / 2, 0, p * Math.PI * 4);
      });
      box(g, yellow, 0, 2.35, 0.71, 1.62, 0.32, 0.36);
      box(g, navy, 0, 1.04, 0.89, 1.57, 0.2, 0.72);
      box(g, navy, 0, 0.52, 0.67, 0.57, 0.52, 0.09);
      box(g, red, 0, 0.6, 0.73, 0.29, 0.1, 0.06);
      const stick = prop(g.position.x - 0.39, 0.74, 0.24);
      box(stick, white, 0, 1.29, 0, 0.08, 0.4, 0.08);
      disc(stick, red, 0, 1.52, 0, 0.16);
      motions.push(
        (t) =>
          (stick.position.x = g.position.x - 0.39 + 0.09 * Math.sin(t * 6)),
      );
      for (let n = 0; n < 3; n++)
        disc(
          g,
          [mint, yellow, red][n],
          0.06 + n * 0.22,
          1.17,
          1,
          0.09,
        ).rotation.x = 0;
    } else {
      const g = prop(0, -0.28);
      if (i === 0) box(g, red, 0, 0.35, 1.62, 0.97, 0.7, 0.5, 0.13);
      if (i === 2)
        for (const s of [-1, 1])
          box(g, red, s * 0.8, 1.36, 0, 0.12, 2.45, 1.47);
    }
  } else if (id === "hosting") {
    if (base) {
      const keep = prop(0, -0.48);
      box(keep, 0x8595bb, 0, 0.78, 0, 2.48, 1.56, 1.53);
      box(keep, navy, 0, 0.54, 0.79, 0.85, 1.08, 0.1, 0.05);
      for (const s of [-1, 1]) {
        const tower = prop(s * 1.19, 0.23, s < 0 ? 0.12 : 0.25);
        box(tower, white, 0, 1, 0, 0.82, 2, 0.87);
        box(tower, navy, 0, 1.36, 0.45, 0.19, 0.53, 0.06);
        box(tower, accent, 0, 2, 0, 1.02, 0.32, 1.06);
        for (const x of [-0.36, 0.36])
          for (const z of [-0.36, 0.36])
            box(tower, accent, x, 2.24, z, 0.29, 0.28, 0.29);
      }
      const bridge = prop(0, 0.36, 0.32);
      box(bridge, 0xad6637, 0, 0.04, 0.64, 0.8, 0.14, 1.28);
      motions.push(
        (t) =>
          (bridge.rotation.x =
            -1.4 * (1 - Math.min(1, t)) - Math.min(1, t) * state.beat * 0.96),
      );
      box(keep, navy, 0, 2.12, 0, 0.07, 1.31, 0.07);
      const flag = box(keep, red, 0.39, 2.57, 0, 0.76, 0.46, 0.08);
      motions.push(
        (t) =>
          (flag.rotation.y =
            0.3 * Math.sin(t * 7) +
            state.beat * Math.sin(state.elapsed * 17) * 0.9),
      );
    } else if (i === 0) tree(1.42, 1.31, 1.15);
    else if (i === 1) {
      const gem = prop(-1.15, 1.25);
      box(gem, navy, 0, 0.15, 0, 0.72, 0.3, 0.68, 0.07);
      const crystal = light(box(gem, mint, 0, 0.81, 0, 0.51, 0.51, 0.51, 0.03));
      crystal.rotation.z = Math.PI / 4;
      motions.push((t) => {
        crystal.rotation.y = t * 2;
        crystal.position.y = 0.85 + 0.11 * Math.sin(t * 4);
      });
    } else if (i === 3) {
      const sign = prop(1.16, 1.3);
      box(sign, navy, 0, 0.83, 0, 0.95, 1.1, 0.18);
      ["01110", "10001", "00010", "00100", "00000", "00100"].forEach(
        (row, y) => {
          for (let x = 0; x < row.length; x++)
            if (row[x] === "1")
              box(
                sign,
                yellow,
                (x - 2) * 0.14,
                1.19 - y * 0.14,
                0.12,
                0.14,
                0.14,
                0.08,
              );
        },
      );
      motions.push((t) => (sign.position.y = 0.12 * Math.sin(t * 3)));
    } else {
      for (const side of [-1, 1]) {
        const outpost = prop(side * 1.15, 1.36, side < 0 ? 0 : 0.16);
        box(outpost, white, 0, 0.41, 0, 0.61, 0.82, 0.64);
        box(outpost, red, 0, 0.89, 0, 0.72, 0.21, 0.72);
        box(outpost, navy, 0, 0.45, 0.33, 0.15, 0.34, 0.04);
      }
    }
  } else {
    for (let k = -1; k <= 1; k++) {
      if (!base && i !== k + 1) continue;
      const g = prop(1.12 * k, k === 0 ? -0.6 : 0.24, 0.12 * (k + 1));
      const floors = k === 0 ? 4 : 3;
      if (!base) {
        for (let n = floors; n < 5; n++) {
          box(g, accent, 0, 0.24 + n * 0.46, 0, 1.04, 0.43, 1.24, 0.064);
          for (let b = 0; b < 3; b++)
            box(
              g,
              navy,
              0.32 - b * 0.21,
              0.24 + n * 0.46,
              0.63,
              0.12,
              0.12,
              0.05,
            );
        }
        continue;
      }
      for (let n = 0; n < floors; n++) {
        const rack = box(
          g,
          [blue, purple, navy][k + 1],
          0,
          0.24 + n * 0.46,
          0,
          1.03,
          0.43,
          1.24,
          0.064,
        );
        for (let b = 0; b < 3; b++) {
          const led = light(
            box(
              g,
              b ? mint : accent,
              0.32 - b * 0.21,
              rack.position.y,
              0.63,
              0.12,
              0.12,
              0.05,
            ),
          );
          motions.push(
            (t) => (led.visible = Math.sin(t * 7 + n + b + k) > -0.6),
          );
        }
      }
      const mast = new T.Group();
      g.add(mast);
      motions.push(
        () => (mast.position.y = state.weights[k + 1] * (5 - floors) * 0.46),
      );
      box(mast, navy, 0, floors * 0.46 + 0.21, 0, 0.08, 0.42, 0.08);
      const beacon = light(
        box(mast, accent, 0, floors * 0.46 + 0.47, 0, 0.33, 0.24, 0.24),
      );
      motions.push((t) => {
        const p = state.elapsed - (k + 1) * 0.14;
        const wave = p > 0 && p < 0.66 ? Math.sin((p * Math.PI) / 0.66) : 0;
        beacon.rotation.y = t * 5 + wave * Math.PI;
        beacon.scale.setScalar(1 + 1.15 * wave);
      });
    }
  }
  group.traverse((m) => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  const first = Math.min(...props.map((p) => p.delay));
  return {
    group,
    animate(t) {
      for (const { g, delay } of props) {
        const p = T.MathUtils.clamp((t - (delay - first)) / 0.58, 0, 1);
        g.scale.y = Math.max(
          0.001,
          1 + (p - 1) ** 3 * 2.55 + (p - 1) ** 2 * 1.55,
        );
        g.scale.x = g.scale.z = T.MathUtils.smoothstep(p, 0, 0.42);
        g.visible = p > 0;
      }
      for (const motion of motions) motion(t);
    },
  };
}

// Each layer keeps its own clock. Updating an answer never rewinds the base.
export function makeWorld(id, i, j, box, dispose = () => {}) {
  const group = new T.Group(),
    layers = new Map(),
    state = { weights: [0, 0, 0], elapsed: 4, beat: 0 };
  let previousChoice,
    previousEnd,
    reaction = 0;
  group.position.y = 0.33;
  function update(choice, end, now) {
    // React to a new answer without restarting the existing layers.
    if (choice !== previousChoice || end !== previousEnd) reaction = now;
    previousChoice = choice;
    previousEnd = end;
    const wanted = new Map([["base", "base"]]);
    if (id === "media" && choice > 0) wanted.set("audio", "audio");
    if (choice != null) wanted.set("choice" + choice, "choice");
    if (end != null) wanted.set("finish" + end, "finish");
    for (const [key, layer] of layers) if (!wanted.has(key)) layer.exit ??= now;
    for (const [key, kind] of wanted) {
      if (layers.has(key)) {
        layers.get(key).exit = null;
        continue;
      }
      const layer = makeLayer(
        id,
        kind,
        kind === "base" ? undefined : choice,
        end,
        box,
        state,
      );
      layer.group.name = key;
      layer.start = now;
      // Phone and computer photos both open the middle drawer.
      layer.choice =
        kind !== "choice" ? null : id === "files" && choice === 3 ? 1 : choice;
      layers.set(key, layer);
      group.add(layer.group);
    }
  }
  update(i, j, 0);
  return {
    group,
    update,
    play(now) {
      reaction = now;
    },
    animate(t, instant = false) {
      state.elapsed = instant ? 4 : Math.max(0, t - reaction);
      const age = state.elapsed;
      state.beat =
        T.MathUtils.smoothstep(age, 0.08, 0.34) *
        (1 - T.MathUtils.smoothstep(age, 0.4, 0.94));
      state.weights.fill(0);
      for (const [key, layer] of layers) {
        const remaining =
          layer.exit == null
            ? 1
            : instant
              ? 0
              : 1 - T.MathUtils.smoothstep(t - layer.exit, 0, 0.21);
        if (!remaining) {
          group.remove(layer.group);
          layer.group.traverse(dispose);
          layers.delete(key);
          continue;
        }
        layer.group.scale.setScalar(remaining);
        layer.age = instant ? 4 : T.MathUtils.clamp(t - layer.start, 0, 4);
        layer.group.visible = layer.age > 0;
        if (layer.choice != null)
          state.weights[layer.choice] =
            remaining * T.MathUtils.smoothstep(layer.age, 0, 0.44);
      }
      for (const layer of layers.values()) layer.animate(layer.age);
    },
  };
}

// Interruptions start at the last rendered transform, including reselection.
export function makeStage(box, dispose) {
  const group = new T.Group(),
    projects = new Map();
  function update(answers, focus, now) {
    for (const [id, item] of projects) {
      if (!answers.some((a) => a[0] === id))
        move(item, item.view.x, item.view.y, 0, now);
    }
    const others = answers.filter((a) => a[0] !== focus);
    answers.forEach(([id, i, j], index) => {
      const count = answers.length;
      let x = 0,
        z = 0,
        size = 1;
      if (count > 1 && focus) {
        if (id === focus) {
          size = 0.74;
          z = -0.52;
        } else {
          size = Math.min(0.27, 0.94 / others.length);
          x =
            (others.findIndex((a) => a[0] === id) - (others.length - 1) / 2) *
            size *
            4;
          z = 1.34;
        }
      } else if (count > 1) {
        const columns = Math.ceil(Math.sqrt(count)),
          rows = Math.ceil(count / columns);
        const row = Math.floor(index / columns),
          width = Math.min(columns, count - row * columns);
        size = 0.98 / columns;
        x = ((index % columns) - (width - 1) / 2) * 4 * size;
        z = (row - (rows - 1) / 2) * 4 * size;
      }
      let item = projects.get(id);
      if (!item) {
        const world = makeWorld(id, i, j, box, dispose);
        world.group.name = id;
        group.add(world.group);
        const view = new T.Vector3(x, z, size);
        item = {
          world,
          view,
          from: view.clone(),
          to: view.clone(),
          born: now + (projects.size ? 0 : 0.24),
          moved: now,
        };
        projects.set(id, item);
      } else {
        item.world.update(i, j, Math.max(0, now - item.born));
        move(item, x, z, size, now);
      }
    });
  }
  function move(item, x, z, size, now) {
    if (item.to.x === x && item.to.y === z && item.to.z === size) return;
    item.from.copy(item.view);
    item.to.set(x, z, size);
    item.moved = now;
  }
  return {
    group,
    update,
    play(now, focus) {
      for (const [id, item] of projects)
        if (!focus || id === focus) item.world.play(now - item.born);
    },
    animate(now, instant) {
      for (const [id, item] of projects) {
        const { view, world } = item;
        view.lerpVectors(
          item.from,
          item.to,
          instant ? 1 : T.MathUtils.smoothstep(now - item.moved, 0, 0.45),
        );
        if (!view.z) {
          group.remove(world.group);
          world.group.traverse(dispose);
          projects.delete(id);
          continue;
        }
        world.group.position.set(view.x, 0.33, view.y);
        world.group.scale.setScalar(view.z);
        world.animate(now - item.born, instant);
      }
    },
  };
}
