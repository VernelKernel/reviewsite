ALTER TABLE "Intake" ADD COLUMN "inclusionRequested" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Intake" ADD COLUMN "inclusionMailedAt" TIMESTAMP(3);
