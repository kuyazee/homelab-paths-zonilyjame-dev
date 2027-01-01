import { CylinderGeometry } from "three";

// Keep the last addition outboard so it doesn't hide the project on the lid.
export function finishProject(
  id,
  j,
  {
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
  },
) {
  const g = prop(-2.54, 1.05);
  g.rotation.y = 0.32;
  motions.push((t) => {
    g.position.y = 1.69 + 0.08 * Math.sin(4 * t);
    g.rotation.z = 0.06 * Math.sin(3 * t);
  });
  const part = (color, x, y, z, w, h, d, r = 0.035) =>
    box(g, color, x, y, z, w, h, d, r);
  const dot = (color, x, y, z, r) => light(disc(g, color, x, y, z, r));
  const blink = (m) =>
    motions.push(
      (t) => (m.material.emissiveIntensity = 0.55 + 0.45 * Math.sin(8 * t)),
    );
  if (id === "hosting" && j) {
    // Two players taking turns waving.
    for (const s of [-1, 1]) {
      const x = s * 0.31;
      const color = s < 0 ? mint : yellow;
      part(color, x, -0.2, 0, 0.47, 0.41, 0.42, 0.08);
      part(white, x, 0.2, 0, 0.49, 0.47, 0.48, 0.08);
      part(color, x, 0.44, 0, 0.53, 0.13, 0.56);
      for (const side of [-1, 1])
        part(navy, x + side * 0.103, 0.19, 0.24, 0.07, 0.12, 0.05);
      const hand = part(white, x + s * 0.32, 0, 0.05, 0.16, 0.2, 0.18);
      motions.push(
        (t) => (hand.position.y = 0.02 + s * 0.16 * Math.sin(7 * t)),
      );
    }
  } else if ((id === "media" || id === "hosting") && !j) {
    part(white, 0, -0.17, 0, 1.25, 0.4, 0.67, 0.08);
    part(navy, 0, -0.17, 0.33, 1.09, 0.24, 0.05);
    for (const s of [-1, 1])
      part(navy, s * 0.48, 0.32, -0.2, 0.085, 0.83, 0.09).rotation.z =
        -0.14 * s;
    for (const x of [-0.34, -0.12, 0.1, 0.32])
      blink(dot(mint, x, -0.16, 0.37, 0.051));
  } else if ((id === "media" || id === "apps") && j) {
    part(navy, 0, 0, 0, 0.74, 1.27, 0.18, 0.09);
    part(id === "media" ? purple : blue, 0, 0.035, 0.09, 0.61, 1, 0.04);
    part(white, 0, -0.53, 0.1, 0.24, 0.04, 0.03);
    if (id === "apps") {
      part(white, 0, 0, 0.12, 0.38, 0.41, 0.1, 0.09);
      part(white, 0, -0.17, 0.12, 0.5, 0.09, 0.12);
      dot(yellow, 0, -0.26, 0.13, 0.08);
      blink(dot(red, 0.29, 0.48, 0.14, 0.15));
    } else {
      const play = dot(white, 0, 0.04, 0.15, 0.2);
      play.geometry.dispose();
      play.geometry = new CylinderGeometry(0.21, 0.21, 0.08, 3);
      play.rotation.y = Math.PI / 2;
      part(white, 0, -0.32, 0.12, 0.49, 0.045, 0.04);
      const scrub = dot(yellow, 0, -0.32, 0.16, 0.06);
      motions.push((t) => (scrub.position.x = Math.min(0.2, t * 0.12 - 0.21)));
    }
  } else if (id === "apps" || id === "dev") {
    part(navy, 0, 0.1, 0, 1.37, 0.89, 0.17, 0.07);
    part(blue, 0, 0.1, 0.09, 1.2, 0.72, 0.03);
    if (id === "apps") {
      for (let n = 0; n < 5; n++) {
        const bar = part(
          n % 2 ? white : mint,
          (n - 2) * 0.22,
          0,
          0.13,
          0.15,
          0.47,
          0.06,
        );
        motions.push((t) => {
          bar.scale.y = 0.75 + 0.45 * Math.sin(t * 4 + n);
          bar.position.y = -0.17 + 0.235 * bar.scale.y;
        });
      }
    } else {
      for (const s of [-1, 1])
        part(mint, -0.3, 0.11 + s * 0.085, 0.13, 0.27, 0.086, 0.05).rotation.z =
          -s * 0.7;
      blink(light(part(white, 0.12, -0.06, 0.13, 0.34, 0.075, 0.05)));
    }
    if (j) part(white, 0, -0.36, 0.36, 1.4, 0.105, 0.87);
    else {
      part(navy, 0, -0.42, 0, 0.11, 0.31, 0.13);
      part(white, 0, -0.57, 0, 0.65, 0.1, 0.38);
    }
  } else if (id === "game" && !j) {
    part(red, -0.2, 0, 0, 0.92, 0.58, 0.37, 0.08);
    part(white, 0.49, 0, 0, 0.52, 0.41, 0.26);
    for (const x of [0.38, 0.6]) part(navy, x, 0, 0.14, 0.1, 0.1, 0.03);
    dot(yellow, -0.44, 0, 0.2, 0.09);
  } else if (id === "game") {
    // A gamepad for playing in an app, distinct from the bootable USB stick.
    part(white, 0, 0, 0, 1.46, 0.65, 0.38, 0.16);
    for (const side of [-1, 1])
      part(white, side * 0.53, -0.18, 0, 0.43, 0.72, 0.38, 0.16).rotation.z =
        side * 0.24;
    part(navy, -0.41, 0, 0.2, 0.43, 0.14, 0.07);
    part(navy, -0.41, 0, 0.2, 0.14, 0.43, 0.07);
    blink(dot(red, 0.32, -0.05, 0.21, 0.11));
    dot(blue, 0.54, 0.09, 0.21, 0.11);
  } else if (id === "home") {
    for (let n = 0; n <= (j ? 2 : 0); n++) {
      const y = j ? (n - 1) * 0.36 : 0;
      part([navy, purple, blue][n], 0, y, 0, 1.26, j ? 0.29 : 0.46, 0.8, 0.055);
      part(white, -0.21, y, 0.405, 0.57, 0.06, 0.034);
      blink(dot(mint, 0.4, y, 0.42, 0.06));
    }
  } else {
    // A separate backup drive or an empty backup bay.
    part(navy, 0, 0, 0, 0.97, 1.23, 0.24, 0.09);
    if (id === "files" && j) {
      part(yellow, 0, 0.13, 0.15, 0.13, 0.53, 0.09);
      blink(dot(yellow, 0, -0.28, 0.16, 0.089));
    } else {
      part(white, 0, 0.04, 0.13, 0.84, 0.93, 0.07);
      disc(g, mint, 0, 0.08, 0.19, 0.34);
      disc(g, navy, 0, 0.08, 0.24, 0.12);
      blink(dot(mint, 0.28, -0.5, 0.14, 0.044));
    }
  }
}
