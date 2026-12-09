"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { PendingLabel } from "@/components/account/pending-label";
import { rerunGameLookup, type TitleLookupState } from "@/lib/admin/title-actions";

export type SubmittedGame = {
  id: string;
  title: string;
  platform: string | null;
  reviewer: string;
  requested: boolean;
  note: string | null;
};

export function TitleTriage({ games }: { games: SubmittedGame[] }) {
  const [banner, setBanner] = useState<TitleLookupState>(null);

  return (
    <div className="form-layout">
      {banner?.error ? <p className="form-error">{banner.error}</p> : null}
      {banner?.message ? <p className="builder-status">{banner.message}</p> : null}
      {games.map((game) => (
        <TitleRow key={game.id} game={game} onResult={setBanner} />
      ))}
    </div>
  );
}

function TitleRow({ game, onResult }: { game: SubmittedGame; onResult: (state: TitleLookupState) => void }) {
  const [state, action] = useActionState(rerunGameLookup, null);

  useEffect(() => {
    if (state?.error || state?.message) onResult(state);
  }, [state, onResult]);

  return (
    <form action={action} className="panel form-layout">
      <p className="meta">
        {game.reviewer}
        {game.platform ? ` · ${game.platform}` : ""}
        {game.requested ? " · Asked to add this title" : ""}
      </p>
      {game.note ? <p className="meta">{game.note}</p> : null}
      <input type="hidden" name="intakeId" value={game.id} />
      <label className="field">
        <span>Title</span>
        <input name="title" defaultValue={game.title} maxLength={140} required />
      </label>
      <LookupButton />
    </form>
  );
}

function LookupButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending} aria-busy={pending}>
      <PendingLabel pending={pending} idle="Look up again" busy="Looking up" />
    </button>
  );
}
