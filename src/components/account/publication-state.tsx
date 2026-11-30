const tones = {
  Draft: "state-pill state-pill-draft",
  Published: "state-pill state-pill-published",
} as const;

/** Draft and Published are pills. Any other review state stays metadata. */
export function PublicationState({ state }: { state: string }) {
  const className = tones[state as keyof typeof tones];
  if (!className) return <span className="meta">{state}</span>;
  return <span className={className}>{state}</span>;
}
