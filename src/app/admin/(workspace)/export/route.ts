import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { buildCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";

const ADMIN_EXPORT_LIMIT = 10000;
const ADMIN_EXPORT_QUERY_LIMIT = ADMIN_EXPORT_LIMIT + 1;

export async function GET() {
  await requireAdmin();

  const works = await prisma.work.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    // Fetch one extra row so the CSV itself can disclose when the export is truncated.
    take: ADMIN_EXPORT_QUERY_LIMIT
  });
  const isTruncated = works.length > ADMIN_EXPORT_LIMIT;
  const exportedWorks = works.slice(0, ADMIN_EXPORT_LIMIT);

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
  const rows = exportedWorks.map((work) => [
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
  const warningRows = isTruncated
    ? [[`EXPORT_LIMIT_REACHED: only the first ${ADMIN_EXPORT_LIMIT} rows are included`, "", "", "", "", "", "", "", "", "", ""]]
    : [];

  return new NextResponse(buildCsv([header, ...rows, ...warningRows]), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=gallerio-works.csv",
      "x-admin-export-limit": String(ADMIN_EXPORT_LIMIT),
      "x-admin-export-truncated": String(isTruncated)
    }
  });
}
