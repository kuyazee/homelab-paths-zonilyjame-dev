import { makeStage } from "./worlds";
import { components } from "./components3d";
import { makePersian } from "./persian";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makePC } from "./hardware";

function block(group, color, x, y, z, w, h, d, r = 0.014) {
  const m = new T.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, r),
    new T.MeshStandardMaterial({ color, roughness: 0.78 }),
  );
  m.position.set(x, y, z);
  group.add(m);
  return m;
}
function plant() {
  const g = new T.Group();
  block(g, 0xffefe1, 0, 0.28, 0, 0.62, 0.56, 0.62, 0.05);
  block(g, 0xfffaf0, 0, 0.54, 0, 0.71, 0.14, 0.71, 0.032);
  block(g, 0x58371d, 0, 0.613, 0, 0.57, 0.03, 0.57);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4;
    const leaf = new T.Group();
    g.add(leaf);
    leaf.rotation.y = a;
    leaf.position.y = 0.62;
    const h = 0.47 + (i % 4) * 0.17;
    const color = [0x268456, 0x8ec74f, 0x4cb652, 0x3f9541][i % 4];
    for (let j = 0; j < 5; j++)
      block(
        leaf,
        color,
        0,
        (h * (j + 0.5)) / 5,
        ((0.51 - i * 0.06) * j) / 4,
        j === 4 ? 0.12 : 0.225,
        h / 5 + 0.02,
        0.155,
      );
  }
  return g;
}
function cable(root) {
  const curve = new T.CatmullRomCurve3(
    [
      [-1, -0.25, -1.8],
      [-1, -0.35, -2.75],
      [1.9, -0.37, -3],
      [2.75, -0.37, -2.18],
      [2.55, -0.37, -1.18],
      [2.87, -0.37, -0.51],
      [3.26, -0.37, -0.12],
      [3.31, -0.37, 0.4],
      [3.13, -0.37, 0.76],
    ].map((v) => new T.Vector3(...v)),
  );
  root.add(
    new T.Mesh(
      new T.TubeGeometry(curve, 96, 0.059, 12, false),
      new T.MeshStandardMaterial({ color: 0x255cfa }),
    ),
  );
  const plug = new T.Group();
  root.add(plug);
  plug.position.set(3.1, -0.335, 0.84);
  plug.rotation.y = -0.49;
  block(plug, 0x2355fc, 0, 0, 0, 0.27, 0.195, 0.4, 0.036);
  block(plug, 0xb7c9df, 0, 0, 0.31, 0.256, 0.17, 0.235);
  for (let i = 0; i < 8; i++)
    block(plug, 0xffbf44, (i - 3.5) * 0.029, 0.091, 0.37, 0.018, 0.02, 0.11);
  for (let i = 0; i < 3; i++)
    block(plug, 0x1848ce, 0, 0, -0.19 + i * 0.084, 0.28, 0.215, 0.036);
}
export function mount(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 60);
  camera.position.set(6, 5.7, 10);
  camera.lookAt(0, 0.24, 0);
  const light = new T.DirectionalLight(0xfff4e5, 2.38);
  light.position.set(-4, 9, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
  });
  light.shadow.normalBias = 0.012;
  light.shadow.radius = 4;
  const rim = new T.DirectionalLight(0xe2ecff, 1.65);
  rim.position.set(3, 4, -4);
  scene.add(root, light, rim, new T.HemisphereLight(0xfffaff, 0xd8d6ef, 1.73));
  const { cat, pose, react } = makePersian(block),
    pot = plant(),
    pc = makePC(T);
  root.add(pc, pot, cat);
  pc.position.y = -0.06;
  cat.position.set(-0.24, 0.34, 0.03);
  cat.rotation.y = 0.19;
  pot.position.set(-2.67, -0.45, -1.02);
  cable(root);
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  const ground = new T.Mesh(
    new T.PlaneGeometry(30, 30),
    new T.ShadowMaterial({ opacity: 0.17 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.46;
  ground.receiveShadow = true;
  scene.add(ground);
  const pad = document.createElement("canvas");
  pad.width = pad.height = 256;
  const c = pad.getContext("2d");
  c.filter = "blur(12px)";
  c.fillRect(32, 32, 192, 192);
  let potShadow;
  for (const [x, z, w, d] of [
    [0, 0, 5.28, 5.1],
    [-2.67, -1.02, 0.95, 0.95],
  ]) {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(pad),
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, -0.455, z);
    root.add(shadow);
    if (x) potShadow = shadow;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame,
    target = 0,
    start,
    from,
    active = false,
    pulse = 0;
  let layout,
    mode = null,
    occupied = false,
    lastUpdate = -5000,
    spec = { sticks: 1, drive: "nvme" },
    swapAt = -1000;
  let open = 0,
    startOpen = 0,
    changed = -2000,
    focus = [0, 0],
    fromFocus = focus,
    focused = -1000;
  let stage = 0,
    startStage = 0;
  const { lerp, smoothstep, clamp } = T.MathUtils;
  function disposeObject(o) {
    if (!o.isMesh) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) {
      m.map?.dispose();
      m.dispose();
    }
  }
  const stageModel = makeStage(block, disposeObject);
  root.add(stageModel.group);
  function draw(t) {
    frame = 0;
    const diff = target - root.rotation.y;
    root.rotation.y += reduced.matches ? diff : diff * 0.19;
    const q =
      !pulse || reduced.matches
        ? 1
        : T.MathUtils.clamp((t - pulse) / 1450, 0, 1);
    pose(q);
    const elapsed = reduced.matches ? 5000 : Math.max(0, t - pulse);
    const time = reduced.matches ? 1 : clamp((t - changed) / 1450, 0, 1);
    open = lerp(startOpen, Number(!!mode), time);
    const clear = smoothstep(open, 0, 0.19);
    stage = lerp(startStage, Number(occupied), smoothstep(elapsed, 0, 510));
    cat.position.set(
      -0.24 - 2.32 * stage,
      0.34 + Math.sin(stage * Math.PI) * 0.92 - 0.79 * stage,
      0.03 + 1.02 * stage,
    );
    cat.scale.setScalar((1 - 0.36 * stage) * (1 - clear));
    cat.visible = pot.visible = clear < 1;
    pot.scale.setScalar(1 - clear);
    potShadow.material.opacity = 0.46 * (1 - clear);
    stageModel.group.visible = clear < 1;
    stageModel.group.scale.setScalar(1 - clear);
    stageModel.animate(t / 1000, reduced.matches);
    const swap = reduced.matches ? 1 : clamp((t - swapAt) / 460, 0, 1);
    const aim = reduced.matches ? 1 : smoothstep(t - focused, 0, 420);
    if (layout) {
      pc.userData.setOpen(smoothstep(open, 0.19, 0.66));
      focus = fromFocus.map((v, n) =>
        lerp(v, Number(mode === ["ram", "storage"][n]), aim),
      );
      layout(
        smoothstep(open, 0.66, 1),
        ...focus,
        spec,
        Math.sin(Math.PI * swap),
      );
    }
    // Pull back while the leading edge sweeps above the chassis.
    const swing =
      smoothstep(open, 0.19, 0.44) * (1 - smoothstep(open, 0.5, 0.73));
    const shift =
      lerp(0.59 * stage, 1.12, smoothstep(open, 0, 0.51)) + 0.54 * swing;
    camera.position.set(6, 5.7 + shift, 10);
    camera.lookAt(0, 0.24 + shift, 0);
    camera.zoom =
      1 -
      0.15 * swing -
      0.13 * smoothstep(open, 0, 0.51) -
      0.04 * stage * (1 - open);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (
      Math.abs(diff) > 0.001 ||
      q < 1 ||
      time < 1 ||
      aim < 1 ||
      swap < 1 ||
      (!reduced.matches && t - lastUpdate < (mode ? 500 : 4255))
    )
      request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth;
    if (!w) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(w, canvas.clientHeight, false);
    const h = (4 * canvas.clientHeight) / w;
    camera.top = h;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    request();
  });
  observer.observe(canvas);
  canvas.onpointerdown = (e) => {
    active = true;
    start = e.clientX;
    from = target;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (active) {
      target = from + (e.clientX - start) * 0.012;
      request();
    }
  };
  canvas.onlostpointercapture = () => {
    active = false;
  };
  canvas.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
      e.preventDefault();
      target =
        e.key === "Home" ? 0 : target + (e.key === "ArrowRight" ? 0.35 : -0.35);
      request();
    }
  };
  return {
    reset() {
      target = 0;
      request();
    },
    inspect(next, selection) {
      const parts = {
        sticks: selection?.sticks || 1,
        drive: selection?.drive || "nvme",
        ram: selection?.ram,
        storage: selection?.storage,
      };
      const now = performance.now();
      if (JSON.stringify(parts) !== JSON.stringify(spec)) {
        swapAt = now;
        spec = parts;
      }
      if (!!mode !== !!next) {
        layout ??= components(root, block);
        startOpen = open;
        changed = now;
        target = 0;
      }
      if (next !== mode) {
        fromFocus = focus;
        focused = now;
        mode = next;
      }
      request();
    },
    build(projects, focus) {
      const now = performance.now();
      stageModel.update(projects, focus, now / 1000);
      if (occupied !== !!projects.length) {
        occupied = !!projects.length;
        if (occupied) react(...projects[0]);
        startStage = stage;
        pulse = now;
      }
      if (occupied || stage) lastUpdate = now;
      request();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse(disposeObject);
      light.shadow.dispose();
      renderer.dispose();
    },
  };
}
