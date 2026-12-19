import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { HighlightWorkshop } from "@/components/taste/highlight-workshop";
import { TasteShell } from "@/components/taste/taste-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { reviewerHighlightHref, reviewerHighlightsHref } from "@/lib/domain/labels";
import { loadTasteContext, tasteQuery, type TasteSearch } from "@/lib/taste/context";
import { highlightName, isHighlightTemplate } from "@/lib/taste/highlights";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; template: string }>;
}): Promise<Metadata> {
  const { template } = await params;
  return { title: template };
}

export default async function ReviewerHighlightWorkshopPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; template: string }>;
  searchParams: Promise<TasteSearch>;
}) {
  const { slug, template } = await params;
  if (template === "saved") notFound();
  if (!isHighlightTemplate(template)) notFound();
  const search = await searchParams;
  const context = await loadTasteContext(slug, search);
  const user = await getCurrentUser();
  const period = search.period === "year" ? "year" : "all";
  const expanded = search.all === "1";
  const galleryExtra = {
    period: period === "year" ? "year" : undefined,
    all: expanded ? "1" : undefined,
  };
  if (!context.isOwner) {
    redirect(
      `${reviewerHighlightsHref(slug)}${tasteQuery({
        workType: context.workType,
        view: "public",
        isOwner: false,
        extra: { ...galleryExtra, card: template },
      })}`,
    );
  }
  if (!user) redirect("/login");

  return (
    <TasteShell
      slug={context.reviewer.slug}
      displayName={context.reviewer.displayName}
      current="highlights"
      path={reviewerHighlightHref(context.reviewer.slug, template)}
      workType={context.workType}
      view={context.view}
      isOwner={context.isOwner}
      extra={galleryExtra}
    >
      <p>
        <a
          href={`${reviewerHighlightsHref(context.reviewer.slug)}${tasteQuery({
            workType: context.workType,
            view: context.view,
            isOwner: context.isOwner,
            extra: galleryExtra,
          })}`}
        >
          Back to cards
        </a>
      </p>
      <h1>{highlightName(template, context.workType, period)}</h1>
      <HighlightWorkshop
        template={template}
        workType={context.workType}
        view={context.view}
        reviews={context.reviews}
        initialPeriod={period}
      />
    </TasteShell>
  );
}
