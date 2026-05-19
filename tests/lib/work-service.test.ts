import { beforeEach, describe, expect, it, vi } from "vitest";
import { ADMIN_WORKS_DEFAULT_LIMIT, ADMIN_WORKS_MAX_LIMIT, buildWorkUpdateData, getAdminWorks } from "@/lib/work-service";
import { prisma } from "@/lib/db";

vi.mock("@/lib/db", () => ({
  prisma: {
    work: {
      findMany: vi.fn(),
      update: vi.fn()
    }
  }
}));

const findMany = vi.mocked(prisma.work.findMany);

beforeEach(() => {
  findMany.mockReset();
  findMany.mockResolvedValue([]);
});

describe("buildWorkUpdateData", () => {
  it("returns exact update data for provided administrator fields", () => {
    expect(
      buildWorkUpdateData({
        score: 97,
        privateComment: "Final round candidate",
        isStarred: true,
        allowHomepageDisplay: false,
        isSelected: true
      })
    ).toEqual({
      score: 97,
      privateComment: "Final round candidate",
      isStarred: true,
      allowHomepageDisplay: false,
      isSelected: true
    });
  });

  it("rejects invalid score 101", () => {
    expect(() => buildWorkUpdateData({ score: 101 })).toThrow("Invalid administrator update");
  });

  it("maps a blank score string to null", () => {
    expect(buildWorkUpdateData({ score: "   " })).toEqual({ score: null });
  });

  it("maps score string 0 to number 0", () => {
    expect(buildWorkUpdateData({ score: "0" })).toEqual({ score: 0 });
  });

  it("rejects malformed boolean strings", () => {
    expect(() => buildWorkUpdateData({ isStarred: "yes" })).toThrow("Invalid administrator update");
  });
});

describe("getAdminWorks", () => {
  it("limits admin work queries by default", async () => {
    await getAdminWorks();

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ take: ADMIN_WORKS_DEFAULT_LIMIT }));
  });

  it("caps requested limits at the maximum", async () => {
    await getAdminWorks({ limit: "500" });

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ take: ADMIN_WORKS_MAX_LIMIT }));
  });
});
