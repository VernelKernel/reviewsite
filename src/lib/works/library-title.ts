import type { WorkType } from "@/generated/prisma/client";
import { prisma } from "../db/client";

export type LibraryTitleHit = {
  id: string;
  slug: string;
  title: string;
  platforms: { id: string; name: string }[];
};

export async function findLibraryTitles(workType: WorkType, query: string): Promise<LibraryTitleHit[]> {
  const q = query.trim();
  if ((workType !== "GAME" && workType !== "MOVIE") || q.length < 2 || q.length > 80) return [];
  const works = await prisma.work.findMany({
    where: {
      status: "PUBLISHED",
      workType,
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { alternateTitles: { some: { title: { contains: q, mode: "insensitive" } } } },
      ],
    },
    select: {
      id: true,
      slug: true,
      title: true,
      platforms: { select: { platform: { select: { id: true, name: true } } } },
    },
    orderBy: { title: "asc" },
    take: 8,
  });
  return works.map((work) => ({
    id: work.id,
    slug: work.slug,
    title: work.title,
    platforms: work.platforms.map((row) => row.platform).sort((left, right) => left.name.localeCompare(right.name)),
  }));
}
