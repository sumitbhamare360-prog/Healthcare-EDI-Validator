"use client";

import { Users, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import KPICard from './KPICard';
import EnrollmentTable from './EnrollmentTable';

export default function EnrollmentDashboard() {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard title="Total Members" value="12,847" change="+2%" icon={Users} color="primary" />
        <KPICard title="Active" value="11,234" change="+1%" icon={UserCheck} color="success" />
        <KPICard title="Terminated" value="456" change="-4%" icon={UserMinus} color="error" />
        <KPICard title="Pending" value="157" change="+15%" icon={UserPlus} color="warning" />
      </div>
      <EnrollmentTable />
    </div>
  );
}
