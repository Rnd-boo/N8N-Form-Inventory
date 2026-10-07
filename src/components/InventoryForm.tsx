"use client";

import { useState } from "react";
import Banner from "./Banner";
import Combobox from "./Combobox";
import Field from "./Field";
import FileField from "./FileField";
import SubmitButton from "./SubmitButton";
import { BRANCHES, FIELD_NAMES, WEBHOOK_URL } from "@/config";
import { extractSheetUrl } from "@/lib/sheet-url";
import { FILE_REQUIRED, fileTypeError } from "@/lib/validate";

type FormValues = {
  branch: string;
  date: string;
  month: string;
  year: string;
  file: File | null;
};

type FieldKey = keyof FormValues;
type Errors = Partial<Record<FieldKey, string>>;
type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

const INITIAL_VALUES: FormValues = {
  branch: "",
  date: "",
  month: "",
  year: "2026",
  file: null,
};

const inputClass = (invalid: boolean) =>
  `w-full rounded-lg border px-3 py-2.5 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 ${
    invalid
      ? "border-red-400 bg-white text-zinc-900 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60 dark:bg-zinc-900 dark:text-zinc-100"
      : "border-zinc-300 bg-white text-zinc-900 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
  }`;

export default function InventoryForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  const submitting = status === "submitting";

  function set<K extends FieldKey>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (sheetUrl) setSheetUrl(null);
    if (status !== "idle") setStatus("idle");
  }

  function validate(): Errors {
    const next: Errors = {};

    if (!values.branch) next.branch = "Please select a branch.";
    if (!values.date) next.date = "Date is required.";

    if (!values.month) {
      next.month = "Month is required.";
    } else {
      const month = Number(values.month);
      if (!Number.isInteger(month) || month < 1 || month > 12) {
        next.month = "Enter a month between 1 and 12.";
      }
    }

    if (!values.year) {
      next.year = "Year is required.";
    } else if (!/^\d{4}$/.test(values.year.trim())) {
      next.year = "Enter a 4-digit year.";
    }

    if (!values.file) {
      next.file = FILE_REQUIRED;
    } else {
      const typeProblem = fileTypeError(values.file);
      if (typeProblem) next.file = typeProblem;
    }

    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      return;
    }

    if (!WEBHOOK_URL) {
      setStatus("unconfigured");
      return;
    }

    setStatus("submitting");

    try {
      const formData = new FormData();
      formData.append(FIELD_NAMES.branch, values.branch);
      formData.append(FIELD_NAMES.date, values.date.trim());
      formData.append(FIELD_NAMES.month, String(Number(values.month)));
      formData.append(FIELD_NAMES.year, values.year.trim());
      if (values.file) {
        formData.append(FIELD_NAMES.gr, values.file, values.file.name);
      }

      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`The server responded with status ${response.status}.`);
      }

      const url = extractSheetUrl(await response.text());

      setValues(INITIAL_VALUES);
      setErrors({});
      setFormKey((key) => key + 1);
      setStatus("success");

      if (url) {
        setSheetUrl(url);
        // Auto-open in a new tab. Some browsers block this (it happens after an
        // await), so the success banner always keeps a clickable link as fallback.
        window.open(url, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
      setStatus("error");
    }
  }

  return (
    <form
      key={formKey}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <Field id="branch" label="Branch" error={errors.branch}>
        <Combobox
          id="branch"
          options={BRANCHES}
          value={values.branch}
          onChange={(value) => set("branch", value)}
          placeholder="Select or type a branch…"
          invalid={Boolean(errors.branch)}
          disabled={submitting}
        />
      </Field>

      <Field id="date" label="Date" error={errors.date}>
        <input
          id="date"
          type="text"
          value={values.date}
          disabled={submitting}
          aria-invalid={Boolean(errors.date) || undefined}
          onChange={(event) => set("date", event.target.value)}
          className={inputClass(Boolean(errors.date))}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field id="month" label="Month" error={errors.month}>
          <input
            id="month"
            type="number"
            min={1}
            max={12}
            step={1}
            inputMode="numeric"
            placeholder="1–12"
            value={values.month}
            disabled={submitting}
            aria-invalid={Boolean(errors.month) || undefined}
            onChange={(event) => set("month", event.target.value)}
            className={inputClass(Boolean(errors.month))}
          />
        </Field>

        <Field id="year" label="Year" error={errors.year}>
          <input
            id="year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="2026"
            value={values.year}
            disabled={submitting}
            aria-invalid={Boolean(errors.year) || undefined}
            onChange={(event) => set("year", event.target.value)}
            className={inputClass(Boolean(errors.year))}
          />
        </Field>
      </div>

      <Field id="gr" label="GR" error={errors.file} hint="Excel file (.xlsx)">
        <FileField
          id="gr"
          file={values.file}
          onChange={(file) => set("file", file)}
          disabled={submitting}
        />
      </Field>

      {status === "success" && (
        <Banner kind="success">
          Submitted successfully.
          {sheetUrl && (
            <>
              {" "}
              <a
                href={sheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-green-950 dark:hover:text-green-200"
              >
                Open spreadsheet
              </a>
            </>
          )}
        </Banner>
      )}

      {status === "error" && (
        <Banner kind="error">Submission failed. {submitError}</Banner>
      )}

      {status === "unconfigured" && (
        <Banner kind="warning">
          Webhook URL is not set — add{" "}
          <code className="font-mono text-[0.9em]">WEBHOOK_URL</code> to{" "}
          <code className="font-mono text-[0.9em]">src/config.ts</code>.
        </Banner>
      )}

      <SubmitButton submitting={submitting} />
    </form>
  );
}
