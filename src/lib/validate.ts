import { ACCEPT } from "@/config";

export const FILE_REQUIRED = "Please attach the GR file.";

/** Returns an error message when the file's extension is not in `ACCEPT`. */
export function fileTypeError(file: File): string | undefined {
  const allowed = ACCEPT.split(",")
    .map((extension) => extension.trim().toLowerCase())
    .filter(Boolean);

  if (!allowed.some((extension) => file.name.toLowerCase().endsWith(extension))) {
    return `Only ${allowed.join(", ")} files are allowed.`;
  }

  return undefined;
}
