export const stanceLabel: Record<string, string> = {
  POSITIVE: "Positive",
  MIXED: "Mixed",
  NEGATIVE: "Negative",
};

export const completionLabel: Record<string, string> = {
  NOT_PLAYED: "Not Played",
  JUST_STARTED: "Just started",
  EARLY: "Limited Amount",
  DECENT_AMOUNT: "Decent Amount",
  SUBSTANTIAL: "Substantial Amount",
  COMPLETED: "Completed",
  ENDGAME: "Endgame",
  POST_GAME: "Post-game",
  ABANDONED: "Abandoned",
  UNKNOWN: "Completion unknown",
};

export const playtimeLabel: Record<string, string> = {
  LESS_THAN_ONE_HOUR: "Under an hour",
  ONE_TO_FIVE_HOURS: "1–5 hours",
  FIVE_TO_TEN_HOURS: "5–10 hours",
  TEN_TO_TWENTY_HOURS: "10–20 hours",
  TWENTY_TO_FIFTY_HOURS: "20–50 hours",
  FIFTY_PLUS_HOURS: "50+ hours",
  UNKNOWN: "Playtime unknown",
};

export const ownershipLabel: Record<string, string> = {
  OWNED: "Owned",
  GIFTED: "Gifted",
  SUBSCRIPTION: "Subscription",
  BORROWED: "Borrowed",
  REVIEW_COPY: "Review copy",
  FREE: "Free",
  DEMO: "Demo",
  OTHER: "Other access",
};

export const workTypeLabel: Record<string, string> = {
  GAME: "Game",
  MOVIE: "Movie",
  TV_SERIES: "Series",
  BOOK: "Book",
  ALBUM: "Album",
  OTHER: "Work",
};

export const workTypePath: Record<string, string> = {
  GAME: "games",
  MOVIE: "movies",
  TV_SERIES: "series",
  BOOK: "books",
  ALBUM: "albums",
  OTHER: "works",
};

export function workHref(workType: string, slug: string): string {
  return `/${workTypePath[workType] ?? "works"}/${slug}`;
}

export function genreCatalogHref(workType: string, genreSlug: string): string {
  const catalog = `/${workTypePath[workType] ?? "works"}`;
  if (workType === "GAME") return `${catalog}?genre=${genreSlug}`;
  return catalog;
}

export function evaluateHref(workType: string, slug: string): string {
  return `${workHref(workType, slug)}/evaluate`;
}

export function criticsHref(workType: string, slug: string): string {
  return `${workHref(workType, slug)}/critics`;
}

export function audienceHref(workType: string, slug: string): string {
  return `${workHref(workType, slug)}/audience`;
}

export function detailsHref(workType: string, slug: string): string {
  return `${workHref(workType, slug)}/details`;
}

export function reviewHref(workType: string, workSlug: string, reviewerSlug: string): string {
  return `${workHref(workType, workSlug)}/reviews/${reviewerSlug}`;
}

export function reviewerHref(slug: string): string {
  return `/reviewers/${slug}`;
}

export function reviewerCompareHref(slug: string): string {
  return `/reviewers/${slug}/compare`;
}

export function reviewerOverviewHref(slug: string): string {
  return `/reviewers/${slug}/overview`;
}

export function reviewerDimensionsHref(slug: string): string {
  return `/reviewers/${slug}/dimensions`;
}

export function reviewerDimensionHref(slug: string, dimension: string): string {
  return `/reviewers/${slug}/dimensions/${dimension}`;
}

export function reviewerHighlightsHref(slug: string): string {
  return `/reviewers/${slug}/highlights`;
}

export function reviewerHighlightHref(slug: string, template: string): string {
  return `/reviewers/${slug}/highlights/${template}`;
}

export function reviewerSavedHighlightHref(slug: string, id: string): string {
  return `/reviewers/${slug}/highlights/saved/${id}`;
}

export function stanceClass(stance: string): string {
  if (stance === "POSITIVE") return "stance stance-positive";
  if (stance === "NEGATIVE") return "stance stance-negative";
  return "stance stance-mixed";
}
