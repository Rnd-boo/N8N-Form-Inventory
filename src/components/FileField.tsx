"use client";

import { useEffect, useRef } from "react";
import { ACCEPT } from "@/config";

export default function FileField({
  id,
  file,
  onChange,
  disabled = false,
}: {
  id: string;
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  // The parent clears the file (rejected type, Remove button, reset) but the
  // native input keeps its own value — drop it too so the picker re-fires.
  useEffect(() => {
    if (!file && inputRef.current?.files?.length) {
      inputRef.current.value = "";
    }
  }, [file]);

  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
      <label
        htmlFor={id}
        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
      >
        Choose file
      </label>
      <span
        className={`min-w-0 flex-1 truncate text-sm ${
          file
            ? "text-zinc-900 dark:text-zinc-100"
            : "text-zinc-400 dark:text-zinc-500"
        }`}
      >
        {file ? file.name : "No file selected"}
      </span>
      {file && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(null)}
          className="shrink-0 text-sm font-medium text-zinc-500 underline underline-offset-2 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Remove
        </button>
      )}
    </div>
  );
}
