import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function makePC(THREE) {
  const pc = new THREE.Group();
  pc.name = "Mini PC";
  const chassis = new Map();
  const cover = new Map();
  let parts = chassis;
  const metal = (color, metalness = 0.28, roughness = 0.55) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const casePaint = metal(0x565e69);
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
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d"), w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }
  // The bezel and rear I/O panel close the ends of this tray.
  box(black, 0, -0.311, -0.045, 3.96, 0.124, 3.72, 0.034);
  box(plastic, 0, -0.348, -0.053, 3.99, 0.092, 3.73, 0.026);
  box(rubber, 0, -0.402, 0, 3.79, 0.016, 3.59, 0.008);
  for (const side of [-1, 1]) {
    box(casePaint, side * 1.935, 0.013, -0.051, 0.13, 0.596, 3.732, 0.032);
    box(black, side * 1.93, 0.316, -0.051, 0.108, 0.016, 3.712);
    for (const z of [-1.65, 1.55]) {
      add(
        new THREE.CylinderGeometry(0.098, 0.098, 0.56, 16),
        trim,
        side * 1.81,
        0.03,
        z,
      );
      add(
        new THREE.CylinderGeometry(0.057, 0.057, 0.012, 16),
        alloy,
        side * 1.81,
        0.31,
        z,
      );
      box(black, side * 1.81, 0.317, z, 0.071, 0.004, 0.018);
    }
  }

  const hingeY = 0.356;
  const hingeZ = -1.925;
  for (const side of [-1, 1]) {
    add(
      new THREE.CylinderGeometry(0.034, 0.034, 0.64, 24).rotateZ(Math.PI / 2),
      alloy,
      side * 1.35,
      hingeY,
      hingeZ,
    );
  }
  parts = cover;
  box(casePaint, 0, 0.364, -0.051, 4, 0.082, 3.732, 0.036);
  for (const side of [-1, 1]) {
    add(
      new THREE.CylinderGeometry(0.049, 0.049, 0.43, 24).rotateZ(Math.PI / 2),
      trim,
      side * 1.35,
      hingeY,
      hingeZ,
    );
    box(trim, side * 1.67, 0.296, -0.051, 0.074, 0.058, 3.39, 0.014);
    box(trim, 0, 0.296, side * 1.704 - 0.051, 3.394, 0.058, 0.074, 0.014);
    box(alloy, side * 1.27, 0.278, 1.629, 0.27, 0.082, 0.093, 0.018);
  }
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
    ctx.fillStyle = "#16181b";
    for (let y = 55; y < 970; y += 13)
      for (let x = 55; x < 970; x += 13) {
        ctx.beginPath();
        ctx.arc(x, y, 3.7, 0, Math.PI * 2);
        ctx.fill();
      }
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

  add(
    new THREE.PlaneGeometry(3.28, 3.32),
    new THREE.MeshStandardMaterial({ map: lid, color: 0xc2c9d1 }),
    0,
    0.322,
    -0.051,
    Math.PI / 2,
  );
  parts = chassis;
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

  // Rounded aluminium bezel with recessed intake slots.
  box(black, 0, 0, 1.853, 3.97, 0.79, 0.165, 0.075);
  box(metal(0x77818f, 0.55), 0, 0, 1.945, 3.98, 0.778, 0.156, 0.074);
  for (let k = 0; k < 13; k++)
    box(black, -1.781 + k * 0.089, 0, 2.021, 0.045, 0.444, 0.022, 0.011);
  const amber = new THREE.MeshStandardMaterial({
    color: 0xff8a27,
    roughness: 0.43,
  });
  disc(black, 1.57, 0, 2.024, 0.207, 0.027);
  disc(amber, 1.57, 0, 2.042, 0.178, 0.04);
  disc(led, 1.57, 0.038, 2.065, 0.031, 0.008);
  box(alloy, -0.35, 0, 2.032, 0.222, 0.093, 0.02, 0.01);
  box(black, -0.35, 0, 2.043, 0.2, 0.072, 0.016, 0.008);
  box(trim, -0.35, 0, 2.053, 0.143, 0.014, 0.008);
  function usb(x, y, z) {
    const sign = Math.sign(z);
    box(alloy, x, y, z, 0.32, 0.145, 0.02, 0.008);
    box(black, x, y, z + sign * 0.012, 0.298, 0.125, 0.014);
    box(blue, x, y + 0.025, z + sign * 0.021, 0.26, 0.036, 0.008);
  }
  for (const x of [0.115, 0.607]) usb(x, 0, 2.032);
  disc(trim, 1.006, 0, 2.036, 0.062, 0.016);
  disc(black, 1.006, 0, 2.045, 0.048, 0.014);
  box(plastic, 0, 0, -1.911, 3.94, 0.742, 0.047, 0.023);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < (row ? 13 : 16); col++)
      box(
        black,
        1.83 - col * 0.113,
        0.278 - row * 0.126,
        -1.937,
        0.085,
        0.1,
        0.012,
      );
  for (const x of [1.68, 1.18]) {
    box(black, x, -0.145, -1.94, 0.396, 0.151, 0.022, 0.008);
    box(trim, x, -0.155, -1.953, 0.315, 0.037, 0.012);
  }
  for (const x of [0.68, -1.03]) usb(x, -0.145, -1.95);
  for (const y of [0.07, -0.145]) usb(0.235, y, -1.95);
  for (const x of [-1.03, -1.45]) usb(x, 0.218, -1.95);
  box(black, -0.41, -0.04, -1.95, 0.7, 0.33, 0.04, 0.018);
  const brass = metal(0xb28030);
  for (const x of [-0.56, -0.26]) {
    disc(brass, x, -0.04, -1.99, 0.064, 0.07);
    disc(black, x, -0.04, -2.026, 0.025, 0.009);
  }
  disc(trim, 0, 0.278, -1.969, 0.094, 0.086);
  box(black, 0, 0.278, -2.014, 0.135, 0.018, 0.008);
  box(alloy, -1.41, -0.178, -1.947, 0.33, 0.26, 0.02);
  box(black, -1.41, -0.178, -1.963, 0.294, 0.226, 0.018);
  disc(black, -1.76, -0.093, -1.959, 0.095, 0.052);
  disc(alloy, -1.76, -0.093, -1.988, 0.027, 0.012);
  const hinge = new THREE.Group();
  hinge.name = "Hinged lid";
  hinge.position.set(
    0,
    ((hingeY + 0.002) * 0.775) / 0.816,
    ((hingeZ - 0.0045) * 3.95) / 4.095,
  );
  pc.add(hinge);
  pc.userData.setOpen = (fraction) => {
    hinge.rotation.x =
      -THREE.MathUtils.degToRad(155) * THREE.MathUtils.clamp(fraction, 0, 1);
  };
  for (const [batch, parent] of [
    [chassis, pc],
    [cover, hinge],
  ]) {
    for (const [material, geometries] of batch) {
      const surface = mergeGeometries(geometries);
      surface
        .translate(0, 0.002, -0.0045)
        .scale(4 / 4.01, 0.775 / 0.816, 3.95 / 4.095);
      const mesh = new THREE.Mesh(surface, material);
      mesh.castShadow = !material.transparent;
      mesh.receiveShadow = true;
      if (parent === hinge) mesh.position.copy(hinge.position).negate();
      parent.add(mesh);
    }
  }
  return pc;
}
