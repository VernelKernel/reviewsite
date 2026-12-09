ALTER TABLE "Work" ADD COLUMN "igdbId" INTEGER;

CREATE UNIQUE INDEX "Work_igdbId_key" ON "Work"("igdbId");

CREATE TABLE "IgdbLookupCache" (
    "normalizedTitle" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IgdbLookupCache_pkey" PRIMARY KEY ("normalizedTitle")
);
