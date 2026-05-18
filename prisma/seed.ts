import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (username && password) {
    return { username, password };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD are required to seed administrator in production.");
  }

  return {
    username: username || "admin",
    password: password || "admin123456"
  };
}

async function main() {
  const { username, password } = getAdminCredentials();
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.administrator.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash }
  });
}

async function run() {
  let exitCode = 0;

  try {
    await main();
  } catch (error) {
    console.error(error);
    exitCode = 1;
  } finally {
    try {
      await prisma.$disconnect();
    } catch (error) {
      console.error("Failed to disconnect Prisma client:", error);
      exitCode = 1;
    }
  }

  process.exitCode = exitCode;
}

void run();
