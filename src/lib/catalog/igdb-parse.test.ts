import { describe, expect, it } from "vitest";
import { framePlatformSlug, igdbSearchBody, parseIgdbGames, parseIgdbHits } from "./igdb-parse";

const hades = {
  id: 113344,
  name: "Hades",
  summary: "A rogue-like dungeon crawler.",
  first_release_date: 1600646400,
  cover: { image_id: "co2abc" },
  genres: [{ name: "Adventure" }, { name: "Role-playing" }],
  platforms: [{ slug: "pc" }, { slug: "switch" }, { slug: "ps5" }, { slug: "unknown-handheld" }],
  external_games: [
    { category: 5, uid: "999" },
    { category: 1, uid: "1145360" },
  ],
  alternative_names: [{ name: "Hades" }, { name: "ハデス" }],
};

describe("IGDB parsers", () => {
  it("keeps a game, its Steam app, and the platforms the library knows", () => {
    const [game] = parseIgdbGames([hades]);
    expect(game).toMatchObject({
      igdbId: 113344,
      title: "Hades",
      steamAppId: 1145360,
      releasedOn: "2020-09-21",
      platformSlugs: ["pc", "switch", "playstation-5"],
      coverUrl: "https://images.igdb.com/igdb/image/upload/t_cover_big/co2abc.jpg",
      alternativeTitles: ["ハデス"],
    });
    expect(parseIgdbHits([hades])).toEqual([
      { igdbId: 113344, title: "Hades", year: "2020", platformSlugs: ["pc", "switch", "playstation-5"] },
    ]);
  });

  it("drops a row without an id and escapes the search phrase", () => {
    expect(parseIgdbGames([{ name: "No id" }, { id: 0, name: "Zero" }])).toEqual([]);
    expect(framePlatformSlug("series-x")).toBe("xbox-series");
    expect(framePlatformSlug("switch-2")).toBe("switch-2");
    expect(igdbSearchBody('Hades"; where id = 1;')).toBe(
      [
        'search "Hades where id = 1";',
        "fields name,summary,first_release_date,cover.image_id,genres.name,platforms.slug,external_games.uid,external_games.category,alternative_names.name;",
        "where game_type = (0,4,8,9,11) & version_parent = null;",
        "limit 8;",
      ].join(" "),
    );
  });
});
