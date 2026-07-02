'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import PageTransition from './PageTransition';
import BadgeUnlock, { type BadgeData } from './BadgeUnlock';
import { useAuth } from '@/lib/auth-context';
import { useSocket } from '@/lib/useSocket';

/** App chrome for all authenticated pages: sidebar + topbar + global badge listener. */
export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [badge, setBadge] = useState<BadgeData | null>(null);

  useSocket({
    'badge:unlocked': (badges: BadgeData[]) => Array.isArray(badges) && badges[0] && setBadge(badges[0]),
  });

  useEffect(() => {
    if (!loading && !user) router.push('/auth');
  }, [loading, user, router]);

  if (loading)
    return (
      <div className="grid h-screen place-items-center orbit-bg">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-orbit border-t-transparent" />
      </div>
    );

  return (
    <div className="flex min-h-screen orbit-bg">
      <Sidebar />
      <div className="flex-1">
        <TopBar />
        <main className="px-8 py-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <BadgeUnlock badge={badge} onClose={() => setBadge(null)} />
    </div>
  );
}
