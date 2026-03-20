"use client";

import { useEffect, useMemo, useState } from 'react';
import { DollarSign, AlertTriangle, FileText, ClipboardList } from 'lucide-react';
import KPICard from './KPICard';
import RemittanceSummary from './RemittanceSummary';
import { getDashboardData } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';

type RemitClaim = { claim_id: string; billed: number; paid: number; adjustments: number };

export default function RemittanceDashboard() {
  const [claims, setClaims] = useState<RemitClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardData("835")
      .then((data) => {
        if (!mounted) return;
        const payload = data as { claims?: RemitClaim[] };
        setClaims(payload.claims || []);
      })
      .catch(() => mounted && setError("Unable to load remittance dashboard."))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  const totals = useMemo(
    () =>
      claims.reduce(
        (acc, claim) => ({
          billed: acc.billed + Number(claim.billed || 0),
          paid: acc.paid + Number(claim.paid || 0),
          adjustments: acc.adjustments + Number(claim.adjustments || 0),
        }),
        { billed: 0, paid: 0, adjustments: 0 },
      ),
    [claims],
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-surface/50 rounded-3xl" />
          ))}
        </div>
        <div className="h-72 bg-surface/50 rounded-3xl" />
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard title="Total Paid" value={`$${totals.paid.toFixed(2)}`} icon={DollarSign} color="success" />
        <KPICard title="Total Billed" value={`$${totals.billed.toFixed(2)}`} icon={FileText} color="primary" />
        <KPICard title="Adjustments" value={`$${totals.adjustments.toFixed(2)}`} icon={AlertTriangle} color="warning" />
        <KPICard title="Claims" value={claims.length} icon={ClipboardList} color="primary" />
      </div>

      <RemittanceSummary />
    </div>
  );
}

