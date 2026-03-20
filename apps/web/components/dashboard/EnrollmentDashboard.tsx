"use client";

import { useEffect, useMemo, useState } from 'react';
import { Users, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import KPICard from './KPICard';
import EnrollmentTable from './EnrollmentTable';
import { getDashboardData } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/Card';

type MemberRecord = { member_id: string; name: string; status: string; plan: string };

export default function EnrollmentDashboard() {
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardData("834")
      .then((data) => {
        if (!mounted) return;
        const payload = data as { members?: MemberRecord[] };
        setMembers(payload.members || []);
      })
      .catch(() => mounted && setError("Unable to load enrollment dashboard."))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const total = members.length;
    const active = members.filter((m) => (m.status || '').toLowerCase().includes('active')).length;
    const terminated = members.filter((m) => (m.status || '').toLowerCase().includes('terminated')).length;
    const pending = Math.max(0, total - active - terminated);
    return { total, active, terminated, pending };
  }, [members]);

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
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard title="Total Members" value={summary.total} icon={Users} color="primary" />
        <KPICard title="Active" value={summary.active} icon={UserCheck} color="success" />
        <KPICard title="Terminated" value={summary.terminated} icon={UserMinus} color="error" />
        <KPICard title="Pending" value={summary.pending} icon={UserPlus} color="warning" />
      </div>
      <EnrollmentTable />
    </div>
  );
}

