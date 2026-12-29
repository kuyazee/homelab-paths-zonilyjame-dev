import { test, expect } from "@playwright/test";
import * as THREE from "three";
import { makePC } from "../app/hardware.js";
import { makeWorld } from "../app/worlds.js";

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
    signatures.add(JSON.stringify(world.group.children.map((c) => c.position)));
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
