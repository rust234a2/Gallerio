# Photography Contest Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working version of the photography contest platform described in `docs/superpowers/specs/2026-05-18-photography-contest-design.md`.

**Architecture:** Use one Next.js App Router application with server actions for mutations, Prisma for relational data, SQLite for local development, and a replaceable local image storage service. Public pages query only public-safe fields; administrator pages require a signed session cookie and use separate server-side data access functions that can return private fields.

**Tech Stack:** Next.js, React, TypeScript, Prisma, SQLite, Vitest, React Testing Library, Playwright, lucide-react, bcryptjs.

---

## Scope Check

This is one cohesive product plan rather than multiple independent plans. The public submission flow, public display pages, administrator evaluation workspace, ranking, and export share the same `Work` model and can be delivered as one vertical app. The plan keeps the app modular so individual tasks remain testable.

## Reference Docs

- Next.js App Router and server actions: https://nextjs.org/docs
- Prisma with SQLite: https://www.prisma.io/docs
- Vitest: https://vitest.dev/guide/

## File Structure

Create the application at the repository root.

- `package.json`: scripts and project dependencies.
- `tsconfig.json`: TypeScript configuration.
- `next.config.ts`: Next.js configuration.
- `vitest.config.ts`: unit test configuration.
- `playwright.config.ts`: browser test configuration.
- `prisma/schema.prisma`: database schema for works and administrators.
- `prisma/seed.ts`: creates the first administrator.
- `.env.example`: documented environment variables.
- `.env`: local development environment values, untracked by git.
- `uploads/.gitkeep`: keeps the local upload directory in the working tree.
- `src/app/layout.tsx`: root HTML shell.
- `src/app/globals.css`: global visual system and responsive layout primitives.
- `src/app/page.tsx`: public home page with random works and submission entry point.
- `src/app/submit/page.tsx`: participant submission form.
- `src/app/submit/actions.ts`: server action for multi-photo submission.
- `src/app/submit/success/page.tsx`: submission success page.
- `src/app/gallery/page.tsx`: public display-eligible gallery.
- `src/app/selected/page.tsx`: selected-photo announcement page.
- `src/app/api/images/[id]/route.ts`: image response route that enforces public visibility rules.
- `src/app/admin/login/page.tsx`: administrator login page.
- `src/app/admin/login/actions.ts`: login server action.
- `src/app/admin/logout/route.ts`: logout endpoint.
- `src/app/admin/layout.tsx`: protected administrator shell.
- `src/app/admin/works/page.tsx`: administrator evaluation workspace.
- `src/app/admin/works/actions.ts`: score, comment, star, homepage-display, and selected toggles.
- `src/app/admin/ranking/page.tsx`: per-track ranking view.
- `src/app/admin/export/route.ts`: CSV export endpoint.
- `src/components/public/photo-card.tsx`: public-safe photo card.
- `src/components/admin/admin-nav.tsx`: administrator navigation.
- `src/components/admin/work-card.tsx`: administrator work list card.
- `src/components/admin/work-editor.tsx`: administrator scoring and status editor.
- `src/lib/auth.ts`: password verification and signed session cookie helpers.
- `src/lib/db.ts`: Prisma client singleton.
- `src/lib/public-works.ts`: public-safe queries.
- `src/lib/storage.ts`: storage interface.
- `src/lib/local-storage.ts`: local filesystem implementation.
- `src/lib/submission-code.ts`: submission identifier generator.
- `src/lib/tracks.ts`: track constants and labels.
- `src/lib/work-service.ts`: administrator work queries and updates.
- `src/lib/validation.ts`: shared validation schemas.
- `tests/lib/submission-code.test.ts`: submission code tests.
- `tests/lib/validation.test.ts`: validation tests.
- `tests/lib/public-works.test.ts`: privacy-safe query tests.
- `tests/lib/work-service.test.ts`: scoring, starring, selection, and ranking tests.
- `tests/e2e/contest.spec.ts`: end-to-end participant and administrator smoke test.

## Task 1: Bootstrap The Next.js Project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Modify: `.gitignore`

- [ ] **Step 1: Create the package manifest**

Create `package.json` with this content:

```json
{
  "name": "gallerio",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts"
  }
}
```

- [ ] **Step 2: Install runtime dependencies**

Run:

```powershell
npm install next react react-dom @prisma/client bcryptjs lucide-react zod
```

Expected: npm exits successfully and adds dependencies to `package.json`.

- [ ] **Step 3: Install development dependencies**

Run:

```powershell
npm install -D typescript @types/node @types/react @types/react-dom @types/bcryptjs prisma tsx vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event playwright
```

Expected: npm exits successfully and adds dev dependencies to `package.json`.

- [ ] **Step 4: Create TypeScript config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: Create Next.js config**

Create `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb"
    }
  }
};

export default nextConfig;
```

- [ ] **Step 6: Create Vitest config**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      reporter: ["text", "html"]
    }
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname
    }
  }
});
```

Create `tests/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 7: Create Playwright config**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry"
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } }
  ]
});
```

- [ ] **Step 8: Create root layout**

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gallerio Photography Contest",
  description: "Photography contest submission, gallery, and evaluation platform"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 9: Create global styles**

Create `src/app/globals.css` with a restrained visual system:

```css
:root {
  color-scheme: light;
  --ink: #172026;
  --muted: #5f6b63;
  --line: #d9e0da;
  --paper: #ffffff;
  --canvas: #f4f6f4;
  --brand: #2f5f73;
  --accent: #e4b440;
  --danger: #b42318;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--canvas);
  color: var(--ink);
  font-family: Inter, "Microsoft YaHei", system-ui, sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input,
select,
textarea {
  font: inherit;
}

.page {
  width: min(1180px, calc(100vw - 32px));
  margin: 0 auto;
  padding: 28px 0 48px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  border-radius: 6px;
  border: 1px solid var(--accent);
  background: var(--accent);
  color: var(--ink);
  font-weight: 800;
  padding: 0 14px;
  cursor: pointer;
}

.button.secondary {
  border-color: var(--line);
  background: var(--paper);
}

.field {
  display: grid;
  gap: 6px;
}

.field label {
  font-weight: 800;
  font-size: 14px;
}

.field input,
.field select,
.field textarea {
  min-height: 42px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--paper);
  padding: 0 12px;
}

