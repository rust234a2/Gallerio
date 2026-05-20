import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADMIN_WORKS_DEFAULT_LIMIT,
  ADMIN_WORKS_MAX_LIMIT,
  buildWorkUpdateData,
  deleteWork,
  getAdminWorks,
  getAdminWorksPage,
  getRankingsByTrack
} from "@/lib/work-service";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";

vi.mock("@/lib/db", () => ({
  prisma: {
    work: {
      delete: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn()
    }
  }
}));

vi.mock("@/lib/local-storage", () => ({
  imageStorage: {
    delete: vi.fn()
  }
}));

const findMany = vi.mocked(prisma.work.findMany);
const findUnique = vi.mocked(prisma.work.findUnique);
const deleteRecord = vi.mocked(prisma.work.delete);
const deleteImage = vi.mocked(imageStorage.delete);

beforeEach(() => {
  findMany.mockReset();
  findMany.mockResolvedValue([]);
  findUnique.mockReset();
  deleteRecord.mockReset();
  deleteImage.mockReset();
  deleteRecord.mockResolvedValue({} as never);
  deleteImage.mockResolvedValue(undefined);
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

  it("fetches one extra row for pagination state and slices returned works", async () => {
    findMany.mockResolvedValue(
      Array.from({ length: ADMIN_WORKS_DEFAULT_LIMIT + 1 }, (_, index) => ({ id: `work-${index}` })) as never
    );

    const result = await getAdminWorksPage({ page: "2" });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: ADMIN_WORKS_DEFAULT_LIMIT + 1,
        skip: ADMIN_WORKS_DEFAULT_LIMIT
      })
    );
    expect(result.works).toHaveLength(ADMIN_WORKS_DEFAULT_LIMIT);
    expect(result.hasNextPage).toBe(true);
    expect(result.hasPreviousPage).toBe(true);
  });
});

describe("getRankingsByTrack", () => {
  it("uses a stable submission-code tie breaker in the database query", async () => {
    await getRankingsByTrack();

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ track: "asc" }, { score: "desc" }, { createdAt: "asc" }, { submissionCode: "asc" }]
      })
    );
  });
});

describe("deleteWork", () => {
  it("removes the work record and stored image", async () => {
    findUnique.mockResolvedValue({ imagePath: "G20260520-ABC12345.jpg" } as never);

    await deleteWork("work-1");

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: "work-1" },
      select: { imagePath: true }
    });
    expect(deleteRecord).toHaveBeenCalledWith({
      where: { id: "work-1" }
    });
    expect(deleteImage).toHaveBeenCalledWith("G20260520-ABC12345.jpg");
  });

  it("does nothing when the work does not exist", async () => {
    findUnique.mockResolvedValue(null);

    await deleteWork("missing-work");

    expect(deleteRecord).not.toHaveBeenCalled();
    expect(deleteImage).not.toHaveBeenCalled();
  });
});
