import { rm } from "node:fs/promises";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const env = {
  ...process.env,
  ADMIN_PASSWORD: "admin123456",
  ADMIN_USERNAME: "admin",
  DATABASE_URL: "file:./e2e.db",
  SESSION_SECRET: "e2e-session-secret-for-gallerio-tests",
  UPLOAD_DIR: "./tmp-e2e-uploads"
};
const node = process.execPath;
const prisma = join(root, "node_modules", "prisma", "build", "index.js");
const tsx = join(root, "node_modules", "tsx", "dist", "cli.mjs");

await rm(join(root, "prisma", "e2e.db"), { force: true });
await rm(join(root, "prisma", "e2e.db-journal"), { force: true });
await rm(join(root, "tmp-e2e-uploads"), { recursive: true, force: true });

execFileSync(node, [prisma, "migrate", "deploy"], { stdio: "inherit", env });
execFileSync(node, [tsx, "prisma/seed.ts"], { stdio: "inherit", env });
