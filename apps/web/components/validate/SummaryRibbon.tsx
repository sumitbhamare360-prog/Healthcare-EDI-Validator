"use client";

import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';

interface Summary {
  total: number;
  errors: number;
  warnings: number;
  passed: number;
}

interface Props {
  summary: Summary;
}

export default function SummaryRibbon({ summary }: Props) {
  const isValid = summary.errors === 0;
  const severityColor = summary.errors > 0 ? 'error' : summary.warnings > 0 ? 'warning' : 'success';

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50"
    >
      <div className="bg-gradient-to-r from-surface via-surface to-background border-b border-border/50 shadow-xl backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 lg:gap-8">
            {/* Status Badge */}
            <motion.div 
              className="flex items-center gap-3 font-mono font-bold text-2xl"
              animate={{ 
                scale: [1, 1.05, 1],
                color: isValid ? '#10B981' : summary.errors > 0 ? '#EF4444' : '#F59E0B'
              }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {isValid ? (
                <CheckCircle className="h-8 w-8 text-success animate-ping" />
              ) : summary.errors > 0 ? (
                <AlertCircle className="h-8 w-8 text-error animate-pulse" />
              ) : (
                <AlertTriangle className="h-8 w-8 text-warning" />
              )}
              <span className={`bg-gradient-to-r ${severityColor === 'error' ? 'from-error to-red-500' : severityColor === 'warning' ? 'from-warning to-amber-500' : 'from-success to-emerald-500'} bg-clip-text text-transparent`}>
                {summary.total === 0 ? '✅ Perfect' : `${summary.errors} Errors • ${summary.warnings} Warnings`}
              </span>
            </motion.div>

            {/* Stats */}
            <div className="flex items-center gap-6 flex-wrap">
              <div className="text-center">
                <div className="text-3xl font-black text-text">{summary.total}</div>
                <div className="text-sm text-muted uppercase tracking-wide">Total Issues</div>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-black ${summary.errors > 0 ? 'text-error animate-pulse' : 'text-success'}`}>
                  {summary.errors}
                </div>
                <div className="text-sm text-muted uppercase tracking-wide">Errors</div>
              </div>
              <div className="text-center">
                <div className={`text-3xl font-black ${summary.warnings > 0 ? 'text-warning' : 'text-success'}`}>
                  {summary.warnings}
                </div>
                <div className="text-sm text-muted uppercase tracking-wide">Warnings</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-black text-success">{summary.passed}</div>
                <div className="text-sm text-muted uppercase tracking-wide">Passed</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

