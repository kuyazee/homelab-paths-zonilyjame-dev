import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function makePC(THREE) {
  const pc = new THREE.Group();
  pc.name = "HP EliteDesk Mini";
  const parts = new Map();
  const metal = (color, metalness = 0.28, roughness = 0.55) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const casePaint = metal(0x373b40);
  const trim = metal(0x4a4f54);
  const plastic = metal(0x272a2e, 0.08);
  const black = metal(0x0c0d10, 0.08);
  const alloy = metal(0xadb2bb, 0.45, 0.38);
  const rubber = metal(0x17191c, 0.02);
  const blue = metal(0x2065a0, 0.12);
  const led = new THREE.MeshBasicMaterial({ color: 0xc3ffdf });

  // Batch the fixed parts by finish so orbiting the model stays inexpensive.
  function add(geometry, material, x, y, z, rx = 0, ry = 0) {
    if (!parts.has(material)) parts.set(material, []);
    geometry.rotateX(rx).rotateY(ry).translate(x, y, z);
    parts
      .get(material)
      .push(geometry.index ? geometry.toNonIndexed() : geometry);
  }
  function box(material, x, y, z, w, h, d, radius = 0) {
    const shape = radius
      ? new RoundedBoxGeometry(w, h, d, 2, radius)
      : new THREE.BoxGeometry(w, h, d);
    add(shape, material, x, y, z);
  }
  function disc(material, x, y, z, radius, depth) {
    add(
      new THREE.CylinderGeometry(radius, radius, depth, 36),
      material,
      x,
      y,
      z,
      Math.PI / 2,
    );
  }
  function print(w, h, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d"), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }
  function logo(ctx, x, y, radius, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius / 100, radius / 100);
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillRect(-100, -100, 200, 200);
    ctx.transform(1, 0, -0.36, 1, 0, 0);
    ctx.fillStyle = "#14171b";
    ctx.fillRect(-66, -108, 21, 149);
    ctx.fillRect(-33, -24, 21, 65);
    ctx.beginPath();
    ctx.roundRect(-60, -39, 48, 18, [0, 15, 0, 0]);
    ctx.fill();
    ctx.fillRect(2, -39, 21, 149);
    ctx.beginPath();
    ctx.roundRect(17, -39, 49, 80, [0, 15, 15, 0]);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillRect(23, -22, 12, 46);
    ctx.restore();
  }

  // Folded lid, chassis seam and inset base.
  box(black, 0, -0.003, -0.045, 3.96, 0.74, 3.72, 0.054);
  box(casePaint, 0, 0.06, -0.051, 4, 0.69, 3.732, 0.055);
  box(plastic, 0, -0.348, -0.053, 3.99, 0.092, 3.73, 0.026);
  box(rubber, 0, -0.402, 0, 3.79, 0.016, 3.59, 0.008);
  const lid = print(1024, 1024, (ctx, w, h) => {
    const glow = ctx.createLinearGradient(0, 0, w, h);
    glow.addColorStop(0, "#494d52");
    glow.addColorStop(0.5, "#393d42");
    glow.addColorStop(1, "#292c30");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h);
    let seed = 91;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const grain = (seed / 2147483647 - 0.5) * 16;
      for (let channel = i; channel < i + 3; channel++)
        pixels.data[channel] += grain;
    }
    ctx.putImageData(pixels, 0, 0);
    logo(ctx, 512, 512, 118, "#4d5155");
  });
  add(
    new THREE.PlaneGeometry(3.9, 3.63),
    new THREE.MeshStandardMaterial({
      map: lid,
      roughness: 0.64,
      metalness: 0.26,
    }),
    0,
    0.406,
    -0.051,
    -Math.PI / 2,
  );

  const intake = print(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = "#25282c";
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 31; col++) {
        const x = 15 + col * 33 + (row % 2) * 16.5;
        const y = 16 + row * 29;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * i) / 3;
          ctx.lineTo(x + Math.sin(a) * 15, y + Math.cos(a) * 15);
        }
        ctx.closePath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#46494c";
        ctx.stroke();
        ctx.fillStyle = "#07080a";
        ctx.fill();
      }
    }
  });
  const vents = new THREE.MeshStandardMaterial({ map: intake, roughness: 0.9 });
  for (const sign of [-1, 1]) {
    add(
      new THREE.PlaneGeometry(1.23, 0.39),
      vents,
      sign * 2.001,
      0.015,
      -1.125,
      0,
      (sign * Math.PI) / 2,
    );
    for (const z of [-0.23, 1.21]) {
      add(
        new THREE.CylinderGeometry(0.046, 0.046, 0.007, 24).rotateZ(
          Math.PI / 2,
        ),
        black,
        sign * 2,
        -0.104,
        z,
      );
      box(trim, sign * 2.003, -0.104, z, 0.004, 0.014, 0.049);
    }
  }

  // The grille and the I/O panel sit at different depths on the front bezel.
  box(black, 0, 0.005, 1.848, 3.994, 0.79, 0.129, 0.055);
  box(plastic, -0.958, 0.005, 1.889, 2.038, 0.75, 0.065, 0.03);
  add(new THREE.PlaneGeometry(1.968, 0.666), vents, -0.958, 0.005, 1.923);
  disc(plastic, -1.566, 0.005, 1.927, 0.238, 0.018);
  disc(black, -1.566, 0.005, 1.935, 0.213, 0.016);
  const badge = print(256, 256, (ctx) => logo(ctx, 128, 128, 125, "#f1f3f6"));
  add(
    new THREE.PlaneGeometry(0.39, 0.39),
    new THREE.MeshBasicMaterial({ map: badge, transparent: true }),
    -1.566,
    0.005,
    1.945,
  );
  box(casePaint, 1.025, 0.005, 1.891, 1.9, 0.749, 0.067, 0.03);

  const lettering = print(1024, 384, (ctx) => {
    ctx.fillStyle = "#fafafa";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText("EliteDesk", 30, 68);
    ctx.font = "32px sans-serif";
    ctx.fillText("SS", 405, 163);
    ctx.fillText("SS", 405, 330);
    ctx.fillText("SS", 703, 330);
    ctx.fillText("⏻", 881, 160);
    ctx.translate(0, 25);
    for (const x of [74, 221]) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#fafafa";
      ctx.beginPath();
      ctx.arc(x, 233, 14, Math.PI, 2 * Math.PI);
      ctx.stroke();
      ctx.fillRect(x - 16, 230, 8, 14);
      ctx.fillRect(x + 8, 230, 8, 14);
    }
  });
  add(
    new THREE.PlaneGeometry(1.86, 0.71),
    new THREE.MeshBasicMaterial({ map: lettering, transparent: true }),
    1.025,
    0.005,
    1.926,
  );
  for (const x of [0.229, 0.496]) {
    disc(trim, x, 0.037, 1.928, 0.096, 0.008);
    disc(alloy, x, 0.037, 1.932, 0.074, 0.01);
    disc(black, x, 0.037, 1.939, 0.062, 0.01);
  }
  for (const x of [0.895, 1.417]) {
    box(rubber, x, -0.102, 1.933, 0.365, 0.158, 0.018, 0.009);
    box(alloy, x, -0.102, 1.941, 0.328, 0.134, 0.013);
    box(black, x, -0.102, 1.947, 0.309, 0.116, 0.012);
    box(blue, x, -0.083, 1.954, 0.276, 0.039, 0.007);
  }
  box(alloy, 0.895, 0.16, 1.936, 0.236, 0.101, 0.026, 0.013);
  box(black, 0.895, 0.16, 1.946, 0.209, 0.077, 0.014, 0.007);
  box(trim, 0.895, 0.16, 1.955, 0.161, 0.016, 0.007);
  disc(black, 1.733, -0.044, 1.931, 0.116, 0.012);
  disc(trim, 1.733, -0.044, 1.937, 0.098, 0.013);
  disc(plastic, 1.733, -0.044, 1.945, 0.086, 0.012);
  disc(led, 1.733, -0.044, 1.953, 0.027, 0.007);

  // Rear exhaust, display outputs, network jack and power socket.
  add(new THREE.PlaneGeometry(1.4, 0.49), vents, 1.15, 0, -1.92, 0, Math.PI);
  for (const x of [-1.13, -0.64, -0.15]) {
    for (const y of [-0.13, 0.13]) {
      box(alloy, x, y, -1.922, 0.36, 0.15, 0.025);
      box(black, x, y, -1.939, 0.33, 0.12, 0.013);
      box(trim, x, y, -1.947, 0.29, 0.03, 0.005);
    }
  }
  box(alloy, -1.645, 0, -1.921, 0.37, 0.32, 0.021);
  box(black, -1.645, 0, -1.937, 0.319, 0.27, 0.018);
  disc(black, 0.254, -0.052, -1.927, 0.12, 0.03);
  disc(alloy, 0.254, -0.052, -1.944, 0.031, 0.01);

  for (const [material, geometries] of parts) {
    const surface = mergeGeometries(geometries);
    surface
      .translate(0, 0.002, -0.0045)
      .scale(4 / 4.01, 0.82 / 0.816, 3.85 / 3.908);
    const mesh = new THREE.Mesh(surface, material);
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    pc.add(mesh);
  }
  return pc;
}
