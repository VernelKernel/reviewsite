import { describe, expect, it } from "vitest";
import { igdbPopularBody, igdbWalkBody } from "./igdb-parse";
import { advanceIngestCursor, advanceMoviePage, splitQuota } from "./ingest";
import { parseTvdbFilterPage } from "./tvdb-parse";
import { tvdbMovieFilterPath } from "./tvdb";

describe("catalog ingest", () => {
  it("asks IGDB for rated games on a platform, then the next ids", () => {
    expect(igdbPopularBody([167], 40, 100)).toContain("platforms = (167)");
    expect(igdbPopularBody([167], 40, 100)).toContain("cover != null");
    expect(igdbPopularBody([167], 40, 100)).toContain("sort total_rating_count desc;");
    expect(igdbPopularBody([167], 40, 100)).toContain("offset 40;");
    expect(igdbPopularBody([167], 40, 100)).toContain("limit 100;");
    expect(igdbWalkBody([130, 508], 9000, 100)).toContain("id > 9000");
    expect(igdbWalkBody([130, 508], 9000, 100)).toContain("platforms = (130,508)");
    expect(igdbWalkBody([130, 508], 9000, 100)).toContain("sort id asc;");
  });

  it("splits a take across platforms and gives the remainder to the earlier ones", () => {
    expect(splitQuota(100, ["switch", "pc", "playstation-5"])).toEqual([
      { slice: "switch", take: 34 },
      { slice: "pc", take: 33 },
      { slice: "playstation-5", take: 33 },
    ]);
  });

  it("advances through a full page of games already on record", () => {
    const step = advanceIngestCursor({
      cursor: { phase: "POPULAR", position: 0 },
      ids: [4, 5, 6],
      known: new Set([4, 5, 6]),
      created: 0,
      take: 100,
      pageSize: 3,
    });
    expect(step).toMatchObject({ cursor: { phase: "POPULAR", position: 3 }, created: 0, processed: 3, exhausted: false });
  });

  it("stops mid-page once the take of new games is met", () => {
    const step = advanceIngestCursor({
      cursor: { phase: "POPULAR", position: 10 },
      ids: [1, 2, 3],
      known: new Set(),
      created: 0,
      take: 2,
      pageSize: 500,
    });
    expect(step).toMatchObject({ cursor: { phase: "POPULAR", position: 12 }, created: 2, processed: 2, exhausted: false });
  });

  it("switches an empty popularity page to the id walk", () => {
    const step = advanceIngestCursor({
      cursor: { phase: "POPULAR", position: 40 },
      ids: [],
      known: new Set(),
      created: 4,
      take: 100,
      pageSize: 500,
    });
    expect(step).toMatchObject({ cursor: { phase: "WALK", position: 0 }, created: 4, processed: 0, exhausted: false });
  });

  it("remembers the last id consumed on the id walk", () => {
    const step = advanceIngestCursor({
      cursor: { phase: "WALK", position: 80 },
      ids: [81, 90, 91],
      known: new Set([81]),
      created: 0,
      take: 1,
      pageSize: 500,
    });
    expect(step).toMatchObject({ cursor: { phase: "WALK", position: 90 }, created: 1, processed: 2, exhausted: false });
  });

  it("reads a movie filter page and moves to the next page after the take", () => {
    expect(tvdbMovieFilterPath(2024, 2)).toBe("/movies/filter?year=2024&sort=score&lang=eng&page=2");
    expect(parseTvdbFilterPage({ data: [{ id: 15, name: "The Green Knight" }, { id: "movie-16", name: "" }] })).toEqual([
      { tvdbId: 15, title: "The Green Knight" },
      { tvdbId: 16, title: "Movie 16" },
    ]);
    expect(
      advanceMoviePage({ page: 2, ids: [15, 16, 17], known: new Set([15]), created: 0, take: 1 }),
    ).toMatchObject({ page: 2, created: 1, processed: 2, exhausted: false, done: true });
  });
});
