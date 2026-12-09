"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "../auth/session";
import { prisma } from "../db/client";
import { workHref } from "../domain/labels";
import { normalizeTitle } from "../intake/normalize";
import { resolveIntake } from "../intake/resolve";

const TITLE_MAX = 140;

export type TitleLookupState = { error?: string; message?: string } | null;

async function requireEditor() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) return null;
  return user;
}

export async function rerunGameLookup(_previous: TitleLookupState, formData: FormData): Promise<TitleLookupState> {
  if (!(await requireEditor())) return { error: "Editors only." };
  const intakeId = String(formData.get("intakeId") ?? "").trim();
  const rawTitle = String(formData.get("title") ?? "").trim();
  if (rawTitle.length < 2 || rawTitle.length > TITLE_MAX) return { error: "Enter the title of the game." };
  const normalizedTitle = normalizeTitle(rawTitle);
  if (normalizedTitle.length < 2) return { error: "Enter the title of the game." };

  const intake = await prisma.intake.findUnique({
    where: { id: intakeId },
    select: {
      id: true,
      workType: true,
      draft: true,
      evaluationId: true,
      normalizedTitle: true,
      user: { select: { emailVerified: true } },
    },
  });
  if (!intake || intake.workType !== "GAME" || intake.draft || intake.evaluationId) {
    return { error: "This review is not waiting on a game." };
  }
  if (!intake.user?.emailVerified) return { error: "This reviewer has not verified their email." };

  const titles = [...new Set([intake.normalizedTitle, normalizedTitle])];
  await prisma.igdbLookupCache.deleteMany({ where: { normalizedTitle: { in: titles } } });
  await prisma.steamLookupCache.deleteMany({ where: { normalizedTitle: { in: titles } } });
  await prisma.intake.update({
    where: { id: intake.id },
    data: { rawTitle, normalizedTitle, matchStatus: "PENDING", matchNote: "An editor asked for another lookup." },
  });

  await resolveIntake(intake.id);

  const matched = await prisma.intake.findUnique({
    where: { id: intake.id },
    select: {
      matchStatus: true,
      matchNote: true,
      work: { select: { id: true, title: true, slug: true, workType: true, status: true } },
    },
  });
  if (matched?.matchStatus === "MATCHED" && matched.work) {
    if (matched.work.status === "ARCHIVED") {
      return { error: `Matched to ${matched.work.title}, which is archived.` };
    }
    if (matched.work.status === "UNLISTED" || matched.work.status === "DRAFT") {
      await prisma.work.update({ where: { id: matched.work.id }, data: { status: "PUBLISHED" } });
    }
    revalidatePath("/admin/titles");
    revalidatePath("/dashboard");
    revalidatePath("/games");
    revalidatePath(workHref(matched.work.workType, matched.work.slug));
    return { message: `Matched to ${matched.work.title}. The game is in the library.` };
  }

  revalidatePath("/admin/titles");
  return { error: matched?.matchNote || "No catalog title matched." };
}
