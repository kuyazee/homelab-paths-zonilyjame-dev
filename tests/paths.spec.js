import { test, expect } from "@playwright/test";

const paths = [
  "Smart home",
  "Media server",
  "File storage",
  "AI dev box",
  "Retro gaming",
  "Self-hosted apps",
  "Game hosting",
];

const button = (page, name) => page.getByRole("button", { name, exact: true });
const choices = (page) => page.locator("main button[aria-pressed]");

async function advance(page, choice, action = "Continue") {
  const heading = page.locator("h1");
  const before = await heading.textContent();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await button(page, action).click();
  await expect(heading).not.toHaveText(before);
}

for (const path of paths) {
  test(`${path} builds a result that survives a shared link`, async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      // Keep test links off the user's clipboard.
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.copiedLink = text;
          },
        },
      });
    });
    await page.goto("/");
    await advance(page, button(page, path));
    await advance(page, choices(page).first());
    await advance(page, choices(page).first(), "See my build");
    await button(page, "Copy link").click();
    await expect
      .poll(() => page.evaluate(() => window.copiedLink))
      .toMatch(/\?build=.+/);
    const link = await page.evaluate(() => window.copiedLink);
    const title = await page.locator("h1").textContent();
    const guide = page.locator('main a[href^="https://"]').first();
    await expect(guide).toBeVisible();
    const guideURL = await guide.getAttribute("href");
    if (path === "Media server") {
      await expect(guide).toContainText("Emby");
      await expect(page.locator(".guides")).toContainText("Jellyfin");
    }
    if (path === "Game hosting") {
      await expect(guide).toContainText("AMP");
      expect(link).toContain("?build=hosting-");
    }

    await page.goto("about:blank");
    await page.goto("/" + new URL(link).search);
    await expect(page.locator("h1")).toHaveText(title);
    await expect(guide).toHaveAttribute("href", guideURL);
    await button(page, "Start over").click();
    await expect(button(page, path)).toHaveAttribute("aria-pressed", "false");
    await expect(page).not.toHaveURL(/[?#]/);
    expect(errors).toEqual([]);
  });
}

test("going back and switching paths changes the follow-up choices", async ({
  page,
}) => {
  await page.goto("/");
  await advance(page, button(page, "Smart home"));
  const smartHome = await choices(page).allTextContents();
  expect(smartHome.length).toBeGreaterThan(1);
  await button(page, "Back").click();
  await expect(button(page, "Smart home")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "Smart home").click();
  await advance(page, button(page, "Retro gaming"));
  expect(await choices(page).allTextContents()).not.toEqual(smartHome);
});

test("a narrow phone with reduced motion fits each step and result", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const checkWidth = async () => {
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  };
  await checkWidth();
  await advance(page, button(page, "Self-hosted apps"));
  await checkWidth();
  await advance(page, choices(page).first());
  await checkWidth();
  await advance(page, choices(page).first(), "See my build");
  await expect(button(page, "Copy link")).toBeVisible();
  await checkWidth();
  expect(
    await page.evaluate(() =>
      document
        .getAnimations()
        .some(
          (animation) =>
            animation.playState === "running" &&
            animation.effect.getTiming().iterations === Infinity,
        ),
    ),
  ).toBe(false);
});

test("invalid result links recover to a usable questionnaire", async ({
  page,
}) => {
  await page.goto("/#unknown-999");
  await advance(page, button(page, "Smart home"));
  await expect(choices(page).first()).toBeVisible();
});

test("all 46 current and 6 legacy builds load without WebGL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await page.goto("/");
  await expect(page.locator(".model img")).toBeVisible();
  for (const path of [
    "home",
    "media",
    "files",
    "dev",
    "game",
    "apps",
    "hosting",
  ]) {
    const keys = [0, 1, 2];
    if (path === "hosting") keys.push("single", "modded", "multi", "check");
    if (path === "files") keys.push(3);
    for (const i of keys)
      for (let j = 0; j < 2; j++) {
        const hash = "#" + path + "-" + i + "-" + j;
        await page.goto("/?visit=" + path + i + j + hash);
        await expect(page.locator("li")).toHaveCount(3);
        const nodes = page.locator(".node");
        await expect(nodes).toHaveCount(3);
        const [service, device, endpoint] = await nodes.evaluateAll(
          async (items) => {
            await document.fonts.ready;
            return items.map((item) => item.getBoundingClientRect().toJSON());
          },
        );
        expect(device.right, hash).toBeLessThan(service.left);
        expect(service.right, hash).toBeLessThan(endpoint.left);
        await expect(page.locator(".guides a").first()).toBeVisible();
        await expect(page.locator(".model img")).toBeVisible();
      }
  }
});
test("guides and structured data work without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/");
  const links = await page
    .locator(".directory a")
    .evaluateAll((nodes) => nodes.map((node) => node.href));
  expect(links).toHaveLength(7);
  for (const href of links) {
    expect((await page.goto(href)).status()).toBe(200);
    const data = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    );
    expect(data.headline).toBe(await page.locator("h1").textContent());
    expect(data.url).toBe(
      await page.locator("link[rel=canonical]").getAttribute("href"),
    );
    expect(data.citation).toHaveLength(2);
  }
  await page.close();
});
test("rotate, expand, close and save a PNG card", async ({ page }) => {
  await page.goto("/#dev-1-1");
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("tabindex", "0");
  const before = await canvas.screenshot();
  await canvas.press("ArrowRight");
  await expect
    .poll(async () => before.equals(await canvas.screenshot()))
    .toBe(false);
  await button(page, "Expand preview").click();
  await expect(page.locator(".zoom")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".zoom")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await button(page, "Save card").click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("local-brain.png");
  expect(await file.failure()).toBeNull();
});

