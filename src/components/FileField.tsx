"use client";

import { useEffect, useRef, useState } from "react";
import { ACCEPT } from "@/config";
import { fileTypeError } from "@/lib/validate";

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
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  // The parent clears the file (rejected type, Remove button, reset) but the
  // native input keeps its own value — drop it too so the picker re-fires.
  useEffect(() => {
    if (!file && inputRef.current?.files?.length) {
      inputRef.current.value = "";
    }
  }, [file]);

  function pick(next: File | null) {
    setError("");
    onChange(next);
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    const problem = dropped ? fileTypeError(dropped) : undefined;
    if (problem) {
      setError(problem);
      return;
    }
    if (dropped) pick(dropped);
  }

  return (
    <div
      onDragEnter={() => {
        dragDepth.current++;
        setDragging(true);
      }}
      onDragLeave={() => {
        dragDepth.current--;
        if (dragDepth.current <= 0) {
          dragDepth.current = 0;
          setDragging(false);
        }
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      className={`rounded-lg transition-colors ${
        dragging
          ? "ring-2 ring-indigo-500/40 bg-indigo-50 dark:bg-indigo-950/40"
          : ""
      }`}
    >
      <div className="flex items-center gap-2">
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => pick(event.target.files?.[0] ?? null)}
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
            onClick={() => pick(null)}
            className="shrink-0 text-sm font-medium text-zinc-500 underline underline-offset-2 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Remove
          </button>
        )}
      </div>
      <p className="mt-1 px-1 text-xs text-zinc-400 dark:text-zinc-500">
        {error ? (
          <span className="text-red-600 dark:text-red-400">{error}</span>
        ) : (
          "Drop a file here, or use Choose file."
        )}
      </p>
    </div>
  );
}