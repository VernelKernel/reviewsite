import { MATTERED_LABEL, type MatteredName } from "@/lib/evaluations/mattered";
import {
  GENRE_PATTERN_FLOOR,
  MATTERED_ORDER,
  type TasteDimension,
  type TastePeriod,
  type TasteReview,
  type TasteWorkType,
} from "@/lib/taste/types";

export type GenreAxisCount = {
  genre: string;
  count: number;
  enjoymentPositive: number;
  executionPositive: number;
  ready: boolean;
};

export type ImportanceCount = {
  genre: string;
  dimensionSlug: string;
  dimensionName: string;
  answered: number;
  little: number;
  quite: number;
  lot: number;
};

export type DimensionMatch = {
  review: TasteReview;
  mattered: MatteredName;
};

export function currentYear(now = new Date()): number {
  return now.getFullYear();
}

export function reviewDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export function inPeriod(review: TasteReview, period: TastePeriod, now = new Date()): boolean {
  if (period === "all") return true;
  return reviewDate(review.reviewedOn).getFullYear() === currentYear(now);
}

export function reviewsForCorpus(
  reviews: TasteReview[],
  workType: TasteWorkType,
  period: TastePeriod = "all",
  now = new Date(),
): TasteReview[] {
  return reviews.filter((review) => review.workType === workType && inPeriod(review, period, now));
}

export function genreNames(reviews: TasteReview[]): string[] {
  const names = new Set<string>();
  for (const review of reviews) {
    for (const genre of review.genres) names.add(genre);
  }
  return [...names].sort((left, right) => left.localeCompare(right));
}

export function genreAxisCounts(reviews: TasteReview[]): GenreAxisCount[] {
  return genreNames(reviews).map((genre) => {
    const rows = reviews.filter((review) => review.genres.includes(genre));
    return {
      genre,
      count: rows.length,
      enjoymentPositive: rows.filter((review) => review.enjoyment === "POSITIVE").length,
      executionPositive: rows.filter((review) => review.execution === "POSITIVE").length,
      ready: rows.length >= GENRE_PATTERN_FLOOR,
    };
  });
}

export function overviewReady(reviews: TasteReview[]): boolean {
  return genreAxisCounts(reviews).some((row) => row.ready);
}

export function importanceCounts(reviews: TasteReview[], dimensions: TasteDimension[]): ImportanceCount[] {
  const rows: ImportanceCount[] = [];
  for (const genre of genreNames(reviews)) {
    const genreReviews = reviews.filter((review) => review.genres.includes(genre));
    for (const dimension of dimensions) {
      const judged = genreReviews
        .map((review) => review.judgments.find((judgment) => judgment.slug === dimension.slug)?.mattered ?? null)
        .filter((value): value is MatteredName => value !== null);
      rows.push({
        genre,
        dimensionSlug: dimension.slug,
        dimensionName: dimension.name,
        answered: judged.length,
        little: judged.filter((value) => value === "A_LITTLE").length,
        quite: judged.filter((value) => value === "QUITE_A_BIT").length,
        lot: judged.filter((value) => value === "MATTERS_A_LOT").length,
      });
    }
  }
  return rows;
}

export function dimensionMatches(
  reviews: TasteReview[],
  dimensionSlug: string,
  level: MatteredName,
  genre = "",
): { rated: TasteReview[]; matching: TasteReview[] } {
  const scoped = genre ? reviews.filter((review) => review.genres.includes(genre)) : reviews;
  const rated = scoped.filter((review) =>
    review.judgments.some((judgment) => judgment.slug === dimensionSlug && judgment.mattered),
  );
  const matching = rated.filter((review) =>
    review.judgments.some((judgment) => judgment.slug === dimensionSlug && judgment.mattered === level),
  );
  return { rated, matching };
}

export function positiveAxisMatches(reviews: TasteReview[], genre: string, axis: "enjoyment" | "execution"): TasteReview[] {
  return reviews.filter((review) => review.genres.includes(genre) && review[axis] === "POSITIVE");
}

export function importanceMatches(
  reviews: TasteReview[],
  genre: string,
  dimensionSlug: string,
  level: MatteredName,
): TasteReview[] {
  return dimensionMatches(reviews, dimensionSlug, level, genre).matching;
}

export function matteredLabel(level: MatteredName): string {
  return MATTERED_LABEL[level];
}

export function matteredFromIndex(index: number): MatteredName {
  return MATTERED_ORDER[index] ?? "MATTERS_A_LOT";
}

export function topPriority(reviews: TasteReview[]): { name: string; slug: string; matching: TasteReview[]; rated: number } | null {
  const tallies = new Map<string, { name: string; matching: TasteReview[]; rated: number }>();
  for (const review of reviews) {
    for (const judgment of review.judgments) {
      if (!judgment.mattered) continue;
      const current = tallies.get(judgment.slug) ?? { name: judgment.name, matching: [], rated: 0 };
      current.rated += 1;
      if (judgment.mattered === "MATTERS_A_LOT") current.matching.push(review);
      tallies.set(judgment.slug, current);
    }
  }
  let best: { name: string; slug: string; matching: TasteReview[]; rated: number } | null = null;
  for (const [slug, row] of tallies) {
    if (!best || row.matching.length > best.matching.length) {
      best = { slug, name: row.name, matching: row.matching, rated: row.rated };
    }
  }
  return best && best.matching.length > 0 ? best : null;
}

export function enjoymentBreakdownGap(reviews: TasteReview[]): { higher: TasteReview[]; paired: TasteReview[] } {
  const paired = reviews.filter((review) => review.judgments.some((judgment) => judgment.family === "ENJOYMENT"));
  const higher = paired.filter((review) => {
    const enjoymentJudgments = review.judgments.filter((judgment) => judgment.family === "ENJOYMENT");
    const positive = enjoymentJudgments.filter((judgment) => judgment.stance === "POSITIVE").length;
    return review.enjoyment === "POSITIVE" && positive * 2 < enjoymentJudgments.length;
  });
  return { higher, paired };
}

export function personalException(reviews: TasteReview[]): TasteReview | null {
  const genres = genreAxisCounts(reviews).filter((row) => row.ready);
  for (const genre of genres) {
    if (genre.enjoymentPositive >= genre.executionPositive) continue;
    const match = reviews.find(
      (review) =>
        review.genres.includes(genre.genre) && review.enjoyment === "POSITIVE" && review.execution === "POSITIVE",
    );
    if (match) return match;
  }
  return reviews.find((review) => review.enjoyment === "POSITIVE" && review.execution === "POSITIVE") ?? null;
}
