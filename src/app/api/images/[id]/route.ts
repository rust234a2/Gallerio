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

  const image = await imageStorage.read(work.imagePath);
  const body = Uint8Array.from(image);
  const contentType = CONTENT_TYPES[path.extname(work.imagePath).toLowerCase()] || "application/octet-stream";

  return new NextResponse(body, {
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=3600"
    }
  });
}
