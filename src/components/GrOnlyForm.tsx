"use client";

import { useState } from "react";
import Banner from "./Banner";
import Field from "./Field";
import FileField from "./FileField";
import SubmitButton from "./SubmitButton";
import { FIELD_NAMES, WEBHOOK_URL_GR } from "@/config";
import { FILE_REQUIRED, fileTypeError } from "@/lib/validate";

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

export default function GrOnlyForm() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [formKey, setFormKey] = useState(0);

  const submitting = status === "submitting";

  function selectFile(next: File | null) {
    setFile(next);
    setError("");
    if (status !== "idle") setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!file) {
      setError(FILE_REQUIRED);
      setStatus("idle");
      return;
    }

    const typeProblem = fileTypeError(file);
    if (typeProblem) {
      setError(typeProblem);
      setStatus("idle");
      return;
    }
    setError("");

    if (!WEBHOOK_URL_GR) {
      setStatus("unconfigured");
      return;
    }

    setStatus("submitting");

    try {
      const formData = new FormData();
      formData.append(FIELD_NAMES.gr, file, file.name);

      const response = await fetch(WEBHOOK_URL_GR, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`The server responded with status ${response.status}.`);
      }

      setFile(null);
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
      <Field id="gr" label="GR" error={error} hint="Excel file (.xlsx)">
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
