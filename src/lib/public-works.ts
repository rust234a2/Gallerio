import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export const publicWorkSelect = {
  id: true,
  title: true,
  track: true,
  authorName: true,
  createdAt: true
} as const satisfies Prisma.WorkSelect;

export type PublicWork = Prisma.WorkGetPayload<{ select: typeof publicWorkSelect }>;

function shuffleWorks<T>(works: T[]) {
  const shuffled = [...works];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export async function getRandomHomepageWorks(limit = 12) {
  const works = await prisma.work.findMany({
    where: { allowHomepageDisplay: true },
    select: publicWorkSelect,
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return shuffleWorks(works).slice(0, limit);
}

export async function getGalleryWorks() {
  return prisma.work.findMany({
    where: { allowHomepageDisplay: true },
    select: publicWorkSelect,
    orderBy: { createdAt: "desc" }
  });
}

export async function getSelectedWorks() {
  return prisma.work.findMany({
    where: { isSelected: true },
    select: publicWorkSelect,
    orderBy: [{ track: "asc" }, { createdAt: "asc" }]
  });
}
