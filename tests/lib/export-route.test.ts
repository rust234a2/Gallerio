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
      take: 10000
    });
    expect(response.headers.get("x-admin-export-limit")).toBe("10000");
  });
});
