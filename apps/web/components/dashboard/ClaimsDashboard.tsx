"use client";

import * as Recharts from 'recharts';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, FileText, CheckCircle } from 'lucide-react';
import KPICard from './KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { getDashboardData } from '@/lib/api';

type Claim = { claimId: string; patient: string; total: number; status: string };

const {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} = Recharts as unknown as {
  ResponsiveContainer: ComponentType<any>;
  BarChart: ComponentType<any>;
  Bar: ComponentType<any>;
  XAxis: ComponentType<any>;
  YAxis: ComponentType<any>;
  CartesianGrid: ComponentType<any>;
  Tooltip: ComponentType<any>;
  Cell: ComponentType<any>;
};

function classifyStatus(status?: string) {
  const normalized = (status || '').toLowerCase();
  if (normalized.includes('error') || normalized.includes('reject')) return 'error';
  if (normalized.includes('warn')) return 'warning';
  return 'valid';
}

export default function ClaimsDashboard() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardData("837")
      .then((data) => {
        if (!mounted) return;
        const payload = data as { claims?: Claim[] };
        setClaims(payload.claims || []);
      })
      .catch(() => mounted && setError("Unable to load dashboard data right now."))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totals = claims.reduce(
      (acc, claim) => ({
        totalClaims: acc.totalClaims + 1,
        totalAmount: acc.totalAmount + (Number(claim.total) || 0),
        valid: acc.valid + (classifyStatus(claim.status) === 'valid' ? 1 : 0),
        warning: acc.warning + (classifyStatus(claim.status) === 'warning' ? 1 : 0),
        error: acc.error + (classifyStatus(claim.status) === 'error' ? 1 : 0),
      }),
      { totalClaims: 0, totalAmount: 0, valid: 0, warning: 0, error: 0 },
    );

    const avg = totals.totalClaims > 0 ? totals.totalAmount / totals.totalClaims : 0;

    return {
      ...totals,
      avgClaim: avg,
      chartData: [
        { name: 'Valid', claims: totals.valid, amt: totals.totalAmount },
        { name: 'Warnings', claims: totals.warning, amt: 0 },
        { name: 'Errors', claims: totals.error, amt: 0 },
      ],
      recent: claims.slice(0, 6),
    };
  }, [claims]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-surface/50 rounded-3xl" />
          ))}
        </div>
        <div className="h-96 bg-surface/50 rounded-3xl" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="shadow-xl border-0">
        <CardContent className="p-8 text-sm text-error">{error}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Claims"
          value={summary.totalClaims}
          icon={FileText}
          color="primary"
        />
        <KPICard
          title="Valid Claims"
          value={summary.valid}
          icon={CheckCircle}
          color="success"
        />
        <KPICard
          title="Claim Total"
          value={`$${summary.totalAmount.toFixed(2)}`}
          icon={DollarSign}
          color="success"
        />
        <KPICard
          title="Avg Claim Value"
          value={`$${summary.avgClaim.toFixed(2)}`}
          icon={DollarSign}
          color="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bar Chart */}
        <Card className="lg:col-span-2 shadow-2xl border-0 overflow-hidden">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center gap-2 text-2xl font-black">
              Claims by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={summary.chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                <defs>
                  <linearGradient id="valid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.4} />
                  </linearGradient>
                  <linearGradient id="warning" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#D97706" stopOpacity={0.4} />
                  </linearGradient>
                  <linearGradient id="error" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#DC2626" stopOpacity={0.4} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke="hsl(var(--border)/0.2)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted))', fontSize: 14, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted))' }} />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                  }}
                />

                <Bar dataKey="claims" name="Claims" radius={[8, 8, 0, 0]}>
                  {summary.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`url(#${entry.name.toLowerCase()})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Claims Table */}
        <Card className="shadow-xl border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Recent Claims</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-0">
            {summary.recent.length === 0 ? (
              <p className="p-4 text-sm text-muted">No claims yet. Upload and parse an 837 file to populate this list.</p>
            ) : (
              summary.recent.map((claim) => (
                <motion.div
                  key={claim.claimId}
                  className="group flex items-center gap-4 p-4 hover:bg-surface/50 rounded-xl transition-colors cursor-pointer"
                  whileHover={{ x: 4 }}
                >
                  <div className="w-2 h-2 rounded-full bg-gradient-to-b from-primary to-blue-500 shadow-lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-semibold text-text truncate">#{claim.claimId}</p>
                    <p className="text-sm text-muted truncate">{claim.patient || 'Unknown Patient'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-success">${Number(claim.total || 0).toFixed(2)}</p>
                    <p className="text-xs text-muted">{claim.status || 'Submitted'}</p>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

