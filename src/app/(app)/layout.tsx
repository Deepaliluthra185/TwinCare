'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', overflowX: 'hidden' }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          minHeight: '100vh',
          minWidth: 0,
          width: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
          boxSizing: 'border-box',
        }}
        className="md:pl-[240px] pt-[52px] md:pt-0"
      >
        {children}
      </main>
    </div>
  );
}
