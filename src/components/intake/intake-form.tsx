"use client";

import { useActionState, useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import type { WorkType } from "@/generated/prisma/client";
import { DimensionChoices, type DimensionOption } from "@/components/evaluations/dimension-fields";
import { IntentButton } from "@/components/evaluations/evaluation-preview";
import { StancePills } from "@/components/evaluations/stance-pills";
import { ReviewComposer } from "@/components/evaluations/review-composer";
import { IntakePreview, type IntakeGlanceItem } from "@/components/intake/intake-preview";
import type { PersonalAxis } from "@/components/intake/personal-shape";
import { SearchableSelect, type CatalogOption } from "@/components/intake/searchable-select";
import { completionLabel, ownershipLabel, playtimeLabel, stanceLabel } from "@/lib/domain/labels";
import { isMattered } from "@/lib/evaluations/mattered";
import { LibraryTitleField } from "@/components/intake/library-title-field";
import { submitReview, type IntakeActionState } from "@/lib/intake/actions";
import { judgedDimensions, rememberJudgment } from "@/lib/reviews/sections";
import type { LibraryTitleHit } from "@/lib/works/library-title";

const unspecified = "Not specified";
const completions = ["JUST_STARTED", "EARLY", "SUBSTANTIAL", "COMPLETED", "ENDGAME", "POST_GAME", "ABANDONED", "UNKNOWN"];
const playtimes = ["LESS_THAN_ONE_HOUR", "ONE_TO_FIVE_HOURS", "FIVE_TO_TEN_HOURS", "TEN_TO_TWENTY_HOURS", "TWENTY_TO_FIFTY_HOURS", "FIFTY_PLUS_HOURS", "UNKNOWN"];
const ownerships = ["OWNED", "SUBSCRIPTION", "BORROWED", "GIFTED", "REVIEW_COPY", "FREE", "DEMO", "OTHER"];

const steps = [
  { id: "basics", anchor: "basics", label: "Media" },
  { id: "enjoyment", anchor: "enjoyment", label: "Enjoyment" },
  { id: "execution", anchor: "execution", label: "Execution" },
  { id: "note", anchor: "note", label: "Review" },
];

export function IntakeForm({
  workType,
  dimensions,
  platforms,
  genres,
}: {
  workType: WorkType;
  dimensions: DimensionOption[];
  platforms: CatalogOption[];
  genres: CatalogOption[];
}) {
  const [state, action] = useActionState(submitReview, {} as IntakeActionState);
  const [active, setActive] = useState("basics");
  const [stickyTop, setStickyTop] = useState(88);
  const [record, setRecord] = useState<"library" | "personal">("library");
  const [libraryHit, setLibraryHit] = useState<LibraryTitleHit | null>(null);
  const [platformId, setPlatformId] = useState("");
  const [playtime, setPlaytime] = useState("UNKNOWN");
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState(unspecified);
  const [genresChosen, setGenresChosen] = useState<string[]>([unspecified]);
  const [completion, setCompletion] = useState("UNKNOWN");
  const [ownership, setOwnership] = useState("");
  const [enjoyment, setEnjoyment] = useState("");
  const [execution, setExecution] = useState("");
  const [judgments, setJudgments] = useState<Record<string, string>>({});
  const [mattered, setMattered] = useState<Record<string, string>>({});
  const [judgedOrder, setJudgedOrder] = useState<string[]>([]);
  const [chartFeedback, setChartFeedback] = useState<string | null>(null);
  const otherHref = workType === "MOVIE" ? "/review/new?type=game" : "/review/new?type=movie";
  const otherLabel = workType === "MOVIE" ? "games" : "movies";

  useEffect(() => {
    if (!state.error && !state.draftSaved) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("builder-feedback")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }, [state.error, state.draftSaved]);

  useEffect(() => {
    const header = document.querySelector(".site-header");
    const syncHeader = () => setStickyTop(Math.round(header?.getBoundingClientRect().height ?? 88));
    syncHeader();
    window.addEventListener("resize", syncHeader);
    return () => window.removeEventListener("resize", syncHeader);
  }, []);

  useEffect(() => {
    const update = () => {
      const line = stickyTop + 32;
      let current = steps[0].id;
      for (const step of steps) {
        const node = document.getElementById(step.anchor);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= line) current = step.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [stickyTop]);

  const judged = useMemo(() => judgedDimensions(dimensions, judgments, judgedOrder), [dimensions, judgments, judgedOrder]);
  const enjoymentDimensions = dimensions.filter((dimension) => dimension.family === "ENJOYMENT");
  const workDimensions = dimensions.filter((dimension) => dimension.family !== "ENJOYMENT");
  const workAxes = axesFor(workDimensions, judgments, mattered);
  const enjoymentAxes = axesFor(enjoymentDimensions, judgments, mattered);
  const matteredGap = [enjoymentDimensions, workDimensions].some((group) =>
    group.some((dimension) => isStance(judgments[dimension.id] ?? "") && !isMattered(mattered[dimension.id] ?? "")),
  );
  const current = steps.find((step) => step.id === active) ?? steps[0];
  const currentIndex = steps.findIndex((step) => step.id === current.id) + 1;
  const library = record === "library";
  const noun = workType === "MOVIE" ? "movie" : "game";
  const platformName = library ? (libraryHit?.platforms.find((item) => item.id === platformId)?.name ?? "") : platform;
  const displayTitle = (library ? (libraryHit?.title ?? "") : title).trim();
  const byline = (library ? [platformName] : [platform, ...genresChosen]).map((item) => item.trim()).filter((item) => item && item !== unspecified);
  const glance = glanceItems({ platform: platformName, playtime, completion, ownership });
  const titleMissing = library ? !libraryHit : title.trim().length < 2;
  const platformMissing = !library && (platform.trim().length === 0 || platform === unspecified);
  const genreMissing = !library && genresChosen.every((genre) => genre === unspecified);
  const basicsMissing = titleMissing || platformMissing || genreMissing;
  const requirementMessage = chartRequirementMessage({
    library,
    titleMissing,
    platformMissing,
    genreMissing,
    enjoyment,
    execution,
    matteredGap,
    judgedEnjoyment: enjoymentAxes.length,
    judgedExecution: workAxes.length,
  });
  const showRequirements = chartFeedback !== null && requirementMessage !== null;

  function onCreateChart(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const intent = submitter instanceof HTMLButtonElement ? submitter.value : "publish";
    if (intent === "draft" && !library) {
      if (title.trim().length >= 2) {
        setChartFeedback(null);
        return;
      }
      event.preventDefault();
      setChartFeedback("Enter the title of the work.");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("basics")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return;
    }
    if (!requirementMessage) {
      setChartFeedback(null);
      return;
    }
    event.preventDefault();
    setChartFeedback(requirementMessage);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetId = basicsMissing ? "basics" : !isStance(enjoyment) || enjoymentAxes.length < 3 ? "enjoyment" : "execution";
    document.getElementById(targetId)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <form className="evaluation-builder" action={action} noValidate onSubmit={onCreateChart}>
      <header className="builder-intro">
        <p className="kicker">Create your review</p>
        <h1>{workType === "MOVIE" ? "Movie" : "Game"}</h1>
      </header>

      <nav className="builder-track" aria-label="Review sections">
        <ol className="builder-track-steps">
          {steps.map((step, index) => (
            <li key={step.id}>
              <button
                className="builder-step"
                type="button"
                aria-current={active === step.id ? "step" : undefined}
                onClick={() => scrollToStep(step.id)}
              >
                <span className="builder-index" aria-hidden="true">
                  {index + 1}
                </span>
                {step.label}
              </button>
            </li>
          ))}
        </ol>
        <p className="builder-track-compact">
          <span>{current.label}</span>
          <span>
            {currentIndex} of {steps.length}
          </span>
        </p>
      </nav>

      <div className="builder-sticky" style={{ top: stickyTop }} aria-hidden="true">
        <strong>{displayTitle || "Untitled"}</strong>
        <p>
          <span>Enjoyment {isStance(enjoyment) ? stanceLabel[enjoyment] : "open"}</span>
          <span>Execution {isStance(execution) ? stanceLabel[execution] : "open"}</span>
        </p>
      </div>

      <div className="builder-columns">
        <div className="builder-main">
          {state.error ? (
            <p className="form-error" id="builder-feedback" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.draftSaved ? (
            <p className="builder-status" id="builder-feedback" role="status">
              Draft saved. It is listed on your account and stays off the work page until you publish.
            </p>
          ) : null}
          <input type="hidden" name="workType" value={workType} />

          <p className="builder-switch meta">
            <a href={otherHref}>Switch to {otherLabel}</a>
          </p>

          <section className="panel builder-section" id="basics" aria-labelledby="intake-basics">
            <header className="builder-section-head">
              <span className="builder-index" aria-hidden="true">
                1
              </span>
              <h2 id="intake-basics">Media</h2>
            </header>
            <fieldset className="record-path">
              <legend className="sr-only">Where this review belongs</legend>
              <label>
                <input type="radio" name="record" value="library" checked={library} onChange={() => setRecord("library")} />
                Review for existing title in library
              </label>
              <label>
                <input
                  type="radio"
                  name="record"
                  value="personal"
                  checked={!library}
                  onChange={() => setRecord("personal")}
                />
                No {noun} found? Review for personal record
              </label>
            </fieldset>
            {library ? (
              <div className="field">
                <span>Title</span>
                <LibraryTitleField
                  workType={workType}
                  value={libraryHit}
                  invalid={showRequirements && titleMissing}
                  onChange={(hit) => {
                    setLibraryHit(hit);
                    setPlatformId((current) => (hit?.platforms.some((item) => item.id === current) ? current : ""));
                  }}
                />
              </div>
            ) : (
              <label className="field">
                <span>Title</span>
                <input
                  name="title"
                  required
                  minLength={2}
                  maxLength={140}
                  autoComplete="off"
                  placeholder="Write title..."
                  aria-invalid={showRequirements && titleMissing ? true : undefined}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </label>
            )}
            <div className="builder-fields">
              {library ? (
                <>
                  <label className="field">
                    <span>Platform</span>
                    <select name="platformId" value={platformId} onChange={(event) => setPlatformId(event.target.value)}>
                      <option value="">{unspecified}</option>
                      {(libraryHit?.platforms ?? []).map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <ApproximateTime value={playtime} onChange={setPlaytime} />
                  <CompletionField value={completion} onChange={setCompletion} />
                  <AccessField value={ownership} onChange={setOwnership} />
                </>
              ) : (
                <>
                  <div className="field">
                    <span>Platform</span>
                    <SearchableSelect
                      label="Platform"
                      name="platform"
                      options={[{ slug: "", name: unspecified }, ...platforms]}
                      value={platform}
                      invalid={showRequirements && platformMissing}
                      onChange={(next) => setPlatform(typeof next === "string" && next ? next : unspecified)}
                    />
                  </div>
                  <div className="field">
                    <span>Genre</span>
                    <SearchableSelect
                      label="Genre"
                      name="genre"
                      options={[{ slug: "", name: unspecified }, ...genres]}
                      multiple
                      value={genresChosen}
                      invalid={showRequirements && genreMissing}
                      onChange={(next) => setGenresChosen(genreSelection(Array.isArray(next) ? next : []))}
                    />
                  </div>
                  <CompletionField value={completion} onChange={setCompletion} />
                  <ApproximateTime value={playtime} onChange={setPlaytime} />
                  <AccessField value={ownership} onChange={setOwnership} />
                </>
              )}
            </div>
            {library ? null : (
              <label className="record-request">
                <input type="checkbox" name="inclusionRequest" value="yes" />
                Send request to include this title in the system
              </label>
            )}
          </section>

          <section className="panel builder-section" id="enjoyment" aria-labelledby="intake-enjoyment">
            <header className="builder-section-head">
              <span className="builder-index" aria-hidden="true">
                2
              </span>
              <h2 id="intake-enjoyment">Enjoyment</h2>
            </header>
            <fieldset aria-labelledby="intake-enjoyment">
              <StancePills name="enjoyment" value={enjoyment} onChange={setEnjoyment} />
            </fieldset>
            {library ? null : <p className="meta">At least three dimensions are required.</p>}
            {isStance(enjoyment) ? (
              <div className="dimension-group">
                <DimensionChoices
                  legend="Enjoyment, if you want to be more specific"
                  note="Skip a row that did not matter."
                  dimensions={enjoymentDimensions}
                  values={judgments}
                  mattered={mattered}
                  onStance={(dimensionId, stance) => recordStance(setJudgments, setMattered, setJudgedOrder, dimensionId, stance)}
                  onMattered={(dimensionId, next) => setMattered((current) => ({ ...current, [dimensionId]: next }))}
                  split
                />
              </div>
            ) : null}
          </section>

          <section className="panel builder-section" id="execution" aria-labelledby="intake-execution">
            <header className="builder-section-head">
              <span className="builder-index" aria-hidden="true">
                3
              </span>
              <h2 id="intake-execution">Execution</h2>
            </header>
            <fieldset>
              <legend className="legend">Was it well executed?</legend>
              <StancePills name="execution" value={execution} onChange={setExecution} />
            </fieldset>
            {library ? null : <p className="meta">At least three dimensions are required.</p>}
            {isStance(execution) ? (
              <div className="dimension-group">
                <DimensionChoices
                  legend="Execution, if you want to be more specific"
                  note="Leave a row as “Skip” when it did not matter or you don’t have a view."
                  dimensions={workDimensions}
                  values={judgments}
                  mattered={mattered}
                  onStance={(dimensionId, stance) => recordStance(setJudgments, setMattered, setJudgedOrder, dimensionId, stance)}
                  onMattered={(dimensionId, next) => setMattered((current) => ({ ...current, [dimensionId]: next }))}
                  split
                />
              </div>
            ) : null}
          </section>

          <section className="panel builder-section" id="note" aria-labelledby="intake-note">
            <header className="builder-section-head">
              <span className="builder-index" aria-hidden="true">
                4
              </span>
              <div>
                <h2 id="intake-note">Review</h2>
                <p className="meta">Optional. A few sentences are enough.</p>
              </div>
            </header>
            <ReviewComposer label="Review" hideLabel judged={judged} catalog={dimensions} initialBody="" initialSections={[]} maxLength={8000} />
          </section>
        </div>

        <IntakePreview
          title={displayTitle || "Untitled"}
          byline={byline}
          enjoyment={enjoyment}
          execution={execution}
          workAxes={workAxes}
          enjoymentAxes={enjoymentAxes}
          glance={glance}
          alert={showRequirements ? chartFeedback : null}
        >
          <IntentButton intent="draft">Save draft</IntentButton>
          <IntentButton intent="publish">Publish Review</IntentButton>
        </IntakePreview>
      </div>
    </form>
  );
}

function ApproximateTime({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>Approximate time</span>
      <select name="playtime" value={value} onChange={(event) => onChange(event.target.value)}>
        {playtimes.map((option) => (
          <option key={option} value={option}>
            {option === "UNKNOWN" ? unspecified : playtimeLabel[option]}
          </option>
        ))}
      </select>
    </label>
  );
}

function CompletionField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>Completion</span>
      <select name="completion" value={value} onChange={(event) => onChange(event.target.value)}>
        {completions.map((option) => (
          <option key={option} value={option}>
            {option === "UNKNOWN" ? unspecified : completionLabel[option]}
          </option>
        ))}
      </select>
    </label>
  );
}

function AccessField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>How you had access</span>
      <select name="ownership" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{unspecified}</option>
        {ownerships.map((option) => (
          <option key={option} value={option}>
            {ownershipLabel[option]}
          </option>
        ))}
      </select>
    </label>
  );
}

function glanceItems({
  platform,
  playtime,
  completion,
  ownership,
}: {
  platform: string;
  playtime: string;
  completion: string;
  ownership: string;
}): IntakeGlanceItem[] {
  const items: IntakeGlanceItem[] = [];
  if (platform && platform !== unspecified) items.push({ value: platform, label: "Platform", icon: "gamepad" });
  if (playtime && playtime !== "UNKNOWN") items.push({ value: playtimeLabel[playtime] ?? playtime, label: "Playtime", icon: "clock" });
  if (completion && completion !== "UNKNOWN") items.push({ value: completionLabel[completion] ?? completion, label: "Completion", icon: "replay" });
  if (ownership) items.push({ value: ownershipLabel[ownership] ?? ownership, label: "Access", icon: "lock" });
  return items;
}

function recordStance(
  setJudgments: Dispatch<SetStateAction<Record<string, string>>>,
  setMattered: Dispatch<SetStateAction<Record<string, string>>>,
  setOrder: Dispatch<SetStateAction<string[]>>,
  dimensionId: string,
  stance: string,
) {
  setJudgments((current) => ({ ...current, [dimensionId]: stance }));
  if (!stance) setMattered((current) => ({ ...current, [dimensionId]: "" }));
  setOrder((order) => rememberJudgment(order, dimensionId, stance));
}

function genreSelection(names: string[]) {
  if (names[names.length - 1] === unspecified) return [unspecified];
  const chosen = names.filter((name) => name !== unspecified);
  return chosen.length > 0 ? chosen : [unspecified];
}

function axesFor(dimensions: DimensionOption[], judgments: Record<string, string>, mattered: Record<string, string>): PersonalAxis[] {
  return dimensions.flatMap((dimension) => {
    const stance = judgments[dimension.id];
    const weight = mattered[dimension.id] ?? "";
    return isStance(stance) && isMattered(weight) ? [{ name: dimension.name, stance, mattered: weight }] : [];
  });
}

function isStance(value: string): value is PersonalAxis["stance"] {
  return value === "POSITIVE" || value === "MIXED" || value === "NEGATIVE";
}

function chartRequirementMessage({
  library,
  titleMissing,
  platformMissing,
  genreMissing,
  enjoyment,
  execution,
  matteredGap,
  judgedEnjoyment,
  judgedExecution,
}: {
  library: boolean;
  titleMissing: boolean;
  platformMissing: boolean;
  genreMissing: boolean;
  enjoyment: string;
  execution: string;
  matteredGap: boolean;
  judgedEnjoyment: number;
  judgedExecution: number;
}): string | null {
  const missing: string[] = [];
  if (library && titleMissing) missing.push("Choose a title from the library.");
  const fields = [!library && titleMissing ? "Title" : null, platformMissing ? "Platform" : null, genreMissing ? "Genre" : null].filter(
    (field): field is string => Boolean(field),
  );
  if (fields.length === 1) missing.push(`${fields[0]} is required.`);
  if (fields.length > 1) missing.push(`${fields.slice(0, -1).join(", ")} and ${fields[fields.length - 1]} are required.`);
  if (!isStance(enjoyment) || !isStance(execution)) missing.push("Answer enjoyment and execution.");
  if (matteredGap) missing.push("Say how much each judged dimension mattered.");
  if (!library && (judgedEnjoyment < 3 || judgedExecution < 3)) missing.push("At least three dimensions are required.");
  return missing.length > 0 ? missing.join(" ") : null;
}

function scrollToStep(id: string) {
  const node = document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
