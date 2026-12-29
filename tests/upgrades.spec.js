import { test, expect } from "@playwright/test";

for (const [hash, symptom, priority] of [
  ["media-0-0", "Running out of space", /storage/i],
  ["dev-1-0", "Memory fills up", /RAM/i],
]) {
  test(`${hash} keeps mobile controls aligned and prioritizes ${symptom}`, async ({
    page,
  }) => {
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: async () => {} });
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#" + hash);
    await expect(button("Share")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    for (const width of [320, 393]) {
      await page.setViewportSize({ width, height: 659 });
      const boxes = await Promise.all(
        ["Copy link", "Save card", "Share", "Start over"].map((name) =>
          button(name).boundingBox(),
        ),
      );
      boxes.sort((a, b) => a.x - b.x);
      const center = boxes[0].y + boxes[0].height / 2;
      let right = 0;
      for (const box of boxes) {
        expect(Math.abs(box.y + box.height / 2 - center)).toBeLessThan(2);
        expect(box.x).toBeGreaterThanOrEqual(right);
        right = box.x + box.width;
      }
      expect(right).toBeLessThanOrEqual(width);
    }

    await button("Plan upgrades").click();
    await button("8 GB").click();
    await button("256 GB").click();
    await button("Continue").click();
    await button(symptom).click();
    await button("See upgrade plan").click();
    await expect(page.locator("h1")).toHaveText(priority);
    await button("Edit specs").click();
    for (const name of ["8 GB", "256 GB"]) {
      await expect(button(name)).toHaveAttribute("aria-pressed", "true");
    }
  });
}

test("custom capacities reject invalid RAM values and support network planning", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#files-1-1");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Plan upgrades");
  await page.getByRole("group", { name: "RAM" }).getByText("Custom").click();
  await page.getByRole("spinbutton").fill("0");
  await expect(page.locator("fieldset").getByRole("alert")).toBeVisible();
  await page.getByRole("spinbutton").fill("96");
  await page
    .getByRole("group", { name: "Total storage" })
    .getByText("Custom")
    .click();
  await page.getByRole("spinbutton").last().fill("750");
  await click("Continue");
  await click("Slow network");
  await expect(page.getByRole("button", { name: "Unsure" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Editing huge files on the server");
  await click("See upgrade plan");
  await expect(page.locator("h1")).toContainText("10 GbE");
  await expect(page.locator("ol")).toContainText("network settings");
  await expect(page.locator("ol")).toContainText("switch alone");
  await click("My build");
  await expect(page.locator("h1")).toHaveText("Memory Bank");
});

import { recommend } from "../app/recommend.js";

test("workload, capacity and observed limits change the upgrade priority", () => {
  const spec = { ram: 8, storage: 256, issue: "plan" };
  const priority = (id, changes = {}) =>
    recommend([id, id === "dev" ? 1 : 0, 0], { ...spec, ...changes })[0];
  expect(priority("home")).toBe("Start as you are");
  expect(priority("media")).toBe("Storage first");
  expect(priority("dev")).toBe("RAM first");
  expect(priority("dev", { ram: 64, issue: "ram" })).toBe("Check RAM support");
  expect(priority("files", { issue: "drives" })).toBe("Add a DAS");
  expect(priority("apps", { issue: "power" })).toBe("Add a UPS");
  for (const speed of [1, 2.5, 10])
    expect(priority("files", { issue: "network", link: 1, speed })).toContain(
      speed + " GbE",
    );
});

test("a faster switch only helps when the devices can keep up", () => {
  const network = (link) =>
    recommend(["files", 0, 0], { issue: "network", speed: 2.5, link })[2];
  expect(network(undefined)).toContain("network settings");
  expect(network(1)).toContain("adapter");
  expect(network(2.5)).toContain("fast enough");
  expect(network(10)).toContain("fast enough");
});

test("RAM layouts and drive types follow the selected hardware", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 659 });
  await page.goto("/#media-0-0");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const selected = (name) =>
    expect(button(name)).toHaveAttribute("aria-pressed", "true");
  await button("Plan upgrades").click();
  await selected("NVMe");
  for (const [ram, layout] of [
    [8, "1 × 8 GB"],
    [16, "2 × 8 GB"],
    [32, "2 × 16 GB"],
    [64, "2 × 32 GB"],
  ]) {
    await button(ram + " GB").click();
    await selected(layout);
  }
  await button("1 × 64 GB").click();
  await button("2.5″ SATA SSD").click();
  await button("512 GB").click();
  await selected("2.5″ SATA SSD");
  await button("2.5″ HDD").click();
  await button("Continue").click();
  await button("Back").click();
  await selected("1 × 64 GB");
  await selected("2.5″ HDD");
  await page
    .getByRole("group", { name: "RAM", exact: true })
    .getByText("Custom")
    .click();
  await page.getByRole("spinbutton").fill("15");
  await selected("1 × 15 GB");
  await expect(button("2 sticks")).toBeDisabled();
  await expect(button("Continue")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
