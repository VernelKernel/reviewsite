"use server";

import type { WorkType } from "@/generated/prisma/client";
import { findLibraryTitles, type LibraryTitleHit } from "./library-title";

export async function searchLibraryTitles(workType: WorkType, query: string): Promise<LibraryTitleHit[]> {
  if (workType !== "GAME" && workType !== "MOVIE") return [];
  return findLibraryTitles(workType, query);
}
