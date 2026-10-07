const SPREADSHEET_MIME = "application/vnd.google-apps.spreadsheet";

type DriveFile = {
  id?: unknown;
  mimeType?: unknown;
};

/**
 * Pull the spreadsheet id out of the n8n response and build a Google Sheets URL.
 * Accepts either a bare object or an array of Drive files (what the Drive API returns).
 */
export function extractSheetUrl(raw: string): string | null {
  if (!raw.trim()) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  const entries = ((Array.isArray(parsed) ? parsed : [parsed]) as DriveFile[])
    .filter(
      (entry) =>
        typeof entry === "object" &&
        entry !== null &&
        typeof entry.id === "string",
    )
    .map((entry) => ({
      id: entry.id as string,
      mimeType: typeof entry.mimeType === "string" ? entry.mimeType : undefined,
    }));

  if (entries.length === 0) return null;

  const file =
    entries.find((entry) => entry.mimeType === SPREADSHEET_MIME) ??
    entries[0];

  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(file.id)}`;
}
