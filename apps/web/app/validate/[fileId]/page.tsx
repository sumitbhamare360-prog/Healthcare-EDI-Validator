"use client";

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useValidation } from '@/hooks/useValidation'; // assume hook exists or create
import IssueTable from '@/components/validate/IssueTable';
import SummaryRibbon from '@/components/validate/SummaryRibbon';
import { motion } from 'framer-motion';
import { Download, Filter, Funnel } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';

export default function ValidationPage() {
  const params = useParams();
  const fileId = params.fileId as string;
  const { validationResult, loading, revalidate } = useValidation(fileId);
  const parseResult = useAppStore((state) => state.parseResult);
  const [filters, setFilters] = useState({ severity: 'all' as 'all' | 'error' | 'warning', segment: '' });
  const [view, setView] = useState<'table' | 'compact'>('table');
  const [exporting, setExporting] = useState(false);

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
    passed: parseResult?.segments.length - (validationResult?.issues.length || 0),
  }), [validationResult, parseResult]);

  const handleExport = async (format: 'pdf' | 'json') => {
    setExporting(true);
    // Implement export logic
    setTimeout(() => setExporting(false), 2000);
  };

  if (loading) {
    return (
      <div className="container mx-auto p-12">
        <div className="max-w-md mx-auto text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-primary border-4 mx-auto mb-6" />
          <p className="text-xl font-semibold text-text">Running validation...</p>
          <p className="text-muted mt-2">HIPAA rules checking in progress</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Summary Ribbon */}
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
            <Button variant="outline" onClick={() => revalidate()} className="gap-2">
              <Funnel className="h-4 w-4" />
              Re-run Validation
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleExport('pdf')} disabled={exporting} className="gap-2">
                <Download className="h-4 w-4" />
                {exporting ? 'Exporting...' : 'PDF Report'}
              </Button>
              <Button variant="outline" onClick={() => handleExport('json')} disabled={exporting} className="gap-2">
                JSON
              </Button>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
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

        {/* Issues Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <IssueTable 
            issues={filteredIssues}
            summary={summary}
            loading={loading}
            onFixIssue={() => {}} // connect to store
          />
        </motion.div>
      </div>
    </div>
  );
}

