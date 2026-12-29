import {
  CanvasTexture,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Group,
  Mesh,
  MeshStandardMaterial,
  CylinderGeometry,
  MathUtils,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Keep repeated contacts and pins in a single draw call per finish and layer.
function batch(group) {
  const finishes = new Map();
  for (const m of group.children) {
    m.updateMatrix();
    const key = m.material.color.getHex();
    if (!finishes.has(key)) finishes.set(key, []);
    const shape = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    finishes.get(key).push(shape.applyMatrix4(m.matrix));
    m.material.dispose();
  }
  group.clear();
  for (const [color, shapes] of finishes) {
    const part = new Mesh(
      mergeGeometries(shapes),
      new MeshStandardMaterial({ color, roughness: 0.56, metalness: 0.16 }),
    );
    part.castShadow = part.receiveShadow = true;
    group.add(part);
  }
}

export function components(root, block) {
  const pcb = new Group(),
    cooler = new Group(),
    ram = new Group(),
    nvme = new Group(),
    ssd = new Group(),
    hdd = new Group();
  const ink = 0x161c29,
    steel = 0xafbecf,
    gold = 0xf4ba43,
    copper = 0xe78142,
    blue = 0x1274e8,
    green = 0x10a277;
  const box = (g, c, x, y, z, w, h, d) => block(g, c, x, y, z, w, h, d, 0.003);
  function disc(group, color, x, y, z, r, h) {
    const m = new Mesh(
      new CylinderGeometry(r, r, h, 32),
      new MeshStandardMaterial({ color }),
    );
    m.position.set(x, y, z);
    group.add(m);
  }
  block(pcb, 0x176852, 0, 0, 0, 3.64, 0.088, 3.45, 0.035);
  for (const s of [-1, 1]) {
    for (const z of [-1.55, 1.55]) {
      disc(pcb, gold, s * 1.64, 0.05, z, 0.084, 0.018);
      disc(pcb, ink, s * 1.64, 0.065, z, 0.051, 0.018);
    }
    for (let n = 0; n < 9; n++) {
      const x = -1.36 + n * 0.33;
      box(pcb, 0x56a480, x, 0.046, s * 1.22, 0.026, 0.006, 0.91);
      box(pcb, ink, x, 0.091, s * 1.22, 0.205, 0.087, 0.14);
      box(pcb, steel, x, 0.14, s * 1.22, 0.104, 0.02, 0.055);
    }
  }
  for (let n = 0; n < 6; n++) {
    const x = -1.32 + n * 0.49;
    box(pcb, steel, x, 0.175, -1.52, 0.385, 0.26, 0.468);
    box(pcb, ink, x, 0.18, -1.759, 0.31, 0.16, 0.022);
    disc(pcb, steel, -1.48, 0.155, -0.81 + n * 0.29, 0.087, 0.212);
    disc(pcb, ink, -1.48, 0.266, -0.81 + n * 0.29, 0.049, 0.02);
  }
  box(pcb, ink, -0.55, 0.09, 0, 1.25, 0.094, 1.25);
  box(pcb, steel, -0.55, 0.16, 0, 1.03, 0.1, 1.03);
  box(pcb, 0xe6edf6, -0.55, 0.216, 0, 0.85, 0.039, 0.85);
  for (const z of [-0.52, 0.15]) {
    box(pcb, ink, 1.01, 0.119, z, 1.36, 0.15, 0.115);
    for (const x of [0.27, 1.75])
      box(pcb, steel, x, 0.13, z - 0.15, 0.06, 0.14, 0.32);
  }
  for (let n = 0; n < 4; n++)
    box(pcb, steel, -1.19 + n * 0.7, 0.143, 1.545, 0.43, 0.201, 0.39);

  block(cooler, ink, 0, 0, 0, 1.77, 0.23, 1.71, 0.1);
  disc(cooler, steel, 0, 0.117, 0, 0.791, 0.053);
  disc(cooler, ink, 0, 0.156, 0, 0.729, 0.056);
  for (let i = 0; i < 15; i++) {
    const a = (i * Math.PI * 2) / 15;
    box(
      cooler,
      0x697687,
      0.465 * Math.cos(a),
      0.203,
      0.465 * Math.sin(a),
      0.46,
      0.072,
      0.105,
    ).rotation.y = 0.37 - a;
    box(cooler, steel, -0.777 + i * 0.111, -0.126, 0.848, 0.058, 0.25, 0.18);
  }
  disc(cooler, ink, 0, 0.235, 0, 0.32, 0.1);
  disc(cooler, steel, 0, 0.293, 0, 0.192, 0.022);
  for (const x of [-0.69, 0.69])
    for (const z of [-0.67, 0.67])
      disc(cooler, steel, x, 0.119, z, 0.072, 0.043);
  for (const z of [-0.34, 0.34])
    block(cooler, copper, 0.87, -0.045, z, 0.36, 0.18, 0.146, 0.05);

  block(ram, green, 0, 0, 0, 1.88, 0.078, 0.805, 0.029);
  for (let n = 0; n < 5; n++) {
    const x = -0.694 + n * 0.347;
    box(ram, ink, x, 0.085, 0, 0.262, 0.096, 0.39);
    for (const z of [-0.21, 0.21])
      for (let i = -2; i <= 2; i++)
        box(ram, steel, x + i * 0.049, 0.056, z, 0.026, 0.027, 0.061);
  }
  for (let n = 0; n < 34; n++)
    if (n !== 13)
      box(ram, gold, -0.84 + n * 0.051, 0.039, 0.34, 0.036, 0.011, 0.135);
  block(nvme, blue, 0, 0, 0, 2.05, 0.071, 0.592, 0.02);
  for (let n = 0; n < 3; n++)
    box(nvme, ink, -0.551 + n * 0.47, 0.092, 0, 0.391, 0.124, 0.422);
  disc(nvme, gold, -0.917, 0.041, 0, 0.08, 0.018);
  disc(nvme, ink, -0.917, 0.055, 0, 0.045, 0.018);
  for (let n = 0; n < 13; n++)
    if (n !== 3)
      box(nvme, gold, 0.945, 0.04, -0.25 + 0.042 * n, 0.18, 0.012, 0.027);
  for (let n = 0; n < 3; n++)
    box(nvme, steel, 0.72, 0.071, -0.122 + 0.12 * n, 0.094, 0.061, 0.056);

  // Both 2.5-inch drives have the same mounting holes and SATA connector.
  for (const drive of [ssd, hdd]) {
    block(drive, ink, 0, 0, 0, 2.05, 0.17, 1.42, 0.065);
    block(
      drive,
      drive === ssd ? blue : steel,
      0,
      0.09,
      0,
      1.99,
      0.045,
      1.36,
      0.018,
    );
    for (const x of [-0.9, 0.9])
      for (const z of [-0.56, 0.56]) disc(drive, ink, x, 0.116, z, 0.046, 0.02);
    for (let i = 0; i < 16; i++)
      box(
        drive,
        gold,
        1.034,
        0.01,
        -0.51 + i * 0.063 + (i > 5 ? 0.08 : 0),
        0.055,
        0.049,
        0.036,
      );
  }
  // Printed label and barcode on the sealed SSD.
  block(ssd, 0xf1f6fc, 0, 0.12, 0, 1.46, 0.019, 1.05, 0.009);
  box(ssd, blue, 0, 0.132, -0.34, 1.46, 0.01, 0.24);
  for (let i = 0; i < 16; i++)
    box(
      ssd,
      ink,
      -0.6 + i * 0.05,
      0.132,
      0.245,
      i % 3 ? 0.022 : 0.042,
      0.01,
      0.32,
    );
  for (let i = 0; i < 3; i++)
    box(ssd, ink, 0.46, 0.132, 0.14 + i * 0.1, 0.34, 0.01, 0.038);

  // Cutaway HDD with a platter, spindle and read head.
  disc(hdd, ink, -0.29, 0.12, 0, 0.657, 0.02);
  disc(hdd, 0xe8f3ff, -0.29, 0.133, 0, 0.599, 0.02);
  disc(hdd, steel, -0.29, 0.146, 0, 0.45, 0.012);
  disc(hdd, ink, -0.29, 0.16, 0, 0.202, 0.03);
  disc(hdd, steel, -0.29, 0.183, 0, 0.131, 0.02);
  disc(hdd, ink, 0.65, 0.154, 0.3, 0.22, 0.09);
  box(hdd, ink, 0.4, 0.219, 0.045, 0.89, 0.045, 0.15).rotation.y = -0.78;
  box(hdd, copper, 0.4, 0.249, 0.045, 0.84, 0.018, 0.068).rotation.y = -0.78;
  disc(hdd, copper, 0.65, 0.235, 0.3, 0.13, 0.066);
  disc(hdd, steel, 0.65, 0.272, 0.3, 0.075, 0.019);

  const drives = { nvme, ssd, hdd };
  for (const g of [pcb, cooler, ram, nvme, ssd, hdd]) {
    batch(g);
    root.add(g);
  }
  const sticks = [ram, ram.clone()];
  root.add(sticks[1]);
  pcb.position.y = -0.27;
  const accent = (g, color) =>
    g.children.find((m) => m.material.color.getHex() === color).material;
  const ramBoard = accent(ram, green);
  const finishes = {
    nvme: accent(nvme, blue),
    ssd: accent(ssd, blue),
    hdd: accent(hdd, steel),
  };

  function sticker(parts, x, y, z, width) {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 112;
    const ctx = canvas.getContext("2d"),
      map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    const label = new Mesh(
      new PlaneGeometry(width, (width * 112) / 384),
      new MeshBasicMaterial({ map }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(x, y, z);
    const copies = parts.map((part) => {
      const sticker = label.clone();
      part.add(sticker);
      return sticker;
    });
    let previous;
    return (value) => {
      const valid = Number.isInteger(value) && value > 0 && value <= 1000000;
      for (const copy of copies) copy.visible = valid;
      if (!valid || value === previous) return;
      previous = value;
      ctx.fillStyle = "#fafcff";
      ctx.fillRect(0, 0, 384, 112);
      ctx.fillStyle = "#111729";
      ctx.font = "bold 96px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(value + " GB", 192, 91, 364);
      map.needsUpdate = true;
    };
  }
  const ramLabel = sticker(sticks, 0, 0.139, 0, 1.04);
  const flashLabel = sticker([nvme], -0.07, 0.16, 0, 1.18);
  const sataLabel = sticker([ssd], 0, 0.148, -0.035, 0.94);
  const diskLabel = sticker([hdd], 0, 0.32, 0.48, 1.02);
  return function layOut(open, memory, storage, spec, swap) {
    const lift = MathUtils.smoothstep(open, 0, 1);
    const spread = MathUtils.smoothstep(open, 0.32, 1);
    cooler.position.set(
      -0.61 - 0.7 * spread,
      0.015 + 1.65 * lift,
      0.28 * spread,
    );
    cooler.scale.setScalar(0.86 + 0.14 * spread);
    cooler.rotation.x = 0.29 * spread;

    const pair = spec.sticks === 2;
    ramLabel(spec.ram / (pair ? 2 : 1));
    flashLabel(spec.storage);
    sataLabel(spec.storage);
    diskLabel(spec.storage);
    const ramBounce = swap * memory;
    sticks.forEach((stick, i) => {
      stick.visible = !i || pair;
      const height = pair ? 3.28 - 1.05 * i : 2.78;
      stick.position.set(
        1.01 + (-0.37 + i * 0.38) * spread,
        -0.046 + height * lift + 0.14 * ramBounce * spread,
        (-0.84 + i * 0.67) * (1 - spread) + (-0.32 + i * 0.14) * spread,
      );
      stick.rotation.x = (0.59 + 0.2 * memory) * spread;
      stick.rotation.y = 0.34 * spread;
      stick.rotation.z = (i ? -1 : 1) * 0.13 * ramBounce * spread;
      stick.scale.setScalar(0.75 + (0.29 + 0.12 * memory) * spread);
    });
    ramBoard.emissive.setRGB(0.015 * memory, 0.24 * memory, 0.13 * memory);

    const drive = drives[spec.drive];
    nvme.visible = drive === nvme;
    ssd.visible = drive === ssd;
    hdd.visible = drive === hdd;
    const driveBounce = swap * storage;
    drive.position.set(
      0.97 + (0.74 + 0.22 * storage) * spread,
      -0.023 + 1.19 * lift + 0.15 * driveBounce * spread,
      0.73 + 0.13 * spread,
    );
    drive.rotation.x = (0.56 + 0.21 * storage) * spread;
    drive.rotation.z = -0.16 * driveBounce * spread;
    drive.scale.setScalar(0.78 + (0.26 + 0.18 * storage) * spread);
    finishes[spec.drive].emissive.setRGB(
      0.018 * storage,
      0.1 * storage,
      0.32 * storage,
    );
  };
}
