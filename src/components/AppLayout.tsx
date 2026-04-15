'use client';
import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const { isAuthenticated, darkMode, updateTurbineData } = useAppStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/'); return; }

    // Simulate real-time data updates every 3s
    const interval = setInterval(() => {
      updateTurbineData();
    }, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated, router, updateTurbineData]);

  if (!isAuthenticated) return null;

  return (
    <div className={`app-layout ${darkMode ? 'dark-bg' : 'light-mode'}`}>
      <Sidebar />
      <div className="main-content">
        <TopBar title={title} subtitle={subtitle} />
        <main className="page-wrapper">
          {children}
        </main>
      </div>
    </div>
  );
}
