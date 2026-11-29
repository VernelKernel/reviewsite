export type ExperienceBand = "limited" | "substantial" | "unassigned";
export type AudienceOverall = "limited" | "substantial";
export type AudienceList = "all" | AudienceOverall;

export type ExperienceInput = {
  completion: string;
  ownership?: string | null;
  /** Accepted so callers can pass a review through. Playtime never changes the band. */
  playtime?: string | null;
};

export type AudienceExperienceState = {
  overall: AudienceOverall;
  list: AudienceList;
};

export const defaultAudienceExperience: AudienceExperienceState = {
  overall: "substantial",
  list: "substantial",
};

/** Limited when completion is just started or a limited amount, or when access is a demo. */
export function experienceBand(input: ExperienceInput): ExperienceBand {
  if (input.ownership === "DEMO") return "limited";
  if (input.completion === "NOT_PLAYED") return "unassigned";
  if (input.completion === "JUST_STARTED" || input.completion === "EARLY") return "limited";
  return "substantial";
}

export function isLimitedExperience(input: ExperienceInput): boolean {
  return experienceBand(input) === "limited";
}

export function placementSentence(input: ExperienceInput): string | null {
  const band = experienceBand(input);
  if (band === "limited") return "Your review will appear under Limited Reviews.";
  if (band === "substantial") return "Your review will appear under Substantial to Completion Reviews.";
  return null;
}

export function experiencePill(input: ExperienceInput): { label: string; tone: AudienceOverall } | null {
  const band = experienceBand(input);
  if (band === "limited") return { label: "Limited Completion", tone: "limited" };
  if (band === "substantial") return { label: "Substantial to Completion", tone: "substantial" };
  return null;
}

export function audienceToggleLabel(overall: AudienceOverall): string {
  return overall === "substantial" ? "Limited Completion Reviews" : "Substantial to Completion";
}

export function audienceDescriptor(overall: AudienceOverall): string {
  return overall === "substantial" ? "Substantial to Completion Reviews" : "Limited Completion Reviews";
}

export function toggleAudienceOverall(state: AudienceExperienceState): AudienceExperienceState {
  const overall = state.overall === "substantial" ? "limited" : "substantial";
  return { overall, list: overall };
}

export function chooseAudienceList(state: AudienceExperienceState, list: AudienceList): AudienceExperienceState {
  return { overall: state.overall, list };
}

export function splitByExperience<T extends ExperienceInput>(items: T[]): {
  all: T[];
  limited: T[];
  substantial: T[];
} {
  const limited: T[] = [];
  const substantial: T[] = [];
  for (const item of items) {
    const band = experienceBand(item);
    if (band === "limited") limited.push(item);
    else if (band === "substantial") substantial.push(item);
  }
  return { all: items, limited, substantial };
}
