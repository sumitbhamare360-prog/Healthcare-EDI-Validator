"use client";

import { useEffect, useState, useMemo, type ComponentType } from 'react';
import type { TabItem } from '@/components/ui/Tabs';
import { Tabs } from '@/components/ui/Tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FileText, CheckCircle, AlertCircle, Clock, Search, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { getUploads, type UploadItem } from '@/lib/api';
import KPICard from '@/components/dashboard/KPICard';
import * as Recharts from 'recharts';
import Link from 'next/link';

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

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabItem<'837' | '835' | '834'>['key']>("837");
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<'fileName' | 'uploadedAt'>('uploadedAt');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getUploads()
      .then((data) => {
        if (!mounted) return;
        setUploads(data);
      })
      .catch((e) => {
        if (mounted) setError(e.message || "Failed to load uploads dashboard");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const tabUploads = useMemo(() => {
    return uploads.filter(u => u.transactionType === activeTab || (activeTab === '837' && u.transactionType === 'Unknown')); // fallback unknown to 837 by default since it's most common
  }, [uploads, activeTab]);

  const summary = useMemo(() => {
    let valid = 0;
    let invalid = 0;
    let pending = 0;

    tabUploads.forEach(u => {
      if (u.isValid === true) valid++;
      else if (u.isValid === false) invalid++;
      else pending++;
    });

    return {
      total: tabUploads.length,
      valid,
      invalid,
      pending,
      chartData: [
        { name: 'Valid', count: valid },
        { name: 'Invalid', count: invalid },
        { name: 'Unvalidated', count: pending }
      ]
    };
  }, [tabUploads]);

  const filteredAndSortedUploads = useMemo(() => {
    let result = [...tabUploads];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(u => u.fileName.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'fileName') {
        cmp = a.fileName.localeCompare(b.fileName);
      } else {
        cmp = new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });
    return result;
  }, [tabUploads, search, sortField, sortAsc]);

  const toggleSort = (field: 'fileName' | 'uploadedAt') => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const renderDashboardContent = () => {
    if (loading) {
      return (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-surface/50 rounded-3xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-96 bg-surface/50 rounded-3xl" />
            <div className="h-96 bg-surface/50 rounded-3xl" />
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <Card className="shadow-xl border-0">
          <CardContent className="p-8 text-center text-error font-medium">
            {error}
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-8 animation-fade-in mt-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard title="Total Files" value={summary.total} icon={FileText} color="primary" />
          <KPICard title="Valid Files" value={summary.valid} icon={CheckCircle} color="success" />
          <KPICard title="Invalid Files" value={summary.invalid} icon={AlertCircle} color="error" />
          <KPICard title="Pending Validation" value={summary.pending} icon={Clock} color="warning" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bar Chart */}
          <Card className="shadow-2xl border-0 overflow-hidden lg:col-span-1">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center gap-2 text-2xl font-black">
                Validation Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={summary.chartData} margin={{ top: 20, right: 30, left: -20, bottom: 10 }}>
                  <defs>
                    <linearGradient id="colorValid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.4} />
                    </linearGradient>
                    <linearGradient id="colorInvalid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#DC2626" stopOpacity={0.4} />
                    </linearGradient>
                    <linearGradient id="colorUnvalidated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#D97706" stopOpacity={0.4} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="hsl(var(--border)/0.2)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted))', fontSize: 12, fontWeight: 600 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted))', fontSize: 12 }} />
                  <Tooltip
                    cursor={{fill: 'transparent'}}
                    contentStyle={{
                      background: 'hsl(var(--surface))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {summary.chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`url(#color${entry.name})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Table */}
          <Card className="shadow-2xl border-0 overflow-hidden lg:col-span-2 flex flex-col h-[400px]">
            <CardHeader className="border-b border-border/50 bg-surface/50 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <CardTitle className="text-xl font-bold">Uploaded Files</CardTitle>
                <div className="relative w-full max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search files..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-border/50 bg-background text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-auto scrollbar-thin flex-1">
              <table className="w-full text-sm text-left relative">
                <thead className="text-xs text-muted uppercase bg-surface/80 sticky top-0 z-10 backdrop-blur">
                  <tr>
                    <th className="px-6 py-4 font-medium tracking-wider cursor-pointer hover:bg-surface transition-colors" onClick={() => toggleSort('fileName')}>
                      <div className="flex items-center gap-2">
                        File Name <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </th>
                    <th className="px-6 py-4 font-medium tracking-wider cursor-pointer hover:bg-surface transition-colors" onClick={() => toggleSort('uploadedAt')}>
                      <div className="flex items-center gap-2">
                        Uploaded At <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </th>
                    <th className="px-6 py-4 font-medium tracking-wider">Status</th>
                    <th className="px-6 py-4 font-medium tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredAndSortedUploads.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted">
                        No files found matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredAndSortedUploads.map((file) => (
                      <motion.tr 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        key={file.fileId} 
                        className="hover:bg-primary/5 transition-colors group"
                      >
                        <td className="px-6 py-4 font-medium text-text">
                          <div className="flex items-center gap-3">
                            <FileText className="h-4 w-4 text-primary/70" />
                            {file.fileName}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted whitespace-nowrap">
                          {new Date(file.uploadedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          {file.isValid === true && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-success/10 text-success border border-success/20">
                              <CheckCircle className="h-3 w-3" /> Valid
                            </span>
                          )}
                          {file.isValid === false && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-error/10 text-error border border-error/20">
                              <AlertCircle className="h-3 w-3" /> Invalid
                            </span>
                          )}
                          {file.isValid === null && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-warning/10 text-warning border border-warning/20">
                              <Clock className="h-3 w-3" /> Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/results/${file.fileId}`} className="text-primary hover:text-primary/80 font-medium hover:underline inline-flex items-center gap-1">
                            View <span className="group-hover:translate-x-0.5 transition-transform">-&gt;</span>
                          </Link>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl min-h-[calc(100vh-80px)]">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-black bg-gradient-to-r from-text via-primary to-success bg-clip-text text-transparent mb-6">
          Dashboards
        </h1>
        <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed">
          File analytics and summaries for your uploaded EDI documents
        </p>
      </div>

      <Tabs 
        items={[
          { key: "837" as const, label: "837 Claims" },
          { key: "835" as const, label: "835 Remittance" },
          { key: "834" as const, label: "834 Enrollment" }
        ]} 
        active={activeTab}
        onChange={(next) => setActiveTab(next as any)}
        className="w-full max-w-6xl mx-auto"
      >
        {renderDashboardContent()}
      </Tabs>
    </div>
  );
}
