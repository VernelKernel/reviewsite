"use client";

import { useActionState, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { updateProfile, type AccountActionState } from "@/lib/account/actions";
import { PendingLabel } from "./pending-label";

export function SettingsForm({ displayName, bio }: { displayName: string; bio: string }) {
  const [state, action] = useActionState(updateProfile, {} as AccountActionState);
  const [nameError, setNameError] = useState("");
  const savedNameError = state.error === "Enter a display name." ? state.error : "";
  const nameProblem = nameError || savedNameError;
  const formError = state.error && state.error !== "Enter a display name." ? state.error : "";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const nextName = String(new FormData(event.currentTarget).get("displayName") ?? "").trim();
    if (nextName.length < 2 || nextName.length > 48) {
      event.preventDefault();
      setNameError("Enter a display name.");
    }
  }

  return (
    <form className="settings-fields" action={action} onSubmit={onSubmit} noValidate>
      {formError ? (
        <p className="form-error" role="alert">
          {formError}
        </p>
      ) : null}
      {state.saved && !nameError ? (
        <p className="builder-status" role="status">
          Profile saved.
        </p>
      ) : null}
      <label className="field">
        <span className="field-label-required">Display name</span>
        <input
          name="displayName"
          required
          minLength={2}
          maxLength={48}
          defaultValue={displayName}
          autoComplete="nickname"
          aria-invalid={nameProblem ? true : undefined}
          aria-describedby={nameProblem ? "display-name-error" : undefined}
          onChange={() => setNameError("")}
        />
        {nameProblem ? (
          <span id="display-name-error" className="field-missing">
            {nameProblem}
          </span>
        ) : null}
      </label>
      <label className="field">
        <span>Biography</span>
        <textarea name="bio" maxLength={600} rows={4} defaultValue={bio} aria-describedby="bio-help" />
        <span id="bio-help" className="field-help">
          Up to 600 characters. Shown on your public reviewer page.
        </span>
      </label>
      <SaveButton />
    </form>
  );
}

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending} aria-busy={pending}>
      <PendingLabel pending={pending} idle="Save profile" busy="Saving…" />
    </button>
  );
}
