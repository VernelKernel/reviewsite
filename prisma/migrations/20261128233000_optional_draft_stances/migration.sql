-- A library draft can be saved from the selected title before enjoyment and execution are answered.
ALTER TABLE "Evaluation" ALTER COLUMN "enjoyment" DROP NOT NULL;
ALTER TABLE "Evaluation" ALTER COLUMN "execution" DROP NOT NULL;
