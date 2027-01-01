import { test, expect } from "@playwright/test";
import * as THREE from "three";
import { makePC } from "../app/hardware.js";
import { makeWorld, makeStage } from "../app/worlds.js";

function block(parent, color, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color }),
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

test("the lid swings around its rear edge and exposes the tray", () => {
  const pc = makePC(THREE);
  const ray = new THREE.Raycaster(
    new THREE.Vector3(0, 6, 0),
    new THREE.Vector3(0, -1, 0),
  );
  function top(p) {
    pc.userData.setOpen(p);
    pc.updateMatrixWorld(true);
    return ray.intersectObject(pc)[0].point.y;
  }
  const shut = top(0);
  expect(top(0.3)).toBeGreaterThan(shut + 1);
  expect(top(1)).toBeLessThan(0);
  expect(top(0)).toEqual(shut);
});

test("every project unfolds into a distinct scene and settles", () => {
  const signatures = new Set();
  for (const id of [
    "home",
    "files",
    "media",
    "dev",
    "game",
    "hosting",
    "apps",
  ]) {
    const world = makeWorld(id, 0, 0, block);
    world.animate(0);
    expect(world.group.children.every((c) => !c.visible)).toBe(true);
    world.animate(4);
    const bounds = new THREE.Box3().setFromObject(world.group);
    expect(bounds.max.y).toBeLessThan(3.6);
    signatures.add(
      JSON.stringify(
        world.group.children.flatMap((layer) =>
          layer.children.map((c) => c.position),
        ),
      ),
    );
  }
  expect(signatures.size).toBe(7);
});
test("the rendered model changes for every memory layout and drive", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#home-0-0");
  const canvas = page.locator('canvas[tabindex="0"]');
  await expect(canvas).toBeVisible();
  await page.getByRole("button", { name: "Plan upgrades" }).click();
  const images = new Set();
  for (const name of [
    "8 GB",
    "16 GB",
    "32 GB",
    "64 GB",
    "1 × 64 GB",
    "256 GB",
    "2.5″ SATA SSD",
    "2.5″ HDD",
  ]) {
    await page
      .locator("section")
      .getByRole("button", { name, exact: true })
      .click();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    const frame = await canvas.evaluate((el) => el.toDataURL());
    expect(images.has(frame), name).toBe(false);
    images.add(frame);
  }
});

test("answers preserve earlier meshes and never replay their entrances", () => {
  for (const id of [
    "media",
    "home",
    "hosting",
    "apps",
    "files",
    "game",
    "dev",
  ]) {
    const world = makeWorld(id, undefined, undefined, block);
    world.animate(5);
    const base = world.group.children[0],
      prop = base.children[0],
      mesh = prop.children[0];
    let time = 5;
    for (const i of ["files", "hosting"].includes(id)
      ? [0, 1, 2, 3]
      : [0, 1, 2]) {
      world.update(i, undefined, time);
      world.animate(time + 0.1);
      expect(world.group.children[0]).toBe(base);
      expect(prop.children[0]).toBe(mesh);
      expect(prop.scale.y).toBe(1);
      expect(prop.visible).toBe(true);
      time += 2;
      world.animate(time);
      const detail = world.group.getObjectByName("choice" + i);
      for (const j of [0, 1]) {
        world.update(i, j, time);
        world.animate(time + 0.08);
        expect(world.group.getObjectByName("choice" + i)).toBe(detail);
        expect(detail.children[0].scale.y).toBe(1);
        expect(world.group.getObjectByName("finish" + j)).toBeDefined();
        time += 2;
        world.animate(time);
      }
    }
  }
});
test("multi-project reflow keeps selected worlds through interrupted moves", () => {
  const stage = makeStage(block, () => {});
  stage.update([["media", 1]], null, 0);
  stage.animate(5);
  const media = stage.group.children[0],
    audio = media.getObjectByName("audio");
  stage.update([["media", 1], ["home"]], null, 5);
  stage.animate(5.15);
  expect(media.scale.x).toBeGreaterThan(0.49);
  const home = stage.group.children[1];
  stage.update(
    [
      ["media", 2],
      ["home", 1],
    ],
    "home",
    5.15,
  );
  stage.animate(6);
  expect(media.getObjectByName("audio")).toBe(audio);
  expect(home.scale.x).toBeGreaterThan(media.scale.x);
  stage.update([["media", 2]], null, 6);
  stage.animate(7);
  expect(stage.group.children).toHaveLength(1);
  expect(stage.group.children[0]).toBe(media);
  expect(media.scale.x).toBe(1);
});

test("editing the media source keeps the chosen playback device", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  for (const name of [
    "Media server",
    "Continue",
    "Movies and TV",
    "Continue",
    "On my home network",
    "Back",
    "Music albums",
    "Continue",
  ])
    await click(name);
  await expect(
    page.getByRole("button", { name: "On my home network", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await click("See my build");
  await expect(page).toHaveURL(/\?build=media-1-0$/);
});

test("a cinema becomes a listening room without removing the router", () => {
  const media = makeWorld("media", 0, 0, block);
  media.animate(5);
  const router = media.group.getObjectByName("finish0");
  expect(router).toBeDefined();
  media.update(1, 0, 5);
  media.animate(6);
  expect(media.group.getObjectByName("finish0")).toBe(router);
  expect(media.group.getObjectByName("choice0")).toBeUndefined();
  expect(media.group.getObjectByName("audio")).toBeDefined();
});

test("the first live frame of a shared build already shows the finished project", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/?build=game-1-1");
  await expect(page.locator(".preview")).toHaveAttribute("data-render", "live");
  const canvas = page.locator("canvas");
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  const first = await pixels();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await canvas.press("Home");
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect((await pixels()) === first).toBe(true);
});

test("the caption counts all selected projects until one is focused", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Smart home");
  await click("Media server");
  const caption = page.locator(".caption");
  await expect(caption).toContainText("2 projects");
  await click("Game hosting");
  await expect(caption).toContainText("3 projects");
  await click("Continue");
  await expect(caption).toContainText("Home Assistant");
});

test("replaying an arcade surprise keeps the cabinets and respects reduced motion", () => {
  const world = makeWorld("game", 1, 1, block);
  world.animate(5);
  const coins = world.group.getObjectsByProperty("name", "coin");
  const cabinet = world.group.getObjectByName("base").children[0];
  expect(coins).toHaveLength(2);
  expect(coins.every((c) => !c.visible)).toBe(true);
  world.play(6);
  world.animate(6.22);
  expect(coins.map((c) => c.visible)).toEqual([true, false]);
  world.animate(6.55);
  expect(coins.every((c) => c.visible)).toBe(true);
  expect(cabinet.scale.y).toBe(1);
  world.animate(6.6, true);
  expect(coins.every((c) => !c.visible)).toBe(true);
  world.animate(8);
  expect(coins.every((c) => !c.visible)).toBe(true);
});

test("tap and keyboard play leave answers and URL intact", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/?build=game-1-1");
  await expect(page.locator(".preview")).toHaveAttribute("data-render", "live");
  const canvas = page.locator("canvas");
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  const idle = await pixels();
  await canvas.click();
  await expect.poll(async () => (await pixels()) !== idle).toBe(true);
  await expect.poll(async () => (await pixels()) === idle).toBe(true);
  await canvas.press("Enter");
  await expect.poll(async () => (await pixels()) !== idle).toBe(true);
  await expect(page).toHaveURL(/build=game-1-1$/);
});