test("the Mini PC stays visible while choosing on a phone", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".caption")).toContainText(/mini pc/i);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [393, 659],
    [390, 750],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    await button(page, "Smart home").click();
    await expect(button(page, "Continue")).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => window.scrollTo(0, 120));
    await expect(page.locator(".preview")).toBeInViewport({ ratio: 1 });
  }
});

for (const [width, height] of [
  [393, 659],
  [320, 568],
]) {
  test(`actions stay at the bottom through choices and results at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const bottom = async (name) => {
      const action = button(page, name);
      await expect(action).toBeInViewport({ ratio: 1 });
      return action.evaluate((el) => el.getBoundingClientRect().bottom);
    };
    const scroll = async () => {
      await page.evaluate(() => {
        for (const el of document.querySelectorAll("main,main *")) {
          if (
            el.scrollHeight > el.clientHeight &&
            /auto|scroll/.test(getComputedStyle(el).overflowY)
          )
            el.scrollTop = el.scrollHeight;
        }
        window.scrollTo(0, document.body.scrollHeight);
      });
    };
    const initial = await bottom("Continue");
    expect(height - initial).toBeLessThan(36);
    for (const name of ["Continue", "Continue", "See my build"]) {
      const heading = await page.locator("h1").textContent();
      for (const choice of [choices(page).last(), choices(page).first()]) {
        await choice.click();
        await expect(choice).toHaveAttribute("aria-pressed", "true");
        expect(Math.abs((await bottom(name)) - initial)).toBeLessThan(2);
        if (
          heading.includes("mini PC do") &&
          (await choice.textContent()).includes("Self-hosted")
        )
          await choice.click();
        await scroll();
        expect(Math.abs((await bottom(name)) - initial)).toBeLessThan(2);
      }
      await button(page, name).click();
      await expect(page.locator("h1")).not.toHaveText(heading);
    }
    const plan = await bottom("Plan upgrades");
    const reset = await bottom("Start over");
    expect(height - Math.max(plan, reset)).toBeLessThan(36);
    await scroll();
    expect(Math.abs((await bottom("Plan upgrades")) - plan)).toBeLessThan(2);
    expect(Math.abs((await bottom("Start over")) - reset)).toBeLessThan(2);
  });
}

test("one share link restores multiple projects and the parts viewer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const click = (name) => button(page, name).click();
  await click("Guides");
  await expect(page.locator(".directory a:visible")).toHaveCount(7);
  await click("Close guides");
  await click("See inside");
  await click("RAM");
  await expect(page.locator(".preview")).toHaveAttribute("data-inside", "ram");
  await click("Close case");
  await click("Game hosting");
  await click("Media server");
  await click("Continue");
  await click("A server with mods");
  await click("Continue");
  await click("Friends online");
  await click("Next project");
  await click("Movies and TV");
  await click("Continue");
  await click("On my home network");
  await click("See my build");
  await expect(page).toHaveURL(/\?build=hosting-modded-1,media-0-0$/);
  await page.reload();
  await expect(page.locator("ol")).toContainText("mod");
  await click("Media server");
  await expect(page.locator("ol")).toContainText("Emby");
  await click("Plan upgrades");
  await click("16 GB");
  await expect(page.locator(".preview")).toHaveAttribute("data-inside", "ram");
  await click("256 GB");
  await expect(page.locator(".preview")).toHaveAttribute(
    "data-inside",
    "storage",
  );
});

test("old bookmarks migrate and guide links open without fragments", async ({
  page,
}) => {
  await page.goto("/#hosting-1-1+media-0-0");
  await expect(page).toHaveURL(/\?build=hosting-1-1,media-0-0$/);
  await expect(page.locator("ol")).toContainText("Valheim");
  await page.goto("/guides/media/");
  await page.locator(".primary").click();
  await expect(page).toHaveURL(/\?project=media$/);
  await expect(button(page, "Movies and TV")).toBeVisible();
  await button(page, "Back").click();
  await expect(page).not.toHaveURL(/[?#]/);
});
test("initial preview defers the 3D bundle until interaction", async ({
  page,
}) => {
  const scripts = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".model img")).toBeVisible();
  const count = scripts.length;
  await button(page, "See inside").click();
  await expect(page.locator(".parts")).toBeVisible();
  expect(scripts.length).toBeGreaterThan(count);
});
