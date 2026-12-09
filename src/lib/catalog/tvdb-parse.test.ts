import { describe, expect, it } from "vitest";
import { mapMovieGenres } from "./movie-genres";
import { parseTvdbHits, parseTvdbMovie } from "./tvdb-parse";

const poster = "https://artworks.thetvdb.com/banners/v4/movie/131579/posters/primary.jpg";
const alternate = "https://artworks.thetvdb.com/banners/v4/movie/131579/posters/alt.jpg";
const backdrop = "https://artworks.thetvdb.com/banners/v4/movie/131579/backgrounds/wide.jpg";

describe("TheTVDB movie parsing", () => {
  it("keeps movie search hits and their years", () => {
    const hits = parseTvdbHits({
      data: [
        { id: "movie-131579", tvdb_id: "131579", name: "The Green Knight", type: "movie", year: "2021" },
        { id: "series-99", tvdb_id: "99", name: "The Green Knight", type: "series", year: "2021" },
      ],
    });
    expect(hits).toEqual([{ tvdbId: 131579, title: "The Green Knight", year: "2021" }]);
  });

  it("reads the English overview, United States date, people, and posters", () => {
    const movie = parseTvdbMovie({
      data: {
        id: 131579,
        name: "The Green Knight",
        year: "2021",
        image: poster,
        translations: {
          overviewTranslations: [
            { language: "fra", overview: "Un résumé." },
            { language: "eng", overview: "King Arthur's nephew embarks on a quest." },
          ],
        },
        genres: [{ name: "Drama" }, { name: "Fantasy" }, { name: "Romance" }],
        releases: [
          { country: "esp", date: "2021-10-28" },
          { country: "usa", date: "2021-07-30" },
        ],
        remoteIds: [{ sourceName: "IMDB", id: "tt9243804" }],
        characters: [
          { peopleType: "Director", personName: "David Lowery" },
          { peopleType: "Writer", personName: "David Lowery" },
          { peopleType: "Actor", personName: "Dev Patel" },
        ],
        studios: [{ name: "A24" }],
        artworks: [
          { type: 14, language: "fra", score: 5, image: alternate },
          { type: 14, language: "eng", score: 9, image: poster },
          { type: 14, language: "eng", score: 4, image: "http://example.com/poster.jpg" },
          { type: 15, language: null, score: 8, image: backdrop },
        ],
      },
    });
    expect(movie).toMatchObject({
      tvdbId: 131579,
      imdbId: "tt9243804",
      title: "The Green Knight",
      synopsis: "King Arthur's nephew embarks on a quest.",
      releasedOn: "2021-07-30",
      releaseLabel: "United States",
      genres: ["Drama", "Fantasy", "Romance"],
      directors: ["David Lowery"],
      writers: ["David Lowery"],
      studios: ["A24"],
      posters: [poster],
      backdrop,
    });
  });

  it("maps movie genres in the order TheTVDB lists them", () => {
    expect(mapMovieGenres(["Drama", "Science Fiction", "Romance"])).toEqual({
      primary: "drama",
      secondary: ["science-fiction", "romance"],
    });
  });
});
