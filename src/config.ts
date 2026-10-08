/**
 * App configuration — this is the only file you need to edit.
 */

/** Paste your n8n webhook URL here, e.g. "https://n8n.example.com/webhook/abc123" */
export const WEBHOOK_URL = "http://10.10.13.189:5678/webhook-test/5370d2ce-2598-4a44-a8ea-472498e9f54f";

/**
 * Second webhook used by the "GR Only" tab. It receives just the file and
 * answers with plain text (no JSON), which is shown as-is in the form.
 */
export const WEBHOOK_URL_GR = "http://10.10.13.189:5678/webhook-test/postgr";

/** Options shown in the Branch combobox. */
export const BRANCHES = [
  "MJ",
  "RCW",
  "SKCP",
  "SUKICP",
  "NUANSA",
  "NKPM",
  "NFPM",
  "NBC",
  "MHT",
  "CMB",
  "MRL",
  "BSM",
  "MF",
  "NCBC",
  "IRIAN",
];

/** Allowed extension(s) for the GR upload. */
export const ACCEPT = ".xlsx";

/** Names of the fields sent to n8n (FormData keys). */
export const FIELD_NAMES = {
  branch: "branch",
  date: "date",
  month: "month",
  year: "year",
  gr: "GR",
} as const;
