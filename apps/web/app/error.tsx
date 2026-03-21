"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { motion } from "framer-motion";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global Error Caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-w-md w-full bg-surface rounded-3xl p-10 border border-error/20 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-error to-rose-500" />
        
        <div className="mx-auto w-24 h-24 bg-error/10 rounded-[2rem] flex items-center justify-center mb-8 rotate-3">
          <AlertCircle className="h-12 w-12 text-error -rotate-3" />
        </div>
        
        <h2 className="text-3xl font-black text-text mb-4 tracking-tight">System Error</h2>
        
        <p className="text-muted mb-10 leading-relaxed">
          We encountered an unexpected error while processing your request. Please try again or return to the dashboard.
        </p>
        
        <div className="flex flex-col gap-3">
          <Button 
            onClick={() => reset()} 
            size="lg" 
            className="w-full bg-error hover:bg-error/90 text-surface shadow-lg shadow-error/20 gap-2 font-bold"
          >
            <RefreshCcw className="h-5 w-5" />
            Try Again
          </Button>
          <Link href="/dashboard" className="w-full">
            <Button variant="outline" size="lg" className="w-full gap-2 border-border/50">
              <Home className="h-5 w-5" />
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
