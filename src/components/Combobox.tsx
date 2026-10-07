"use client";

import { useEffect, useId, useRef, useState } from "react";

type ComboboxProps = {
  id: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
};

/**
 * Searchable single-select input (combobox).
 * Type to filter, ArrowUp/ArrowDown to move, Enter to pick, Escape to cancel.
 */
export default function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder = "Type to search…",
  invalid = false,
  disabled = false,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  // Close and revert when clicking outside.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
        setQuery(value);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, value]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const term = query.trim().toLowerCase();
  const committed = value.trim().toLowerCase();
  // Show everything until the user actually types a new term.
  const filtered =
    term && term !== committed
      ? options.filter((option) => option.toLowerCase().includes(term))
      : options;

  function select(option: string) {
    onChange(option);
    setQuery(option);
    setOpen(false);
    setActiveIndex(0);
  }

  function closeAndRevert() {
    setOpen(false);
    setQuery(value);
    setActiveIndex(0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((index) =>
          index < filtered.length - 1 ? index + 1 : index,
        );
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(Math.max(filtered.length - 1, 0));
      } else {
        setActiveIndex((index) => (index > 0 ? index - 1 : index));
      }
      return;
    }

    if (event.key === "Enter") {
      if (open && filtered[activeIndex]) {
        event.preventDefault();
        select(filtered[activeIndex]);
      }
      return;
    }

    if (event.key === "Escape" || event.key === "Tab") {
      if (open) {
        if (event.key === "Escape") event.preventDefault();
        closeAndRevert();
      }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && filtered[activeIndex] ? `${listId}-${activeIndex}` : undefined
        }
        aria-invalid={invalid || undefined}
        disabled={disabled}
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          if (!open) setOpen(true);
          // Clear the selection as soon as the text no longer matches it.
          if (event.target.value !== value) onChange("");
        }}
        onFocus={() => !disabled && setOpen(true)}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.parentElement?.contains(event.relatedTarget)) {
            closeAndRevert();
          }
        }}
        className={`w-full rounded-lg border px-3 py-2.5 text-sm shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-zinc-100 dark:disabled:bg-zinc-800 ${
          invalid
            ? "border-red-400 bg-white text-zinc-900 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60 dark:bg-zinc-900 dark:text-zinc-100"
            : "border-zinc-300 bg-white text-zinc-900 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        }`}
      />

      {open && filtered.length > 0 && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {filtered.map((option, index) => (
            <li
              key={option}
              id={`${listId}-${index}`}
              data-index={index}
              role="option"
              aria-selected={option === value}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(event) => {
                // mousedown so it fires before the input blurs
                event.preventDefault();
                select(option);
              }}
              className={`cursor-pointer px-3 py-2 text-sm ${
                index === activeIndex
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "text-zinc-700 dark:text-zinc-300"
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      )}

      {open && filtered.length === 0 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-500 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
          No matching branch
        </div>
      )}
    </div>
  );
}
