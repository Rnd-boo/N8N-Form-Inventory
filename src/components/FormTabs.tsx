"use client";

import { useState } from "react";
import GrOnlyForm from "./GrOnlyForm";
import InventoryForm from "./InventoryForm";

const TABS = [
  { id: "full", label: "Create New" },
  { id: "gr", label: "Update GR" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function FormTabs() {
  const [active, setActive] = useState<TabId>("full");

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.id === active);
    if (event.key === "ArrowRight") {
      setActive(TABS[(index + 1) % TABS.length].id);
    } else if (event.key === "ArrowLeft") {
      setActive(TABS[(index - 1 + TABS.length) % TABS.length].id);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div
        role="tablist"
        aria-label="Submission type"
        onKeyDown={handleKeyDown}
        className="flex border-b border-zinc-200 px-2 dark:border-zinc-800"
      >
        {TABS.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={`-mb-px border-b-2 px-4 py-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                selected
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6">
        <div
          role="tabpanel"
          id={`panel-${active}`}
          aria-labelledby={`tab-${active}`}
          tabIndex={0}
        >
          {active === "full" ? <InventoryForm /> : <GrOnlyForm />}
        </div>
      </div>
    </div>
  );
}
