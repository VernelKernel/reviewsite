export const INGEST_PAGE_SIZE = 500;

export const INGEST_PLATFORMS = [
  "pc",
  "playstation-5",
  "playstation-4",
  "xbox-series",
  "xbox-one",
  "switch",
  "switch-2",
] as const;

export type IngestPlatform = (typeof INGEST_PLATFORMS)[number];

export type IngestPhaseName = "POPULAR" | "WALK";

export type IngestCursorState = {
  phase: IngestPhaseName;
  position: number;
};

export function isIngestPlatform(value: string): value is IngestPlatform {
  return (INGEST_PLATFORMS as readonly string[]).includes(value);
}

export function splitQuota<T>(take: number, slices: T[]): { slice: T; take: number }[] {
  if (!Number.isInteger(take) || take < 1) throw new Error("Take must be at least 1.");
  if (slices.length === 0) return [];
  const base = Math.floor(take / slices.length);
  const extra = take % slices.length;
  return slices.map((slice, index) => ({ slice, take: base + (index < extra ? 1 : 0) }));
}

export type CursorStep = {
  cursor: IngestCursorState;
  created: number;
  processed: number;
  exhausted: boolean;
};

/**
 * Advance one source page.
 * Popular position is the next offset. Walk position is the last source id consumed.
 * An empty popularity page, or a short one that was fully consumed, switches to the id walk.
 */
export function advanceIngestCursor(input: {
  cursor: IngestCursorState;
  ids: number[];
  known: ReadonlySet<number>;
  created: number;
  take: number;
  pageSize: number;
}): CursorStep {
  const { cursor, ids, known, take, pageSize } = input;
  let created = input.created;

  if (ids.length === 0) {
    if (cursor.phase === "POPULAR") {
      return { cursor: { phase: "WALK", position: 0 }, created, processed: 0, exhausted: false };
    }
    return { cursor, created, processed: 0, exhausted: true };
  }

  for (let index = 0; index < ids.length; index += 1) {
    if (!known.has(ids[index])) created += 1;
    if (created >= take) {
      const position = cursor.phase === "WALK" ? ids[index] : cursor.position + index + 1;
      return { cursor: { phase: cursor.phase, position }, created, processed: index + 1, exhausted: false };
    }
  }

  if (cursor.phase === "WALK") {
    return {
      cursor: { phase: "WALK", position: ids[ids.length - 1] },
      created,
      processed: ids.length,
      exhausted: ids.length < pageSize,
    };
  }

  if (ids.length < pageSize) {
    return { cursor: { phase: "WALK", position: 0 }, created, processed: ids.length, exhausted: false };
  }
  return {
    cursor: { phase: "POPULAR", position: cursor.position + ids.length },
    created,
    processed: ids.length,
    exhausted: false,
  };
}

/** Movie pages are numbered. A finished page moves to the next page. An empty page ends the year. */
export function advanceMoviePage(input: {
  page: number;
  ids: number[];
  known: ReadonlySet<number>;
  created: number;
  take: number;
}): { page: number; created: number; processed: number; exhausted: boolean; done: boolean } {
  const { page, ids, known, take } = input;
  let created = input.created;
  if (ids.length === 0) return { page, created, processed: 0, exhausted: true, done: true };

  for (let index = 0; index < ids.length; index += 1) {
    if (!known.has(ids[index])) created += 1;
    if (created >= take) {
      const finished = index === ids.length - 1;
      return { page: finished ? page + 1 : page, created, processed: index + 1, exhausted: false, done: true };
    }
  }
  return { page: page + 1, created, processed: ids.length, exhausted: false, done: false };
}
