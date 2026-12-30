import { test, expect } from "@playwright/test";
import assert from "node:assert/strict";
import {
  paths,
  finalStep,
  result,
  decodeBuild,
  encodeBuild,
} from "../app/paths.js";
import { recommend } from "../app/recommend.js";

const builds = Object.entries(paths).flatMap(([id, p]) =>
  p.options.flatMap((_, i) => finalStep(id)[1].map((_, j) => [id, i, j])),
);
test("all answers and all ordered project pairs survive a round trip", () => {
  expect(builds).toHaveLength(46);
  let pairs = 0,
    profiles = 0;
  for (const a of builds) {
    assert.deepEqual(decodeBuild(encodeBuild([a])), [a]);
    const plan = result(a);
    assert.equal(plan.steps.length, 3);
    assert.ok(plan.links.every(([, url]) => url.startsWith("https://")));
    if (a[0] === "game" && !a[2]) assert.match(plan.steps.join(" "), /erases/);
    for (const b of builds) {
      if (a[0] === b[0]) continue;
      const combo = decodeBuild(encodeBuild([a, b]));
      assert.equal(combo.length, 2);
      assert.deepEqual(decodeBuild(encodeBuild(combo)), combo);
      for (const item of combo) {
        const steps = result(item, true).steps.join(" ");
        if (item[0] === "home") {
          assert.equal(item[2], 1);
          assert.doesNotMatch(steps, /erases/);
        }
        if (item[0] === "apps") assert.doesNotMatch(steps, /fresh Linux/);
      }
      pairs++;
      for (const ram of [4, 8, 16, 32, 64])
        for (const storage of [128, 256, 512, 1024]) {
          const spec = { ram, storage, issue: "plan" };
          const advice = recommend(combo, spec);
          assert.deepEqual(advice, recommend([...combo].reverse(), spec));
          assert.doesNotMatch(advice.join(" "), /undefined|NaN/);
          profiles++;
        }
    }
  }
  expect(pairs).toBe(1808);
  expect(profiles).toBe(36160);
});
test("all project subsets, old hosting links and invalid values", () => {
  const ids = Object.keys(paths);
  for (let mask = 1; mask < 2 ** ids.length; mask++) {
    const selected = ids
      .filter((_, n) => mask & (1 << n))
      .map((id) => [id, 0, 1]);
    assert.deepEqual(decodeBuild(encodeBuild(selected)), selected);
  }
  for (const [i, title] of [
    "Block Party",
    "Viking Lodge",
    "Cavern Club",
  ].entries()) {
    for (const end of [0, 1]) {
      const url = "hosting-" + i + "-" + end;
      const old = decodeBuild(url);
      expect(result(old[0]).title).toBe(title);
      expect(encodeBuild(old)).toBe(url);
    }
  }
  for (const bad of [
    "hosting-other-1",
    "hosting-9-1",
    "hosting-3-0",
    "dev-3-1",
    "media-single-0",
    "hosting-0-0,hosting-multi-0",
    "home--0",
    "home-0-2",
  ])
    expect(decodeBuild(bad)).toEqual([]);
});
test("shared home, editing and one upgrade plan across tabs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function click(...names) {
    for (const name of names) await button(name).click();
  }
  await page.goto("/");
  await click(
    "Smart home",
    "AI dev box",
    "Continue",
    "Lights at sunset",
    "Next project",
    "Run a local model",
    "Continue",
    "At the mini PC",
    "See my build",
  );
  await expect(page).toHaveURL(/build=home-0-1,dev-1-0$/);
  await expect(page.locator("ol")).toContainText("virtual machine");
  await click("Edit answers", "Motion alerts", "See my build");
  await expect(page).toHaveURL(/build=home-1-1,dev-1-0$/);
  await click(
    "Plan upgrades",
    "8 GB",
    "128 GB",
    "Continue",
    "Just planning",
    "See upgrade plan",
  );
  await expect(page.locator("h1")).toHaveText("RAM first");
  await expect(page.locator("ol")).toContainText("32 GB");
  await click("My build", "AI dev box", "Plan upgrades");
  await expect(button("8 GB")).toHaveAttribute("aria-pressed", "true");
  await click("Continue", "See upgrade plan");
  await expect(page.locator("h1")).toHaveText("RAM first");
});
test("hosting follows workload and connection, including remote play", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/?project=hosting");
  for (const label of [
    "Several servers at once",
    "Continue",
    "Friends online",
    "See my build",
  ])
    await click(label);
  await expect(page).toHaveURL(/build=hosting-multi-1$/);
  await expect(page.locator("ol")).toContainText("ports");
  for (const label of [
    "Plan upgrades",
    "16 GB",
    "256 GB",
    "Continue",
    "Slow network",
    "Playing or streaming away from home",
    "See upgrade plan",
  ])
    await click(label);
  await expect(page.locator("ol")).toContainText("upload");
  await expect(page.locator("h1")).toHaveText("Check the connection first");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("a dedicated smart home link converts to a shared host without losing the chosen automation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/?build=home-1-0,apps-0-0");
  await expect(page).toHaveURL(/build=home-1-1,apps-0-0$/);
  await expect(page.locator("ol")).toContainText("motion sensor");
  await expect(page.locator("ol")).not.toContainText("erases");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Self-hosted apps");
  await expect(page.locator("ol")).toContainText("Keep your existing system");
  await click("Plan upgrades");
  await page.locator("summary").getByText("Find my specs").click();
  await expect(page.locator(".findSpecs")).toContainText("Task Manager");
  await page.locator(".findSpecs summary").click();
  const drive = await page
    .getByRole("button", { name: "NVMe", exact: true })
    .boundingBox();
  const dock = await page.locator(".actions").boundingBox();
  expect(drive.y + drive.height).toBeLessThanOrEqual(dock.y);
});

