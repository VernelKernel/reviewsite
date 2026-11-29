import { placementSentence } from "@/lib/evaluation/experience";

export function PlacementStatus({
  lead,
  completion,
  ownership,
  id,
}: {
  lead: string;
  completion: string;
  ownership: string | null;
  id?: string;
}) {
  const sentence = placementSentence({ completion, ownership });
  return (
    <p className="builder-status" id={id} role="status">
      {lead}
      {sentence ? ` ${sentence}` : ""}
    </p>
  );
}
