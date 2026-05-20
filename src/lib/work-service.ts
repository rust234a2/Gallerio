import type { Prisma, Track, Work } from "@prisma/client";
import { prisma } from "@/lib/db";
import { imageStorage } from "@/lib/local-storage";
import { isTrack } from "@/lib/tracks";
import { workAdminUpdateSchema, type WorkAdminUpdateInput } from "@/lib/validation";

export type AdminWorkFilters = {
  track?: string;
  scoreStatus?: string;
  starred?: string;
  homepage?: string;
  selected?: string;
  query?: string;
  limit?: string | number;
  page?: string | number;
};

export const ADMIN_WORKS_DEFAULT_LIMIT = 60;
export const ADMIN_WORKS_MAX_LIMIT = 100;

function parsePositiveInteger(value: string | number | undefined) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function getAdminWorksLimit(limit: AdminWorkFilters["limit"]) {
  const parsed = parsePositiveInteger(limit);
  return Math.min(parsed ?? ADMIN_WORKS_DEFAULT_LIMIT, ADMIN_WORKS_MAX_LIMIT);
}

function getAdminWorksSkip(filters: AdminWorkFilters, take: number) {
  const page = parsePositiveInteger(filters.page);
  return page && page > 1 ? (page - 1) * take : undefined;
}

function getAdminWorksPageNumber(filters: AdminWorkFilters) {
  return parsePositiveInteger(filters.page) ?? 1;
}

function buildAdminWorksWhere(filters: AdminWorkFilters): Prisma.WorkWhereInput {
  const query = filters.query?.trim();

  return {
    track: filters.track && isTrack(filters.track) ? filters.track : undefined,
    score: filters.scoreStatus === "scored" ? { not: null } : filters.scoreStatus === "unscored" ? null : undefined,
    isStarred: filters.starred === "true" ? true : undefined,
    allowHomepageDisplay: filters.homepage === "true" ? true : filters.homepage === "false" ? false : undefined,
    isSelected: filters.selected === "true" ? true : undefined,
    OR: query
      ? [
          { title: { contains: query } },
          { authorName: { contains: query } },
          { submissionCode: { contains: query } }
        ]
      : undefined
  };
}

export function buildWorkUpdateData(input: WorkAdminUpdateInput): Prisma.WorkUpdateInput {
  const parsed = workAdminUpdateSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error("Invalid administrator update");
  }

  const data: Prisma.WorkUpdateInput = {};
  if (Object.hasOwn(parsed.data, "score") && parsed.data.score !== undefined) data.score = parsed.data.score;
  if (Object.hasOwn(parsed.data, "privateComment") && parsed.data.privateComment !== undefined) {
    data.privateComment = parsed.data.privateComment;
  }
  if (Object.hasOwn(parsed.data, "isStarred") && parsed.data.isStarred !== undefined) data.isStarred = parsed.data.isStarred;
  if (Object.hasOwn(parsed.data, "allowHomepageDisplay") && parsed.data.allowHomepageDisplay !== undefined) {
    data.allowHomepageDisplay = parsed.data.allowHomepageDisplay;
  }
  if (Object.hasOwn(parsed.data, "isSelected") && parsed.data.isSelected !== undefined) data.isSelected = parsed.data.isSelected;

  return data;
}

export async function getAdminWorks(filters: AdminWorkFilters = {}) {
  const take = getAdminWorksLimit(filters.limit);

  return prisma.work.findMany({
    where: buildAdminWorksWhere(filters),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take,
    skip: getAdminWorksSkip(filters, take)
  });
}

export async function getAdminWorksPage(filters: AdminWorkFilters = {}) {
  const limit = getAdminWorksLimit(filters.limit);
  const page = getAdminWorksPageNumber(filters);
  const rows = await prisma.work.findMany({
    where: buildAdminWorksWhere(filters),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    skip: page > 1 ? (page - 1) * limit : undefined
  });

  return {
    works: rows.slice(0, limit),
    page,
    limit,
    hasNextPage: rows.length > limit,
    hasPreviousPage: page > 1
  };
}

export async function updateWork(workId: string, input: WorkAdminUpdateInput) {
  return prisma.work.update({
    where: { id: workId },
    data: buildWorkUpdateData(input)
  });
}

export async function deleteWork(workId: string) {
  const work = await prisma.work.findUnique({
    where: { id: workId },
    select: { imagePath: true }
  });

  if (!work) return;

  await prisma.work.delete({
    where: { id: workId }
  });
  await imageStorage.delete(work.imagePath);
}

type RankableWork = {
  score: number | null;
  createdAt: Date;
  submissionCode: string;
};

export type RankingsByTrack = Partial<Record<Track, Work[]>>;

export function sortRankedWorks<T extends RankableWork>(works: T[]) {
  return [...works]
    .filter((work) => work.score !== null)
    .sort((a, b) => {
      if (b.score !== a.score) return (b.score ?? 0) - (a.score ?? 0);
      const createdAtOrder = a.createdAt.getTime() - b.createdAt.getTime();
      if (createdAtOrder !== 0) return createdAtOrder;
      return a.submissionCode.localeCompare(b.submissionCode);
    });
}

export async function getRankingsByTrack(): Promise<RankingsByTrack> {
  const works = await prisma.work.findMany({
    where: { score: { not: null } },
    orderBy: [{ track: "asc" }, { score: "desc" }, { createdAt: "asc" }, { submissionCode: "asc" }]
  });

  return works.reduce<RankingsByTrack>((groups, work) => {
    const trackWorks = groups[work.track] ?? [];
    groups[work.track] = trackWorks;
    trackWorks.push(work);
    return groups;
  }, {});
}
