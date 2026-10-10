"use client";

import { useState } from "react";
import Banner from "./Banner";
import Combobox from "./Combobox";
import Field from "./Field";
import FileField from "./FileField";
import SubmitButton from "./SubmitButton";
import { BRANCHES, FIELD_NAMES, WEBHOOK_URL_GR } from "@/config";
import { fileTypeError } from "@/lib/validate";

type Errors = { branch?: string; file?: string };
type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

export default function GrOnlyForm() {
  const [branch, setBranch] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [formKey, setFormKey] = useState(0);

  const submitting = status === "submitting";

  function clearError(key: keyof Errors) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function resetStatus() {
    if (status !== "idle") setStatus("idle");
  }

  function handleBranch(value: string) {
    setBranch(value);
    clearError("branch");
    resetStatus();
  }

  function selectFile(next: File | null) {
    setFile(next);
    clearError("file");
    resetStatus();
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!branch) next.branch = "Please select a branch.";
    if (file) {
      const typeProblem = fileTypeError(file);
      if (typeProblem) next.file = typeProblem;
    }
    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      return;
    }

    if (!WEBHOOK_URL_GR) {
      setStatus("unconfigured");
      return;
    }

    setStatus("submitting");

    try {
      const formData = new FormData();
      formData.append(FIELD_NAMES.branch, branch);
      // GR is optional — the n8n webhook must tolerate requests without it.
      if (file) formData.append(FIELD_NAMES.gr, file, file.name);

      const response = await fetch(WEBHOOK_URL_GR, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`The server responded with status ${response.status}.`);
      }

      setBranch("");
      setFile(null);
      setErrors({});
      setFormKey((key) => key + 1);
      setMessage((await response.text()).trim());
      setStatus("success");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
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
          value={branch}
          onChange={handleBranch}
          placeholder="Select or type a branch…"
          invalid={Boolean(errors.branch)}
          disabled={submitting}
        />
      </Field>

      <Field id="gr" label="GR" error={errors.file} hint="Excel file (.xlsx) — optional">
        <FileField
          id="gr"
          file={file}
          onChange={selectFile}
          disabled={submitting}
        />
      </Field>

      {status === "success" && (
        <Banner kind="success">{message || "Submitted successfully."}</Banner>
      )}

      {status === "error" && (
        <Banner kind="error">Submission failed. {message}</Banner>
      )}

      {status === "unconfigured" && (
        <Banner kind="warning">
          Webhook URL is not set — add{" "}
          <code className="font-mono text-[0.9em]">WEBHOOK_URL_GR</code> to{" "}
          <code className="font-mono text-[0.9em]">src/config.ts</code>.
        </Banner>
      )}

      <SubmitButton submitting={submitting} />
    </form>
  );
}