"use client";

import { useEffect, useState } from "react";

import { getStorageMode } from "@/lib/api";

type StorageMode = "supabase" | "memory";

export default function StorageModeBanner() {
  const [mode, setMode] = useState<StorageMode | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    getStorageMode()
      .then((data) => {
        if (active) {
          setMode(data.mode);
        }
      })
      .catch(() => {
        if (active) {
          setMode(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (dismissed || mode !== "memory") {
    return null;
  }

  return (
    <div className="w-full border-b border-warning/40 bg-warning/10 text-warning">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 text-sm sm:px-6 lg:px-8">
        <p>
          {"\u26A0\uFE0F"} Running in memory-only mode. Uploaded files will not persist after a server restart. Configure Supabase to
          enable persistence.
        </p>
        <button
          className="rounded-md border border-warning/40 px-3 py-1 text-xs font-semibold uppercase tracking-wide hover:bg-warning/20"
          onClick={() => setDismissed(true)}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
