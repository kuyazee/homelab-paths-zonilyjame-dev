"use client";
import { useEffect } from "react";
import { base } from "./site";

export default function AssetCache() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;
    const scope = base + "/";
    async function register() {
      try {
        const workers = navigator.serviceWorker;
        const existing =
          workers.controller?.scriptURL === location.origin + scope + "sw.js";
        await workers.register(scope + "sw.js", {
          scope,
          updateViaCache: "none",
        });
        if (existing) return;
        const registration = await workers.ready;
        if (registration.scope !== location.origin + scope) return;
        const prefix = location.origin + scope + "_next/static/";
        const loaded = performance
          .getEntriesByType("resource")
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(prefix));
        registration.active?.postMessage(loaded);
      } catch {
        // The normal browser cache still works when workers are disabled.
      }
    }
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);
  return null;
}
