import type { Metadata } from "next";
import { TitleTriage } from "@/components/admin/title-triage";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";

export const metadata: Metadata = {
  title: "Submitted games",
  description: "Correct a submitted game title and look it up again.",
};

export default async function SubmittedGamesPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return (
      <main className="page shell">
        <p className="kicker">Editor</p>
        <h1>Submitted games</h1>
        <p className="lede">Sign in with an editor account to match submitted games to the library.</p>
      </main>
    );
  }

  const intakes = await prisma.intake.findMany({
    where: { workType: "GAME", draft: false, evaluationId: null, user: { emailVerified: { not: null } } },
    orderBy: [{ inclusionRequested: "desc" }, { createdAt: "asc" }],
    take: 100,
    select: {
      id: true,
      rawTitle: true,
      rawPlatform: true,
      matchNote: true,
      inclusionRequested: true,
      user: { select: { email: true, profile: { select: { displayName: true } } } },
    },
  });
  const games = intakes.map((intake) => ({
    id: intake.id,
    title: intake.rawTitle,
    platform: intake.rawPlatform,
    reviewer: intake.user?.profile?.displayName || intake.user?.email || "Reviewer",
    requested: intake.inclusionRequested,
    note: intake.matchNote,
  }));

  return (
    <main className="page shell">
      <p className="kicker">Editor</p>
      <h1>Submitted games</h1>
      <p className="lede">
        An exact title on the platform the reviewer played is added when they publish. PC reviews can match Steam. These are the reviews that still need a corrected title. Look up again after the edit.
      </p>
      {games.length === 0 ? <p className="empty">No submitted games are waiting.</p> : <TitleTriage games={games} />}
    </main>
  );
}
