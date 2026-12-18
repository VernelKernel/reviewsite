import { describe, expect, it } from "vitest";
import type { IgdbGame } from "../catalog/igdb-parse";
import { gameSuggestions, movieSuggestions, type LibraryTitleRow } from "./title-search";

const names = new Map([
  ["pc", "PC"],
  ["switch", "Switch"],
  ["playstation-5", "PlayStation 5"],
]);

function library(overrides: Partial<LibraryTitleRow> = {}): LibraryTitleRow {
  return {
    id: "work-1",
    slug: "celeste",
    title: "Celeste",
    year: "2018",
    coverUrl: "https://images.example/celeste.jpg",
    igdbId: 11,
    tvdbId: null,
    platforms: [{ id: "plat-pc", slug: "pc", name: "PC" }],
    ...overrides,
  };
}

function game(overrides: Partial<IgdbGame> = {}): IgdbGame {
  return {
    igdbId: 22,
    title: "Hades II",
    summary: "",
    steamAppId: null,
    releasedOn: "2025-09-25",
    genres: ["Adventure"],
    platformSlugs: ["pc", "switch", "ios"],
    coverUrl: "https://images.igdb.com/igdb/image/upload/t_cover_big/coabc.jpg",
    alternativeTitles: [],
    ...overrides,
  };
}

describe("live title suggestions", () => {
  it("lists one row per source platform and drops platforms the catalog does not keep", () => {
    const rows = gameSuggestions([], [game()], names);
    expect(rows.map((row) => row.platformSlug)).toEqual(["pc", "switch"]);
    expect(rows.every((row) => row.coverUrl && row.year === "2025" && row.workId === null)).toBe(true);
  });

  it("keeps a title with no mapped platform as one row", () => {
    const rows = gameSuggestions([], [game({ platformSlugs: ["ios"] })], names);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.platformSlug).toBeNull();
  });

  it("uses the library title instead of a second copy from IGDB", () => {
    const rows = gameSuggestions([library()], [game({ igdbId: 11, title: "Celeste" }), game()], names);
    expect(rows.map((row) => row.key)).toEqual(["library:work-1:plat-pc", "igdb:22:pc", "igdb:22:switch"]);
  });

  it("does not offer a movie platform", () => {
    const rows = movieSuggestions(
      [library({ igdbId: null, tvdbId: 5, title: "The Green Knight", year: "2021", platforms: [] })],
      [
        { tvdbId: 5, title: "The Green Knight", year: "2021" },
        { tvdbId: 9, title: "The Green Knight", year: "1973" },
      ],
    );
    expect(rows.map((row) => [row.title, row.year, row.platformSlug])).toEqual([
      ["The Green Knight", "2021", null],
      ["The Green Knight", "1973", null],
    ]);
  });
});
