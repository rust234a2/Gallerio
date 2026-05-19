import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isTrack } from "@/lib/tracks";
import { workAdminUpdateSchema, type WorkAdminUpdateInput } from "@/lib/validation";

export type AdminWorkFilters = {
  track?: string;
  scoreStatus?: string;
  starred?: string;
  homepage?: string;
  selected?: string;
  query?: string;
};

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
  const query = filters.query?.trim();
  const where: Prisma.WorkWhereInput = {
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

  return prisma.work.findMany({
    where,
    orderBy: { createdAt: "desc" }
  });
}

export async function updateWork(workId: string, input: WorkAdminUpdateInput) {
  return prisma.work.update({
    where: { id: workId },
    data: buildWorkUpdateData(input)
  });
}
