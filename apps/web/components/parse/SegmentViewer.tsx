"use client";

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Segment } from '@/types/edi';
import { cn } from '@/lib/utils';

interface Props {
  segments: Segment[];
  selectedLoop?: string | null;
  fileName?: string;
}

const segmentColors: Record<string, string> = {
  ISA: 'group-hover:text-blue-400',
  GS: 'group-hover:text-blue-300',
  ST: 'group-hover:text-orange-400',
  BHT: 'group-hover:text-orange-300',
  '2000A': 'group-hover:text-green-400',
  '2010AA': 'group-hover:text-emerald-400',
  NM1: 'group-hover:text-purple-400',
  N3: 'group-hover:text-purple-300',
  N4: 'group-hover:text-purple-200',
  '2000B': 'group-hover:text-indigo-400',
  '2010BA': 'group-hover:text-teal-400',
  CLM: 'group-hover:text-red-400',
  HI: 'group-hover:text-yellow-400',
  SV1: 'group-hover:text-pink-400',
  LX: 'group-hover:text-cyan-400',
  SV2: 'group-hover:text-rose-400',
  DTP: 'group-hover:text-slate-400',
};

export default function SegmentViewer({ segments, selectedLoop, fileName }: Props) {
  const highlightedLines = useMemo(() => {
    if (!selectedLoop) return [];
    return segments.filter(s => s.loop === selectedLoop).map(s => s.index);
  }, [segments, selectedLoop]);

  return (
    <div className="font-mono text-sm h-full flex flex-col">
      <div className="sticky top-0 z-10 bg-codebg border-b border-border/50 px-4 py-3 text-xs font-mono text-muted">
        {fileName} - {segments.length} segments - Line numbers shown
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-1 scrollbar-thin scrollbar-thumb-muted/50 scrollbar-track-surface">
        {segments.map((segment, index) => {
          const isHighlighted = highlightedLines.includes(segment.index);
          const colorClass = segmentColors[segment.id] || 'group-hover:text-text';

          return (
            <motion.div
              key={`${segment.id}-${index}`}
              className={cn(
                "group rounded-lg p-3 cursor-pointer border border-transparent hover:border-border/50 transition-all duration-200 relative hover:shadow-sm hover:bg-surface/50 select-none",
                isHighlighted && "ring-2 ring-primary/30 bg-primary/5 border-primary/30 shadow-md",
              )}
              initial={false}
              whileHover={{ y: -1 }}
              transition={{ type: "spring", stiffness: 300 }}
              onClick={() => {/* scroll to tree or emit event */}}
            >
              {isHighlighted && (
                <motion.div
                  className="absolute -inset-1 bg-primary/10 rounded-lg blur-sm -z-10"
                  layoutId="highlight"
                  initial={false}
                />
              )}
              <div className="font-bold text-primary text-lg tracking-wide pr-4 min-w-[50px] flex-shrink-0">
                {segment.id}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-mono text-text/90 pr-2 ${colorClass}`}>
                  <span>~</span>
                  {segment.elements.map((el, i) => (
                    <span key={i}>
                      *{el || '(empty)'}*
                      {i < segment.elements.length - 1 && '~'}
                    </span>
                  ))}
                  <span>~</span>
                </div>
              </div>
              <div className="text-xs text-muted ml-6 opacity-0 group-hover:opacity-100 transition-opacity pl-2 border-l border-border/30">
                Loop: {segment.loop || 'header'} - Elements: {segment.elements.length}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

