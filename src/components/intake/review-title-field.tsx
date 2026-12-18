"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { WorkType } from "@/generated/prisma/client";
import { claimReviewTitle, searchReviewTitleSuggestions } from "@/lib/intake/title-search-action";
import { selectedFromLibrary, type ReviewTitleSuggestion, type SelectedReviewTitle } from "@/lib/intake/title-search";

export function ReviewTitleField({
  workType,
  value,
  invalid = false,
  onChange,
}: {
  workType: WorkType;
  value: SelectedReviewTitle | null;
  invalid?: boolean;
  onChange: (value: SelectedReviewTitle | null) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  const [query, setQuery] = useState(value?.title ?? "");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<ReviewTitleSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searching, setSearching] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  useEffect(() => {
    if (value) setQuery(value.title);
  }, [value]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || (value && q === value.title)) {
      setHits([]);
      setSearching(false);
      if (value && q === value.title) setOpen(false);
      return;
    }
    const current = ++request.current;
    setSearching(true);
    const handle = window.setTimeout(() => {
      void searchReviewTitleSuggestions(workType, q)
        .then((next) => {
          if (request.current !== current) return;
          setHits(next);
          setSearching(false);
          setOpen(true);
          setActiveIndex(0);
        })
        .catch(() => {
          if (request.current !== current) return;
          setHits([]);
          setSearching(false);
          setOpen(true);
        });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [query, value, workType]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  function choose(hit: ReviewTitleSuggestion) {
    if (claiming) return;
    setQuery(hit.title);
    setOpen(false);
    setClaimError(null);
    const library = selectedFromLibrary(hit);
    if (library) {
      onChange(library);
      return;
    }
    onChange(null);
    setClaiming(true);
    void claimReviewTitle({
      workType,
      igdbId: hit.igdbId,
      tvdbId: hit.tvdbId,
      platformSlug: hit.platformSlug,
    })
      .then((claimed) => {
        if ("error" in claimed) {
          setClaimError(claimed.error);
          onChange(null);
          return;
        }
        onChange(claimed);
      })
      .catch(() => {
        setClaimError("That title could not be saved.");
        onChange(null);
      })
      .finally(() => setClaiming(false));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(hits.length > 0);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((index) => Math.min(index + 1, Math.max(hits.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && open && hits[activeIndex]) {
      event.preventDefault();
      choose(hits[activeIndex]);
    }
  }

  const activeId = open && hits[activeIndex] ? `${listId}-${hits[activeIndex].key}` : undefined;

  return (
    <div className="search-select" ref={rootRef}>
      {value ? (
        <>
          <input type="hidden" name="workSlug" value={value.slug} />
          <input type="hidden" name="workId" value={value.id} />
        </>
      ) : null}
      <input
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-label="Title"
        aria-activedescendant={activeId}
        aria-invalid={invalid || undefined}
        aria-busy={claiming || undefined}
        autoComplete="off"
        placeholder="Search for title to review..."
        value={query}
        disabled={claiming}
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          setClaimError(null);
          if (value && next !== value.title) onChange(null);
          if (next.trim().length >= 2) {
            setHits([]);
            setSearching(true);
            setOpen(true);
          } else {
            setHits([]);
            setSearching(false);
            setOpen(false);
          }
        }}
        onFocus={() => {
          if (hits.length > 0 && query.trim() !== value?.title) setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      {claiming ? <p className="meta">Saving the title…</p> : null}
      {claimError ? (
        <p className="form-error" role="alert">
          {claimError}
        </p>
      ) : null}
      {open ? (
        <ul className="search-select-menu" id={listId} role="listbox" aria-label="Title">
          {searching && hits.length === 0 ? (
            <li className="search-select-empty">Searching…</li>
          ) : hits.length > 0 ? (
            hits.map((hit, index) => {
              const detail = [hit.platformName, hit.year].filter(Boolean).join(" · ");
              return (
                <li key={hit.key}>
                  <button
                    id={`${listId}-${hit.key}`}
                    className="search-select-option"
                    type="button"
                    role="option"
                    aria-selected={value?.id === hit.workId && (value.platform?.id ?? null) === hit.platformId}
                    data-active={index === activeIndex ? "true" : undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(hit)}
                  >
                    {hit.coverUrl ? (
                      <img className="search-select-option-art" src={hit.coverUrl} alt="" />
                    ) : (
                      <span className="search-select-option-art" aria-hidden="true" />
                    )}
                    <span className="search-select-option-copy">
                      <span>{hit.title}</span>
                      {detail ? <span className="meta">{detail}</span> : null}
                    </span>
                  </button>
                </li>
              );
            })
          ) : (
            <li className="search-select-empty">No titles match.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
