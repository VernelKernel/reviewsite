import { CriticReading } from "@/components/evaluations/critic-reading";
import { StanceLine } from "@/components/evaluations/stance-line";
import type { ReviewCardModel } from "@/components/reviews/review-card";
import { reviewHref, reviewerHref } from "@/lib/domain/labels";
import type { AudienceList } from "@/lib/evaluation/experience";
import { formatDate } from "@/lib/works/present";

const AUDIENCE_LISTS: { value: AudienceList; label: string }[] = [
  { value: "all", label: "All" },
  { value: "limited", label: "Limited Completion" },
  { value: "substantial", label: "Substantial to Completion" },
];

const PREVIEW_LIMIT = 3;

export function ReceptionColumns({
  critics,
  audience,
  criticHref,
  audienceHref,
  show = "both",
  audienceList,
}: {
  critics: ReviewCardModel[];
  audience: ReviewCardModel[];
  criticHref: string;
  audienceHref: string;
  show?: "both" | "critics" | "audience";
  audienceList?: { value: AudienceList; onChange: (value: AudienceList) => void };
}) {
  return (
    <section
      id="reviews"
      className={show === "both" ? "reception-columns" : "reception-columns reception-columns-single"}
      aria-label="Reviews"
    >
      {show !== "audience" ? (
        <ReviewColumn
          title="Critics"
          href={criticHref}
          reviews={recent(critics)}
          empty="No outlets have a reading in this view yet."
          kind="critic"
        />
      ) : null}
      {show !== "critics" ? (
        <ReviewColumn
          title="Audience"
          href={audienceHref}
          reviews={recent(audience)}
          empty="No audience evaluations in this view yet."
          kind="audience"
          list={audienceList}
        />
      ) : null}
    </section>
  );
}

function ReviewColumn({
  title,
  href,
  reviews,
  empty,
  kind,
  list,
}: {
  title: string;
  href: string;
  reviews: ReviewCardModel[];
  empty: string;
  kind: "critic" | "audience";
  list?: { value: AudienceList; onChange: (value: AudienceList) => void };
}) {
  const shown = reviews.slice(0, PREVIEW_LIMIT);

  return (
    <div>
      <div className="column-head">
        <h2>{title}</h2>
        <a className="column-more" href={href}>
          View all
        </a>
      </div>
      {list ? (
        <div className="audience-list-filter" role="group" aria-label="Audience reviews">
          {AUDIENCE_LISTS.map((option) => (
            <button
              key={option.value}
              type="button"
              className="chip"
              aria-pressed={list.value === option.value}
              onClick={() => list.onChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
      {shown.length === 0 ? (
        <p className="empty">{empty}</p>
      ) : (
        <div className="excerpt-list">
          {shown.map((review) =>
            kind === "critic" ? (
              <CriticReading key={review.reviewerSlug} review={review} />
            ) : (
              <AudienceExcerpt key={review.reviewerSlug} review={review} />
            ),
          )}
        </div>
      )}
    </div>
  );
}

function AudienceExcerpt({ review }: { review: ReviewCardModel }) {
  const date = formatDate(review.reviewedOn);
  const body = review.review?.body ? excerpt(review.review.body) : null;
  const imported = review.review?.source === "IMPORTED";

  return (
    <article className="excerpt-card">
      <header>
        <a className="reviewer-link" href={reviewerHref(review.reviewerSlug)}>
          {review.reviewerName}
        </a>
        {date ? <time className="meta">{date}</time> : null}
      </header>
      <StanceLine
        items={[
          { label: "Enjoyment", stance: review.enjoyment },
          { label: "Execution", stance: review.execution },
        ]}
      />
      {body ? (
        <p className="excerpt-body">{body}</p>
      ) : (
        <p className="meta">No written review.</p>
      )}
      <footer className="excerpt-foot">
        <a href={reviewHref(review.workType, review.workSlug, review.reviewerSlug)}>Read evaluation</a>
        {review.platform ? <span className="meta">{review.platform}</span> : null}
      </footer>
      {imported ? (
        <p className="provenance">
          Imported{review.review?.importSourceName ? ` from ${review.review.importSourceName}` : ""}. This text was not written on Frame.
        </p>
      ) : null}
    </article>
  );
}

function recent(reviews: ReviewCardModel[]): ReviewCardModel[] {
  return [...reviews].sort((left, right) => (right.reviewedOn?.getTime() ?? 0) - (left.reviewedOn?.getTime() ?? 0));
}

function excerpt(text: string, limit = 220): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit);
  const last = cut.lastIndexOf(" ");
  return `${(last > 80 ? cut.slice(0, last) : cut).trimEnd()}…`;
}
