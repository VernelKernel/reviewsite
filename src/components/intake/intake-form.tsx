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
  const [attempt, setAttempt] = useState<"draft" | "publish" | null>(null);
  const [attemptNonce, setAttemptNonce] = useState(0);
  const otherHref = workType === "MOVIE" ? "/review/new?type=game" : "/review/new?type=movie";
  const otherLabel = workType === "MOVIE" ? "games" : "movies";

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
  const enjoymentMattered = groupMatteredGap(enjoymentDimensions, judgments, mattered);
  const executionMattered = groupMatteredGap(workDimensions, judgments, mattered);
  const missing = missingFields({
    attempt,
    library,
    titleMissing,
    platformMissing,
    genreMissing,
    enjoyment,
    execution,
    enjoymentMattered,
    executionMattered,
    judgedEnjoyment: enjoymentAxes.length,
    judgedExecution: workAxes.length,
    serverError: state.error,
  });
  const requirementMessage = missing.length > 0 ? [...new Set(missing.map((field) => fieldMessage(field, library)))].join(" ") : null;

  useEffect(() => {
    if (!state.error && !state.draftSaved && attemptNonce === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduce ? "auto" : "smooth";
    const field = missing[0];
    const target = state.draftSaved ? "builder-feedback" : field ? fieldAnchor[field] : "builder-feedback";
    document.getElementById(target)?.scrollIntoView({ behavior, block: field ? "center" : "nearest" });
  }, [state.error, state.draftSaved, attemptNonce]);

  function onCreateChart(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const intent = submitter instanceof HTMLButtonElement ? submitter.value : "publish";
    const nextAttempt = intent === "draft" ? "draft" : "publish";
    const gaps = missingFields({
      attempt: nextAttempt,
      library,
      titleMissing,
      platformMissing,
      genreMissing,
      enjoyment,
      execution,
      enjoymentMattered,
      executionMattered,
      judgedEnjoyment: enjoymentAxes.length,
      judgedExecution: workAxes.length,
      serverError: undefined,
    });
    if (gaps.length === 0) {
      setAttempt(null);
      return;
    }
    event.preventDefault();
    setAttempt(nextAttempt);
    setAttemptNonce((nonce) => nonce + 1);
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
          ) : requirementMessage ? (
            <p className="form-error" id="builder-feedback" role="alert">
              {requirementMessage}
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
              <div className="field" id="field-title">
                <span>Title</span>
                <LibraryTitleField
                  workType={workType}
                  value={libraryHit}
                  invalid={hasMissing(missing, "title")}
                  onChange={(hit) => {
                    setLibraryHit(hit);
                    setPlatformId((current) => (hit?.platforms.some((item) => item.id === current) ? current : ""));
                  }}
                />
                <FieldMissing field="title" missing={missing} library={library} />
              </div>
            ) : (
              <label className="field" id="field-title">
                <span>Title</span>
                <input
                  name="title"
                  required
                  minLength={2}
                  maxLength={140}
                  autoComplete="off"
                  placeholder="Write title..."
                  aria-invalid={hasMissing(missing, "title") ? true : undefined}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <FieldMissing field="title" missing={missing} library={library} />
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
                  <div className="field" id="field-platform">
                    <span>Platform</span>
                    <SearchableSelect
                      label="Platform"
                      name="platform"
                      options={[{ slug: "", name: unspecified }, ...platforms]}
                      value={platform}
                      invalid={hasMissing(missing, "platform")}
                      onChange={(next) => setPlatform(typeof next === "string" && next ? next : unspecified)}
                    />
                    <FieldMissing field="platform" missing={missing} library={library} />
                  </div>
                  <div className="field" id="field-genre">
                    <span>Genre</span>
                    <SearchableSelect
                      label="Genre"
                      name="genre"
                      options={[{ slug: "", name: unspecified }, ...genres]}
                      multiple
                      value={genresChosen}
                      invalid={hasMissing(missing, "genre")}
                      onChange={(next) => setGenresChosen(genreSelection(Array.isArray(next) ? next : []))}
                    />
                    <FieldMissing field="genre" missing={missing} library={library} />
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
              <StancePills name="enjoyment" value={enjoyment} invalid={hasMissing(missing, "enjoyment")} onChange={setEnjoyment} />
            </fieldset>
            <FieldMissing field="enjoyment" missing={missing} library={library} />
            {library ? null : hasMissing(missing, "enjoymentDimensions") ? (
              <FieldMissing field="enjoymentDimensions" missing={missing} library={library} />
            ) : (
              <p className="meta">At least three dimensions are required.</p>
            )}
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
                <FieldMissing field="enjoymentMattered" missing={missing} library={library} />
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
              <StancePills name="execution" value={execution} invalid={hasMissing(missing, "execution")} onChange={setExecution} />
            </fieldset>
            <FieldMissing field="execution" missing={missing} library={library} />
            {library ? null : hasMissing(missing, "executionDimensions") ? (
              <FieldMissing field="executionDimensions" missing={missing} library={library} />
            ) : (
              <p className="meta">At least three dimensions are required.</p>
            )}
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
                <FieldMissing field="executionMattered" missing={missing} library={library} />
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
          alert={requirementMessage}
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

type ReviewField =
  | "title"
  | "platform"
  | "genre"
  | "enjoyment"
  | "execution"
  | "enjoymentDimensions"
  | "executionDimensions"
  | "enjoymentMattered"
  | "executionMattered";

const fieldAnchor: Record<ReviewField, string> = {
  title: "field-title",
  platform: "field-platform",
  genre: "field-genre",
  enjoyment: "enjoyment",
  execution: "execution",
  enjoymentDimensions: "enjoyment",
  executionDimensions: "execution",
  enjoymentMattered: "enjoyment",
  executionMattered: "execution",
};

function FieldMissing({ field, missing, library }: { field: ReviewField; missing: ReviewField[]; library: boolean }) {
  if (!missing.includes(field)) return null;
  return <p className="field-missing">{fieldMessage(field, library)}</p>;
}

function hasMissing(missing: ReviewField[], field: ReviewField) {
  return missing.includes(field);
}

function fieldMessage(field: ReviewField, library: boolean) {
  if (field === "title") return library ? "Choose a title from the library." : "Enter the title of the work.";
  if (field === "platform") return "Choose a platform.";
  if (field === "genre") return "Choose a genre.";
  if (field === "enjoyment") return "Enjoyment is required.";
  if (field === "execution") return "Execution is required.";
  if (field === "enjoymentDimensions" || field === "executionDimensions") return "At least three dimensions are required.";
  return "Say how much each judged dimension mattered.";
}

function missingFields({
  attempt,
  library,
  titleMissing,
  platformMissing,
  genreMissing,
  enjoyment,
  execution,
  enjoymentMattered,
  executionMattered,
  judgedEnjoyment,
  judgedExecution,
  serverError,
}: {
  attempt: "draft" | "publish" | null;
  library: boolean;
  titleMissing: boolean;
  platformMissing: boolean;
  genreMissing: boolean;
  enjoyment: string;
  execution: string;
  enjoymentMattered: boolean;
  executionMattered: boolean;
  judgedEnjoyment: number;
  judgedExecution: number;
  serverError: string | undefined;
}): ReviewField[] {
  const missing: ReviewField[] = [];
  if (attempt === "draft") {
    if (titleMissing) missing.push("title");
  }
  if (attempt === "publish") {
    if (titleMissing) missing.push("title");
    if (platformMissing) missing.push("platform");
    if (genreMissing) missing.push("genre");
    if (!isStance(enjoyment)) missing.push("enjoyment");
    if (!isStance(execution)) missing.push("execution");
    if (enjoymentMattered) missing.push("enjoymentMattered");
    if (executionMattered) missing.push("executionMattered");
    if (!library && judgedEnjoyment < 3) missing.push("enjoymentDimensions");
    if (!library && judgedExecution < 3) missing.push("executionDimensions");
  }
  for (const field of fieldsFromServer(serverError, { enjoyment, execution })) {
    if (!missing.includes(field)) missing.push(field);
  }
  return missing;
}

function fieldsFromServer(
  error: string | undefined,
  stances: { enjoyment: string; execution: string },
): ReviewField[] {
  if (!error) return [];
  if (error === "Choose a title from the library." || error === "Enter the title of the work.") return ["title"];
  if (error === "Choose a platform and genre.") return ["platform", "genre"];
  if (error === "Say how much each judged dimension mattered.") return ["enjoymentMattered", "executionMattered"];
  if (error === "At least three dimensions are required.") return ["enjoymentDimensions", "executionDimensions"];
  if (error === "Answer enjoyment and execution.") {
    return [!isStance(stances.enjoyment) ? "enjoyment" : null, !isStance(stances.execution) ? "execution" : null].filter(
      (field): field is ReviewField => Boolean(field),
    );
  }
  return [];
}

function groupMatteredGap(dimensions: DimensionOption[], judgments: Record<string, string>, mattered: Record<string, string>) {
  return dimensions.some((dimension) => isStance(judgments[dimension.id] ?? "") && !isMattered(mattered[dimension.id] ?? ""));
}

function scrollToStep(id: string) {
  const node = document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
