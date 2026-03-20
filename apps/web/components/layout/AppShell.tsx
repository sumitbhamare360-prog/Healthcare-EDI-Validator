"use client";

import Navbar from './Navbar';
import Sidebar from './Sidebar'; // new or existing
import StorageModeBanner from './StorageModeBanner';

interface Props {
  children: React.ReactNode;
  user?: { email?: string | null } | null;
}

export default function RootLayout({ children, user }: Props) {
  return (
    <div className="min-h-screen bg-background text-text">
      <StorageModeBanner />
      <Navbar user={user} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 lg:pl-72 transition-all duration-300">
          {children}
        </main>
      </div>
    </div>
  );
}
