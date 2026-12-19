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

export function workNoun(workType: TasteWorkType, count: number, capitalized = false): string {
  const singular = workType === "MOVIE" ? "movie" : "game";
  const plural = workType === "MOVIE" ? "movies" : "games";
  const word = count === 1 ? singular : plural;
  return capitalized ? `${word[0].toUpperCase()}${word.slice(1)}` : word;
}

export function reviewNoun(count: number): string {
  return count === 1 ? "review" : "reviews";
}

export function topHeadline(count: number, workType: TasteWorkType): string {
  const singular = workType === "MOVIE" ? "Movie" : "Game";
  const plural = workType === "MOVIE" ? "Movies" : "Games";
  if (count <= 0) return `My Top ${plural}`;
  if (count === 1) return `My Top ${singular}`;
  return `My Top ${count} ${plural}`;
}

export function yearSupportingCopy(period: TastePeriod, workType: TasteWorkType): string {
  if (period !== "year") return "Your complete review history.";
  return workType === "MOVIE" ? "Your movie year in review." : "Your gaming year in review.";
}

export function axesSupportingCopy(count: number, workType: TasteWorkType, genre: string): string {
  if (genre) return `A closer look at my ${genre} reviews.`;
  if (count <= 0) return `No ${workType === "MOVIE" ? "movie" : "game"} reviews yet.`;
  return `A look at how I rated ${count} ${workNoun(workType, count)}.`;
}

export function highlightName(template: HighlightTemplate, workType: TasteWorkType, period: TastePeriod = "all"): string {
  const noun = workType === "MOVIE" ? "Movies" : "Games";
  const names: Record<HighlightTemplate, string> = {
    profile: "Top Priority",
    year: period === "year" ? "Year in Review" : "Review History",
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
  genre: string;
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
  if (template === "profile") {
    const priority = topPriority(reviews);
    return priority ? `I'm here for ${priority.name.toLowerCase()}.` : "A priority is still taking shape.";
  }
  if (template === "year") return `${workNoun(workType, reviews.length, true)} reviewed`;
  if (template === "gap") return "The headline and the breakdown do not always agree.";
  if (template === "spotlight") return workType === "MOVIE" ? "The movie that stayed with me." : "The game that stayed with me.";
  if (template === "top") return topHeadline(reviews.length, workType);
  if (template === "matters") return "What mattered most in these reviews.";
  if (template === "axes") return "What I enjoyed.\nWhat impressed me.";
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
  let genre = "";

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
    stat = String(periodReviews.length);
    body = periodReviews.length ? yearSupportingCopy(choices.period, workType) : `No ${noun} reviews yet.`;
    finding = body;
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
    genre = choices.genre || genreAxisCounts(periodReviews)[0]?.genre || "";
    const priority = topPriority(periodReviews.filter((review) => !genre || review.genres.includes(genre)));
    stat = priority ? String(priority.matching.length) : "0";
    statSuffix = priority ? `of ${priority.rated}` : null;
    body = priority
      ? `${priority.name} was marked "Matters a lot" in these ${genre || ""} reviews.`.replace("  ", " ")
      : "No importance ratings for this selection yet.";
    finding = genre && priority ? `${genre} titles where ${priority.name.toLowerCase()} mattered a lot` : "";
    titles = (priority?.matching ?? []).map(titleOf);
  } else if (template === "axes") {
    genre = choices.genre.trim();
    const rows = periodReviews.filter((review) => !genre || review.genres.includes(genre));
    enjoymentPositive = rows.filter((review) => review.enjoyment === "POSITIVE").length;
    executionPositive = rows.filter((review) => review.execution === "POSITIVE").length;
    genreCount = rows.length;
    body = axesSupportingCopy(rows.length, workType, genre);
    finding = "";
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

  const headline =
    choices.headline.trim() ||
    (template === "top" ? topHeadline(titles.length, workType) : defaultHeadline(template, workType, periodReviews));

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
    foot: `${periodReviews.length} ${workNoun(workType, periodReviews.length)} ${reviewNoun(periodReviews.length)}`,
    genre,
  };
}

export function publicHighlightPayload(payload: HighlightPayload): HighlightPayload {
  const titles = payload.titles.filter((title) => title.visibility === "public");
  if (payload.template !== "top") return { ...payload, titles };
  const generated = topHeadline(payload.titles.length, payload.workType);
  return {
    ...payload,
    titles,
    headline: payload.headline === generated ? topHeadline(titles.length, payload.workType) : payload.headline,
  };
}

export function highlightIncludesPrivate(payload: HighlightPayload): boolean {
  return payload.titles.some((title) => title.visibility === "private");
}
