import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FollowReviewerButton } from "@/components/comparison/follow-reviewer-button";
import { ProfileReviewDiamonds } from "@/components/reviews/profile-review-diamonds";
import { ReviewerProfileNav } from "@/components/taste/profile-nav";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { reviewHref, reviewerCompareHref, workHref } from "@/lib/domain/labels";
import type { RadarAxis, StanceName } from "@/lib/evaluations/radar";
import { getReviewer } from "@/lib/works/queries";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const reviewer = await getReviewer(slug);
  if (!reviewer) return { title: "Reviewer" };
  return {
    title: reviewer.displayName,
    description: reviewer.bio ?? `Evaluations by ${reviewer.displayName}.`,
    alternates: { canonical: `/reviewers/${reviewer.slug}` },
  };
}

const STEAM_PROFILE_BIO = /^Reviews imported from their Steam profile:\s+(https:\/\/steamcommunity\.com\/profiles\/\d+\/?)\s*$/;

function steamProfileFromBio(bio: string | null): string | null {
  if (!bio) return null;
  return bio.match(STEAM_PROFILE_BIO)?.[1] ?? null;
}

function reviewExcerpt(body: string, limit = 308): string {
  if (body.length <= limit) return body;
  const cut = body.slice(0, limit);
  if (/\s/.test(body[limit] ?? "")) return `${cut.trimEnd()}...`;
  const lastBreak = cut.search(/\s\S*$/);
  if (lastBreak <= 0) return "...";
  return `${cut.slice(0, lastBreak).trimEnd()}...`;
}

export default async function ReviewerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const reviewer = await getReviewer(slug);
  if (!reviewer) notFound();
  const viewer = await getCurrentUser();
  const isSelf = viewer?.profile?.id === reviewer.id;
  const following = viewer && !isSelf
    ? Boolean(
        await prisma.followedReviewer.findUnique({
          where: { userId_reviewerId: { userId: viewer.id, reviewerId: reviewer.id } },
        }),
      )
    : false;
  const steamProfile = steamProfileFromBio(reviewer.bio);
  const bio = steamProfile ? null : reviewer.bio;

  return (
    <main className="page shell">
      <p className="kicker">Reviewer</p>
      <h1>{reviewer.displayName}</h1>
      <div className="reviewer-taste">
        <ReviewerProfileNav slug={reviewer.slug} current="reviews" />
      </div>
      {viewer && !isSelf ? (
        <div className="hero-actions">
          <FollowReviewerButton reviewerId={reviewer.id} following={following} />
          {following ? (
            <a className="btn btn-secondary" href={reviewerCompareHref(reviewer.slug)}>
              Compare evaluations
            </a>
          ) : null}
        </div>
      ) : null}
      {!viewer ? (
        <p className="meta" style={{ marginTop: "1rem" }}>
          <a href="/login">Sign in</a> to follow this reviewer.
        </p>
      ) : null}
      {bio ? (
        <p className="meta" style={{ marginTop: "1rem" }}>
          {bio}
        </p>
      ) : null}
      <p className="sample-note" style={{ marginTop: "1rem" }}>
        {reviewer.evaluations.length} published {reviewer.evaluations.length === 1 ? "evaluation" : "evaluations"}.
      </p>
      <div className="profile-list reviewer-evaluations" style={{ marginTop: "2rem" }}>
        {reviewer.evaluations.map((evaluation) => {
          const judged = evaluation.judgments
            .slice()
            .sort((left, right) => left.dimension.sortOrder - right.dimension.sortOrder || left.dimension.name.localeCompare(right.dimension.name));
          const executionAxes: RadarAxis[] = judged
            .filter((judgment) => judgment.dimension.family !== "ENJOYMENT")
            .map((judgment) => ({ name: judgment.dimension.name, stance: judgment.stance as StanceName, mattered: judgment.mattered }));
          const enjoymentAxes: RadarAxis[] = judged
            .filter((judgment) => judgment.dimension.family === "ENJOYMENT")
            .map((judgment) => ({ name: judgment.dimension.name, stance: judgment.stance as StanceName, mattered: judgment.mattered }));
          return (
            <article className="review-card" key={evaluation.id}>
              <ProfileReviewDiamonds
                execution={evaluation.execution as StanceName | null}
                enjoyment={evaluation.enjoyment as StanceName | null}
                executionAxes={executionAxes}
                enjoymentAxes={enjoymentAxes}
              />
              <div className="reviewer-evaluation-copy">
                <header>
                  <a className="reviewer-link" href={workHref(evaluation.work.workType, evaluation.work.slug)}>
                    {evaluation.work.title}
                  </a>
                  <a className="quiet-link" href={reviewHref(evaluation.work.workType, evaluation.work.slug, reviewer.slug)}>
                    Review
                  </a>
                </header>
                {evaluation.review?.body ? <p className="excerpt-body">{reviewExcerpt(evaluation.review.body)}</p> : null}
                {steamProfile ? (
                  <p className="provenance">
                    Reviews imported from their Steam profile:{" "}
                    <a href={steamProfile} rel="noreferrer noopener">
                      {steamProfile}
                    </a>
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
