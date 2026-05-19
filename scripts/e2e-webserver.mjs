import { spawn } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const env = {
  ...process.env,
  ADMIN_PASSWORD: "admin123456",
  ADMIN_USERNAME: "admin",
  DATABASE_URL: "file:./e2e.db",
  SESSION_SECRET: "e2e-session-secret-for-gallerio-tests",
  UPLOAD_DIR: "./tmp-e2e-uploads"
};

await import("./e2e-setup.mjs");

const next = join(root, "node_modules", "next", "dist", "bin", "next");
const server = spawn(process.execPath, [next, "dev"], {
  cwd: root,
  env,
  stdio: "inherit"
});

let shuttingDown = false;
let forceShutdown;

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.kill("SIGTERM");
  forceShutdown = setTimeout(() => {
    server.kill("SIGKILL");
  }, 5_000);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
server.on("error", (error) => {
  console.error(error);
  process.exit(1);
});

server.on("exit", (code, signal) => {
  clearTimeout(forceShutdown);

  if (shuttingDown) {
    process.exit(0);
  }

  if (signal) {
    console.error(`Next dev server exited with signal ${signal}`);
    process.exit(1);
  }

  process.exit(code ?? 1);
});
