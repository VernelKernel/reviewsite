import {
  genreAxisCounts,
  importanceCounts,
  overviewReady,
  reviewsForCorpus,
} from "@/lib/aggregation/taste";
import { reviewerOverviewHref } from "@/lib/domain/labels";
import { MATTERED_LABEL } from "@/lib/evaluations/mattered";
import { tasteQuery } from "@/lib/taste/context";
import type { TasteDimension, TasteReview, TasteView, TasteWorkType } from "@/lib/taste/types";
import { CoverSlot } from "./cover-slot";
import { DimensionPicker } from "./dimension-picker";

export function OverviewPanel({
  slug,
  reviews,
  dimensions,
  workType,
  view,
  isOwner,
  layout,
  dimensionSlug,
  genre,
  axis,
  level,
}: {
  slug: string;
  reviews: TasteReview[];
  dimensions: TasteDimension[];
  workType: TasteWorkType;
  view: TasteView;
  isOwner: boolean;
  layout: "vertical" | "horizontal";
  dimensionSlug: string;
  genre?: string;
  axis?: string;
  level?: string;
}) {
  const corpus = reviewsForCorpus(reviews, workType);
  const path = reviewerOverviewHref(slug);
  const query = (extra: Record<string, string | undefined>) =>
    `${path}${tasteQuery({ workType, view, isOwner, extra: { layout, dimension: dimensionSlug, ...extra } })}`;
  const genres = genreAxisCounts(corpus);
  const ready = overviewReady(corpus);
  const selectedDimension = dimensions.find((row) => row.slug === dimensionSlug) ?? dimensions[0];
  const importance = importanceCounts(corpus, selectedDimension ? [selectedDimension] : []);
  const ceiling = Math.max(4, Math.ceil(Math.max(0, ...genres.map((row) => row.count)) / 4) * 4);
  const matches =
    genre && axis === "enjoyment"
      ? corpus.filter((review) => review.genres.includes(genre) && review.enjoyment === "POSITIVE")
      : genre && axis === "execution"
        ? corpus.filter((review) => review.genres.includes(genre) && review.execution === "POSITIVE")
        : genre && level
          ? corpus.filter(
              (review) =>
                review.genres.includes(genre) &&
                review.judgments.some((judgment) => judgment.slug === selectedDimension?.slug && judgment.mattered === level),
            )
          : [];

  if (corpus.length === 0) {
    return (
      <section className="taste-panel">
        <h2>Your review history is taking shape</h2>
        <p>No structured {workType === "MOVIE" ? "movie" : "game"} reviews are in this reading yet.</p>
      </section>
    );
  }

  if (!ready) {
    return (
      <section className="taste-panel">
        <h2>Your review history is taking shape</h2>
        <p>
          <a href={`/reviewers/${slug}`}>Browse reviews</a>
        </p>
      </section>
    );
  }

  return (
    <>
      <div className="taste-charts">
        <section className="taste-panel">
          <h2>Enjoyment and execution by genre</h2>
          <div className="chart-layout" role="group" aria-label="Enjoyment and execution chart layout">
            <a href={query({ layout: "vertical" })} aria-current={layout === "vertical" ? "page" : undefined}>
              Vertical
            </a>
            <a href={query({ layout: "horizontal" })} aria-current={layout === "horizontal" ? "page" : undefined}>
              Horizontal
            </a>
          </div>
          <p className="taste-muted">Choose an enjoyment or execution bar to see titles with positive overall impressions.</p>
          {layout === "vertical" ? (
            <>
              <div className="importance-key">
                <span>
                  <i className="swatch positive-0" aria-hidden="true" />
                  <small>Enjoyment</small>
                </span>
                <span>
                  <i className="swatch positive-1" aria-hidden="true" />
                  <small>Execution</small>
                </span>
              </div>
              <figure className="genre-chart">
                <figcaption>Reviews with a positive overall impression</figcaption>
                <div className="genre-plot" style={{ ["--genre-count" as string]: String(genres.length) }}>
                  <div className="genre-ticks" aria-hidden="true">
                    {[4, 3, 2, 1, 0].map((tick) => (
                      <span key={tick}>{(ceiling * tick) / 4}</span>
                    ))}
                  </div>
                  {genres.map((row) => (
                    <div className="genre-group" key={row.genre}>
                      <div className="genre-columns">
                        {row.enjoymentPositive ? (
                          <a
                            className="genre-column positive-0"
                            href={query({ genre: row.genre, axis: "enjoyment" })}
                            style={{ height: `${(row.enjoymentPositive / ceiling) * 100}%` }}
                            aria-label={`${row.genre}, positive enjoyment: ${row.enjoymentPositive} of ${row.count} reviews. View titles.`}
                          />
                        ) : null}
                        {row.executionPositive ? (
                          <a
                            className="genre-column positive-1"
                            href={query({ genre: row.genre, axis: "execution" })}
                            style={{ height: `${(row.executionPositive / ceiling) * 100}%` }}
                            aria-label={`${row.genre}, positive execution: ${row.executionPositive} of ${row.count} reviews. View titles.`}
                          />
                        ) : null}
                      </div>
                      <small>
                        {row.genre}
                        {row.ready ? "" : " · taking shape"}
                      </small>
                    </div>
                  ))}
                </div>
              </figure>
            </>
          ) : (
            <div>
              {genres.map((row) => (
                <section className="genre-bars" key={row.genre}>
                  <strong>
                    {row.genre} · {row.count} reviews
                    {row.ready ? "" : " · taking shape"}
                  </strong>
                  <a className="metric" href={query({ genre: row.genre, axis: "enjoyment" })}>
                    Enjoyment {row.enjoymentPositive}/{row.count}
                    <span className="bar">
                      <i style={{ width: `${row.count ? (row.enjoymentPositive / row.count) * 100 : 0}%` }} />
                    </span>
                  </a>
                  <a className="metric" href={query({ genre: row.genre, axis: "execution" })}>
                    Execution {row.executionPositive}/{row.count}
                    <span className="bar purple">
                      <i style={{ width: `${row.count ? (row.executionPositive / row.count) * 100 : 0}%` }} />
                    </span>
                  </a>
                </section>
              ))}
            </div>
          )}
        </section>

        <section className="taste-panel">
          <h2>What matters to you</h2>
          <DimensionPicker
            action={path}
            name="dimension"
            value={selectedDimension?.slug ?? ""}
            options={dimensions.map((dimension) => ({ value: dimension.slug, label: dimension.name }))}
            hidden={{
              ...(workType === "MOVIE" ? { work: "MOVIE" } : {}),
              ...(isOwner && view === "public" ? { view: "public" } : {}),
              layout,
            }}
          />
          <p className="taste-muted">Choose a segment to see which titles you gave that assessment.</p>
          <div className="importance-key">
            <span>
              <i className="swatch level-0" aria-hidden="true" />
              <small>{MATTERED_LABEL.A_LITTLE}</small>
            </span>
            <span>
              <i className="swatch level-1" aria-hidden="true" />
              <small>{MATTERED_LABEL.QUITE_A_BIT}</small>
            </span>
            <span>
              <i className="swatch level-2" aria-hidden="true" />
              <small>{MATTERED_LABEL.MATTERS_A_LOT}</small>
            </span>
          </div>
          <figure className="genre-chart">
            <figcaption>Reviews with an importance rating</figcaption>
            <div className="genre-plot" style={{ ["--genre-count" as string]: String(genres.length) }}>
              <div className="genre-ticks" aria-hidden="true">
                {[4, 3, 2, 1, 0].map((tick) => (
                  <span key={tick}>{(ceiling * tick) / 4}</span>
                ))}
              </div>
              {genres.map((row) => {
                const counts = importance.find((item) => item.genre === row.genre);
                const answered = counts?.answered ?? 0;
                return (
                  <div className="genre-group" key={row.genre}>
                    <div className="genre-columns">
                      <div className="genre-stack" style={{ height: `${ceiling ? (answered / ceiling) * 100 : 0}%` }}>
                        {counts?.little ? (
                          <a
                            className="genre-segment level-0"
                            href={query({ genre: row.genre, level: "A_LITTLE" })}
                            style={{ flex: counts.little }}
                            aria-label={`${row.genre}, ${selectedDimension?.name}, A little bit: ${counts.little} of ${answered} reviews.`}
                          />
                        ) : null}
                        {counts?.quite ? (
                          <a
                            className="genre-segment level-1"
                            href={query({ genre: row.genre, level: "QUITE_A_BIT" })}
                            style={{ flex: counts.quite }}
                            aria-label={`${row.genre}, ${selectedDimension?.name}, Quite a bit: ${counts.quite} of ${answered} reviews.`}
                          />
                        ) : null}
                        {counts?.lot ? (
                          <a
                            className="genre-segment level-2"
                            href={query({ genre: row.genre, level: "MATTERS_A_LOT" })}
                            style={{ flex: counts.lot }}
                            aria-label={`${row.genre}, ${selectedDimension?.name}, Matters a lot: ${counts.lot} of ${answered} reviews.`}
                          />
                        ) : null}
                      </div>
                    </div>
                    <small>{row.genre}</small>
                  </div>
                );
              })}
            </div>
          </figure>
          <details>
            <summary>How reviews are counted</summary>
            <p className="taste-muted">Each bar uses reviews that specified importance for that dimension. A review can contribute to multiple genres.</p>
          </details>
        </section>
      </div>

      {genre && (axis || level) ? (
        <section className="taste-panel taste-matches">
          <h2>Matching titles</h2>
          <p className="taste-muted">
            {genre}
            {axis ? ` · ${axis === "enjoyment" ? "Enjoyment" : "Execution"} · Positive overall impression` : ""}
            {level ? ` · ${selectedDimension?.name} · ${MATTERED_LABEL[level as keyof typeof MATTERED_LABEL] ?? level}` : ""}
          </p>
          {matches.length === 0 ? (
            <p>No titles match this assessment.</p>
          ) : (
            <ul className="matches">
              {matches.map((review) => (
                <li key={review.id}>
                  <CoverSlot src={review.coverSrc} title={review.title} />
                  <a href={review.href}>{review.title}</a>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </>
  );
}
