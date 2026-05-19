import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";
import { isMissingImageFileError } from "@/app/api/images/[id]/route";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  const work = await prisma.work.findUnique({
    where: { id },
    select: { imagePath: true }
  });

  if (!work) {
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
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
