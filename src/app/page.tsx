import FormTabs from "@/components/FormTabs";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-10 sm:py-16 dark:bg-black">
      <div className="w-full max-w-md">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            INVENTORY NELAYAN
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Fill in the details below and attach the spreadsheet.
          </p>
        </header>

        <FormTabs />

        <p className="mt-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Each tab posts to its own n8n webhook.
        </p>
      </div>
    </main>
  );
}
