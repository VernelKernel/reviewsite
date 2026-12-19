import type { TasteJudgment, TasteReview, TasteStance } from "./types";

export function isTasteStance(value: string | null | undefined): value is TasteStance {
  return value === "POSITIVE" || value === "MIXED" || value === "NEGATIVE";
}

/** A review counts once it has both headlines and at least one structured judgment. */
export function isStructuredTasteReview(input: {
  enjoyment: string | null | undefined;
  execution: string | null | undefined;
  judgments: TasteJudgment[];
}): boolean {
  return isTasteStance(input.enjoyment) && isTasteStance(input.execution) && input.judgments.length > 0;
}

export function publicTasteReviews(reviews: TasteReview[]): TasteReview[] {
  return reviews.filter((review) => review.visibility === "public");
}

export function ownerTasteReviews(reviews: TasteReview[]): TasteReview[] {
  return reviews;
}

export function reviewsForView(reviews: TasteReview[], view: "public" | "private"): TasteReview[] {
  return view === "public" ? publicTasteReviews(reviews) : ownerTasteReviews(reviews);
}