.field textarea {
  min-height: 92px;
  padding-top: 10px;
}
```

- [ ] **Step 10: Update ignored files**

Append these lines to `.gitignore` if they are not already present:

```gitignore
.next/
coverage/
playwright-report/
test-results/
uploads/*
!uploads/.gitkeep
prisma/dev.db
prisma/dev.db-journal
```

- [ ] **Step 11: Verify bootstrap**

Run:

```powershell
npm run test
```

Expected: Vitest runs with no tests found or exits cleanly after setup. If Vitest returns a no-test error, add one smoke test in Task 3 before relying on this command.

- [ ] **Step 12: Commit**

Run:

```powershell
git add package.json package-lock.json tsconfig.json next.config.ts vitest.config.ts playwright.config.ts tests/setup.ts src/app/layout.tsx src/app/globals.css .gitignore
git commit -m "chore: bootstrap next app"
```

## Task 2: Add Database Schema And Seed Administrator

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `.env.example`
- Create: `.env`
- Modify: `package.json`

- [ ] **Step 1: Create Prisma schema**

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum Track {
  portrait
  landscape
  documentary
}

model Work {
  id                   String   @id @default(cuid())
  submissionCode       String   @unique
  title                String
  track                Track
  authorName           String
  contact              String
  imagePath            String
  originalFilename     String
  score                Int?
  privateComment       String?
  isStarred            Boolean  @default(false)
  allowHomepageDisplay Boolean  @default(true)
  isSelected           Boolean  @default(false)
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  @@index([track, score])
  @@index([allowHomepageDisplay])
  @@index([isSelected])
  @@index([isStarred])
}

model Administrator {
  id           String   @id @default(cuid())
  username     String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

- [ ] **Step 2: Add environment examples**

Create `.env.example`:

```env
DATABASE_URL="file:./dev.db"
UPLOAD_DIR="./uploads"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="change-this-password"
SESSION_SECRET="replace-with-at-least-32-random-characters"
```

Create local `.env` with development values:

```env
DATABASE_URL="file:./dev.db"
UPLOAD_DIR="./uploads"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123456"
SESSION_SECRET="development-secret-for-local-gallerio"
```

- [ ] **Step 3: Create upload directory marker**

Create `uploads/.gitkeep` as an empty file.

- [ ] **Step 4: Create seed script**

Create `prisma/seed.ts`:

```ts
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123456";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.administrator.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash }
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

- [ ] **Step 5: Generate Prisma client**

Run:

```powershell
npm run db:generate
```

Expected: Prisma client is generated without schema errors.

- [ ] **Step 6: Apply first migration**

Run:

```powershell
npm run db:migrate -- --name init
```

Expected: SQLite database and migration are created.

- [ ] **Step 7: Seed administrator**

Run:

```powershell
npm run db:seed
```

Expected: command exits successfully and creates or updates the `admin` account.

- [ ] **Step 8: Commit**

Run:

```powershell
git add prisma/schema.prisma prisma/seed.ts prisma/migrations .env.example uploads/.gitkeep package.json package-lock.json
git commit -m "feat: add contest database schema"
```

## Task 3: Add Domain Constants, Validation, And Submission Codes

**Files:**
- Create: `src/lib/tracks.ts`
- Create: `src/lib/submission-code.ts`
- Create: `src/lib/validation.ts`
- Create: `tests/lib/submission-code.test.ts`
- Create: `tests/lib/validation.test.ts`

- [ ] **Step 1: Write submission code tests**

Create `tests/lib/submission-code.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createSubmissionCode } from "@/lib/submission-code";

describe("createSubmissionCode", () => {
  it("creates stable contest-shaped codes", () => {
    const code = createSubmissionCode(new Date("2026-05-18T10:00:00Z"), "abc123");
    expect(code).toBe("G20260518-ABC123");
  });

  it("uppercases and trims the random segment", () => {
    const code = createSubmissionCode(new Date("2026-01-02T00:00:00Z"), "  x9z  ");
    expect(code).toBe("G20260102-X9Z");
  });
});
```

- [ ] **Step 2: Write validation tests**

Create `tests/lib/validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { submissionSchema, workAdminUpdateSchema } from "@/lib/validation";

describe("submissionSchema", () => {
  it("accepts valid participant fields", () => {
    const result = submissionSchema.safeParse({
      title: "晨光里的山谷",
      track: "landscape",
      authorName: "林岚",
      contact: "lin@example.com"
    });

    expect(result.success).toBe(true);
  });

  it("rejects an unknown track", () => {
    const result = submissionSchema.safeParse({
      title: "作品",
      track: "street",
      authorName: "作者",
      contact: "13800000000"
    });

    expect(result.success).toBe(false);
  });
});

describe("workAdminUpdateSchema", () => {
  it("accepts score boundaries", () => {
    expect(workAdminUpdateSchema.safeParse({ score: 0 }).success).toBe(true);
    expect(workAdminUpdateSchema.safeParse({ score: 100 }).success).toBe(true);
  });

  it("rejects scores outside 0 to 100", () => {
    expect(workAdminUpdateSchema.safeParse({ score: -1 }).success).toBe(false);
    expect(workAdminUpdateSchema.safeParse({ score: 101 }).success).toBe(false);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run:

```powershell
npm run test -- tests/lib/submission-code.test.ts tests/lib/validation.test.ts
```

Expected: FAIL because `src/lib/submission-code.ts` and `src/lib/validation.ts` do not exist.

- [ ] **Step 4: Create track constants**

Create `src/lib/tracks.ts`:

```ts
export const TRACKS = ["portrait", "landscape", "documentary"] as const;

export type Track = (typeof TRACKS)[number];

export const TRACK_LABELS: Record<Track, string> = {
  portrait: "人像",
  landscape: "风光",
  documentary: "纪实"
};

export function isTrack(value: string): value is Track {
  return (TRACKS as readonly string[]).includes(value);
}
```

- [ ] **Step 5: Create submission code utility**

Create `src/lib/submission-code.ts`:

```ts
export function createSubmissionCode(date: Date, randomSegment: string) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const segment = randomSegment.trim().toUpperCase();

  return `G${yyyy}${mm}${dd}-${segment}`;
}
```

- [ ] **Step 6: Create validation schemas**

Create `src/lib/validation.ts`:

```ts
import { z } from "zod";
import { TRACKS } from "@/lib/tracks";

export const submissionSchema = z.object({
  title: z.string().trim().min(1, "请输入作品标题").max(120, "作品标题过长"),
  track: z.enum(TRACKS, { message: "请选择有效赛道" }),
  authorName: z.string().trim().min(1, "请输入作者姓名").max(80, "作者姓名过长"),
  contact: z.string().trim().min(3, "请输入联系方式").max(120, "联系方式过长")
});

export const workAdminUpdateSchema = z.object({
  score: z.coerce.number().int().min(0).max(100).nullable().optional(),
  privateComment: z.string().trim().max(2000).nullable().optional(),
  isStarred: z.coerce.boolean().optional(),
  allowHomepageDisplay: z.coerce.boolean().optional(),
  isSelected: z.coerce.boolean().optional()
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
export type WorkAdminUpdateInput = z.infer<typeof workAdminUpdateSchema>;
```

- [ ] **Step 7: Run tests to verify pass**

Run:

```powershell
npm run test -- tests/lib/submission-code.test.ts tests/lib/validation.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit**

Run:

```powershell
git add src/lib/tracks.ts src/lib/submission-code.ts src/lib/validation.ts tests/lib/submission-code.test.ts tests/lib/validation.test.ts
git commit -m "feat: add contest domain validation"
```

## Task 4: Add Database Client And Local Image Storage

**Files:**
- Create: `src/lib/db.ts`
- Create: `src/lib/storage.ts`
- Create: `src/lib/local-storage.ts`
- Create: `src/app/api/images/[id]/route.ts`
- Create: `tests/lib/storage.test.ts`

- [ ] **Step 1: Write storage tests**

Create `tests/lib/storage.test.ts`:

```ts
import { afterEach, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";
import { LocalImageStorage } from "@/lib/local-storage";

const root = path.join(process.cwd(), "tmp-test-uploads");

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe("LocalImageStorage", () => {
  it("stores files with stable generated names", async () => {
    const storage = new LocalImageStorage(root);
    const file = new File([new Uint8Array([1, 2, 3])], "photo.JPG", { type: "image/jpeg" });

    const result = await storage.save(file, "WORK123");

    expect(result.originalFilename).toBe("photo.JPG");
    expect(result.imagePath).toBe("WORK123.jpg");
    await expect(fs.readFile(path.join(root, "WORK123.jpg"))).resolves.toEqual(Buffer.from([1, 2, 3]));
  });
});
```

- [ ] **Step 2: Run storage test to verify it fails**

Run:

```powershell
npm run test -- tests/lib/storage.test.ts
```

Expected: FAIL because `LocalImageStorage` does not exist.

- [ ] **Step 3: Create Prisma client singleton**

Create `src/lib/db.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 4: Create storage interface**

Create `src/lib/storage.ts`:

```ts
export type StoredImage = {
  imagePath: string;
  originalFilename: string;
};

export interface ImageStorage {
  save(file: File, workCode: string): Promise<StoredImage>;
  read(imagePath: string): Promise<Buffer>;
}
```

- [ ] **Step 5: Create local storage implementation**

Create `src/lib/local-storage.ts`:

```ts
import { promises as fs } from "node:fs";
import path from "node:path";
import type { ImageStorage, StoredImage } from "@/lib/storage";

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

export class LocalImageStorage implements ImageStorage {
  constructor(private readonly rootDir = process.env.UPLOAD_DIR || "./uploads") {}

  async save(file: File, workCode: string): Promise<StoredImage> {
    const extension = EXTENSION_BY_TYPE[file.type];
    if (!extension) {
      throw new Error("Unsupported image type");
    }

    await fs.mkdir(this.rootDir, { recursive: true });
    const imagePath = `${workCode}.${extension}`;
    const destination = path.join(this.rootDir, imagePath);
    const bytes = Buffer.from(await file.arrayBuffer());

    await fs.writeFile(destination, bytes);

    return {
      imagePath,
      originalFilename: file.name
    };
  }

  async read(imagePath: string): Promise<Buffer> {
    const safePath = path.basename(imagePath);
    return fs.readFile(path.join(this.rootDir, safePath));
  }
}

export const imageStorage = new LocalImageStorage();
```

- [ ] **Step 6: Add protected image route**

Create `src/app/api/images/[id]/route.ts`:

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp"
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const work = await prisma.work.findUnique({
    where: { id },
    select: {
      imagePath: true,
      allowHomepageDisplay: true,
      isSelected: true
    }
  });

  if (!work || (!work.allowHomepageDisplay && !work.isSelected)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const buffer = await imageStorage.read(work.imagePath);
  const extension = work.imagePath.split(".").pop()?.toLowerCase() || "jpg";

  return new NextResponse(buffer, {
    headers: {
      "content-type": CONTENT_TYPES[extension] || "application/octet-stream",
      "cache-control": "public, max-age=3600"
    }
  });
}
```

- [ ] **Step 7: Run storage test**

Run:

```powershell
npm run test -- tests/lib/storage.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit**

Run:

```powershell
git add src/lib/db.ts src/lib/storage.ts src/lib/local-storage.ts src/app/api/images/[id]/route.ts tests/lib/storage.test.ts
git commit -m "feat: add local image storage"
```

## Task 5: Implement Participant Submission

**Files:**
- Create: `src/app/submit/actions.ts`
- Create: `src/app/submit/page.tsx`
- Create: `src/app/submit/success/page.tsx`
- Create: `tests/e2e/contest.spec.ts`

- [ ] **Step 1: Write e2e submission test**

Create `tests/e2e/contest.spec.ts`:

```ts
import { expect, test } from "@playwright/test";
import path from "node:path";

test("participant can submit one photo without seeing evaluation data", async ({ page }) => {
  await page.goto("/submit");
  await page.getByLabel("作者姓名").fill("林岚");
  await page.getByLabel("联系方式").fill("lin@example.com");
  await page.getByLabel("作品标题").fill("晨光里的山谷");
  await page.getByLabel("赛道").selectOption("landscape");
  await page
    .getByLabel("上传照片")
    .setInputFiles(path.join(process.cwd(), "tests/fixtures/photo.jpg"));
  await page.getByRole("button", { name: "提交作品" }).click();

  await expect(page.getByText("投稿成功")).toBeVisible();
  await expect(page.getByText(/G\d{8}-/)).toBeVisible();
  await expect(page.getByText("评分")).toHaveCount(0);
  await expect(page.getByText("标星")).toHaveCount(0);
});
```

- [ ] **Step 2: Add test fixture**

Create `tests/fixtures/photo.jpg` from an embedded 1x1 JPEG:

```powershell
New-Item -ItemType Directory -Force -Path tests/fixtures | Out-Null
[IO.File]::WriteAllBytes(
  "tests/fixtures/photo.jpg",
  [Convert]::FromBase64String("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/ASP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/ASP/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Aqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IV//2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z")
)
```

- [ ] **Step 3: Run e2e test to verify it fails**

Run:

```powershell
npm run test:e2e -- tests/e2e/contest.spec.ts
```

Expected: FAIL because `/submit` does not exist.

- [ ] **Step 4: Create submission server action**

Create `src/app/submit/actions.ts`:

```ts
"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";
import { createSubmissionCode } from "@/lib/submission-code";
import { submissionSchema } from "@/lib/validation";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function getFiles(formData: FormData) {
  return formData
    .getAll("photos")
    .filter((value): value is File => value instanceof File && value.size > 0);
}

export async function submitWorks(_prevState: unknown, formData: FormData) {
  const parsed = submissionSchema.safeParse({
    title: formData.get("title"),
    track: formData.get("track"),
    authorName: formData.get("authorName"),
    contact: formData.get("contact")
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "投稿信息无效" };
  }

  const files = getFiles(formData);
  if (files.length === 0) {
    return { ok: false, message: "请至少上传一张照片" };
  }

  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return { ok: false, message: "仅支持 JPG、PNG、WEBP 图片" };
    }
    if (file.size > MAX_FILE_SIZE) {
      return { ok: false, message: "单张照片不能超过 15MB" };
    }
  }

  const codes: string[] = [];

  for (const file of files) {
    const code = createSubmissionCode(new Date(), crypto.randomBytes(3).toString("hex"));
    const stored = await imageStorage.save(file, code);

    await prisma.work.create({
      data: {
        submissionCode: code,
        title: parsed.data.title,
        track: parsed.data.track,
        authorName: parsed.data.authorName,
        contact: parsed.data.contact,
        imagePath: stored.imagePath,
        originalFilename: stored.originalFilename
      }
    });

    codes.push(code);
  }

  redirect(`/submit/success?codes=${encodeURIComponent(codes.join(","))}`);
}
```

- [ ] **Step 5: Create submission page**

Create `src/app/submit/page.tsx`:

```tsx
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { submitWorks } from "./actions";
import { TRACK_LABELS, TRACKS } from "@/lib/tracks";

export default function SubmitPage() {
  const [state, action, pending] = useActionState(submitWorks, null);

  return (
    <main className="page">
      <Link href="/">返回首页</Link>
      <h1>提交摄影作品</h1>
      <p>无需注册。可一次上传多张照片，每张照片会生成独立投稿编号。</p>
      <form action={action} className="submit-form">
        <div className="field">
          <label htmlFor="authorName">作者姓名</label>
          <input id="authorName" name="authorName" required />
        </div>
        <div className="field">
          <label htmlFor="contact">联系方式</label>
          <input id="contact" name="contact" required />
        </div>
        <div className="field">
          <label htmlFor="title">作品标题</label>
          <input id="title" name="title" required />
        </div>
        <div className="field">
          <label htmlFor="track">赛道</label>
          <select id="track" name="track" required>
            {TRACKS.map((track) => (
              <option key={track} value={track}>
                {TRACK_LABELS[track]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="photos">上传照片</label>
          <input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
        </div>
        {state && !state.ok ? <p role="alert">{state.message}</p> : null}
        <button className="button" disabled={pending}>
          {pending ? "提交中" : "提交作品"}
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 6: Create success page**

Create `src/app/submit/success/page.tsx`:

```tsx
import Link from "next/link";

export default async function SubmitSuccessPage({
  searchParams
}: {
  searchParams: Promise<{ codes?: string }>;
}) {
  const { codes } = await searchParams;
  const codeList = codes ? codes.split(",").filter(Boolean) : [];

  return (
    <main className="page">
      <h1>投稿成功</h1>
      <p>请保存投稿编号，后续沟通时可用于查询。</p>
      <ul>
        {codeList.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <Link className="button" href="/">
        返回首页
      </Link>
    </main>
  );
}
```

- [ ] **Step 7: Run e2e test**

Run:

```powershell
npm run test:e2e -- tests/e2e/contest.spec.ts
```

Expected: PASS for participant submission.

- [ ] **Step 8: Commit**

Run:

```powershell
git add src/app/submit tests/e2e/contest.spec.ts tests/fixtures/photo.jpg
git commit -m "feat: add participant submission flow"
```

## Task 6: Implement Public-Safe Work Queries And Public Pages

**Files:**
- Create: `src/lib/public-works.ts`
- Create: `src/components/public/photo-card.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/gallery/page.tsx`
- Create: `src/app/selected/page.tsx`
- Create: `tests/lib/public-works.test.ts`

- [ ] **Step 1: Write privacy query test**

Create `tests/lib/public-works.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { publicWorkSelect } from "@/lib/public-works";

describe("publicWorkSelect", () => {
  it("does not expose evaluation or contact fields", () => {
    expect(publicWorkSelect).toEqual({
      id: true,
      title: true,
      track: true,
      authorName: true,
      createdAt: true
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
npm run test -- tests/lib/public-works.test.ts
```

Expected: FAIL because `src/lib/public-works.ts` does not exist.

- [ ] **Step 3: Create public query module**

Create `src/lib/public-works.ts`:

```ts
import { prisma } from "@/lib/db";

export const publicWorkSelect = {
  id: true,
  title: true,
  track: true,
  authorName: true,
  createdAt: true
} as const;

export async function getRandomHomepageWorks(limit = 12) {
  const works = await prisma.work.findMany({
    where: { allowHomepageDisplay: true },
    select: publicWorkSelect,
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return works.sort(() => Math.random() - 0.5).slice(0, limit);
}

export async function getGalleryWorks() {
  return prisma.work.findMany({
    where: { allowHomepageDisplay: true },
    select: publicWorkSelect,
    orderBy: { createdAt: "desc" }
  });
}

export async function getSelectedWorks() {
  return prisma.work.findMany({
    where: { isSelected: true },
    select: publicWorkSelect,
    orderBy: [{ track: "asc" }, { createdAt: "asc" }]
  });
}
```

- [ ] **Step 4: Create public photo card**

Create `src/components/public/photo-card.tsx`:

```tsx
import { TRACK_LABELS, type Track } from "@/lib/tracks";

type PublicWork = {
  id: string;
  title: string;
  track: Track;
  authorName: string;
};

export function PublicPhotoCard({ work }: { work: PublicWork }) {
  return (
    <article className="photo-card">
      <img src={`/api/images/${work.id}`} alt={work.title} />
      <div>
        <h2>{work.title}</h2>
        <p>
          {TRACK_LABELS[work.track]} · {work.authorName}
        </p>
      </div>
    </article>
  );
}
```

- [ ] **Step 5: Create home page**

Create `src/app/page.tsx`:

```tsx
import Link from "next/link";
import { Camera, Images, Trophy } from "lucide-react";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getRandomHomepageWorks } from "@/lib/public-works";

export default async function HomePage() {
  const works = await getRandomHomepageWorks();

  return (
    <main className="page">
      <nav className="public-nav">
        <strong>Gallerio</strong>
        <div>
          <Link href="/gallery">公开作品</Link>
          <Link href="/selected">入选公示</Link>
          <Link href="/submit">投稿</Link>
        </div>
      </nav>
      <section className="hero">
        <h1>摄影比赛作品征集</h1>
        <p>人像、风光、纪实三个赛道开放投稿。</p>
        <Link className="button" href="/submit">
          <Camera size={18} /> 提交作品
        </Link>
      </section>
      <section>
        <div className="section-head">
          <h2>
            <Images size={20} /> 随机展示
          </h2>
          <Link href="/gallery">查看全部</Link>
        </div>
        <div className="photo-grid">
          {works.map((work) => (
            <PublicPhotoCard key={work.id} work={work} />
          ))}
        </div>
      </section>
      <section className="selected-entry">
        <Trophy size={20} />
        <Link href="/selected">查看统一公布的入选照片</Link>
      </section>
    </main>
  );
}
```

- [ ] **Step 6: Create gallery page**

Create `src/app/gallery/page.tsx`:

```tsx
import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getGalleryWorks } from "@/lib/public-works";

export default async function GalleryPage() {
  const works = await getGalleryWorks();

  return (
    <main className="page">
      <Link href="/">返回首页</Link>
      <h1>公开作品</h1>
      <p>这里展示允许公开浏览的投稿作品，不代表最终评选结果。</p>
      <div className="photo-grid">
        {works.map((work) => (
          <PublicPhotoCard key={work.id} work={work} />
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 7: Create selected page**

Create `src/app/selected/page.tsx`:

```tsx
import Link from "next/link";
import { PublicPhotoCard } from "@/components/public/photo-card";
import { getSelectedWorks } from "@/lib/public-works";

export default async function SelectedPage() {
  const works = await getSelectedWorks();

  return (
    <main className="page">
      <Link href="/">返回首页</Link>
      <h1>入选照片公示</h1>
      <p>本页仅展示管理员统一标记为入选的作品。</p>
      <div className="photo-grid">
        {works.map((work) => (
          <PublicPhotoCard key={work.id} work={work} />
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 8: Extend global CSS for public cards**

Append to `src/app/globals.css`:

```css
.public-nav,
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.public-nav div,
.section-head div {
  display: flex;
  align-items: center;
  gap: 14px;
}

.hero {
  min-height: 320px;
  display: grid;
  align-content: center;
  gap: 14px;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}

.photo-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
}

.photo-card img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  display: block;
}

.photo-card div {
  padding: 12px;
}

.photo-card h2 {
  margin: 0 0 4px;
  font-size: 16px;
}

.photo-card p {
  margin: 0;
  color: var(--muted);
}

.selected-entry {
  margin-top: 26px;
  display: flex;
  align-items: center;
  gap: 8px;
}
```

- [ ] **Step 9: Run public query tests**

Run:

```powershell
npm run test -- tests/lib/public-works.test.ts
```

Expected: PASS.

- [ ] **Step 10: Commit**

Run:

```powershell
git add src/lib/public-works.ts src/components/public/photo-card.tsx src/app/page.tsx src/app/gallery/page.tsx src/app/selected/page.tsx src/app/globals.css tests/lib/public-works.test.ts
git commit -m "feat: add public gallery pages"
```

## Task 7: Implement Administrator Authentication

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/admin/login/page.tsx`
- Create: `src/app/admin/login/actions.ts`
- Create: `src/app/admin/logout/route.ts`
- Create: `tests/lib/auth.test.ts`

- [ ] **Step 1: Write auth tests**

Create `tests/lib/auth.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { signSessionValue, verifySessionValue } from "@/lib/auth";

describe("signed admin sessions", () => {
  it("round trips a valid admin id", async () => {
    const signed = await signSessionValue("admin-1", "secret-123456789012345678901234");
    await expect(verifySessionValue(signed, "secret-123456789012345678901234")).resolves.toBe("admin-1");
  });

  it("rejects a tampered signature", async () => {
    const signed = await signSessionValue("admin-1", "secret-123456789012345678901234");
    await expect(verifySessionValue(`${signed}x`, "secret-123456789012345678901234")).resolves.toBeNull();
  });
});
```

- [ ] **Step 2: Run auth tests to verify they fail**

Run:

```powershell
npm run test -- tests/lib/auth.test.ts
```

Expected: FAIL because `src/lib/auth.ts` does not exist.

- [ ] **Step 3: Create auth helpers**

Create `src/lib/auth.ts`:

```ts
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export const ADMIN_SESSION_COOKIE = "gallerio_admin";

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 24) {
    throw new Error("SESSION_SECRET must contain at least 24 characters");
  }
  return secret;
}

export async function signSessionValue(adminId: string, secret = getSecret()) {
  const signature = crypto.createHmac("sha256", secret).update(adminId).digest("base64url");
  return `${adminId}.${signature}`;
}

export async function verifySessionValue(value: string | undefined, secret = getSecret()) {
  if (!value) return null;
  const [adminId, signature] = value.split(".");
  if (!adminId || !signature) return null;
  const expected = crypto.createHmac("sha256", secret).update(adminId).digest("base64url");
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? adminId : null;
}

export async function authenticateAdmin(username: string, password: string) {
  const admin = await prisma.administrator.findUnique({ where: { username } });
  if (!admin) return null;
  const valid = await bcrypt.compare(password, admin.passwordHash);
  return valid ? admin : null;
}

export async function setAdminSession(adminId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, await signSessionValue(adminId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const adminId = await verifySessionValue(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  if (!adminId) redirect("/admin/login");
  return adminId;
}
```

- [ ] **Step 4: Create login action**

Create `src/app/admin/login/actions.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { authenticateAdmin, setAdminSession } from "@/lib/auth";

export async function loginAdmin(_prevState: unknown, formData: FormData) {
  const username = String(formData.get("username") || "");
  const password = String(formData.get("password") || "");
  const admin = await authenticateAdmin(username, password);

  if (!admin) {
    return { ok: false, message: "用户名或密码错误" };
  }

  await setAdminSession(admin.id);
  redirect("/admin/works");
}
```

- [ ] **Step 5: Create login page**

Create `src/app/admin/login/page.tsx`:

```tsx
"use client";

import { useActionState } from "react";
import { loginAdmin } from "./actions";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(loginAdmin, null);

  return (
    <main className="page admin-login">
      <h1>管理员登录</h1>
      <form action={action} className="login-form">
        <div className="field">
          <label htmlFor="username">用户名</label>
          <input id="username" name="username" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">密码</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {state && !state.ok ? <p role="alert">{state.message}</p> : null}
        <button className="button" disabled={pending}>
          {pending ? "登录中" : "登录"}
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 6: Create logout route**

Create `src/app/admin/logout/route.ts`:

```ts
import { redirect } from "next/navigation";
import { clearAdminSession } from "@/lib/auth";

export async function POST() {
  await clearAdminSession();
  redirect("/admin/login");
}
```

- [ ] **Step 7: Run auth tests**

Run:

```powershell
npm run test -- tests/lib/auth.test.ts
```

Expected: PASS.

- [ ] **Step 8: Commit**

Run:

```powershell
git add src/lib/auth.ts src/app/admin/login src/app/admin/logout tests/lib/auth.test.ts
git commit -m "feat: add admin authentication"
```

## Task 8: Implement Administrator Work Service And Workspace

**Files:**
- Create: `src/lib/work-service.ts`
- Create: `src/components/admin/admin-nav.tsx`
- Create: `src/components/admin/work-card.tsx`
- Create: `src/components/admin/work-editor.tsx`
- Create: `src/app/admin/layout.tsx`
- Create: `src/app/admin/works/page.tsx`
- Create: `src/app/admin/works/actions.ts`
- Create: `tests/lib/work-service.test.ts`

- [ ] **Step 1: Write work service tests**

Create `tests/lib/work-service.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { buildWorkUpdateData } from "@/lib/work-service";

describe("buildWorkUpdateData", () => {
  it("keeps evaluation fields administrator-only", () => {
    const data = buildWorkUpdateData({
      score: 92,
      privateComment: "适合入围",
      isStarred: true,
      allowHomepageDisplay: false,
      isSelected: true
    });

    expect(data).toEqual({
      score: 92,
      privateComment: "适合入围",
      isStarred: true,
      allowHomepageDisplay: false,
      isSelected: true
    });
  });

  it("rejects invalid score values through validation", () => {
    expect(() => buildWorkUpdateData({ score: 101 })).toThrow("Invalid administrator update");
  });
});
```

- [ ] **Step 2: Run work service tests to verify they fail**

Run:

```powershell
npm run test -- tests/lib/work-service.test.ts
```

Expected: FAIL because `src/lib/work-service.ts` does not exist.

- [ ] **Step 3: Create work service**

Create `src/lib/work-service.ts`:

```ts
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { workAdminUpdateSchema, type WorkAdminUpdateInput } from "@/lib/validation";

export function buildWorkUpdateData(input: WorkAdminUpdateInput): Prisma.WorkUpdateInput {
  const parsed = workAdminUpdateSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid administrator update");
  }

  const data: Prisma.WorkUpdateInput = {};
  if ("score" in parsed.data) data.score = parsed.data.score;
  if ("privateComment" in parsed.data) data.privateComment = parsed.data.privateComment;
  if ("isStarred" in parsed.data) data.isStarred = parsed.data.isStarred;
  if ("allowHomepageDisplay" in parsed.data) data.allowHomepageDisplay = parsed.data.allowHomepageDisplay;
  if ("isSelected" in parsed.data) data.isSelected = parsed.data.isSelected;
  return data;
}

export async function getAdminWorks(filters: {
  track?: string;
  scoreStatus?: string;
  starred?: string;
  homepage?: string;
  selected?: string;
  query?: string;
}) {
  return prisma.work.findMany({
    where: {
      track: filters.track ? (filters.track as never) : undefined,
      score: filters.scoreStatus === "scored" ? { not: null } : filters.scoreStatus === "unscored" ? null : undefined,
      isStarred: filters.starred === "true" ? true : undefined,
      allowHomepageDisplay: filters.homepage === "true" ? true : filters.homepage === "false" ? false : undefined,
      isSelected: filters.selected === "true" ? true : undefined,
      OR: filters.query
        ? [
            { title: { contains: filters.query } },
            { authorName: { contains: filters.query } },
            { submissionCode: { contains: filters.query } }
          ]
        : undefined
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function updateWork(workId: string, input: WorkAdminUpdateInput) {
  return prisma.work.update({
    where: { id: workId },
    data: buildWorkUpdateData(input)
  });
}
```

- [ ] **Step 4: Create administrator navigation**

Create `src/components/admin/admin-nav.tsx`:

```tsx
import Link from "next/link";
import { Download, Image, Star, Trophy } from "lucide-react";

export function AdminNav() {
  return (
    <nav className="admin-nav">
      <strong>Gallerio</strong>
      <Link href="/admin/works"><Image size={18} /> 作品评选</Link>
      <Link href="/admin/works?starred=true"><Star size={18} /> 标星作品</Link>
      <Link href="/admin/ranking"><Trophy size={18} /> 排名统计</Link>
      <Link href="/admin/export"><Download size={18} /> 导出数据</Link>
      <form action="/admin/logout" method="post">
        <button className="button secondary">退出</button>
      </form>
    </nav>
  );
}
```

- [ ] **Step 5: Create protected admin layout**

Create `src/app/admin/layout.tsx`:

```tsx
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin-shell">
      <AdminNav />
      <main>{children}</main>
    </div>
  );
}
```

- [ ] **Step 6: Create admin actions**

Create `src/app/admin/works/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateWork } from "@/lib/work-service";

export async function saveWorkEvaluation(formData: FormData) {
  await requireAdmin();
  const workId = String(formData.get("workId"));
  await updateWork(workId, {
    score: formData.get("score") === "" ? null : Number(formData.get("score")),
    privateComment: String(formData.get("privateComment") || "")
  });
  revalidatePath("/admin/works");
}

export async function toggleWorkFlag(formData: FormData) {
  await requireAdmin();
  const workId = String(formData.get("workId"));
  const field = String(formData.get("field"));
  const value = String(formData.get("value")) === "true";

  if (!["isStarred", "allowHomepageDisplay", "isSelected"].includes(field)) {
    throw new Error("Unsupported flag");
  }

  await updateWork(workId, { [field]: value });
  revalidatePath("/admin/works");
}
```

- [ ] **Step 7: Create admin work components**

Create `src/components/admin/work-card.tsx`:

```tsx
import type { Work } from "@prisma/client";
import Link from "next/link";
import { Star } from "lucide-react";
import { TRACK_LABELS } from "@/lib/tracks";

export function WorkCard({ work }: { work: Work }) {
  return (
    <Link className="admin-work-card" href={`/admin/works?work=${work.id}`}>
      <img src={`/api/images/${work.id}`} alt={work.title} />
      <div>
        <h2>{work.title}</h2>
        <p>
          {TRACK_LABELS[work.track]} · {work.authorName}
        </p>
        <p>{work.submissionCode}</p>
        <span>{work.score === null ? "待评分" : `${work.score} 分`}</span>
        {work.isStarred ? <Star size={16} fill="currentColor" aria-label="已标星" /> : null}
      </div>
    </Link>
  );
}
```

Create `src/components/admin/work-editor.tsx`:

```tsx
import type { Work } from "@prisma/client";
import { Eye, EyeOff, Star, Trophy } from "lucide-react";
import { saveWorkEvaluation, toggleWorkFlag } from "@/app/admin/works/actions";
import { TRACK_LABELS } from "@/lib/tracks";

function ToggleForm({
  workId,
  field,
  active,
  label
}: {
  workId: string;
  field: "isStarred" | "allowHomepageDisplay" | "isSelected";
  active: boolean;
  label: string;
}) {
  return (
    <form action={toggleWorkFlag}>
      <input type="hidden" name="workId" value={workId} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!active)} />
      <button className="button secondary" type="submit">
        {label}
      </button>
    </form>
  );
}

export function WorkEditor({ work }: { work: Work }) {
  return (
    <aside className="admin-panel">
      <img className="admin-editor-image" src={`/api/images/${work.id}`} alt={work.title} />
      <h2>{work.title}</h2>
      <p>
        {TRACK_LABELS[work.track]} · {work.submissionCode} · {work.authorName}
      </p>
      <form action={saveWorkEvaluation} className="admin-score-form">
        <input type="hidden" name="workId" value={work.id} />
        <div className="field">
          <label htmlFor="score">评分</label>
          <input id="score" name="score" type="number" min="0" max="100" defaultValue={work.score === null ? "" : work.score} />
        </div>
        <div className="field">
          <label htmlFor="privateComment">后台评语</label>
          <textarea id="privateComment" name="privateComment" defaultValue={work.privateComment || ""} />
        </div>
        <button className="button">保存评分</button>
      </form>
      <div className="admin-toggle-grid">
        <ToggleForm
          workId={work.id}
          field="isStarred"
          active={work.isStarred}
          label={work.isStarred ? "取消标星" : "标星"}
        />
        <ToggleForm
          workId={work.id}
          field="allowHomepageDisplay"
          active={work.allowHomepageDisplay}
          label={work.allowHomepageDisplay ? "隐藏首页" : "允许首页展示"}
        />
        <ToggleForm
          workId={work.id}
          field="isSelected"
          active={work.isSelected}
          label={work.isSelected ? "取消入选" : "设为入选"}
        />
      </div>
      <div className="admin-status-row">
        <span><Star size={16} /> {work.isStarred ? "已标星" : "未标星"}</span>
        <span>{work.allowHomepageDisplay ? <Eye size={16} /> : <EyeOff size={16} />} {work.allowHomepageDisplay ? "首页展示" : "首页隐藏"}</span>
        <span><Trophy size={16} /> {work.isSelected ? "已入选" : "未入选"}</span>
      </div>
    </aside>
  );
}
```

- [ ] **Step 8: Create works page**

Create `src/app/admin/works/page.tsx`:

```tsx
import { WorkCard } from "@/components/admin/work-card";
import { WorkEditor } from "@/components/admin/work-editor";
import { TRACK_LABELS, TRACKS } from "@/lib/tracks";
import { getAdminWorks } from "@/lib/work-service";

export default async function AdminWorksPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const works = await getAdminWorks(params);
  const selectedWork = works[0];

  return (
    <section className="admin-workbench">
      <header>
        <h1>作品评选</h1>
        <p>评分、标星、公示控制仅在管理员后台可见。</p>
      </header>
      <form className="admin-filters">
        <input name="query" aria-label="搜索标题、作者、投稿编号" defaultValue={params.query || ""} />
        <select name="track" defaultValue={params.track || ""}>
          <option value="">全部赛道</option>
          {TRACKS.map((track) => (
            <option key={track} value={track}>{TRACK_LABELS[track]}</option>
          ))}
        </select>
        <select name="scoreStatus" defaultValue={params.scoreStatus || ""}>
          <option value="">全部评分</option>
          <option value="unscored">待评分</option>
          <option value="scored">已评分</option>
        </select>
        <button className="button">筛选</button>
      </form>
      <div className="admin-work-grid">
        <div className="admin-list">
          {works.map((work) => <WorkCard key={work.id} work={work} />)}
        </div>
        {selectedWork ? <WorkEditor work={selectedWork} /> : <p>暂无作品</p>}
      </div>
    </section>
  );
}
```

- [ ] **Step 9: Add admin CSS**

Append focused admin layout CSS to `src/app/globals.css`:

```css
.admin-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 240px 1fr;
}

.admin-nav {
  display: grid;
  align-content: start;
  gap: 10px;
  padding: 24px 18px;
  background: var(--ink);
  color: white;
}

.admin-nav a,
.admin-nav form {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admin-shell main {
  padding: 24px;
}

.admin-filters {
  display: grid;
  grid-template-columns: 1fr 160px 160px 100px;
  gap: 10px;
  margin: 18px 0;
}

.admin-work-grid {
  display: grid;
  grid-template-columns: minmax(420px, 1fr) 380px;
  gap: 16px;
}

.admin-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 12px;
}

.admin-panel {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  padding: 14px;
}

@media (max-width: 900px) {
  .admin-shell,
  .admin-work-grid,
  .admin-filters {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 10: Run work service tests**

Run:

```powershell
npm run test -- tests/lib/work-service.test.ts
```

Expected: PASS.

- [ ] **Step 11: Commit**

Run:

```powershell
git add src/lib/work-service.ts src/components/admin src/app/admin src/app/globals.css tests/lib/work-service.test.ts
git commit -m "feat: add admin evaluation workspace"
```

## Task 9: Implement Ranking And CSV Export

**Files:**
- Create: `src/app/admin/ranking/page.tsx`
- Create: `src/app/admin/export/route.ts`
- Modify: `src/lib/work-service.ts`
- Create: `tests/lib/ranking.test.ts`

- [ ] **Step 1: Add ranking helper test**

Create `tests/lib/ranking.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { sortRankedWorks } from "@/lib/work-service";

describe("sortRankedWorks", () => {
  it("sorts higher scores first and older submissions as tie breaker", () => {
    const works = [
      { score: 88, createdAt: new Date("2026-05-19"), submissionCode: "B" },
      { score: 92, createdAt: new Date("2026-05-20"), submissionCode: "C" },
      { score: 92, createdAt: new Date("2026-05-18"), submissionCode: "A" }
    ];

    expect(sortRankedWorks(works).map((work) => work.submissionCode)).toEqual(["A", "C", "B"]);
  });
});
```

- [ ] **Step 2: Run ranking test to verify it fails**

Run:

```powershell
npm run test -- tests/lib/ranking.test.ts
```

Expected: FAIL because `sortRankedWorks` does not exist.

- [ ] **Step 3: Add ranking functions**

Append to `src/lib/work-service.ts`:

```ts
type RankableWork = {
  score: number | null;
  createdAt: Date;
  submissionCode: string;
};

export function sortRankedWorks<T extends RankableWork>(works: T[]) {
  return [...works]
    .filter((work) => work.score !== null)
    .sort((a, b) => {
      if (b.score !== a.score) return (b.score || 0) - (a.score || 0);
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
}

export async function getRankingsByTrack() {
  const works = await prisma.work.findMany({
    where: { score: { not: null } },
    orderBy: [{ track: "asc" }, { score: "desc" }, { createdAt: "asc" }]
  });

  return works.reduce<Record<string, typeof works>>((groups, work) => {
    if (!groups[work.track]) {
      groups[work.track] = [];
    }
    groups[work.track].push(work);
    return groups;
  }, {});
}
```

- [ ] **Step 4: Create ranking page**

Create `src/app/admin/ranking/page.tsx`:

```tsx
import { TRACK_LABELS } from "@/lib/tracks";
import { getRankingsByTrack } from "@/lib/work-service";

export default async function AdminRankingPage() {
  const rankings = await getRankingsByTrack();

  return (
    <section>
      <h1>排名统计</h1>
      {Object.entries(rankings).map(([track, works]) => (
        <section key={track}>
          <h2>{TRACK_LABELS[track as keyof typeof TRACK_LABELS]}</h2>
          <table>
            <thead>
              <tr>
                <th>名次</th>
                <th>投稿编号</th>
                <th>作品</th>
                <th>作者</th>
                <th>分数</th>
              </tr>
            </thead>
            <tbody>
              {works.map((work, index) => (
                <tr key={work.id}>
                  <td>{index + 1}</td>
                  <td>{work.submissionCode}</td>
                  <td>{work.title}</td>
                  <td>{work.authorName}</td>
                  <td>{work.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </section>
  );
}
```

- [ ] **Step 5: Create CSV export route**

Create `src/app/admin/export/route.ts`:

```ts
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

function csvCell(value: unknown) {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  await requireAdmin();
  const works = await prisma.work.findMany({
    orderBy: { createdAt: "asc" }
  });
  const header = [
    "submissionCode",
    "title",
    "track",
    "authorName",
    "contact",
    "score",
    "privateComment",
    "isStarred",
    "allowHomepageDisplay",
    "isSelected",
    "createdAt"
  ];
  const rows = works.map((work) =>
    [
      work.submissionCode,
      work.title,
      work.track,
      work.authorName,
      work.contact,
      work.score,
      work.privateComment,
      work.isStarred,
      work.allowHomepageDisplay,
      work.isSelected,
      work.createdAt.toISOString()
    ].map(csvCell).join(",")
  );

  return new NextResponse([header.join(","), ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=gallerio-works.csv"
    }
  });
}
```

- [ ] **Step 6: Run ranking test**

Run:

```powershell
npm run test -- tests/lib/ranking.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit**

Run:

```powershell
git add src/lib/work-service.ts src/app/admin/ranking src/app/admin/export tests/lib/ranking.test.ts
git commit -m "feat: add ranking and export"
```

## Task 10: Final Verification And Launch Readiness

**Files:**
- Modify: `README.md`
- Modify: `src/app/globals.css`
- Modify: any files found by verification failures.

- [ ] **Step 1: Create README**

Create `README.md`:

```md
# Gallerio

Photography contest submission, public display, and administrator evaluation platform.

## Local Development

1. Copy `.env.example` to `.env`.
2. Install dependencies: `npm install`.
3. Generate Prisma client: `npm run db:generate`.
4. Apply migrations: `npm run db:migrate`.
5. Seed administrator: `npm run db:seed`.
6. Start dev server: `npm run dev`.

Default local administrator:

- Username: `admin`
- Password: `admin123456`

Change these values in `.env` before using real data.

## Key Rules

- Participants do not log in.
- Participants never see scores, comments, stars, rankings, or contact data.
- Homepage random display is separate from selected-photo announcement.
- All uploaded works remain stored.
```

- [ ] **Step 2: Run unit tests**

Run:

```powershell
npm run test
```

Expected: all unit tests pass.

- [ ] **Step 3: Run database migration from a clean state**

Run:

```powershell
Remove-Item -Force prisma/dev.db -ErrorAction SilentlyContinue
npm run db:migrate
npm run db:seed
```

Expected: database is created and administrator seed succeeds.

- [ ] **Step 4: Run production build**

Run:

```powershell
npm run build
```

Expected: Next.js production build succeeds.

- [ ] **Step 5: Run browser tests**

Run:

```powershell
npm run test:e2e
```

Expected: participant submission smoke test passes on desktop and mobile projects.

- [ ] **Step 6: Manual privacy check**

Start the dev server:

```powershell
npm run dev
```

Open:

- `http://localhost:3000/`
- `http://localhost:3000/gallery`
- `http://localhost:3000/selected`
- `http://localhost:3000/submit`

Expected: none of these pages show the words `评分`, `评语`, `标星`, `排名`, `score`, `comment`, `star`, or `ranking`.

- [ ] **Step 7: Manual administrator check**

Open:

- `http://localhost:3000/admin/login`

Log in with the seeded administrator.

Expected:

- `/admin/works` loads.
- A submitted work can be scored from 0 to 100.
- A private comment can be saved.
- Star, homepage display, and selected flags can be changed.
- `/admin/ranking` shows scored works by track.
- `/admin/export` downloads CSV.

- [ ] **Step 8: Commit**

Run:

```powershell
git add README.md src/app/globals.css
git commit -m "docs: add local development guide"
```

## Self-Review Checklist

- Spec coverage: participant submission, multi-photo split, public random display, selected announcement, admin-only evaluation fields, scoring, comments, starring, homepage-display control, selected control, rankings, and export are all mapped to tasks.
- Privacy boundary: public query select excludes `contact`, `score`, `privateComment`, `isStarred`, `allowHomepageDisplay`, and `isSelected`.
- Type consistency: Prisma fields use camelCase names throughout the plan: `submissionCode`, `authorName`, `imagePath`, `originalFilename`, `privateComment`, `isStarred`, `allowHomepageDisplay`, `isSelected`.
- Storage boundary: public image route serves images only when `allowHomepageDisplay` or `isSelected` is true.
- Test coverage: unit tests cover pure logic and privacy query shape; e2e tests cover participant submission and public privacy.
