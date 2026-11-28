import { prisma } from "../db/client";
import { sendInclusionReceiptEmail, sendInclusionRequestEmail, siteOrigin } from "../mail/send";

export async function notifyPersonalRecord(intakeId: string): Promise<void> {
  const intake = await prisma.intake.findUnique({
    where: { id: intakeId },
    select: {
      id: true,
      draft: true,
      inclusionRequested: true,
      inclusionMailedAt: true,
      rawTitle: true,
      rawPlatform: true,
      rawGenre: true,
      workType: true,
      user: { select: { email: true } },
    },
  });
  if (!intake || intake.draft || !intake.inclusionRequested || intake.inclusionMailedAt || !intake.user?.email) return;

  const origin = siteOrigin();
  const reviewUrl = `${origin}/review/${intake.id}`;
  const accountUrl = `${origin}/dashboard`;
  const receipt = await sendInclusionReceiptEmail({ to: intake.user.email, title: intake.rawTitle, accountUrl });
  const inbox = process.env.FRAME_INBOX_EMAIL?.trim();
  if (inbox) {
    await sendInclusionRequestEmail({
      to: inbox,
      title: intake.rawTitle,
      kind: intake.workType === "MOVIE" ? "Movie" : "Game",
      platform: intake.rawPlatform,
      genre: intake.rawGenre,
      email: intake.user.email,
      reviewUrl,
    });
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`Library request for “${intake.rawTitle}” from ${intake.user.email}. No FRAME_INBOX_EMAIL is set.`);
  }
  if (receipt.sent || receipt.logged) {
    await prisma.intake.update({ where: { id: intake.id }, data: { inclusionMailedAt: new Date() } });
  }
}
