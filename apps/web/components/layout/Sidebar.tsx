"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Upload, FileText, DollarSign, Users, LayoutDashboard, History, Settings, Github } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/upload', label: 'Upload', icon: Upload },
  { href: '/dashboard', label: 'Dashboards', icon: FileText },
  { href: '/history', label: 'History', icon: History },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-border/50 bg-surface px-4 py-6 shadow-lg lg:flex transition-all duration-300">
      <div className="mb-8 flex items-center gap-3 px-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-blue-500">
          <FileText className="h-5 w-5 text-surface font-bold" />
        </div>
        <div>
          <h1 className="font-bold text-text text-lg tracking-tight">EDI Validator</h1>
          <p className="text-xs text-muted">Healthcare X12 Suite</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href as any}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2 text-text/80 transition-all duration-200 hover:bg-surface/50 hover:text-text',
                active && 'bg-primary/10 text-primary border-l-4 border-primary shadow-sm'
              )}
              aria-label={item.label}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-primary' : 'text-muted')} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto mb-6 flex flex-col gap-2">
        <Link href={"/history" as any} className="flex items-center gap-3 rounded-xl px-3 py-2 text-muted hover:bg-surface/50 transition-colors">
          <History className="h-4 w-4" />
          Recent Files
        </Link>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-muted hover:bg-surface/50 transition-colors"
        >
          <Github className="h-4 w-4" />
          GitHub
        </a>
      </div>
    </aside>
  );
}

