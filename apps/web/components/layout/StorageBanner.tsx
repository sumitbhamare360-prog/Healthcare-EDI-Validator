"use client";

import { useEffect, useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { getStorageMode } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

export default function StorageBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (typeof window !== "undefined" && localStorage.getItem("storageBannerDismissed") === "true") {
      return;
    }
    getStorageMode()
      .then((res) => {
        if (mounted && res.mode === "memory") {
          setShow(true);
        }
      })
      .catch(() => { /* silent fallback */ });
    return () => { mounted = false; };
  }, []);

  const handleDismiss = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("storageBannerDismissed", "true");
    }
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-warning/20 border-b border-warning/30 text-warning px-4 py-2 flex items-center justify-center relative z-[100]"
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertTriangle className="h-4 w-4" />
            No persistent storage configured. Operating in memory mode. Uploads will be lost on restart.
          </div>
          <button 
            onClick={handleDismiss} 
            className="absolute right-4 p-1 hover:bg-warning/10 rounded-full transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
