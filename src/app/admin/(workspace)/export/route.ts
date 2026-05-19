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
    ]
      .map(csvCell)
      .join(",")
  );

  return new NextResponse([header.map(csvCell).join(","), ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=gallerio-works.csv"
    }
  });
}
