import type { MatteredName } from "@/lib/evaluations/mattered";

export type TasteWorkType = "GAME" | "MOVIE";
export type TasteStance = "POSITIVE" | "MIXED" | "NEGATIVE";
export type TasteView = "public" | "private";
export type TastePeriod = "all" | "year";

export type TasteJudgment = {
  dimensionId: string;
  slug: string;
  name: string;
  family: "WORK" | "ENJOYMENT";
  stance: TasteStance;
  mattered: MatteredName | null;
};

export type TasteReview = {
  id: string;
  source: "evaluation" | "intake";
  visibility: "public" | "private";
  workType: TasteWorkType;
  title: string;
  workSlug: string | null;
  genres: string[];
  enjoyment: TasteStance;
  execution: TasteStance;
  reviewedOn: Date | string;
  coverSrc: string | null;
  href: string;
  judgments: TasteJudgment[];
};

export type TasteDimension = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  family: "WORK" | "ENJOYMENT";
  sortOrder: number;
};

export const GENRE_PATTERN_FLOOR = 3;

export const MATTERED_ORDER: MatteredName[] = ["A_LITTLE", "QUITE_A_BIT", "MATTERS_A_LOT"];