for (const [project, task, answer, expected, guide] of [
  [
    "File storage",
    "Photos from my phone",
    "I still need one",
    "Keep the originals",
    "LocalSend",
  ],
  [
    "Game hosting",
    "I’m not sure yet",
    "Friends online",
    "inviting a friend",
    "AMP",
  ],
  ["Game hosting", "I’m not sure yet", "At home together", "local game", "AMP"],
  [
    "Retro gaming",
    "Together on one TV",
    "No spare USB drive",
    "two controllers",
    "RetroArch",
  ],
  [
    "Smart home",
    "Temperature alerts",
    "No, it runs other apps",
    "phone alert",
    "Windows VM",
  ],
]) {
  test(project + " on a small phone / " + answer, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const name of [
      project,
      "Continue",
      task,
      "Continue",
      answer,
      "See my build",
    ]) {
      const button = page.getByRole("button", { name, exact: true });
      await button.click();
    }
    await expect(page.locator("ol")).toContainText(expected);
    await page.reload();
    await expect(page.locator("ol")).toContainText(expected);
    await expect(page.locator(".guides")).toContainText(guide);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
}

test("upgrades respect capacity classes, slot counts and boot mode", () => {
  const spec = { ram: 16, storage: 1000, issue: "disk" };
  const pair = [
    ["files", 0, 0],
    ["home", 2, 1],
  ];
  expect(recommend(pair, spec)[1]).toContain("2 TB");
  expect(recommend(pair, { ...spec, storage: 500 })[1]).toContain("1 TB");
  const plan = { ...spec, issue: "plan" };
  expect(
    recommend(
      [
        ["dev", 1, 0],
        ["apps", 0, 0],
      ],
      { ...plan, ram: 8, sticks: 1 },
    )[1],
  ).toContain("two 16 GB");
  expect(recommend([...pair, ["game", 1, 0]], plan).join(" ")).toContain(
    "Batocera pauses",
  );
  expect(recommend([...pair, ["game", 1, 1]], plan).join(" ")).not.toContain(
    "Batocera",
  );
  expect(
    recommend(["hosting", 3, 1], { ...plan, ram: 4, storage: 128 })[0],
  ).toBe("Check the game first");
  for (const a of builds.filter(([id, , end]) => id === "game" && end)) {
    expect(result(a).steps.join(" ")).not.toMatch(/erases|Batocera/);
  }
});
