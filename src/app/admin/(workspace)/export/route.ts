import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { buildCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";

const ADMIN_EXPORT_LIMIT = 10000;

export async function GET() {
  await requireAdmin();

  const works = await prisma.work.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    // MVP export is capped to keep memory use bounded while retaining deterministic output.
    take: ADMIN_EXPORT_LIMIT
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
  const rows = works.map((work) => [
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
  ]);

  return new NextResponse(buildCsv([header, ...rows]), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=gallerio-works.csv",
      "x-admin-export-limit": String(ADMIN_EXPORT_LIMIT)
    }
  });
}
