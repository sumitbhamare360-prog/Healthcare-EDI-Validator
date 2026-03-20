"use client";

import DropZone from '@/components/upload/DropZone';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

export default function UploadPage() {
  const currentFileId = useAppStore((state) => state.currentFileId);

  return (
    <main className="container mx-auto min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-text via-primary to-success bg-clip-text text-transparent mb-6">
            Upload EDI Files
          </h1>
          <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed">
            Drag & drop single files or ZIP batches for instant parsing and validation. Supports all major healthcare transactions.
          </p>
        </motion.div>

        <DropZone />

        {currentFileId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center"
          >
            <p className="text-lg text-success font-semibold flex items-center justify-center gap-2 mb-4">
              <CheckCircle className="h-6 w-6" />
              Successfully processed! Viewing <code className="font-mono bg-codebg px-2 py-1 rounded text-sm">{currentFileId.slice(-8)}</code>
            </p>
            <Link href={`/results/${currentFileId}`} className="inline-flex items-center gap-2 bg-primary/90 hover:bg-primary text-surface px-6 py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300">
              View Results -&gt;
            </Link>
          </motion.div>
        )}
      </div>
    </main>
  );
}

