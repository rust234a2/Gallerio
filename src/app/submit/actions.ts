"use server";

import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";
import { createSubmissionCode } from "@/lib/submission-code";
import { submissionSchema, type SubmissionInput } from "@/lib/validation";

type SubmitState = {
  ok: false;
  message: string;
} | null;

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;
const MAX_CODE_ATTEMPTS = 5;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function getFiles(formData: FormData) {
  return formData
    .getAll("photos")
    .filter((value): value is File => value instanceof File && value.size > 0);
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function isStorageCollisionError(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "EEXIST";
}

function createRandomSubmissionCode() {
  return createSubmissionCode(new Date(), crypto.randomBytes(4).toString("hex"));
}

async function createUniqueSubmissionCodes(count: number) {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const codes = new Set<string>();
    while (codes.size < count) {
      codes.add(createRandomSubmissionCode());
    }

    const codeList = [...codes];
    const existing = await prisma.work.findMany({
      where: { submissionCode: { in: codeList } },
      select: { submissionCode: true }
    });

    if (existing.length === 0) {
      return codeList;
    }
  }

  throw new Error("Unable to create unique submission codes");
}

async function cleanupStoredImages(imagePaths: string[]) {
  await Promise.allSettled(imagePaths.map((imagePath) => imageStorage.delete(imagePath)));
}

async function saveAndCreateWorks(input: SubmissionInput, files: File[]) {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const codes = await createUniqueSubmissionCodes(files.length);
    const storedImages: Array<Awaited<ReturnType<typeof imageStorage.save>>> = [];

    try {
      for (const [index, file] of files.entries()) {
        storedImages.push(await imageStorage.save(file, codes[index]));
      }

      await prisma.$transaction(
        storedImages.map((stored, index) =>
          prisma.work.create({
            data: {
              submissionCode: codes[index],
              title: input.title,
              track: input.track,
              authorName: input.authorName,
              contact: input.contact,
              imagePath: stored.imagePath,
              originalFilename: stored.originalFilename
            }
          })
        )
      );

      return codes;
    } catch (error) {
      await cleanupStoredImages(storedImages.map((stored) => stored.imagePath));
      if (isUniqueConstraintError(error) || isStorageCollisionError(error)) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Unable to create unique submission codes");
}

export async function submitWorks(_prevState: SubmitState, formData: FormData): Promise<SubmitState> {
  const parsed = submissionSchema.safeParse({
    title: formData.get("title"),
    track: formData.get("track"),
    authorName: formData.get("authorName"),
    contact: formData.get("contact")
  });

  if (!parsed.success) {
    return { ok: false, message: "投稿信息无效" };
  }

  const files = getFiles(formData);
  if (files.length === 0) {
    return { ok: false, message: "请至少上传一张照片" };
  }

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  if (totalSize > MAX_TOTAL_SIZE) {
    return { ok: false, message: "照片总大小不能超过 100MB" };
  }

  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return { ok: false, message: "仅支持 JPG、PNG、WEBP 图片" };
    }
    if (file.size > MAX_FILE_SIZE) {
      return { ok: false, message: "单张照片不能超过 15MB" };
    }
  }

  const codes = await saveAndCreateWorks(parsed.data, files);

  redirect(`/submit/success?codes=${encodeURIComponent(codes.join(","))}`);
}
