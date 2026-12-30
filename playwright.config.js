import { defineConfig } from "@playwright/test";

const port = 41927;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    // Parallel browsers request more chunks than Python's default backlog accepts.
    command: `python3 -c "import http.server as h; h.ThreadingHTTPServer.request_queue_size=64; h.ThreadingHTTPServer(('127.0.0.1', ${port}), h.SimpleHTTPRequestHandler).serve_forever()"`,
    cwd: "out",
    url: baseURL,
    stderr: "ignore",
  },
});
