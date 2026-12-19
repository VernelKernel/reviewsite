import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { reviewsForView } from "./eligibility";
import { loadTasteReviews } from "./queries";
import type { TasteReview, TasteView, TasteWorkType } from "./types";

export type TasteSearch = {
  work?: string;
  view?: string;
  period?: string;
  genre?: string;
  axis?: string;
  dimension?: string;
  level?: string;
  card?: string;
  all?: string;
  layout?: string;
};

export function tasteWorkType(value: string | undefined): TasteWorkType {
  return value === "MOVIE" ? "MOVIE" : "GAME";
}

export async function loadTasteContext(slug: string, search: TasteSearch) {
  const reviewer = await prisma.reviewerProfile.findUnique({
    where: { slug },
    select: { id: true, slug: true, displayName: true, userId: true },
  });
  if (!reviewer) notFound();
  const viewer = await getCurrentUser();
  const isOwner = viewer?.profile?.id === reviewer.id;
  const requested: TasteView = search.view === "public" ? "public" : "private";
  const view: TasteView = isOwner ? requested : "public";
  const all = await loadTasteReviews({
    reviewerId: reviewer.id,
    reviewerSlug: reviewer.slug,
    userId: reviewer.userId,
    includePrivate: isOwner,
  });
  const reviews: TasteReview[] = reviewsForView(all, view);
  return {
    reviewer,
    viewer,
    isOwner,
    view,
    workType: tasteWorkType(search.work),
    reviews,
    allReviews: all,
  };
}

export function tasteQuery(input: {
  workType: TasteWorkType;
  view: TasteView;
  isOwner: boolean;
  extra?: Record<string, string | undefined>;
}): string {
  const params = new URLSearchParams();
  if (input.workType === "MOVIE") params.set("work", "MOVIE");
  if (input.isOwner && input.view === "public") params.set("view", "public");
  for (const [key, value] of Object.entries(input.extra ?? {})) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}
