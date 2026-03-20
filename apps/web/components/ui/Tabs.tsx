"use client";

import React from "react";

export type TabItem<T extends string> = {
  key: T;
  label: string;
  count?: number;
};

export function Tabs<T extends string>({
  items,
  active,
  onChange,
  className = "",
  children,
}: {
  items: TabItem<T>[];
  active: T;
  onChange: (next: T) => void;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
        {items.map((item) => (
          <button
            key={item.key}
            onClick={() => onChange(item.key)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              active === item.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
            type="button"
          >
            <span>{item.label}</span>
            {typeof item.count === "number" ? <span className="text-xs text-slate-500">{item.count}</span> : null}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}

export function TabsContent({ children }: { children: React.ReactNode }) { return <>{children}</>; }
export function TabsList({ children }: { children: React.ReactNode }) { return <div className="flex">{children}</div>; }
export function TabsTrigger({ children, className = "", ...props }: { children: React.ReactNode; className?: string; [key: string]: any; }) { return <button className={`px-4 py-2 ${className}`} {...props}>{children}</button>; }
export function TabPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
