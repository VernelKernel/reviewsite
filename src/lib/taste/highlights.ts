import {
  currentYear,
  enjoymentBreakdownGap,
  genreAxisCounts,
  personalException,
  reviewsForCorpus,
  topPriority,
} from "@/lib/aggregation/taste";
import type { TastePeriod, TasteReview, TasteWorkType } from "./types";

export const HIGHLIGHT_TEMPLATES = [
  "profile",
  "year",
  "gap",
  "spotlight",
  "top",
  "matters",
  "axes",
  "exception",
  "time",
] as const;

export type HighlightTemplate = (typeof HIGHLIGHT_TEMPLATES)[number];

export const FEATURED_HIGHLIGHTS: HighlightTemplate[] = ["year", "axes", "top"];

export function isHighlightTemplate(value: string): value is HighlightTemplate {
  return (HIGHLIGHT_TEMPLATES as readonly string[]).includes(value);
}

export function highlightName(template: HighlightTemplate, workType: TasteWorkType): string {
  const noun = workType === "MOVIE" ? "Movies" : "Games";
  const names: Record<HighlightTemplate, string> = {
    profile: "Top Priority",
    year: "Year in Review",
    gap: "Impression–Breakdown Gap",
    spotlight: workType === "MOVIE" ? "Movie Spotlight" : "Game Spotlight",
    top: `My Top ${noun}`,
    matters: "What Mattered Most",
    axes: "Enjoyment vs. Execution",
    exception: "Personal Exception",
    time: "Priorities Over Time",
  };
  return names[template];
}

export type HighlightTitle = {
  id: string;
  title: string;
  href: string;
  coverSrc: string | null;
  visibility: "public" | "private";
};

export type HighlightPayload = {
  template: HighlightTemplate;
  workType: TasteWorkType;
  period: TastePeriod;
  headline: string;
  includeFinding: boolean;
  finding: string;
  stat: string | null;
  statSuffix: string | null;
  body: string;
  titles: HighlightTitle[];
  enjoymentPositive: number | null;
  executionPositive: number | null;
  genreCount: number | null;
  periodLabel: string;
  foot: string;
};

export type HighlightChoices = {
  period: TastePeriod;
  headline: string;
  includeFinding: boolean;
  pickIds: string[];
  topSize: number;
  genre: string;
};

function titleOf(review: TasteReview): HighlightTitle {
  return {
    id: review.id,
    title: review.title,
    href: review.href,
    coverSrc: review.coverSrc,
    visibility: review.visibility,
  };
}

function pickReviews(reviews: TasteReview[], ids: string[], count: number): TasteReview[] {
  const byId = new Map(reviews.map((review) => [review.id, review]));
  const chosen = ids.map((id) => byId.get(id)).filter((review): review is TasteReview => Boolean(review));
  const rest = reviews.filter((review) => !chosen.some((row) => row.id === review.id));
  return [...chosen, ...rest].slice(0, count);
}

export function defaultHeadline(template: HighlightTemplate, workType: TasteWorkType, reviews: TasteReview[]): string {
  const noun = workType === "MOVIE" ? "movies" : "games";
  if (template === "profile") {
    const priority = topPriority(reviews);
    return priority ? `I'm here for ${priority.name.toLowerCase()}.` : "A priority is still taking shape.";
  }
  if (template === "year") return `${noun[0].toUpperCase()}${noun.slice(1)} reviewed`;
  if (template === "gap") return "The headline and the breakdown do not always agree.";
  if (template === "spotlight") return workType === "MOVIE" ? "The movie that stayed with me." : "The game that stayed with me.";
  if (template === "top") return `My Top ${Math.min(9, Math.max(3, reviews.length))} ${workType === "MOVIE" ? "Movies" : "Games"}`;
  if (template === "matters") return "What mattered most in these reviews.";
  if (template === "axes") return "How enjoyment and execution landed.";
  if (template === "exception") return "One title broke the pattern.";
  return "How a priority changed over time.";
}

