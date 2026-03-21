"use client";

import { useCallback, useState, type InputHTMLAttributes } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, FileArchive, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { uploadFile, parseFile, validateFile } from '@/lib/api';
import SampleFiles from './SampleFiles';
import StepIndicator from './StepIndicator';
import { useRouter } from 'next/navigation';

interface Props {
  className?: string;
}

export default function DropZone({ className }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const router = useRouter();
  
  const { 
    fileId, parseResult, validationResult,
    isUploading, isParsing, isValidating, error,
    setFileId, setParseResult, setValidationResult, setLoading, setError 
  } = useAppStore();

  const handleProcessFile = async (file: File) => {
    try {
      setError(null);
      setLoading('uploading', true);
      const bgUpload = await uploadFile(file);
      const id = 'fileId' in bgUpload ? bgUpload.fileId : bgUpload.batch.file_ids[0];
      setFileId(id, file.name);
      setLoading('uploading', false);

      setLoading('parsing', true);
      const parsed = await parseFile(id);
      setParseResult(parsed);
      setLoading('parsing', false);

      setLoading('validating', true);
      const validated = await validateFile({
        transaction_type: parsed.transaction_type,
        segments: parsed.segments,
        fileId: id
      });
      setValidationResult(validated);
      setLoading('validating', false);

      router.push(`/results/${id}`);
    } catch (e: any) {
      setLoading('uploading', false);
      setLoading('parsing', false);
      setLoading('validating', false);
      setError(e.message || "An error occurred during processing");
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setDragActive(false);
    setFiles(acceptedFiles); // Update local UI state
    
    if (acceptedFiles.length > 0) {
      await handleProcessFile(acceptedFiles[0]); // Process first file
    }
  }, [setFileId, setParseResult, setValidationResult, setLoading, setError]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.edi', '.txt', '.dat', '.x12'],
      'application/zip': ['.zip'],
    },
    maxFiles: 10,
    multiple: true,
    onDragEnter: () => setDragActive(true),
    onDragOver: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  const isZip = files.some(f => f.name.endsWith('.zip'));
  const zipFileCount = isZip ? 'Multiple files detected' : `${files.length} file${files.length !== 1 ? 's' : ''}`;

  return (
    <section className="grid md:grid-cols-2 gap-8 lg:gap-12 py-20 px-6">
      {/* Main Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          "group relative rounded-3xl border-4 p-12 md:p-20 cursor-pointer transition-all duration-500 overflow-hidden text-center",
          dragActive 
            ? "border-primary/70 bg-gradient-to-br from-primary/10 to-blue-500/10 shadow-2xl scale-[1.02] ring-4 ring-primary/30" 
            : "border-border/50 border-dashed bg-surface/50 hover:border-primary/50 hover:bg-primary/5 hover:shadow-xl",
          className,
          (isUploading || isParsing || isValidating) && "opacity-50 cursor-not-allowed",
          error && "border-error/50 bg-error/5 bg-gradient-to-br from-error/10 to-transparent"
        )}
        style={{ minHeight: '400px' }}
      >
        <input {...(getInputProps() as InputHTMLAttributes<HTMLInputElement>)} />
        
        <AnimatePresence mode="wait">
          {dragActive ? (
            <motion.div
              key="drag"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="space-y-6"
            >
              <motion.div 
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="mx-auto h-24 w-24 rounded-2xl bg-primary/20 p-6"
              >
                <UploadCloud className="h-12 w-12 text-primary drop-shadow-lg mx-auto" />
              </motion.div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-text">Drop files here</h2>
                <p className="text-xl text-muted">Release to upload</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="space-y-6"
            >
              <div className="mx-auto h-28 w-28 rounded-3xl bg-gradient-to-br from-primary/10 to-blue-400/10 group-hover:shadow-2xl p-6 backdrop-blur-sm border border-primary/20 shadow-xl">
                <UploadCloud className="h-16 w-16 text-primary/80 mx-auto drop-shadow-lg group-hover:-translate-y-1 transition-all duration-300" />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-text to-primary bg-clip-text text-transparent">
                  Drag & Drop
                </h2>
                <p className="text-xl text-muted font-light">or click to browse</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface/50 text-muted text-sm font-mono backdrop-blur">
                    <File className="h-3 w-3" />
                    .edi .txt .dat .x12
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warning/10 text-warning text-sm font-mono border border-warning/30">
                    <FileArchive className="h-3 w-3" />
                    ZIP batches
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute inset-0 bg-surface/95 backdrop-blur flex items-center justify-center rounded-3xl"
            >
              <div className="text-center space-y-4">
                <CheckCircle className="h-16 w-16 text-success mx-auto animate-bounce" />
                <p className="text-2xl font-bold text-text">{zipFileCount}</p>
                {isZip && <p className="text-muted">Batch upload started...</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(isUploading || isParsing || isValidating) && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface/90 backdrop-blur-sm rounded-3xl z-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-text font-medium">
                {isUploading ? 'Uploading file...' : isParsing ? 'Parsing contents...' : 'Running EDI validations...'}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute bottom-4 left-4 right-4 bg-error/10 border border-error/20 text-error p-4 rounded-xl z-20 flex items-start gap-3 text-left">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-bold">Processing Failed</p>
              <p className="text-sm font-light mt-1">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Recent Uploads & Samples Sidebar */}
      <div className="space-y-8">
        <SampleFiles onSelect={handleProcessFile} />
        <StepIndicator steps={[
          { id: 'upload', label: 'Upload', status: isUploading ? 'current' : fileId ? 'complete' : 'pending' },
          { id: 'parse', label: 'Parsing', status: isParsing ? 'current' : parseResult ? 'complete' : 'pending' },
          { id: 'validate', label: 'Validate', status: isValidating ? 'current' : validationResult ? 'complete' : 'pending' },
          { id: 'done', label: 'Review', status: (validationResult && !isValidating) ? 'complete' : 'pending' }
        ]} />
      </div>
    </section>
  );
}
