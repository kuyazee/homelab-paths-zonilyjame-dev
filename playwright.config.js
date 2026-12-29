import { defineConfig } from "@playwright/test";

const port = 41927;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1 --directory out`,
    url: baseURL,
    stderr: "ignore",
  },
});
