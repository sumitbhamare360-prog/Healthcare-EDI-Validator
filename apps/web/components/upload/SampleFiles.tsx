"use client";

import { Download, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const samples = [
  {
    name: 'valid_837.edi',
    description: 'Valid 837P Professional Claim - single claim, all segments compliant',
    path: '/sample-files/valid_837.edi',
    status: 'success' as const
  },
  {
    name: 'invalid_837.edi', 
    description: 'Invalid 837P with errors - missing SV1, invalid NPI format, date errors',
    path: '/sample-files/invalid_837.edi',
    status: 'error' as const
  },
  {
    name: 'sample_835.edi',
    description: '835 Remittance Advice - multiple CLP segments with adjustments',
    path: '/sample-files/sample_835.edi',
    status: 'success' as const
  },
  {
    name: 'sample_834.edi',
    description: '834 Benefit Enrollment - multiple INS, dependents, maintenance',
    path: '/sample-files/sample_834.edi',
    status: 'warning' as const
  }
];

interface Props {
  onSelect: (file: File) => Promise<void>;
}

export default function SampleFiles({ onSelect }: Props) {
  const [loadingFile, setLoadingFile] = useState<string | null>(null);

  const handleSampleClick = async (path: string, name: string) => {
    if (loadingFile) return;
    try {
      setLoadingFile(name);
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = path.startsWith("http") ? path : `${origin}${path}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch sample");
      const buffer = await res.arrayBuffer();
      const file = new File([buffer], name, { type: 'text/plain' });
      await onSelect(file);
    } catch (error) {
      console.error('Failed to load sample:', error);
    } finally {
      setLoadingFile(null);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-text flex items-center gap-2">
        <FileText className="h-6 w-6 text-primary" />
        Try Sample Files
      </h3>
      <div className="grid md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
        {samples.map((sample) => (
          <motion.div
            key={sample.name}
            whileHover={{ scale: 1.02, y: -2 }}
            className="group rounded-2xl border border-border/50 p-6 hover:border-primary/50 hover:shadow-xl hover:bg-surface/50 transition-all duration-300 cursor-pointer bg-surface/20 backdrop-blur-sm relative overflow-hidden"
            onClick={() => handleSampleClick(sample.path, sample.name)}
          >
            {loadingFile === sample.name && (
              <div className="absolute inset-0 bg-surface/50 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            )}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 pt-1">
                {sample.status === 'success' && <ShieldCheck className="h-8 w-8 text-success" />}
                {sample.status === 'error' && <AlertTriangle className="h-8 w-8 text-error" />}
                {sample.status === 'warning' && <AlertTriangle className="h-8 w-8 text-warning" />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-mono text-lg font-bold text-text truncate group-hover:text-primary">
                  {sample.name}
                </h4>
                <p className="text-muted mt-1 line-clamp-2">{sample.description}</p>
              </div>
              <Download className="h-5 w-5 text-muted group-hover:text-primary transition-colors mt-1 flex-shrink-0" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
