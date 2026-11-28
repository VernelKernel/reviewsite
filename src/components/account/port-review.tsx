"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { WorkType } from "@/generated/prisma/client";
import { LibraryTitleField } from "@/components/intake/library-title-field";
import { portPersonalReviewAction, type IntakeActionState } from "@/lib/intake/actions";
import type { LibraryTitleHit } from "@/lib/works/library-title";

export function PortReview({
  intakeId,
  workType,
  requested,
}: {
  intakeId: string;
  workType: WorkType;
  requested: boolean;
}) {
  const [state, action] = useActionState(portPersonalReviewAction, {} as IntakeActionState);
  const [title, setTitle] = useState<LibraryTitleHit | null>(null);

  return (
    <form className="port-review" action={action}>
      <input type="hidden" name="intakeId" value={intakeId} />
      <p className="meta">
        {requested ? "You asked us to add this title. " : null}
        When it is in the library, choose it here. Your enjoyment, execution, and written review move onto that title. The library keeps the title, platform, and genre.
      </p>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="field">
        <span>Library title</span>
        <LibraryTitleField
          workType={workType}
          value={title}
          label="Library title"
          placeholder="Search for the library title..."
          onChange={setTitle}
        />
      </div>
      <PortButton />
    </form>
  );
}

function PortButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-secondary" type="submit" disabled={pending} aria-busy={pending}>
      {pending ? "Moving review…" : "Move review onto this title"}
    </button>
  );
}
