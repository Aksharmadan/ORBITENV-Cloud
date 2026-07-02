'use client';

import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { ToastProvider } from '@/lib/toast';
import { CommandPaletteProvider } from '@/lib/command-palette';
import AmbientBackground from './AmbientBackground';

function Inner({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  return (
    <ToastProvider>
      <CommandPaletteProvider onLogout={logout}>
        <AmbientBackground />
        <div className="relative z-10">{children}</div>
      </CommandPaletteProvider>
    </ToastProvider>
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Inner>{children}</Inner>
    </AuthProvider>
  );
}
