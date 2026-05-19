import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

export const runtime = "nodejs";

export function isMissingImageFileError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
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
    return new NextResponse(null, { status: 404 });
  }

  let image: Buffer;
  try {
    image = await imageStorage.read(work.imagePath);
  } catch (error) {
    if (isMissingImageFileError(error)) {
      return new NextResponse(null, { status: 404 });
    }
    throw error;
  }

  const body = Uint8Array.from(image);
  const contentType = CONTENT_TYPES[path.extname(work.imagePath).toLowerCase()] || "application/octet-stream";

  return new NextResponse(body, {
    headers: {
      "content-type": contentType,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
