export function PendingLabel({ pending, idle, busy }: { pending: boolean; idle: string; busy: string }) {
  return (
    <span className="btn-swap">
      <span aria-hidden={pending}>{idle}</span>
      <span aria-hidden={!pending}>{busy}</span>
    </span>
  );
}
