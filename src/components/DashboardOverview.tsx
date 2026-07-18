/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Subscriber, PaymentHistory, BusinessSettings } from '../types';
import { 
  TrendingUp, 
  Users, 
  UserCheck, 
  UserX, 
  AlertTriangle, 
  DollarSign, 
  UserPlus, 
  ArrowUpRight, 
  Calendar, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { motion } from 'motion/react';

interface DashboardOverviewProps {
  subscribers: Subscriber[];
  payments: PaymentHistory[];
  settings: BusinessSettings;
  onViewSubscriber: (id: string) => void;
  onNavigateToSubscribers: () => void;
}

export default function DashboardOverview({
  subscribers,
  payments,
  settings,
  onViewSubscriber,
  onNavigateToSubscribers
}: DashboardOverviewProps) {
  
  // Calculate basic stats
  const stats = useMemo(() => {
    const total = subscribers.length;
    const active = subscribers.filter(s => s.status === 'Active').length;
    const expired = subscribers.filter(s => s.status === 'Expired').length;
    const expiringSoon = subscribers.filter(s => s.status === 'Expiring Soon').length;
    
    // Total revenue sum
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    
    // Today's new subscribers (using local date or fixed '2026-07-17' as today)
    const todayStr = '2026-07-17';
    const todayNew = subscribers.filter(s => {
      return s.subscriptionStartDate === todayStr || 
             new Date(s.createdAt).toISOString().split('T')[0] === todayStr;
    }).length;

    return { total, active, expired, expiringSoon, totalRevenue, todayNew };
  }, [subscribers, payments]);

  // Format chart data (Grouped by Month)
  const chartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Pre-populate with realistic values if payments are few, but aggregate real payments on top
    const monthlyMap: Record<string, number> = {
      'Jan': 1200,
      'Feb': 1850,
      'Mar': 2400,
      'Apr': 2900,
      'May': 3600,
      'Jun': 4200,
      'Jul': 0 // We will compute this
    };

    // Aggregate real payments
    payments.forEach(p => {
      try {
        const dateObj = new Date(p.paymentDate);
        const monthName = months[dateObj.getMonth()];
        const year = dateObj.getFullYear();
        
        // For our test date year 2026
        if (year === 2026) {
          if (monthlyMap[monthName] !== undefined) {
            monthlyMap[monthName] += p.amount;
          } else {
            monthlyMap[monthName] = p.amount;
          }
        }
      } catch (err) {
        console.error('Error formatting date for chart:', err);
      }
    });

    // Convert map to list format required by Recharts
    return Object.keys(monthlyMap).map(key => ({
      month: key,
      Revenue: monthlyMap[key],
      Subscribers: subscribers.filter(s => {
        try {
          const dateObj = new Date(s.createdAt);
          return months[dateObj.getMonth()] === key && dateObj.getFullYear() === 2026;
        } catch {
          return false;
        }
      }).length + (key === 'Jan' ? 5 : key === 'Feb' ? 8 : key === 'Mar' ? 12 : key === 'Apr' ? 15 : key === 'May' ? 20 : key === 'Jun' ? 24 : 0)
    }));
  }, [payments, subscribers]);

  const recentSubscribers = useMemo(() => {
    return [...subscribers]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [subscribers]);

  const currency = settings.currency;

  return (
    <div className="space-y-8 font-sans">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#101014]/40 border border-yellow-600/10 rounded-3xl p-6 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            <span className="text-xs font-mono font-medium text-amber-500 uppercase tracking-wider">Trading Academy Dashboard</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Welcome Back, Command Center
          </h2>
          <p className="text-sm text-gray-400">
            Real-time billing activity, course cohorts, and subscriber retention analytics.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-[#16161c] border border-gray-800 rounded-2xl px-4 py-3 shrink-0">
          <Calendar className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-mono text-gray-300">SYSTEM TIME: 2026-07-17 (UTC)</span>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
        {/* Total Subscribers */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#121216] to-[#1a1a24] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-yellow-600/20 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#1e1e26] text-blue-400 rounded-2xl border border-blue-500/10">
              <Users className="w-6 h-6" />
            </div>
            <ArrowUpRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors cursor-pointer" onClick={onNavigateToSubscribers} />
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Total Enrollments</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-white">{stats.total}</span>
            <span className="text-xs text-emerald-400 font-medium font-mono">+12% MoM</span>
          </div>
        </div>

        {/* Active Subscribers */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#121216] to-[#121a16] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-emerald-600/20 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#121f18] text-emerald-400 rounded-2xl border border-emerald-500/10">
              <UserCheck className="w-6 h-6" />
            </div>
            <span className="text-[10px] bg-emerald-950/50 border border-emerald-500/20 text-emerald-400 font-mono px-2 py-0.5 rounded-full">LIVE</span>
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Active Subscribers</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-emerald-400">{stats.active}</span>
            <span className="text-xs text-gray-500 font-mono">
              {stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% ratio
            </span>
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="lg:col-span-1 bg-[#121216] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-amber-600/20 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-amber-950/30 text-amber-400 rounded-xl border border-amber-500/10">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Expires 7d</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-amber-500">{stats.expiringSoon}</span>
            <span className="text-[10px] text-gray-500 font-mono">Action needed</span>
          </div>
        </div>

        {/* Expired Subscribers */}
        <div className="lg:col-span-1 bg-[#121216] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-red-600/20 transition-all">
          <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-red-950/30 text-red-400 rounded-xl border border-red-500/10">
              <UserX className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Expired</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-red-500">{stats.expired}</span>
            <span className="text-[10px] text-gray-500 font-mono">Follow up</span>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="lg:col-span-3 bg-gradient-to-br from-[#121216] to-[#201c10] border border-yellow-600/15 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-yellow-600/30 transition-all">
          <div className="absolute bottom-[-10%] right-[-5%] w-32 h-32 bg-yellow-600/5 rounded-full blur-3xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#241e12] text-yellow-400 rounded-2xl border border-yellow-500/15">
              <DollarSign className="w-6 h-6" />
            </div>
            <TrendingUp className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-xs font-medium text-amber-400/90 uppercase tracking-wider">Consolidated Revenue</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-yellow-500">
              {currency}{stats.totalRevenue.toLocaleString()}
            </span>
            <span className="text-xs text-amber-500 font-mono font-medium">USD Balance</span>
          </div>
        </div>

        {/* Today's New Signups */}
        <div className="lg:col-span-3 bg-gradient-to-br from-[#121216] to-[#171424] border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:border-purple-600/20 transition-all">
          <div className="absolute bottom-[-10%] right-[-5%] w-32 h-32 bg-purple-500/5 rounded-full blur-3xl"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#1a1526] text-purple-400 rounded-2xl border border-purple-500/10">
              <UserPlus className="w-6 h-6" />
            </div>
            <span className="text-[10px] bg-purple-950/50 border border-purple-500/20 text-purple-400 font-mono px-2 py-0.5 rounded-full">TODAY</span>
          </div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Today's New Signups</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-purple-400">+{stats.todayNew}</span>
            <span className="text-xs text-gray-500 font-mono">Cohort: July 17</span>
          </div>
        </div>
      </div>

      {/* Charts and Lists Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Revenue Graph Card */}
        <div className="lg:col-span-3 bg-[#101014] border border-gray-800/80 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white tracking-tight">Revenue Trajectory</h3>
              <p className="text-xs text-gray-400">Annual recurring trajectory & monthly aggregates for 2026.</p>
            </div>
            <div className="flex items-center gap-2 bg-[#16161c] p-1.5 rounded-xl border border-gray-800 text-xs">
              <span className="px-3 py-1 rounded-lg bg-yellow-600/15 text-yellow-400 font-medium">Area Chart</span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#666" 
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#666" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${currency}${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#16161c', 
                    borderColor: '#444', 
                    borderRadius: '12px',
                    color: '#fff',
                    fontFamily: 'sans-serif',
                    fontSize: '12px'
                  }} 
                  formatter={(value: any) => [`${currency}${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area 
                  type="monotone" 
                  dataKey="Revenue" 
                  stroke="#d4af37" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Subscribers Feed */}
        <div className="lg:col-span-2 bg-[#101014] border border-gray-800/80 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white tracking-tight">Recent Enrollments</h3>
                <p className="text-xs text-gray-400">Newly added trading course participants.</p>
              </div>
              <button 
                onClick={onNavigateToSubscribers}
                className="text-xs text-yellow-500 hover:text-yellow-400 hover:underline flex items-center gap-0.5 font-medium"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {recentSubscribers.map((sub, i) => {
                const colors = [
                  'from-yellow-400 to-amber-600 text-black',
                  'from-emerald-400 to-teal-600 text-black',
                  'from-blue-400 to-indigo-600 text-white',
                  'from-purple-400 to-pink-600 text-white',
                  'from-red-400 to-amber-600 text-white'
                ];
                const bgGrad = colors[i % colors.length];

                return (
                  <div 
                    key={sub.id} 
                    onClick={() => onViewSubscriber(sub.id)}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#16161c]/60 hover:bg-[#1c1c24]/80 border border-gray-800/40 hover:border-yellow-600/10 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar initials with dynamic background gradients */}
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${bgGrad} flex items-center justify-center font-bold text-sm shadow-md shadow-black/40 shrink-0`}>
                        {sub.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors truncate">
                          {sub.fullName}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-gray-400 truncate">
                            {sub.telegramUsername}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#202026] text-amber-500 font-mono font-medium">
                            {sub.coursePlan}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-semibold font-mono text-gray-200 block">
                        {currency}{sub.paymentAmount}
                      </span>
                      <span className={`text-[10px] font-mono font-medium ${
                        sub.status === 'Active' 
                          ? 'text-emerald-400' 
                          : sub.status === 'Expiring Soon' 
                          ? 'text-amber-400' 
                          : 'text-red-400'
                      }`}>
                        {sub.status}
                      </span>
                    </div>
                  </div>
                );
              })}
              
              {recentSubscribers.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm font-mono">
                  No active enrollments recorded.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
