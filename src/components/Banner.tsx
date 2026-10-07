const STYLES: Record<string, string> = {
  success:
    "border-green-200 bg-green-50 text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300",
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300",
  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
};

export default function Banner({
  kind,
  children,
}: {
  kind: keyof typeof STYLES;
  children: React.ReactNode;
}) {
  return (
    <div
      role={kind === "success" ? "status" : "alert"}
      className={`rounded-lg border px-3 py-2.5 text-sm font-medium whitespace-pre-wrap break-words ${STYLES[kind]}`}
    >
      {children}
    </div>
  );
}
