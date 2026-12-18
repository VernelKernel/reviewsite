-- Titles ingested with no published review stay out of the catalog.
-- A later published review sets the work back to PUBLISHED.
UPDATE "Work" AS w
SET status = 'UNLISTED'
WHERE w.status = 'PUBLISHED'
  AND NOT EXISTS (
    SELECT 1
    FROM "Evaluation" AS e
    WHERE e."workId" = w.id
      AND e.status = 'PUBLISHED'
  );
