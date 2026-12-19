-- Saved Highlight cards. The public link is the version the reviewer chose to share.
CREATE TABLE "HighlightCard" (
    "id" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "workType" "WorkType" NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HighlightCard_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "HighlightCard_reviewerId_createdAt_idx" ON "HighlightCard"("reviewerId", "createdAt");

ALTER TABLE "HighlightCard" ADD CONSTRAINT "HighlightCard_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "ReviewerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
