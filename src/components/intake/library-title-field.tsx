"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { WorkType } from "@/generated/prisma/client";
import type { LibraryTitleHit } from "@/lib/works/library-title";
import { searchLibraryTitles } from "@/lib/works/library-title-action";

export function LibraryTitleField({
  workType,
  value,
  invalid = false,
  placeholder = "Search for title to review...",
  label = "Title",
  onChange,
}: {
  workType: WorkType;
  value: LibraryTitleHit | null;
  invalid?: boolean;
  placeholder?: string;
  label?: string;
  onChange: (value: LibraryTitleHit | null) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  const [query, setQuery] = useState(value?.title ?? "");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<LibraryTitleHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searching, setSearching] = useState(false);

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
      void searchLibraryTitles(workType, q)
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
        });
    }, 200);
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

  function choose(hit: LibraryTitleHit) {
    setQuery(hit.title);
    onChange(hit);
    setOpen(false);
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

  const activeId = open && hits[activeIndex] ? `${listId}-${hits[activeIndex].id}` : undefined;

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
        aria-label={label}
        aria-activedescendant={activeId}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          if (value && next !== value.title) onChange(null);
          if (next.trim().length >= 2) setOpen(true);
        }}
        onFocus={() => {
          if (hits.length > 0 && query.trim() !== value?.title) setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      {open ? (
        <ul className="search-select-menu" id={listId} role="listbox" aria-label={label}>
          {searching && hits.length === 0 ? (
            <li className="search-select-empty">Searching…</li>
          ) : hits.length > 0 ? (
            hits.map((hit, index) => (
              <li key={hit.id}>
                <button
                  id={`${listId}-${hit.id}`}
                  className="search-select-option"
                  type="button"
                  role="option"
                  aria-selected={value?.id === hit.id}
                  data-active={index === activeIndex ? "true" : undefined}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(hit)}
                >
                  {hit.title}
                </button>
              </li>
            ))
          ) : (
            <li className="search-select-empty">No titles match.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
