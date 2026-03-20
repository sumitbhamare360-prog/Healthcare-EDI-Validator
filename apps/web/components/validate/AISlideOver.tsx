"use client";

import { useState, useEffect } from 'react';
import { X, MessageCircle, Zap, Lightbulb, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ValidationIssue } from '@/types/edi';
import { Button } from '@/components/ui/Button';
import { askAi } from '@/lib/api';

interface Props {
  issue: ValidationIssue | null;
  open: boolean;
  onClose: () => void;
  onFixApply: (fix: string) => void;
}

export default function AISlideOver({ issue, open, onClose, onFixApply }: Props) {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [typewriterIndex, setTypewriterIndex] = useState(0);

  useEffect(() => {
    if (!issue || !open) return;

    setLoading(true);
    setResponse('');
    setTypewriterIndex(0);

    askAi(
      `Explain this EDI validation error: ${issue.error}. Transaction type: ${issue.transaction_type || '837'}. Suggest a fix with exact value.`,
      issue.transaction_type || '837',
      issue.segment || '',
      issue.error || '',
      issue.value || '',
      { element: issue.element, loop_name: issue.loop }
    ).then(({ explanation, suggested_fix }) => {
      setResponse(explanation || 'AI analysis complete.');
      setLoading(false);
    }).catch(() => {
      setResponse("AI assistant is temporarily unavailable. The issue suggests trying '" + (issue.suggestion || 'a valid value') + "'.");
      setLoading(false);
    });
  }, [issue, open]);

  if (!issue) return null;

  const suggestedFix = issue.suggestion || issue.fix_suggestion || 'Review documentation';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed inset-0 z-[1000] overflow-hidden"
        >
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Slide Over */}
          <motion.div 
            className="relative w-full max-w-2xl h-full bg-surface border-l border-border/50 shadow-2xl overflow-y-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
          >
            {/* Header */}
            <div className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-border/50 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl bg-${issue.severity}/10 border border-${issue.severity}/30`}>
                  <AlertCircle className={`h-6 w-6 text-${issue.severity}`} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-text truncate max-w-xs">
                    {issue.segment}.{issue.element}
                  </h2>
                  <p className="text-muted text-sm font-mono">
                    Current: <code>{issue.value}</code>
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-10 w-10 p-0 hover:bg-surface/50" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* AI Chat Bubble */}
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                      <MessageCircle className="h-4 w-4 text-surface" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-surface/80 backdrop-blur rounded-2xl border border-border/50 p-6 max-w-none">
                      {loading ? (
                        <div className="flex items-center gap-3">
                          <div className="animate-pulse bg-surface/50 rounded-full h-2 w-48 mb-2" />
                          <div className="space-y-1">
                            <div className="h-4 bg-surface/50 rounded w-32 animate-pulse" />
                            <div className="h-4 bg-surface/50 rounded w-64 mt-1 animate-pulse" />
                            <div className="h-4 bg-surface/50 rounded-full w-16 animate-pulse" />
                          </div>
                        </div>
                      ) : (
                        <p className="text-text/90 leading-relaxed whitespace-pre-wrap type-writer">
                          {response}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Suggested Fix */}
              {suggestedFix && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-4 pt-6 border-t border-border/30"
                >
                  <h3 className="font-bold text-xl text-text flex items-center gap-2">
                    <Lightbulb className="h-6 w-6 text-warning" />
                    AI Suggested Fix
                  </h3>
                  <div className="bg-gradient-to-r from-warning/5 to-yellow-500/5 rounded-2xl p-6 border border-warning/20 shadow-inner">
                    <div className="mb-4">
                      <span className="inline-block bg-codebg px-3 py-1 rounded-full text-xs font-mono text-warning font-semibold mb-3">
                        Replace with:
                      </span>
                    </div>
                    <div className="font-mono text-lg bg-codebg p-4 rounded-xl border-2 border-warning/30 shadow-md">
                      <code className="text-warning font-bold">{suggestedFix}</code>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button 
                      size="lg" 
                      className="flex-1 bg-gradient-to-r from-success to-emerald-500 hover:from-success/90 shadow-lg font-semibold"
                      onClick={() => onFixApply(suggestedFix)}
                    >
                      <Zap className="h-5 w-5 mr-2" />
                      Apply Fix Instantly
                    </Button>
                    <Button variant="outline" size="lg" className="flex-1" onClick={onClose}>
                      Review Manually
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

