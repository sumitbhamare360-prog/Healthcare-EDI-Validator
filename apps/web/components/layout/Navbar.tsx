"use client";

import Link from 'next/link';
import { Upload, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import UserNav from './UserNav';
import { useAppStore } from '@/store/useAppStore';

interface NavbarProps {
  title?: string;
  user?: { email?: string | null } | null;
}

export default function Navbar({ title, user }: NavbarProps) {
  const currentFileId = useAppStore((state) => state.currentFileId);
  const userEmail: string | null = user?.email ?? null;

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-surface/95 backdrop-blur">
      <div className="flex h-16 w-full items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 flex-1">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-text bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
            <ShieldCheck className="h-6 w-6" />
            EDI Validator
          </Link>
          {currentFileId && (
            <span className="text-muted text-sm font-mono">/{currentFileId.slice(-8)}</span>
          )}
        </div>
        <nav className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {userEmail ? (
            <UserNav email={userEmail} />
          ) : (
            <div className="flex items-center gap-3 text-sm">
              <Link href="/login" className="rounded-lg px-3 py-2 text-text hover:bg-surface/50 transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="rounded-lg border border-border/60 px-3 py-2 text-text hover:bg-surface/50 transition-colors">
                Create Account
              </Link>
            </div>
          )}
        </nav>
        <Link 
          href="/upload"
          className="inline-flex items-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-semibold text-surface shadow-lg hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface"
        >
          <Upload className="h-4 w-4" />
          Upload
        </Link>
      </div>
    </header>
  );
}

