"use client";

import * as Recharts from 'recharts';
import KPICard from './KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DollarSign, FileText, CheckCircle, AlertCircle, Users } from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';

const mockData837 = [
  { name: 'Valid', claims: 247, amt: 125000 },
  { name: 'Warnings', claims: 43, amt: 22000 },
  { name: 'Errors', claims: 12, amt: 5800 },
];

const kpiData = {
  totalClaims: 302,
  validClaims: 247,
  claimTotal: '$472,350',
  avgClaim: '$1,564',
  providers: 28,
  patients: 156,
};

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

export default function ClaimsDashboard() {
  const [chartData, setChartData] = useState(mockData837);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real data from /dashboard/837
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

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

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Total Claims" 
          value={kpiData.totalClaims} 
          change="+12.5%" 
          icon={FileText}
          color="primary"
        />
        <KPICard 
          title="Valid Claims" 
          value={kpiData.validClaims} 
          change="+8.2%" 
          trend="up"
          icon={CheckCircle}
          color="success"
        />
        <KPICard 
          title="Claim Total" 
          value={kpiData.claimTotal} 
          change="+15.3%" 
          icon={DollarSign}
          color="success"
        />
        <KPICard 
          title="Avg Claim Value" 
          value={kpiData.avgClaim} 
          change="-2.1%" 
          trend="down"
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
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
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
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
                  }}
                />
                
                <Bar dataKey="claims" name="Claims" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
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
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                className="group flex items-center gap-4 p-4 hover:bg-surface/50 rounded-xl transition-colors cursor-pointer"
                whileHover={{ x: 4 }}
              >
                <div className="w-2 h-2 rounded-full bg-gradient-to-b from-primary to-blue-500 shadow-lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-mono font-semibold text-text truncate">#CLM{i+1}-2024</p>
                  <p className="text-sm text-muted truncate">Dr. Smith Family Practice</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-success">$1,247</p>
                  <p className="text-xs text-success">Valid OK</p>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


