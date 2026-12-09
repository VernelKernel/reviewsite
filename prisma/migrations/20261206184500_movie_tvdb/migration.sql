ALTER TABLE "Work" ADD COLUMN "tvdbId" INTEGER;
ALTER TABLE "Work" ADD COLUMN "imdbId" TEXT;

CREATE UNIQUE INDEX "Work_tvdbId_key" ON "Work"("tvdbId");
CREATE UNIQUE INDEX "Work_imdbId_key" ON "Work"("imdbId");

CREATE TABLE "TvdbLookupCache" (
    "normalizedTitle" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TvdbLookupCache_pkey" PRIMARY KEY ("normalizedTitle")
);

INSERT INTO "Genre" ("id", "slug", "name")
VALUES
  ('genre-animation', 'animation', 'Animation'),
  ('genre-comedy', 'comedy', 'Comedy'),
  ('genre-crime', 'crime', 'Crime'),
  ('genre-documentary', 'documentary', 'Documentary'),
  ('genre-family', 'family', 'Family'),
  ('genre-history', 'history', 'History'),
  ('genre-mystery', 'mystery', 'Mystery'),
  ('genre-romance', 'romance', 'Romance'),
  ('genre-science-fiction', 'science-fiction', 'Science fiction'),
  ('genre-thriller', 'thriller', 'Thriller'),
  ('genre-war', 'war', 'War'),
  ('genre-western', 'western', 'Western')
ON CONFLICT ("slug") DO NOTHING;