export function buildHighlight(
  template: HighlightTemplate,
  workType: TasteWorkType,
  allReviews: TasteReview[],
  choices: HighlightChoices,
  now = new Date(),
): HighlightPayload {
  const periodReviews = reviewsForCorpus(allReviews, workType, template === "time" ? "all" : choices.period, now);
  const year = currentYear(now);
  const periodLabel = template === "time" ? `Before ${year} vs. ${year}` : choices.period === "year" ? String(year) : "All time";
  const headline = choices.headline.trim() || defaultHeadline(template, workType, periodReviews);
  const noun = workType === "MOVIE" ? "movie" : "game";
  const nouns = workType === "MOVIE" ? "movies" : "games";

  let stat: string | null = null;
  let statSuffix: string | null = null;
  let body = "";
  let finding = "";
  let titles: HighlightTitle[] = [];
  let enjoymentPositive: number | null = null;
  let executionPositive: number | null = null;
  let genreCount: number | null = null;

  if (template === "profile") {
    const priority = topPriority(periodReviews);
    stat = priority ? String(priority.matching.length) : "0";
    statSuffix = priority ? `of ${priority.rated}` : null;
    body = priority
      ? `${priority.name} was marked "Matters a lot" in these reviews.`
      : "No importance ratings yet.";
    finding = priority ? `${nouns[0].toUpperCase()}${nouns.slice(1)} where ${priority.name.toLowerCase()} mattered a lot` : "";
    titles = (priority?.matching ?? []).map(titleOf);
  } else if (template === "year") {
    const yearReviews = reviewsForCorpus(allReviews, workType, "year", now);
    stat = String(yearReviews.length);
    body = `${yearReviews.length} ${yearReviews.length === 1 ? noun : nouns} reviewed.`;
    finding = choices.period === "year" ? `A year of ${noun} reviews.` : `${nouns[0].toUpperCase()}${nouns.slice(1)} reviewed.`;
  } else if (template === "gap") {
    const gap = enjoymentBreakdownGap(periodReviews);
    stat = String(gap.higher.length);
    statSuffix = `of ${gap.paired.length}`;
    body = `Overall enjoyment was more positive than the enjoyment breakdown in these reviews.`;
    finding = "The titles behind that gap.";
    titles = gap.higher.slice(0, 3).map(titleOf);
  } else if (template === "spotlight") {
    const picked = pickReviews(periodReviews, choices.pickIds, 1)[0];
    body = picked ? picked.title : `No ${noun} reviews yet.`;
    finding = picked?.genres[0] ?? "";
    titles = picked ? [titleOf(picked)] : [];
  } else if (template === "top") {
    const size = Math.min(Math.max(choices.topSize, 3), Math.min(30, Math.max(periodReviews.length, 3)));
    const picked = pickReviews(periodReviews, choices.pickIds, Math.min(size, periodReviews.length));
    body = `My picks from the ${nouns} I reviewed.`;
    finding = body;
    titles = picked.map(titleOf);
  } else if (template === "matters") {
    const genre = choices.genre || genreAxisCounts(periodReviews)[0]?.genre || "";
    const priority = topPriority(periodReviews.filter((review) => !genre || review.genres.includes(genre)));
    stat = priority ? String(priority.matching.length) : "0";
    statSuffix = priority ? `of ${priority.rated}` : null;
    body = priority
      ? `${priority.name} was marked "Matters a lot" in these ${genre || ""} reviews.`.replace("  ", " ")
      : "No importance ratings for this selection yet.";
    finding = genre && priority ? `${genre} titles where ${priority.name.toLowerCase()} mattered a lot` : "";
    titles = (priority?.matching ?? []).map(titleOf);
  } else if (template === "axes") {
    const genre = choices.genre || genreAxisCounts(periodReviews).find((row) => row.ready)?.genre || genreAxisCounts(periodReviews)[0]?.genre || "";
    const rows = periodReviews.filter((review) => !genre || review.genres.includes(genre));
    enjoymentPositive = rows.filter((review) => review.enjoyment === "POSITIVE").length;
    executionPositive = rows.filter((review) => review.execution === "POSITIVE").length;
    genreCount = rows.length;
    body = genre ? `Positive overall impressions for ${genre.toLowerCase()}.` : "Positive overall impressions.";
    finding = body;
  } else if (template === "exception") {
    const match = personalException(periodReviews);
    body = match ? "Positive overall enjoyment and execution." : "No exception stands out yet.";
    finding = body;
    titles = match ? [titleOf(match)] : [];
  } else {
    const yearReviews = reviewsForCorpus(allReviews, workType, "year", now);
    const earlier = allReviews.filter((review) => review.workType === workType && new Date(review.reviewedOn).getFullYear() < year);
    const current = topPriority(yearReviews);
    const previous = topPriority(earlier);
    stat = current ? String(current.matching.length) : "0";
    statSuffix = current ? `of ${current.rated}` : null;
    body = current
      ? `${current.name} was marked "Matters a lot" in these ${year} reviews, compared with ${previous?.matching.length ?? 0} of ${previous?.rated ?? 0} before ${year}.`
      : `No importance ratings for ${year} yet.`;
    finding = current ? `${year} titles where ${current.name.toLowerCase()} mattered a lot` : "";
    titles = (current?.matching ?? []).map(titleOf);
  }

  return {
    template,
    workType,
    period: choices.period,
    headline,
    includeFinding: choices.includeFinding,
    finding,
    stat,
    statSuffix,
    body,
    titles,
    enjoymentPositive,
    executionPositive,
    genreCount,
    periodLabel,
    foot: `${periodReviews.length} ${periodReviews.length === 1 ? noun : nouns} reviews`,
  };
}

export function publicHighlightPayload(payload: HighlightPayload): HighlightPayload {
  return {
    ...payload,
    titles: payload.titles.filter((title) => title.visibility === "public"),
  };
}

export function highlightIncludesPrivate(payload: HighlightPayload): boolean {
  return payload.titles.some((title) => title.visibility === "private");
}
