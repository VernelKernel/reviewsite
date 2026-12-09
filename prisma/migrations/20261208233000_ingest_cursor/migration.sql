-- CreateEnum
CREATE TYPE "IngestSource" AS ENUM ('IGDB', 'TVDB');

-- CreateEnum
CREATE TYPE "IngestPhase" AS ENUM ('POPULAR', 'WALK');

-- CreateTable
CREATE TABLE "IngestCursor" (
    "id" TEXT NOT NULL,
    "source" "IngestSource" NOT NULL,
    "workType" "WorkType" NOT NULL,
    "slice" TEXT NOT NULL,
    "phase" "IngestPhase" NOT NULL DEFAULT 'POPULAR',
    "position" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IngestCursor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IngestCursor_source_workType_slice_key" ON "IngestCursor"("source", "workType", "slice");
