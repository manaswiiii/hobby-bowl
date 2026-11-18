"use client";

import { useId, useMemo, useRef, useState } from "react";
import { matchHobby, suggestHobbies } from "@/domain/normalize";
import { staticLibrary } from "@/repos";

export type HobbyChip = { key: string; name: string; emoji?: string; known: boolean };

const HOBBIES = staticLibrary.raw.hobbies;

/** Resolve typed text to a chip (sync, from the bundled library). */
export function toChip(input: string): HobbyChip | null {
  const m = matchHobby(input, HOBBIES);
  if (!m) return null;
  return m.kind === "library"
    ? { key: m.key, name: m.name, emoji: m.emoji, known: true }
    : { key: m.key, name: m.name, known: false };
}

/**
 * Free-text hobby chips with autocomplete (ARIA combobox).
 * Enter / comma adds; Backspace on empty removes the last chip.
 */
export function HobbyInput({
  chips,
  onChange,
  label = "Your hobbies",
  placeholder = "Type a hobby, e.g. guitar, Korean, Lego…",
  hideChips = false,
}: {
  chips: HobbyChip[];
  onChange: (chips: HobbyChip[]) => void;
  label?: string;
  placeholder?: string;
  hideChips?: boolean;
}) {
  const [text, setText] = useState("");
  /** -1 = nothing chosen: Enter adds exactly what was typed. Arrows/hover pick a suggestion. */
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const listId = `${id}-list`;

  const suggestions = useMemo(
    () => suggestHobbies(text, HOBBIES, 6).filter((s) => !chips.some((c) => c.key === s.key)),
    [text, chips],
  );
  const showList = open && text.trim().length > 0;
  // Last option is always "add exactly what I typed".
  // (only when it isn't already one of the suggestions or chips).
  const rawChip = showList ? toChip(text) : null;
  const showRaw = !!rawChip && !suggestions.some((s) => s.key === rawChip.key) && !chips.some((c) => c.key === rawChip.key);
  const options = showList
    ? [
        ...suggestions.map((s) => ({ type: "lib" as const, ...s })),
        ...(showRaw ? [{ type: "raw" as const, key: "_raw", name: text.trim() }] : []),
      ]
    : [];

  const add = (input: string) => {
    const chip = toChip(input);
    setText("");
    setActive(-1);
    if (!chip || chips.some((c) => c.key === chip.key)) return;
    onChange([...chips, chip]);
  };
  const remove = (key: string) => onChange(chips.filter((c) => c.key !== key));

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-extrabold">
        {label}
      </label>
      {!hideChips && chips.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2" aria-label="Added hobbies">
          {chips.map((c) => (
            <li key={c.key} className="pill gap-1.5 py-1 pr-1.5">
              <span aria-hidden>{c.emoji ?? "✨"}</span>
              {c.name}
              {!c.known && <span className="rounded-full bg-wild-bg px-2 py-0.5 text-xs text-ink">✨ AI</span>}
              <button
                type="button"
                onClick={() => remove(c.key)}
                className="ml-0.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-cream hover:text-ink"
                aria-label={`Remove ${c.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={showList && options.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 && options.length ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className="field w-full py-3 text-base"
          placeholder={placeholder}
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) return add(v.slice(0, -1));
            setText(v);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && options.length) {
              e.preventDefault();
              setActive((a) => (a + 1) % options.length);
            } else if (e.key === "ArrowUp" && options.length) {
              e.preventDefault();
              setActive((a) => (a <= 0 ? options.length - 1 : a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const o = active >= 0 ? options[active] : undefined;
              if (o) add(o.name);
              else if (text.trim()) add(text);
            } else if (e.key === "Escape") {
              setOpen(false);
            } else if (e.key === "Backspace" && !text && chips.length && !hideChips) {
              remove(chips[chips.length - 1].key);
            }
          }}
        />
        {showList && options.length > 0 && (
          <ul id={listId} role="listbox" className="panel absolute inset-x-0 top-full z-20 mt-1 overflow-hidden py-1 shadow-chit">
            {options.map((o, i) => {
              const raw = o.type === "raw";
              const known = raw ? rawChip : null;
              return (
                <li
                  key={o.key}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    add(o.name);
                    inputRef.current?.focus();
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-2 px-3 py-2.5 ${i === active ? "bg-cream" : ""}`}
                >
                  {raw ? (
                    known?.known ? (
                      <>
                        <span aria-hidden>{known.emoji}</span> Add “{o.name}” <span className="text-sm text-muted">→ {known.name}</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden>✨</span> Add “{o.name}”
                        <span className="ml-auto text-xs text-muted">AI writes chits</span>
                      </>
                    )
                  ) : (
                    <>
                      <span aria-hidden>{o.emoji}</span>
                      <span className="font-bold">{o.name}</span>
                      {o.matched !== o.name.toLowerCase() && <span className="text-sm text-muted">({o.matched})</span>}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
