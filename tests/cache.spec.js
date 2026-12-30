import { test, expect } from "@playwright/test";

test("cache only requested assets and reuse them offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const worker = await page.evaluate(
    () => navigator.serviceWorker.controller.scriptURL,
  );
  expect(worker).toBe(new URL("./sw.js", page.url()).href);

  const assets = await page.evaluate(async () => {
    const image = document.querySelector(".model img");
    await image.decode();
    const scripts = Array.from(document.scripts)
      .filter((script) => !script.noModule)
      .map((script) => script.src)
      .filter((src) => src.includes("/_next/static/") && src.endsWith(".js"));
    return [image.currentSrc, ...scripts];
  });
  expect(assets.length).toBeGreaterThan(1);
  const cachedURLs = () =>
    page.evaluate(async () => {
      const urls = [];
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        for (const request of await cache.keys()) urls.push(request.url);
      }
      return urls;
    });
  const fetchAssets = (cache) =>
    page.evaluate(
      async ({ urls, cache }) => {
        return Promise.all(
          urls.map(async (url) => {
            const response = await fetch(url, { cache });
            return response.ok && (await response.arrayBuffer()).byteLength > 0;
          }),
        );
      },
      { urls: assets, cache },
    );

  // First-visit assets must already be warm before a second request.
  await expect.poll(cachedURLs).toEqual(expect.arrayContaining(assets));
  const initial = await cachedURLs();
  await context.setOffline(true);
  try {
    expect(await fetchAssets("default")).toEqual(assets.map(() => true));
  } finally {
    await context.setOffline(false);
  }

  const scripts = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((url) => url.endsWith(".js")),
    );
  const before = await scripts();
  await page.getByRole("button", { name: "See inside" }).click();
  await expect(page.locator(".parts")).toBeVisible();
  const deferred = (await scripts()).filter((url) => !before.includes(url));
  expect(deferred.length).toBeGreaterThan(0);
  for (const url of deferred) expect(initial).not.toContain(url);

  await page.goto("/?build=media-0-0");
  await expect(page.locator("h1")).toHaveText("Sofa Cinema");
  for (const url of await cachedURLs()) {
    const { pathname, searchParams } = new URL(url);
    expect(searchParams.has("build")).toBe(false);
    expect(pathname).not.toMatch(/\/$|\.html$/);
  }
});

test.describe("slow preview", () => {
  test.use({ serviceWorkers: "block", viewport: { width: 320, height: 568 } });
  for (const reducedMotion of ["reduce", "no-preference"]) {
    test(
      "keeps the poster until the first 3D frame with " + reducedMotion,
      async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await page.goto("/");
        await page.waitForLoadState("networkidle");
        let release;
        const gate = new Promise((resolve) => (release = resolve));
        await page.route("**/*.js", async (route) => {
          await gate;
          await route.continue();
        });
        const preview = page.locator(".preview"),
          poster = page.locator(".model img"),
          loader = page.locator(".boot");
        await page.getByRole("button", { name: "See inside" }).click();
        try {
          await expect(loader).toHaveText("Starting 3D");
          await expect(loader).toHaveCSS("opacity", "1");
          await expect(poster).toBeVisible();
          const count = await loader.evaluate(
            (el) => el.getAnimations({ subtree: true }).length,
          );
          if (reducedMotion === "reduce") expect(count).toBe(0);
          else expect(count).toBeGreaterThan(0);
          const peek = await page.locator(".peek").boundingBox(),
            status = await loader.boundingBox();
          expect(peek.x + peek.width).toBeLessThan(status.x);
        } finally {
          release();
        }
        await expect(preview).toHaveAttribute("data-render", "live");
        await expect(loader).toBeHidden();
        await expect(poster).toBeHidden();
        await expect(page.locator("canvas")).toHaveCSS("opacity", "1");
        await expect(page.locator(".parts")).toBeVisible();
      },
    );
  }
});
