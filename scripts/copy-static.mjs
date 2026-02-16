import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

async function copyFileRelative(from, to) {
  const source = path.join(root, from);
  const target = path.join(root, to);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.copyFile(source, target);
}

await Promise.all([
  copyFileRelative("src/renderer/index.html", "dist/renderer/index.html"),
  copyFileRelative("src/renderer/styles.css", "dist/renderer/styles.css"),
]);
