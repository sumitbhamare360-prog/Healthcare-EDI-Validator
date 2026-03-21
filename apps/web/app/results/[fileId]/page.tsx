"use client";

import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import SegmentViewer from '@/components/parse/SegmentViewer';
import LoopTree from '@/components/parse/LoopTree';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ArrowRight, FileText, Clock, Users, DollarSign, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

// getUploadMeta might not exist if the API doesn't have it. The instruction says: "Read parseResult from Zustand store (or re-fetch from GET `/parse` if store is empty)".
// The original code imported getUploadMeta from '@/lib/api' but I overwrote api.ts. I'll mock that UI state or just avoid relying on it if it breaks.

interface Metadata {
  typeIcon: ComponentType<{ className?: string }>;
  transactionType: string;
  sender: string;
  receiver: string;
  date: string;
  segmentCount: number;
  loopCount: number;
}

export default function ParseResultPage() {
  const params = useParams();
  const fileId = params.fileId as string;
  const router = useRouter();
  
  const { 
    parseResult, 
    setParseResult, 
    setValidationResult,
    setLoading: setStoreLoading,
    setError: setStoreError
  } = useAppStore();

  const [localLoading, setLocalLoading] = useState(!parseResult);
  const [localError, setLocalError] = useState<string | null>(null);
  const [selectedLoop, setSelectedLoop] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      if (parseResult) {
        setLocalLoading(false);
        return;
      }
      try {
        setLocalLoading(true);
        const { parseFile } = await import('@/lib/api');
        const res = await parseFile(fileId);
        setParseResult(res);
      } catch (err: any) {
        setLocalError(err.message || "Failed to parse");
      } finally {
        setLocalLoading(false);
      }
    }
    if (fileId) loadData();
  }, [fileId, parseResult, setParseResult]);

  const handleRunValidation = async () => {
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
      router.push(`/validate/${fileId}`);
    } catch (err: any) {
      setStoreError(err.message || "Validation failed");
    } finally {
      setStoreLoading('validating', false);
    }
  };

  const metadata = useMemo((): Metadata | null => {
    if (!parseResult) return null;

    const typeIcon = parseResult.transaction_type === '837' ? FileText : parseResult.transaction_type === '835' ? DollarSign : Users;
    const typeLabel = parseResult.transaction_type === '837' ? '837 Claims' : parseResult.transaction_type === '835' ? '835 Remittance' : '834 Enrollment';

    return {
      typeIcon,
      transactionType: typeLabel,
      sender: parseResult.metadata?.sender_id || 'Unknown',
      receiver: parseResult.metadata?.receiver_id || 'Unknown',
      date: parseResult.metadata?.date || 'Unknown',
      segmentCount: parseResult.segments.length,
      loopCount: parseResult.loops.length,
    };
  }, [parseResult]);

  if (localLoading) {
    return (
      <div className="container mx-auto p-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-primary border-4 mx-auto mb-4" />
          <p className="text-text font-medium">Parsing transaction...</p>
        </motion.div>
      </div>
    );
  }

  if (localError || !parseResult) {
    return (
      <div className="container mx-auto p-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-12 text-center">
            <AlertCircle className="h-12 w-12 text-error mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-text mb-2">Parse Error</h2>
            <p className="text-muted mb-8">{localError || 'Could not parse this file'}</p>
            <Link href="/upload" className="btn-primary">
              Try Another File
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!metadata) {
    return null;
  }

  const TypeIcon = metadata.typeIcon;

  return (
    <div className="min-h-screen">
      {/* Metadata Bar */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-border/50 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
              <TypeIcon className="h-5 w-5 text-primary" />
              <span className="font-mono font-bold text-primary">{metadata.transactionType}</span>
            </div>
            <div className="flex items-center gap-6 text-muted">
              <div className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                Sender: {metadata.sender}
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                Receiver: {metadata.receiver}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {metadata.date}
              </div>
              <Badge variant="muted">{metadata.segmentCount} segments</Badge>
            </div>
            <div className="ml-auto">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRunValidation}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-success to-emerald-500 hover:from-success/90 text-surface font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Run Validation <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Split Layout */}
      <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto px-6 py-12 h-[calc(100vh-140px)]">
        {/* Raw EDI Viewer */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-text flex-1">Raw EDI</h2>
            <Badge variant="muted">syntax highlighted</Badge>
          </div>
          <Card className="h-full shadow-xl border-border/50">
            <CardContent className="h-[600px] p-0 overflow-auto rounded-xl">
              <SegmentViewer 
                segments={parseResult.segments} 
                selectedLoop={selectedLoop}
                fileName={'EDI File'}
              />
            </CardContent>
          </Card>
        </div>

        {/* HL Loop Tree */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-text flex-1">HL Loop Tree</h2>
            <Badge variant="muted">{metadata.loopCount} loops</Badge>
          </div>
          <Card className="h-full shadow-xl border-border/50">
            <CardContent className="h-[600px] p-0 overflow-auto rounded-xl scrollbar-thin">
              <LoopTree 
                loops={parseResult.loops}
                onLoopSelect={setSelectedLoop}
                selectedLoop={selectedLoop}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
