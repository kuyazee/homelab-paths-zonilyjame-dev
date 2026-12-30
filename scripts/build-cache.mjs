// Use only fingerprinted files that actually shipped in this export.
import { readdir, readFile, writeFile } from "node:fs/promises";

const folders = ["chunks", "media"];
const files = [];
for (const folder of folders) {
  const directory = "_next/static/" + folder;
  for (const file of await readdir("out/" + directory)) {
    if (/\.(js|css|woff2|webp)$/.test(file)) files.push(directory + "/" + file);
  }
}
const worker = await readFile(new URL("./worker.js", import.meta.url), "utf8");
await writeFile(
  "out/sw.js",
  "const files = " + JSON.stringify(files.sort()) + ";\n" + worker,
);
