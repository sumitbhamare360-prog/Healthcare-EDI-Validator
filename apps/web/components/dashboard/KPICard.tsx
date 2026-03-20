"use client";

import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down';
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'success' | 'warning' | 'error';
}

export default function KPICard({ title, value, change, trend = 'up', icon: Icon, color = 'primary' }: Props) {
  const IconComponent = Icon;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className={cn(
        "group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 border-0 bg-gradient-to-br",
        color === 'primary' && 'from-primary/5 to-blue-500/5',
        color === 'success' && 'from-success/5 to-emerald-500/5',
        color === 'warning' && 'from-warning/5 to-amber-500/5',
        color === 'error' && 'from-error/5 to-red-500/5'
      )}>
        <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 from-transparent via-white/5 to-transparent" />
        
        <CardHeader className="pb-4 pt-6 relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-3 rounded-2xl shadow-lg backdrop-blur-sm ${
              color === 'primary' ? 'bg-primary/20 border border-primary/30' :
              color === 'success' ? 'bg-success/20 border border-success/30' :
              color === 'warning' ? 'bg-warning/20 border border-warning/30' :
              'bg-error/20 border border-error/30'
            }`}>
              <IconComponent className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-2xl font-black text-text leading-tight">{value.toLocaleString()}</CardTitle>
              <p className="text-lg text-muted font-semibold">{title}</p>
            </div>
          </div>
          
          {change !== undefined && (
            <div className="flex items-center gap-2">
              <motion.div
                className={`text-sm font-bold px-3 py-1 rounded-full ${
                  trend === 'up' 
                    ? 'bg-success/20 text-success border border-success/30' 
                    : 'bg-error/20 text-error border border-error/30'
                }`}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {trend === 'up' ? <TrendingUp className="h-4 w-4 inline mr-1" /> : <TrendingUp className="h-4 w-4 inline mr-1 rotate-180" />}
                {Math.abs(Number(change)).toFixed(1)}%
              </motion.div>
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0 pt-4 pb-6 relative z-10">
          <div className="absolute bottom-0 right-0 h-32 w-32 bg-gradient-to-tl opacity-10 blur-xl rounded-tl-3xl -z-10" 
               style={{ backgroundColor: `hsl(var(--${color}))` }} />
        </CardContent>
      </Card>
    </motion.div>
  );
}

