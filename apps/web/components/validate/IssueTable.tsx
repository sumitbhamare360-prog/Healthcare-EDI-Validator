"use client";

import { useState, useMemo } from 'react';
import { 
  AlertCircle, AlertTriangle, Zap, MessageCircle, Play, ChevronDown 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ValidationIssue } from '@/types/edi';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import AISlideOver from './AISlideOver';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

interface Summary {
  total: number;
  errors: number;
  warnings: number;
  passed: number;
}

interface Props {
  issues: ValidationIssue[];
  summary: Summary;
  loading: boolean;
  onFixIssue: (issue: ValidationIssue, fix: string) => void;
}

export default function IssueTable({ issues, summary, loading, onFixIssue }: Props) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<ValidationIssue | null>(null);
  const [showAI, setShowAI] = useState(false);
  const setValidationResult = useAppStore((state) => state.setValidationResult);

  const severityIcon = {
    error: AlertCircle,
    warning: AlertTriangle,
  };

  const sortedIssues = useMemo(() => {
    return [...issues].sort((a, b) => {
      const severityOrder = { error: 0, warning: 1 };
      return (severityOrder[a.severity as keyof typeof severityOrder] || 1) - (severityOrder[b.severity as keyof typeof severityOrder] || 1);
    });
  }, [issues]);

  const handleRowExpand = (issueId: string) => {
    setExpandedRow(expandedRow === issueId ? null : issueId);
  };

  const handleAIOpen = (issue: ValidationIssue) => {
    setSelectedIssue(issue);
    setShowAI(true);
  };

  const handleFixApply = (fix: string) => {
    if (selectedIssue) {
      onFixIssue(selectedIssue, fix);
    }
  };

  if (loading) {
    return (
      <Card className="shadow-xl">
        <CardContent className="p-12">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-surface rounded w-3/4 mx-auto"></div>
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-20 bg-surface/50 rounded-xl"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-6">
        {sortedIssues.map((issue, index) => {
          const issueKey = `${issue.segment}-${issue.element}-${index}`;
          const Icon = severityIcon[issue.severity as keyof typeof severityIcon] || AlertCircle;
          const isExpanded = expandedRow === issueKey;

          return (
            <motion.div
              key={issueKey}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group"
            >
              <motion.div
                whileHover={{ scale: 1.005 }}
                className="relative rounded-2xl glass p-6 hover:shadow-2xl border border-border/50 hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => handleRowExpand(issueKey)}
              >
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className={`flex-shrink-0 p-2 rounded-xl bg-${issue.severity}/10 border border-${issue.severity}/30 shadow-lg`}>
                    <Icon className={`h-6 w-6 text-${issue.severity}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-mono font-bold text-xl text-text truncate">
                        {issue.segment}.{issue.element || issue.element_position || '?'}
                      </h4>
                      <Badge variant={issue.severity as any}>
                        {issue.severity?.toUpperCase()}
                      </Badge>
                      <div className="ml-auto flex gap-1">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAIOpen(issue);
                          }}
                          title="AI Explain"
                        >
                          <Zap className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Apply quick fix
                          }}
                          title="Auto Fix"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-muted font-medium mb-1 font-mono">
                      Current: <code className="bg-codebg px-2 py-1 rounded font-mono text-primary">{issue.value || '(empty)'}</code>
                    </p>
                    <p className="text-text/90 text-sm leading-relaxed">{issue.error || issue.message}</p>
                  </div>
                </div>

                {/* Expandable Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-border/30 pt-4 mt-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div>
                          <h5 className="font-semibold text-text mb-2 flex items-center gap-2">
                            <MessageCircle className="h-4 w-4 text-muted" />
                            Rule Details
                          </h5>
                          <p className="text-muted">{issue.explanation || 'Detailed explanation of why this violates HIPAA X12 standards.'}</p>
                        </div>
                        <div>
                          <h5 className="font-semibold text-text mb-2 flex items-center gap-2">
                            <Zap className="h-4 w-4 text-primary" />
                            Expected Format
                          </h5>
                          <div className="space-y-2">
                            <div className="bg-codebg p-3 rounded-xl font-mono text-xs">
                              Expected: <span className="font-bold text-success">{issue.expected_value || 'Valid NPI/Date/ID'}</span>
                            </div>
                            {issue.suggestion && (
                              <Button 
                                size="sm"
                                className="w-full justify-center"
                                onClick={() => {
                                  if (issue.suggestion) {
                                    onFixIssue(issue, issue.suggestion);
                                  }
                                }}
                              >
                                Apply AI Fix: "{issue.suggestion}"
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* AI Slideover */}
      <AISlideOver 
        issue={selectedIssue || null}
        open={showAI}
        onClose={() => setShowAI(false)}
        onFixApply={handleFixApply}
      />
    </>
  );
}

