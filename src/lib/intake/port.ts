import { ensureReviewerProfile, getCurrentUser } from "../auth/session";
import { prisma } from "../db/client";
import { reviewHref } from "../domain/labels";
import { DomainError } from "../domain/relations";
import { flattenSections, foldSections, readStoredSections } from "../reviews/sections";
import { readJudgments } from "./judgments";

export async function portPersonalReview(intakeId: string, workId: string): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new DomainError("Sign in to move this review.");
  const intake = await prisma.intake.findFirst({
    where: { id: intakeId, userId: user.id },
  });
  if (!intake) throw new DomainError("This review could not be found.");
  if (intake.draft) throw new DomainError("Publish the review before moving it onto a library title.");
  if (intake.evaluationId) throw new DomainError("This review is already part of a library title.");
  if (!intake.enjoyment || !intake.execution) throw new DomainError("Finish enjoyment and execution before moving this review.");

  const work = await prisma.work.findUnique({
    where: { id: workId },
    select: { id: true, title: true, slug: true, workType: true, status: true },
  });
  if (!work || work.status !== "PUBLISHED" || work.workType !== intake.workType) {
    throw new DomainError("Choose a title from the library.");
  }

  const reviewer = user.profile ?? (await ensureReviewerProfile(user.id, reviewerName(user.email)));
  const dimensions = await prisma.dimension.findMany({
    where: { appliesTo: { has: work.workType } },
    select: { id: true },
  });
  const allowed = new Set(dimensions.map((dimension) => dimension.id));
  const judgments = readJudgments(intake.judgments).filter((judgment) => allowed.has(judgment.dimensionId));
  const sections = foldSections(readStoredSections(intake.reviewSections), allowed);
  const body = (sections.length > 0 ? flattenSections(sections) : intake.reviewBody?.trim()) || "";

  await prisma.$transaction(async (tx) => {
    const existing = await tx.evaluation.findUnique({
      where: { reviewerId_workId: { reviewerId: reviewer.id, workId: work.id } },
      select: { id: true },
    });
    if (existing) throw new DomainError("You already have a review of that title.");

    const saved = await tx.evaluation.create({
      data: {
        workId: work.id,
        reviewerId: reviewer.id,
        status: "PUBLISHED",
        enjoyment: intake.enjoyment!,
        execution: intake.execution!,
        completion: intake.completion,
        playtime: intake.playtime,
        ownership: intake.ownership,
        platformId: null,
        reviewedOn: new Date(),
      },
      select: { id: true },
    });

    if (judgments.length > 0) {
      await tx.evaluationJudgment.createMany({
        data: judgments.map((judgment) => ({
          evaluationId: saved.id,
          dimensionId: judgment.dimensionId,
          stance: judgment.stance,
          mattered: judgment.mattered,
        })),
      });
    }

    if (body) {
      const review = await tx.review.create({
        data: { evaluationId: saved.id, body, source: "INTERNAL" },
        select: { id: true },
      });
      if (sections.length > 0) {
        await tx.reviewSection.createMany({
          data: sections.map((section, index) => ({
            reviewId: review.id,
            dimensionId: section.dimensionId,
            body: section.body,
            sortOrder: index,
          })),
        });
      }
    }

    await tx.intake.update({
      where: { id: intake.id },
      data: {
        matchStatus: "MATCHED",
        matchNote: `Moved onto ${work.title}.`,
        workId: work.id,
        evaluationId: saved.id,
      },
    });
  });

  return reviewHref(work.workType, work.slug, reviewer.slug);
}

function reviewerName(email: string): string {
  const local = email.split("@")[0]?.replace(/[^a-zA-Z0-9]+/g, " ").trim() ?? "";
  return local.length >= 2 ? local.slice(0, 48) : "Reviewer";
}
