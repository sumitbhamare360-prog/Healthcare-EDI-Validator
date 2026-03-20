"use client";

import { useState } from 'react';
import type { TabItem } from '@/components/ui/Tabs';
import { Tabs } from '@/components/ui/Tabs';
import ClaimsDashboard from '@/components/dashboard/ClaimsDashboard';
import RemittanceDashboard from '@/components/dashboard/RemittanceDashboard';
import EnrollmentDashboard from '@/components/dashboard/EnrollmentDashboard';
import { useAppStore } from '@/store/useAppStore';
import EmptyPlaceholder from '@/components/EmptyPlaceholder';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabItem<'837' | '835' | '834'>['key']>("837");
  const recentFiles = useAppStore((state) => state.recentFiles);
  
  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-black bg-gradient-to-r from-text via-primary to-success bg-clip-text text-transparent mb-6">
          Dashboards
        </h1>
        <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed">
          Analytics and summaries for your 837 Claims, 835 Remittances, and 834 Enrollments
        </p>
      </div>

      <Tabs 
        items={[
          { key: "837" as const, label: "837 Claims" },
          { key: "835" as const, label: "835 Remittance" },
          { key: "834" as const, label: "834 Enrollment" }
        ]} 
        active={activeTab}
        onChange={(next) => setActiveTab(next)}
        className="w-full max-w-6xl mx-auto"
      >
        <div className="mt-8">
          {activeTab === "837" && <ClaimsDashboard />}
          {activeTab === "835" && <RemittanceDashboard />}
          {activeTab === "834" && <EnrollmentDashboard />}
        </div>
      </Tabs>
    </div>
  );
}

