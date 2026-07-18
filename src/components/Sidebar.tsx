/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserSession, AppNotification } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  ShieldAlert,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Shield,
  Eye
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  currentUser: UserSession | null;
  notifications: AppNotification[];
  activeView: 'dashboard' | 'subscribers' | 'reports' | 'settings';
  onViewChange: (view: 'dashboard' | 'subscribers' | 'reports' | 'settings') => void;
  onLogout: () => void;
  onOpenNotifications: () => void;
  academyName: string;
  children: React.ReactNode;
}

export default function Sidebar({
  currentUser,
  notifications,
  activeView,
  onViewChange,
  onLogout,
  onOpenNotifications,
  academyName,
  children
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subscribers' as const, label: 'Subscribers', icon: Users },
    { id: 'reports' as const, label: 'Reports', icon: BarChart3 },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  const unreadNotifs = notifications.filter(n => !n.read).length;

  // Custom role style classes for the header badge
  const getRoleStyle = (role?: string) => {
    switch (role) {
      case 'Administrator':
        return 'bg-yellow-500/10 text-amber-400 border border-yellow-500/30';
      case 'Editor':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/30';
      default:
        return 'bg-slate-500/10 text-slate-300 border border-slate-500/30';
    }
  };

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case 'Administrator':
        return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'Editor':
        return <ShieldCheck className="w-3.5 h-3.5" />;
      default:
        return <Eye className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] text-white flex flex-col md:flex-row font-sans relative">
      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-yellow-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* MOBILE HEADER TOP-BAR */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0a0a0d] border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-400 to-yellow-600">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-500">
            ALPHA EDGE
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Alert Bell */}
          <button 
            onClick={onOpenNotifications}
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>

          {/* Menu Hamburger */}
          <button 
            onClick={() => setMobileOpen(!mobileOpen)} 
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* DESKTOP SIDEBAR PANEL */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0a0a0d] border-r border-gray-900 shrink-0 p-5 justify-between">
        <div className="space-y-8">
          {/* Academy Brand Logo Heading */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 shadow-lg shadow-amber-500/10">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <div>
              <span className="text-sm font-bold uppercase tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-yellow-100 via-amber-300 to-yellow-500">
                ALPHA EDGE
              </span>
              <span className="block text-[9px] font-mono font-semibold tracking-wider text-amber-500 mt-0.5">TRADING ACADEMY</span>
            </div>
          </div>

          {/* Nav Items List */}
          <nav className="space-y-1">
            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block px-3 mb-2 font-mono">Navigation</span>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer group ${
                    isActive 
                      ? 'bg-gradient-to-r from-yellow-600/15 to-transparent border-l-4 border-amber-500 text-amber-300' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-amber-500' : 'text-gray-500 group-hover:text-gray-300'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3 h-3 text-amber-500" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom profile and logout section */}
        <div className="border-t border-gray-900 pt-5 space-y-4">
          {currentUser && (
            <div className="p-3 bg-[#111116] border border-gray-800/60 rounded-2xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gray-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-white truncate leading-tight">{currentUser.fullName}</span>
                <span className={`inline-flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded-full mt-1 ${getRoleStyle(currentUser.role)}`}>
                  {getRoleIcon(currentUser.role)}
                  {currentUser.role}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 py-2 px-3 text-xs font-semibold font-mono text-gray-500 hover:text-red-400 hover:bg-red-950/10 rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-gray-500" />
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          {/* Backdrop blur clickoff */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)}></div>
          
          <motion.aside 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            className="relative flex flex-col w-64 bg-[#0a0a0d] border-r border-gray-800 h-full z-50 p-5 justify-between shrink-0"
          >
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600">
                    <Sparkles className="w-4 h-4 text-black" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-widest text-white block">ALPHA EDGE</span>
                    <span className="text-[8px] font-mono text-amber-500">TRADING ACADEMY</span>
                  </div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-1 rounded-lg bg-gray-900 border border-gray-800 text-gray-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onViewChange(item.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                        isActive 
                          ? 'bg-gradient-to-r from-yellow-600/10 to-transparent border-l-4 border-amber-500 text-amber-300 font-bold' 
                          : 'text-gray-400 hover:text-white hover:bg-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-gray-500" />
                        <span>{item.label}</span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-4 pt-5 border-t border-gray-850">
              {currentUser && (
                <div className="p-3 bg-[#111116] border border-gray-800/80 rounded-2xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-white leading-tight">{currentUser.fullName}</span>
                    <span className={`inline-flex items-center gap-1 text-[8px] font-mono px-1.5 py-0.5 rounded-full mt-1 ${getRoleStyle(currentUser.role)}`}>
                      {currentUser.role}
                    </span>
                  </div>
                </div>
              )}

              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 py-2 px-3 text-xs font-semibold font-mono text-gray-500 hover:text-red-400 rounded-xl transition-all"
              >
                <LogOut className="w-4 h-4 text-gray-500" />
                <span>Logout</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}

      {/* CORE WORKSPACE / CONTENT STAGE */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* DESKTOP HEADER (Permanent Top Bar on Desktop) */}
        <header className="hidden md:flex items-center justify-between p-5 border-b border-gray-900 bg-[#0a0a0d] h-16 shrink-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold tracking-tight text-gray-400">
              Billing Panel: <span className="text-white font-bold">{academyName}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Active profile identity notification info */}
            {currentUser && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-xl text-xs select-none">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-gray-400">Authenticated: </span>
                <span className="text-white font-bold">{currentUser.fullName}</span>
                <span className={`inline-flex items-center gap-1 text-[9px] font-mono font-medium px-1.5 py-0.5 rounded-full ${getRoleStyle(currentUser.role)}`}>
                  {currentUser.role}
                </span>
              </div>
            )}

            {/* Notification alert Bell */}
            <button
              onClick={onOpenNotifications}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-400 hover:text-white relative cursor-pointer transition-all"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-amber-500 rounded-full shadow-lg animate-pulse"></span>
              )}
            </button>
          </div>
        </header>

        {/* CONTAINER STAGE (SCROLLABLE AREA FOR THE CORE VIEWS) */}
        <main className="flex-1 p-5 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
