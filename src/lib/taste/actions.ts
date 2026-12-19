"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { reviewerSavedHighlightHref } from "@/lib/domain/labels";
import { reviewsForView } from "./eligibility";
import { buildHighlight, isHighlightTemplate, type HighlightChoices } from "./highlights";
import { loadTasteReviews } from "./queries";
import { savedHighlightPayload } from "./share";
import type { TastePeriod, TasteWorkType } from "./types";

export async function shareHighlight(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.profile) redirect("/login");

  const template = String(formData.get("template") ?? "");
  const workType = String(formData.get("workType") ?? "GAME") === "MOVIE" ? "MOVIE" : "GAME";
  const period = String(formData.get("period") ?? "all") === "year" ? "year" : "all";
  if (!isHighlightTemplate(template)) redirect("/dashboard");

  const includePrivate = String(formData.get("includePrivate") ?? "") === "yes";
  const view = String(formData.get("view") ?? "private") === "public" ? "public" : "private";
  const reviews = reviewsForView(
    await loadTasteReviews({
      reviewerId: user.profile.id,
      reviewerSlug: user.profile.slug,
      userId: user.id,
      includePrivate: true,
    }),
    view,
  );

  const choices: HighlightChoices = {
    period: period as TastePeriod,
    headline: String(formData.get("headline") ?? ""),
    includeFinding: String(formData.get("includeFinding") ?? "yes") !== "no",
    pickIds: String(formData.get("pickIds") ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
    topSize: Number(formData.get("topSize") ?? 9) || 9,
    genre: String(formData.get("genre") ?? ""),
  };

  const preview = buildHighlight(template, workType as TasteWorkType, reviews, choices);
  const payload = savedHighlightPayload(preview, includePrivate);
  const card = await prisma.highlightCard.create({
    data: {
      reviewerId: user.profile.id,
      template,
      workType,
      payload,
    },
  });

  revalidatePath(`/reviewers/${user.profile.slug}/highlights`);
  redirect(reviewerSavedHighlightHref(user.profile.slug, card.id));
}
