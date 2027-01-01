import { Group, MathUtils } from "three";

export function makePersian(block) {
  const cat = new Group();
  const ivory = 0xfff9ed,
    silver = 0xb8bbc2,
    mist = 0xe1e1df,
    smoke = 0x797984,
    charcoal = 0x494955,
    ink = 0x171620;
  function joint(parent, x, y, z) {
    const group = new Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  const body = joint(cat, 0.12, 0, -0.08);
  block(body, mist, 0, 0.33, 0, 1.48, 0.61, 1.02, 0.14);
  block(body, silver, 0.12, 0.54, -0.04, 1.26, 0.41, 0.95, 0.11);
  block(body, smoke, 0.11, 0.72, -0.08, 0.85, 0.16, 0.52, 0.065);
  block(body, ivory, -0.45, 0.32, 0.25, 0.8, 0.58, 0.84, 0.12);
  for (const s of [-1, 1]) {
    block(body, silver, 0.42, 0.426, s * 0.404, 0.474, 0.377, 0.224, 0.08);
    block(body, smoke, 0.27, 0.588, s * 0.387, 0.213, 0.21, 0.154, 0.038);
    block(body, mist, 0.063, 0.423, s * 0.46, 0.244, 0.208, 0.182, 0.029);
    block(body, silver, -0.1, 0.676, s * 0.274, 0.2, 0.198, 0.23, 0.042);
    // Splayed hind legs with dark socks.
    const leg = joint(cat, 0.64, 0.13, s * 0.27);
    leg.rotation.y = -s * 0.73;
    block(leg, silver, 0.18, 0.046, 0, 0.66, 0.34, 0.39, 0.077);
    block(leg, mist, 0.55, 0, 0, 0.38, 0.24, 0.29, 0.05);
    block(leg, smoke, 0.78, 0, 0, 0.24, 0.23, 0.26, 0.044);
    for (const toe of [-1, 1])
      block(leg, charcoal, 0.886, -0.016, toe * 0.061, 0.06, 0.13, 0.103, 0.02);
  }
  const tail = joint(cat, 0.63, 0.24, -0.13);
  const plume = joint(tail, 0.6, 0, 0);
  block(tail, silver, 0.31, 0, 0, 0.74, 0.33, 0.35, 0.068);
  block(plume, smoke, 0.23, 0.014, 0, 0.64, 0.39, 0.385, 0.08);
  block(plume, charcoal, 0.56, 0.064, 0, 0.32, 0.33, 0.32, 0.062);
  block(plume, smoke, 0.756, 0.11, 0, 0.18, 0.244, 0.254, 0.04);
  block(plume, silver, 0.071, 0.182, 0, 0.21, 0.126, 0.26, 0.023);
  block(plume, smoke, 0.341, -0.133, 0, 0.267, 0.171, 0.32, 0.041);
  const head = joint(cat, -0.48, 0.51, 0.28);
  const eyes = joint(head, 0, 0.017, 0.468);
  const lids = joint(head, 0, 0.017, 0.468);
  const ears = [],
    paws = [];
  block(head, mist, 0, 0, 0, 1.13, 0.809, 0.866, 0.146);
  block(head, silver, 0, 0.186, -0.01, 1.025, 0.565, 0.817, 0.12);
  block(head, smoke, 0, 0.062, 0.39, 0.846, 0.407, 0.115, 0.04);
  block(head, ivory, 0, -0.212, 0.41, 0.822, 0.24, 0.141, 0.062);
  for (const s of [-1, 1]) {
    const ear = joint(head, s * 0.359, 0.397, 0.112);
    ears.push(ear);
    block(ear, smoke, 0, 0.067, 0, 0.341, 0.288, 0.344, 0.045);
    block(ear, charcoal, s * 0.044, 0.231, 0, 0.183, 0.158, 0.271, 0.033);
    block(ear, 0xcf9998, 0, 0.12, 0.17, 0.155, 0.126, 0.028);
    block(ear, mist, -s * 0.068, 0.012, 0.182, 0.16, 0.082, 0.05);

    // Tufts interrupt the hard edges of the cheeks and chest.
    block(head, ivory, s * 0.41, -0.133, 0.309, 0.305, 0.273, 0.221, 0.052);
    block(head, mist, s * 0.535, -0.066, 0.245, 0.17, 0.144, 0.233, 0.028);
    block(head, ivory, s * 0.458, -0.26, 0.241, 0.171, 0.142, 0.195, 0.024);
    block(head, silver, s * 0.466, 0.125, 0.329, 0.15, 0.162, 0.155, 0.026);
    block(head, smoke, s * 0.174, 0.424, 0.106, 0.102, 0.097, 0.5, 0.024);
    block(head, charcoal, s * 0.174, 0.287, 0.401, 0.11, 0.152, 0.043);
    block(head, ivory, s * 0.101, -0.143, 0.484, 0.217, 0.15, 0.086, 0.025);

    const x = s * 0.249;
    block(eyes, ink, x, 0, 0, 0.204, 0.212, 0.046, 0.018);
    block(eyes, 0x97cfe6, x, -0.052, 0.025, 0.172, 0.095, 0.022);
    block(eyes, ink, x, -0.016, 0.034, 0.093, 0.131, 0.024);
    block(eyes, ivory, x - 0.039, 0.048, 0.051, 0.058, 0.057, 0.017);
    block(lids, ink, x, 0, 0, 0.183, 0.048, 0.039);
    block(lids, ink, x + s * 0.077, 0.036, 0, 0.046, 0.046, 0.039);
    block(head, ink, s * 0.047, -0.191, 0.533, 0.089, 0.026, 0.02);
    for (const y of [-0.181, -0.105])
      block(head, charcoal, s * 0.474, y, 0.474, 0.246, 0.018, 0.017);
    const paw = joint(cat, -0.464 + s * 0.331, 0.11, 0.54);
    paws.push(paw);
    block(paw, mist, 0, 0.04, 0.123, 0.333, 0.28, 0.55, 0.06);
    block(paw, silver, 0, 0.002, 0.407, 0.319, 0.22, 0.201, 0.044);
    for (const toe of [-1, 1])
      block(paw, smoke, toe * 0.068, -0.039, 0.504, 0.02, 0.086, 0.02);
  }
  block(head, smoke, 0, 0.459, 0.049, 0.121, 0.081, 0.6, 0.022);
  block(head, charcoal, 0, 0.276, 0.43, 0.102, 0.234, 0.064);
  block(head, silver, 0, 0.068, 0.458, 0.119, 0.2, 0.048);
  block(head, 0x674950, 0, -0.078, 0.544, 0.133, 0.089, 0.056, 0.015);
  block(head, ink, 0, -0.144, 0.54, 0.024, 0.052, 0.02);

  const crown = joint(head, 0, 0.62, 0.08);
  crown.name = "crown";
  crown.visible = false;
  block(crown, 0xffb512, 0, 0, 0, 1.09, 0.26, 0.69, 0.05);
  for (const x of [-0.43, 0, 0.43])
    block(crown, 0xffcd21, x, 0.18, 0, 0.23, x ? 0.4 : 0.57, 0.57, 0.035);
  block(crown, 0xee3058, 0, 0.05, 0.36, 0.22, 0.22, 0.09).rotation.z =
    Math.PI / 4;
  let direction = 1;
  function react(id, i, j) {
    const right = ["game", "media", "apps"].includes(id);
    direction =
      j != null
        ? j
          ? 1
          : -1
        : i != null
          ? i === 0
            ? -1
            : 1
          : right
            ? 1
            : -1;
  }
  function pose(t) {
    // Crouch, perk up, watch the new node, then sink back onto the paws.
    const ease = (a, b) => MathUtils.smoothstep(t, a, b);
    const rise = ease(0.07, 0.29) * (1 - ease(0.57, 0.96));
    const tuck = Math.sin(Math.PI * Math.min(1, t / 0.19));
    const reach = ease(0.2, 0.41) * (1 - ease(0.46, 0.83));
    const swish = Math.sin(t * Math.PI) * Math.sin(t * 3 * Math.PI);
    const tilt = direction * rise;
    body.scale.y = 1 - 0.099 * tuck + 0.19 * rise;
    head.position.y = 0.5 - 0.068 * tuck + 0.35 * rise + 0.064 * swish;
    head.rotation.set(-0.11 - 0.245 * rise, 0.23 + 0.39 * tilt, 0.137 * tilt);
    eyes.visible = t > 0.12 && t < 0.84;
    eyes.scale.y = 0.1 + 0.9 * ease(0.12, 0.2) * (1 - ease(0.76, 0.84));
    lids.visible = !eyes.visible;
    tail.rotation.set(
      0,
      0.28 + 0.27 * swish,
      0.15 + 0.86 * rise + 0.21 * swish,
    );
    plume.rotation.z = 0.15 + 0.64 * reach - 0.34 * swish;
    for (let n = 0; n < 2; n++) {
      const s = n ? 1 : -1;
      ears[n].rotation.z = -s * (0.21 + 0.3 * tuck + 0.24 * swish);
      const wave = s === direction ? reach : 0;
      paws[n].position.y = 0.11 + 0.35 * wave;
      paws[n].position.x = -0.464 + s * (0.331 + 0.208 * wave);
      paws[n].rotation.x = -0.48 * wave;
    }
  }
  pose(1);
  return { cat, pose, react, crown };
}
