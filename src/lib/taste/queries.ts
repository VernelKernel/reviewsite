import { prisma } from "@/lib/db/client";
import { reviewHref } from "@/lib/domain/labels";
import { readJudgments } from "@/lib/intake/judgments";
import { workArt } from "@/lib/works/present";
import { isStructuredTasteReview, isTasteStance } from "./eligibility";
import type { TasteDimension, TasteJudgment, TasteReview, TasteWorkType } from "./types";

function asWorkType(value: string): TasteWorkType | null {
  return value === "GAME" || value === "MOVIE" ? value : null;
}

function splitGenres(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export async function tasteDimensions(workType: TasteWorkType): Promise<TasteDimension[]> {
  const rows = await prisma.dimension.findMany({
    where: { appliesTo: { has: workType } },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    family: row.family === "ENJOYMENT" ? "ENJOYMENT" : "WORK",
    sortOrder: row.sortOrder,
  }));
}

export async function loadTasteReviews(input: {
  reviewerId: string;
  reviewerSlug: string;
  userId: string;
  includePrivate: boolean;
}): Promise<TasteReview[]> {
  const dimensions = await prisma.dimension.findMany({
    select: { id: true, slug: true, name: true, family: true },
  });
  const byId = new Map(dimensions.map((row) => [row.id, row]));

  const evaluations = await prisma.evaluation.findMany({
    where: {
      reviewerId: input.reviewerId,
      status: input.includePrivate ? { in: ["PUBLISHED", "DRAFT"] } : "PUBLISHED",
    },
    include: {
      work: {
        include: {
          genres: { include: { genre: true } },
          media: { where: { visibility: "PUBLIC" }, orderBy: { sortOrder: "asc" } },
        },
      },
      judgments: true,
    },
    orderBy: { reviewedOn: "desc" },
  });

  const reviews: TasteReview[] = [];
  for (const evaluation of evaluations) {
    const workType = asWorkType(evaluation.work.workType);
    if (!workType) continue;
    const judgments: TasteJudgment[] = [];
    for (const judgment of evaluation.judgments) {
      const dimension = byId.get(judgment.dimensionId);
      if (!dimension || !isTasteStance(judgment.stance)) continue;
      judgments.push({
        dimensionId: dimension.id,
        slug: dimension.slug,
        name: dimension.name,
        family: dimension.family === "ENJOYMENT" ? "ENJOYMENT" : "WORK",
        stance: judgment.stance,
        mattered: judgment.mattered,
      });
    }
    if (!isStructuredTasteReview({ enjoyment: evaluation.enjoyment, execution: evaluation.execution, judgments })) continue;
    if (!isTasteStance(evaluation.enjoyment) || !isTasteStance(evaluation.execution)) continue;
    const art = workArt(evaluation.work.media);
    reviews.push({
      id: evaluation.id,
      source: "evaluation",
      visibility: evaluation.status === "PUBLISHED" ? "public" : "private",
      workType,
      title: evaluation.work.title,
      workSlug: evaluation.work.slug,
      genres: evaluation.work.genres.map((row) => row.genre.name),
      enjoyment: evaluation.enjoyment,
      execution: evaluation.execution,
      reviewedOn: evaluation.reviewedOn ?? evaluation.updatedAt,
      coverSrc: art.tall?.src ?? art.wide?.src ?? null,
      href:
        evaluation.status === "PUBLISHED"
          ? reviewHref(evaluation.work.workType, evaluation.work.slug, input.reviewerSlug)
          : `/${workType === "GAME" ? "games" : "movies"}/${evaluation.work.slug}/evaluate`,
      judgments,
    });
  }

  if (!input.includePrivate) return reviews;

  const intakes = await prisma.intake.findMany({
    where: { userId: input.userId, draft: false, evaluationId: null },
    orderBy: { updatedAt: "desc" },
  });
  for (const intake of intakes) {
    const workType = asWorkType(intake.workType);
    if (!workType) continue;
    const judgments: TasteJudgment[] = [];
    for (const stored of readJudgments(intake.judgments)) {
      const dimension = byId.get(stored.dimensionId);
      if (!dimension) continue;
      judgments.push({
        dimensionId: dimension.id,
        slug: dimension.slug,
        name: dimension.name,
        family: dimension.family === "ENJOYMENT" ? "ENJOYMENT" : "WORK",
        stance: stored.stance,
        mattered: stored.mattered,
      });
    }
    if (!isStructuredTasteReview({ enjoyment: intake.enjoyment, execution: intake.execution, judgments })) continue;
    if (!isTasteStance(intake.enjoyment) || !isTasteStance(intake.execution)) continue;
    reviews.push({
      id: intake.id,
      source: "intake",
      visibility: "private",
      workType,
      title: intake.rawTitle,
      workSlug: null,
      genres: splitGenres(intake.rawGenre),
      enjoyment: intake.enjoyment,
      execution: intake.execution,
      reviewedOn: intake.updatedAt,
      coverSrc: null,
      href: `/review/${intake.id}`,
      judgments,
    });
  }

  return reviews;
}
