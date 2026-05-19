import { spawn, spawnSync } from "node:child_process";
import { join } from "node:path";

const node = process.execPath;
const playwright = join(process.cwd(), "node_modules", "playwright", "cli.js");
const next = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

const env = {
  ...process.env,
  ADMIN_PASSWORD: "admin123456",
  ADMIN_USERNAME: "admin",
  DATABASE_URL: "file:./e2e.db",
  GALLERIO_E2E_MANAGED_SERVER: "1",
  SESSION_SECRET: "e2e-session-secret-for-gallerio-tests",
  UPLOAD_DIR: "./tmp-e2e-uploads"
};

function runSetup() {
  const setup = spawnSync(node, ["scripts/e2e-setup.mjs"], { stdio: "inherit", env });
  if (setup.status !== 0) {
    process.exit(setup.status ?? 1);
  }
}

async function waitForServer(url) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function stopServer(server) {
  if (!server.pid) return;

  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore" });
    return;
  }

  server.kill("SIGTERM");
}

runSetup();

const server = spawn(node, [next, "dev"], {
  cwd: process.cwd(),
  env,
  stdio: "inherit"
});

server.on("error", (error) => {
  console.error(error);
  process.exit(1);
});

await waitForServer("http://127.0.0.1:3000/submit");

const result = spawnSync(node, [playwright, "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env
});

stopServer(server);
spawnSync(node, ["scripts/stabilize-next-env.mjs"], { stdio: "inherit" });

if (result.error) {
  console.error(result.error);
}

process.exit(result.status ?? 1);
