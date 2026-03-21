"use client";

import { useMemo, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import IssueTable from '@/components/validate/IssueTable';
import SummaryRibbon from '@/components/validate/SummaryRibbon';
import { Download, Funnel } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { motion } from 'framer-motion';
import { ValidationIssue } from '@/types/edi';

export default function ValidationPage() {
  const params = useParams();
  const fileId = params.fileId as string;
  
  const { 
    validationResult, 
    parseResult, 
    isValidating,
    setValidationResult, 
    setParseResult, 
    setLoading: setStoreLoading 
  } = useAppStore();

  const [loading, setLoading] = useState(!validationResult);
  const [filters, setFilters] = useState({ severity: 'all' as 'all' | 'error' | 'warning', segment: '' });

  useEffect(() => {
    async function initFetch() {
      if (validationResult) {
        setLoading(false);
        return;
      }
      try {
        if (!parseResult) return; // need parseResult to validate natively if store is entirely empty
        setLoading(true);
        const { validateFile } = await import('@/lib/api');
        const res = await validateFile({
          transaction_type: parseResult.transaction_type,
          segments: parseResult.segments,
          fileId: fileId
        });
        setValidationResult(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (fileId) initFetch();
  }, [fileId, validationResult, parseResult, setValidationResult]);

  const filteredIssues = useMemo(() => {
    let issues = validationResult?.issues || [];
    if (filters.severity !== 'all') {
      issues = issues.filter(i => i.severity === filters.severity);
    }
    if (filters.segment) {
      issues = issues.filter(i => i.segment?.includes(filters.segment.toUpperCase()));
    }
    return issues;
  }, [validationResult?.issues, filters]);

  const summary = useMemo(() => ({
    total: validationResult?.issues.length || 0,
    errors: validationResult?.issues.filter(i => i.severity === 'error').length || 0,
    warnings: validationResult?.issues.filter(i => i.severity === 'warning').length || 0,
    passed: (parseResult?.segments.length || 0) - (validationResult?.issues.length || 0),
  }), [validationResult, parseResult]);

  const handleExport = (format: 'pdf' | 'json') => {
    if (format === 'json' && validationResult) {
      const blob = new Blob([JSON.stringify(validationResult, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `validation_${fileId}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleFixIssue = async (issue: ValidationIssue, fix: string) => {
    if (!parseResult) return;
    
    // Updates the segment value in the local parseResult state
    const updatedSegments = parseResult.segments.map(s => {
      if (s.id === issue.segment && s.loop === issue.loop) {
        const newElements = [...s.elements];
        if (issue.element_position !== undefined) {
          newElements[issue.element_position - 1] = fix; 
        } else {
          const idx = newElements.indexOf(issue.value || '');
          if (idx !== -1) newElements[idx] = fix;
        }
        return { ...s, elements: newElements };
      }
      return s;
    });

    const updatedParseResult = { ...parseResult, segments: updatedSegments };
    setParseResult(updatedParseResult);

    // Re-calls validateFile with the updated segments
    try {
      setStoreLoading('validating', true);
      const { validateFile } = await import('@/lib/api');
      const res = await validateFile({
        transaction_type: updatedParseResult.transaction_type,
        segments: updatedSegments,
        fileId: fileId
      });
      setValidationResult(res);
      alert("Fix applied — re-validating... Done");
    } catch (e) {
      console.error(e);
      alert("Validation failed after apply fix.");
    } finally {
      setStoreLoading('validating', false);
    }
  };

  const revalidate = async () => {
    if (!parseResult) return;
    try {
      setStoreLoading('validating', true);
      const { validateFile } = await import('@/lib/api');
      const res = await validateFile({
        transaction_type: parseResult.transaction_type,
        segments: parseResult.segments,
        fileId: fileId
      });
      setValidationResult(res);
    } finally {
      setStoreLoading('validating', false);
    }
  };

  if (loading || isValidating) {
    return (
      <div className="container mx-auto p-12">
        <div className="max-w-md mx-auto text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-primary border-4 mx-auto mb-6" />
          <p className="text-xl font-semibold text-text">Running validation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <SummaryRibbon summary={summary} />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black bg-gradient-to-r from-error to-warning bg-clip-text text-transparent">
              Validation Results
            </h1>
            <Badge variant="muted" className="font-mono">
              {fileId.slice(-8)}
            </Badge>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={revalidate} className="gap-2">
              <Funnel className="h-4 w-4" />
              Re-run Validation
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleExport('json')} className="gap-2">
                JSON
              </Button>
            </div>
          </div>
        </div>

        <Card className="mb-8 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text">Severity:</label>
                <div className="flex gap-1">
                  <Button 
                    variant={filters.severity === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilters(p => ({ ...p, severity: 'all' }))}
                  >
                    All
                  </Button>
                  <Button 
                    variant={filters.severity === 'error' ? 'default' : 'outline'}
                    size="sm"
                    className="bg-error text-surface hover:bg-error/90"
                    onClick={() => setFilters(p => ({ ...p, severity: 'error' }))}
                  >
                    Errors ({summary.errors})
                  </Button>
                  <Button 
                    variant={filters.severity === 'warning' ? 'default' : 'outline'}
                    size="sm"
                    className="bg-warning text-surface hover:bg-warning/90"
                    onClick={() => setFilters(p => ({ ...p, severity: 'warning' }))}
                  >
                    Warnings ({summary.warnings})
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-auto">
                <label className="text-sm font-medium text-text">Segment:</label>
                <input 
                  type="text" 
                  placeholder="NM1, CLM, SV1..."
                  value={filters.segment}
                  onChange={(e) => setFilters(p => ({ ...p, segment: e.target.value }))}
                  className="w-32 px-3 py-2 rounded-xl border border-border/50 bg-surface text-text placeholder:text-muted focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <IssueTable 
            issues={filteredIssues}
            summary={summary}
            loading={false}
            onFixIssue={handleFixIssue}
          />
        </motion.div>
      </div>
    </div>
  );
}
