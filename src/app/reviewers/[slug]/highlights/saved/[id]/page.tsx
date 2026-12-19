import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HighlightPoster } from "@/components/taste/highlight-poster";
import { ReviewerProfileNav } from "@/components/taste/profile-nav";
import { prisma } from "@/lib/db/client";
import { reviewerSavedHighlightHref } from "@/lib/domain/labels";
import type { HighlightPayload } from "@/lib/taste/highlights";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}): Promise<Metadata> {
  const { slug, id } = await params;
  return { title: "Highlight", alternates: { canonical: reviewerSavedHighlightHref(slug, id) } };
}

export default async function SavedHighlightPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const reviewer = await prisma.reviewerProfile.findUnique({ where: { slug }, select: { id: true, slug: true, displayName: true } });
  if (!reviewer) notFound();
  const card = await prisma.highlightCard.findFirst({ where: { id, reviewerId: reviewer.id } });
  if (!card) notFound();
  const payload = card.payload as HighlightPayload;

  return (
    <main className="page shell reviewer-taste">
      <p className="taste-muted">{reviewer.displayName}</p>
      <ReviewerProfileNav slug={reviewer.slug} current="highlights" />
      <h1>{payload.headline}</h1>
      <figure className="snapshot-preview">
        <HighlightPoster payload={payload} />
        <figcaption>Shared Highlight</figcaption>
      </figure>
    </main>
  );
}
