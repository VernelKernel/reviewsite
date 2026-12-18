"use server";

import type { WorkType } from "@/generated/prisma/client";
import { claimExternalTitle, searchReviewTitles } from "./title-source";
import type { ReviewTitleSuggestion, SelectedReviewTitle } from "./title-search";

export async function searchReviewTitleSuggestions(workType: WorkType, query: string): Promise<ReviewTitleSuggestion[]> {
  if (workType !== "GAME" && workType !== "MOVIE") return [];
  return searchReviewTitles(workType, query);
}

export async function claimReviewTitle(input: {
  workType: WorkType;
  igdbId: number | null;
  tvdbId: number | null;
  platformSlug: string | null;
}): Promise<SelectedReviewTitle | { error: string }> {
  if (input.workType !== "GAME" && input.workType !== "MOVIE") return { error: "That title could not be saved." };
  try {
    return await claimExternalTitle(input);
  } catch (error) {
    console.error(`Title claim failed: ${error instanceof Error ? error.message : "request failed"}`);
    return { error: "That title could not be saved." };
  }
}
