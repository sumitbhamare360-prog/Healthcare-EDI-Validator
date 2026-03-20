"use client";

import { useCallback, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { LoopNode as LoopNodeType, ValidationIssue } from '@/types/edi';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Props {
  loops: LoopNodeType[];
  onLoopSelect: (loopId: string) => void;
  selectedLoop: string | null;
}

export default function LoopTree({ loops, onLoopSelect, selectedLoop }: Props) {
  return (
    <div className="space-y-3 h-full overflow-y-auto pr-2 scrollbar-thin">
      {loops.map((loop) => (
        <LoopNodeItem
          key={`${loop.loop}-${loop.hl_id}`}
          node={loop}
          depth={0}
          selectedLoop={selectedLoop}
          onLoopSelect={onLoopSelect}
          issues={[]}
        />
      ))}
    </div>
  );
}

interface LoopNodeProps {
  node: LoopNodeType;
  depth: number;
  selectedLoop: string | null;
  onLoopSelect: (loopId: string) => void;
  issues: ValidationIssue[];
}

function LoopNodeItem({ node, depth, selectedLoop, onLoopSelect, issues }: LoopNodeProps) {
  const [open, setOpen] = useState(true);
  const loopId = `${node.loop}-${node.hl_id || 'root'}`;
  const isSelected = selectedLoop === loopId;
  const nodeIssues = issues.filter(issue => issue.loop === node.loop);

  const severity = nodeIssues.length > 0 ? nodeIssues[0].severity : null;

  const handleClick = useCallback(() => {
    onLoopSelect(loopId);
  }, [loopId, onLoopSelect]);

  return (
    <motion.div
      className={cn(
        'group rounded-xl border p-4 transition-all duration-300 cursor-pointer hover:shadow-lg',
        isSelected ? 'ring-2 ring-primary/40 bg-primary/5 shadow-xl border-primary/30' : 'border-border/30 hover:border-primary/30 hover:bg-surface/50',
        severity === 'error' && 'border-error/30 bg-error/5',
        severity === 'warning' && 'border-warning/30 bg-warning/5',
      )}
      whileHover={{ scale: 1.005 }}
      animate={isSelected ? { scale: 1.02 } : {}}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3" onClick={handleClick}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setOpen(!open);
          }}
          className="p-1 rounded-lg hover:bg-surface/50 transition-colors flex-shrink-0"
        >
          {open ? (
            <ChevronDown className={cn('h-5 w-5 text-muted transition-transform', isSelected && 'text-primary')} />
          ) : (
            <ChevronRight className={cn('h-5 w-5 text-muted transition-transform', isSelected && 'text-primary')} />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-mono font-bold text-xl text-text truncate">
              {node.loop}
            </h3>
            {node.hl_id && (
              <Badge variant="muted" className="font-mono text-xs">
                HL{node.hl_id}
              </Badge>
            )}
            {severity && (
              <Badge variant={severity === 'error' ? 'error' : 'warning'}>
                {severity.toUpperCase()}
              </Badge>
            )}
            <Badge variant="muted" className="ml-auto">
              {node.segments.length} segments
            </Badge>
          </div>
          <p className="text-sm text-muted line-clamp-1">
            {getLoopDescription(node.loop)} {nodeIssues.length > 0 && `- ${nodeIssues.length} issues`}
          </p>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="space-y-2 ml-8 border-l border-border/30 pl-4 pt-2"
          >
            {/* Segments Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {node.segments.slice(0, 8).map((seg, i) => (
                <div key={i} className="group/seg rounded-lg p-2 bg-surface/30 hover:bg-primary/10 transition-colors font-mono">
                  <div className="font-bold text-primary/80">{seg.id}</div>
                  <div className="truncate text-muted">{seg.elements.slice(0, 2).join(' * ')}...</div>
                </div>
              ))}
              {node.segments.length > 8 && (
                <div className="col-span-1 md:col-span-4 p-4 text-center text-muted border-t border-border/30 mt-2">
                  +{node.segments.length - 8} more segments
                </div>
              )}
            </div>

            {/* Child Loops */}
            {node.children.map((child) => (
              <LoopNodeItem
                key={`${child.loop}-${child.hl_id}`}
                node={child}
                depth={depth + 1}
                selectedLoop={selectedLoop}
                onLoopSelect={onLoopSelect}
                issues={issues.filter(issue => issue.loop === child.loop)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function getLoopDescription(loop: string): string {
  const descriptions: Record<string, string> = {
    '1000A': 'Submitter',
    '1000B': 'Receiver',
    '2000A': 'Billing Provider',
    '2000B': 'Subscriber',
    '2000C': 'Patient',
    '2010AA': 'Billing Provider Detail',
    '2010AB': 'Billing Pay-to Detail',
    '2010BA': 'Subscriber Name',
    '2010BB': 'Payer Name',
    '2300': 'Claim Information',
    '2400': 'Service Line',
  };
  return descriptions[loop] || 'Hierarchical Level';
}

