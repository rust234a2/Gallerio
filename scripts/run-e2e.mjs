import { spawnSync } from "node:child_process";
import { join } from "node:path";

const node = process.execPath;
const playwright = join(process.cwd(), "node_modules", "playwright", "cli.js");
const result = spawnSync(node, [playwright, "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env
});

spawnSync(node, ["scripts/stabilize-next-env.mjs"], { stdio: "inherit" });

if (result.error) {
  console.error(result.error);
}

process.exit(result.status ?? 1);
