import {
  reviewerDimensionsHref,
  reviewerHighlightsHref,
  reviewerHref,
  reviewerOverviewHref,
} from "@/lib/domain/labels";

const links = [
  { key: "reviews", label: "Reviews", href: reviewerHref },
  { key: "overview", label: "Overview", href: reviewerOverviewHref },
  { key: "dimensions", label: "Dimensions", href: reviewerDimensionsHref },
  { key: "highlights", label: "Highlights", href: reviewerHighlightsHref },
] as const;

export function ReviewerProfileNav({
  slug,
  current,
}: {
  slug: string;
  current: (typeof links)[number]["key"];
}) {
  return (
    <nav className="reviewer-taste-nav" aria-label="Reviewer">
      {links.map((link) => (
        <a key={link.key} href={link.href(slug)} aria-current={current === link.key ? "page" : undefined}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
