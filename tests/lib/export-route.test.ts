import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/admin/(workspace)/export/route";
import { prisma } from "@/lib/db";

vi.mock("@/lib/auth", () => ({
  requireAdmin: vi.fn()
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    work: {
      findMany: vi.fn()
    }
  }
}));

const findMany = vi.mocked(prisma.work.findMany);

describe("admin export route", () => {
  it("caps the deterministic export query and reports the cap", async () => {
    findMany.mockResolvedValue([]);

    const response = await GET();

    expect(findMany).toHaveBeenCalledWith({
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: 10001
    });
    expect(response.headers.get("x-admin-export-limit")).toBe("10000");
    expect(response.headers.get("x-admin-export-truncated")).toBe("false");
  });

  it("adds a visible CSV warning row when the export is truncated", async () => {
    findMany.mockResolvedValue(
      Array.from({ length: 10001 }, (_, index) => ({
        submissionCode: `G20260519-${String(index).padStart(8, "0")}`,
        title: "Title",
        track: "portrait",
        authorName: "Author",
        contact: "author@example.com",
        score: null,
        privateComment: null,
        isStarred: false,
        allowHomepageDisplay: true,
        isSelected: false,
        createdAt: new Date("2026-05-19T00:00:00.000Z")
      }))
    );

    const response = await GET();
    const body = await response.text();

    expect(response.headers.get("x-admin-export-truncated")).toBe("true");
    expect(body).toContain('"导出数量已达上限：仅包含前 10000 条记录"');
  });
});
