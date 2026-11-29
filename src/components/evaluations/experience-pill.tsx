import { experiencePill } from "@/lib/evaluation/experience";

export function ExperiencePill({ completion, ownership }: { completion: string; ownership: string | null }) {
  const pill = experiencePill({ completion, ownership });
  if (!pill) return null;
  return <span className={`experience-pill experience-pill-${pill.tone}`}>{pill.label}</span>;
}
