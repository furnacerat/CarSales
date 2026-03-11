'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Phone,
  Car,
  Trophy,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { UserProfile } from '@/types';
import { signout } from '@/app/auth/actions';

interface SidebarProps {
  user?: UserProfile;
  collapsed?: boolean;
  onToggle?: () => void;
}

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/customers', label: 'Customer Memory', icon: Users },
  { href: '/followups', label: 'Follow-Ups', icon: Phone },
  { href: '/cars', label: 'Car Matchmaker', icon: Car },
  { href: '/scoreboard', label: 'Scoreboard', icon: Trophy },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ user, collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-[#111117] border-r border-[#1f1f2e] flex flex-col transition-all duration-300 z-50 ${collapsed ? 'w-20' : 'w-64'
        }`}
    >
      <div className="p-5 flex items-center justify-between border-b border-[#1f1f2e]">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-[#60a5fa] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">SalesDrive</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">CRM</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-[#60a5fa] flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20">
            <Car className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${isActive
                ? 'bg-gradient-to-r from-primary/20 to-transparent text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#1a1a22]'
                }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary to-[#60a5fa] rounded-r-full" />
              )}
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-primary' : ''}`} />
              {!collapsed && (
                <span className={`text-sm font-medium ${isActive ? 'text-white' : ''}`}>
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#1f1f2e] space-y-2">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a1a22] transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs font-medium">Collapse</span>
            </>
          )}
        </button>

        <form action={signout}>
          <button
            type="submit"
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors ${collapsed ? 'mt-2' : ''}`}
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="text-xs font-medium">Sign Out</span>}
          </button>
        </form>

        {!collapsed && user && (
          <div className="mt-4 flex items-center gap-3 px-2 pt-2 border-t border-[#1f1f2e]">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-[#8b5cf6] flex items-center justify-center text-white font-semibold text-sm">
              {(user.name || 'User').split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.dealershipName}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#111117]/95 backdrop-blur-xl border-t border-[#1f1f2e] z-50 safe-area-pb">
      <div className="flex items-center justify-around py-2 px-2">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-primary' : 'text-gray-500'
                }`}
            >
              <div className={`p-1.5 rounded-lg ${isActive ? 'bg-primary/20' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium">{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}

        <form action={signout} className="flex flex-col items-center gap-1 p-2">
          <button type="submit" className="text-gray-500 hover:text-red-400 transition-colors flex flex-col items-center gap-1 p-1.5 focus:outline-none">
            <LogOut className="w-5 h-5" />
            <span className="text-[10px] font-medium">Exit</span>
          </button>
        </form>
      </div>
    </nav>
  );
}
