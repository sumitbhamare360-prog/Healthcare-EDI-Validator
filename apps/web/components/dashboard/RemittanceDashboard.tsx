"use client";

import { DollarSign, AlertTriangle, ClipboardList, FileText } from 'lucide-react';
import KPICard from './KPICard';
import ClaimsTable from './ClaimsTable';

export default function RemittanceDashboard() {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard title="Total Payments" value="$1.2M" change="+12%" icon={DollarSign} color="success" />
        <KPICard title="Adjustments" value="$45K" change="-3%" icon={AlertTriangle} color="warning" />
        <KPICard title="CAS Codes" value="47" change="+5%" icon={ClipboardList} color="primary" />
        <KPICard title="CLP Segments" value="2,847" change="+8%" icon={FileText} color="primary" />
      </div>
      <ClaimsTable />
    </div>
  );
}
