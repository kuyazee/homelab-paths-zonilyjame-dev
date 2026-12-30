// GitHub Pages projects share an origin. Never touch another project's cache.
const scope = self.registration.scope;
const name = "homelab-assets:" + scope;
const assets = new Set(files.map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      try {
        const cache = await caches.open(name);
        for (const request of await cache.keys()) {
          if (!assets.has(request.url)) await cache.delete(request);
        }
      } catch {
        // Browsers may disable storage in private mode.
      }
    })(),
  );
});

async function asset(request, event) {
  let cache;
  try {
    cache = await caches.open(name);
    const hit = await cache.match(request);
    if (hit) return hit;
  } catch {
    if (event) return fetch(request);
    return;
  }

  const response = await fetch(request);
  if (
    response.status === 200 &&
    !response.redirected &&
    response.type === "basic" &&
    !/text\/html/.test(response.headers.get("content-type") || "")
  ) {
    // Stream the first response while the cache writes its own copy.
    const saved = cache
      .put(request, event ? response.clone() : response)
      .catch(() => {});
    if (event) event.waitUntil(saved);
    else await saved;
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (
    req.method !== "GET" ||
    !assets.has(req.url) ||
    req.headers.has("range") ||
    ["reload", "no-store", "no-cache"].includes(req.cache)
  )
    return;
  event.respondWith(asset(req, event));
});

// The browser loaded the first page before this worker took control.
// Copy only resources already fetched. Never prefetch the 3D engine.
self.addEventListener("message", (event) => {
  if (!Array.isArray(event.data)) return;
  const visited = [...new Set(event.data)].filter((url) => assets.has(url));
  event.waitUntil(
    Promise.allSettled(
      visited.map((url) =>
        asset(
          new Request(url, { mode: "same-origin", cache: "only-if-cached" }),
        ),
      ),
    ),
  );
});
