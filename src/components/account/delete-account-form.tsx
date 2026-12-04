"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { deleteAccount, type AccountActionState } from "@/lib/account/actions";
import { ACCOUNT_DELETION_REASONS } from "@/lib/account/deletion-reasons";
import { PendingLabel } from "./pending-label";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteAccount, {} as AccountActionState);
  const [reason, setReason] = useState("");
  const [other, setOther] = useState("");
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : openerRef.current;
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const items = [...dialog.querySelectorAll<HTMLElement>("button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)")];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  function continueToConfirm() {
    if (!reason) {
      setFormError("Choose a reason.");
      return;
    }
    if (reason === "OTHER" && other.trim().length < 2) {
      setFormError("Add a short note.");
      return;
    }
    setFormError("");
    setOpen(true);
  }

  const notice = formError || state.error;

  return (
    <form id="delete-account" className="account-form" action={action}>
      {notice ? (
        <p className="form-error" role="alert">
          {notice}
        </p>
      ) : null}
      <fieldset>
        <legend>Why are you deleting this account?</legend>
        <div className="choice-grid">
          {ACCOUNT_DELETION_REASONS.map((option) => (
            <label className="choice" key={option.value}>
              <input
                type="radio"
                name="reason-choice"
                value={option.value}
                checked={reason === option.value}
                onChange={() => {
                  setReason(option.value);
                  setFormError("");
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {reason === "OTHER" ? (
        <label className="field">
          <span className="field-label-required">Note</span>
          <textarea maxLength={500} rows={3} value={other} onChange={(event) => setOther(event.target.value)} aria-describedby="delete-note-help" />
          <span id="delete-note-help" className="field-help">
            Required for Other. Up to 500 characters.
          </span>
        </label>
      ) : null}
      <input type="hidden" name="reason" value={reason} />
      <input type="hidden" name="otherText" value={reason === "OTHER" ? other : ""} />
      <button ref={openerRef} className="btn btn-danger-outline" type="button" onClick={continueToConfirm}>
        Delete account
      </button>
      {open
        ? createPortal(
            <div className="confirm-backdrop">
              <div className="confirm-dismiss" onClick={() => setOpen(false)} />
              <div
                className="confirm-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={bodyId}
                tabIndex={-1}
                ref={dialogRef}
              >
                <h2 id={titleId}>Delete this account?</h2>
                <p id={bodyId}>
                  You will be signed out and will not be able to sign in to this account again. This email can be used for a new account. Published evaluations stay on your public reviewer page.
                </p>
                <div className="confirm-actions">
                  <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                  <button className="btn btn-danger" type="submit" form="delete-account" disabled={pending} aria-busy={pending}>
                    <PendingLabel pending={pending} idle="Permanently delete account" busy="Deleting…" />
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </form>
  );
}
