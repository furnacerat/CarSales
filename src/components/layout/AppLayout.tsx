'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar, MobileNav } from './Sidebar';
import { UserProfile } from '@/types';

interface AppLayoutProps {
  children: React.ReactNode;
  user?: UserProfile | null;
}

export function AppLayout({ children, user }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      {!isMobile && (
        <Sidebar
          user={user || undefined}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      )}

      <main className={`
        ${!isMobile ? (sidebarCollapsed ? 'ml-20' : 'ml-64') : ''} 
        ${isMobile ? 'pb-20' : ''}
        min-h-screen transition-all duration-300
      `}>
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {isMobile && <MobileNav />}
    </div>
  );
}
