/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Subscriber, PaymentHistory, BusinessSettings } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  PieChart, 
  Calendar, 
  Award,
  CircleDollarSign,
  Briefcase,
  Layers,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';

interface ReportsPanelProps {
  subscribers: Subscriber[];
  payments: PaymentHistory[];
  settings: BusinessSettings;
}

export default function ReportsPanel({
  subscribers,
  payments,
  settings
}: ReportsPanelProps) {
  const [reportType, setReportType] = useState<'financial' | 'subscribers' | 'renewals'>('financial');

  const currency = settings.currency;

  // Aggregate Calculations
  const reportData = useMemo(() => {
    // 1. Total revenue
    const totalRev = payments.reduce((sum, p) => sum + p.amount, 0);

    // 2. Active subscriptions count & ratio
    const totalSubs = subscribers.length;
    const activeSubs = subscribers.filter(s => s.status === 'Active').length;
    const expiringSubs = subscribers.filter(s => s.status === 'Expiring Soon').length;
    const expiredSubs = subscribers.filter(s => s.status === 'Expired').length;

    // 3. Renewals (payments where subscriberId repeats, or simply payments index > 0 for a subscriber)
    const subscriberMap: Record<string, number> = {};
    let renewalCount = 0;
    let renewalRevenue = 0;

    payments.forEach(p => {
      if (subscriberMap[p.subscriberId] !== undefined) {
        renewalCount++;
        renewalRevenue += p.amount;
      } else {
        subscriberMap[p.subscriberId] = 1;
      }
    });

    // 4. Monthly aggregates for 2026
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySum: Record<string, { rev: number; count: number }> = {};
    months.forEach(m => { monthlySum[m] = { rev: 0, count: 0 }; });

    payments.forEach(p => {
      try {
        const dateObj = new Date(p.paymentDate);
        const mName = months[dateObj.getMonth()];
        if (dateObj.getFullYear() === 2026 && monthlySum[mName]) {
          monthlySum[mName].rev += p.amount;
          monthlySum[mName].count += 1;
        }
      } catch (e) {
        console.error(e);
      }
    });

    return {
      totalRev,
      totalSubs,
      activeSubs,
      expiringSubs,
      expiredSubs,
      renewalCount,
      renewalRevenue,
      monthlySum
    };
  }, [subscribers, payments]);

  // Export functions (Real Browser Downloads!)
  const handleExportCSV = (type: 'subscribers' | 'payments' | 'renewals') => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (type === 'subscribers') {
      headers = ['ID', 'Full Name', 'Phone', 'Email', 'Telegram', 'Course Plan', 'Start Date', 'End Date', 'Amount Paid', 'Status', 'Days Remaining'];
      rows = subscribers.map(s => [
        s.id,
        s.fullName,
        s.phoneNumber,
        s.email || 'N/A',
        s.telegramUsername,
        s.coursePlan,
        s.subscriptionStartDate,
        s.subscriptionEndDate,
        s.paymentAmount.toString(),
        s.status,
        s.daysRemaining.toString()
      ]);
      filename = `Trading_Academy_Subscribers_${new Date().toISOString().split('T')[0]}.csv`;
    } else if (type === 'payments') {
      headers = ['Receipt No', 'Subscriber Name', 'Plan', 'Amount', 'Payment Date', 'Start Date', 'End Date', 'Payment Method'];
      rows = payments.map(p => [
        p.receiptNumber,
        p.subscriberName,
        p.plan,
        p.amount.toString(),
        p.paymentDate,
        p.startDate,
        p.endDate,
        p.paymentMethod
      ]);
      filename = `Trading_Academy_Payments_${new Date().toISOString().split('T')[0]}.csv`;
    } else {
      // Filter renewals (subsequent payments)
      const subSeen = new Set<string>();
      const renewals = payments.filter(p => {
        if (subSeen.has(p.subscriberId)) {
          return true;
        }
        subSeen.add(p.subscriberId);
        return false;
      });

      headers = ['Receipt No', 'Subscriber ID', 'Subscriber Name', 'Renewed Plan', 'Fee Paid', 'Payment Date', 'Extended Period Start', 'Extended Period End'];
      rows = renewals.map(r => [
        r.receiptNumber,
        r.subscriberId,
        r.subscriberName,
        r.plan,
        r.amount.toString(),
        r.paymentDate,
        r.startDate,
        r.endDate
      ]);
      filename = `Trading_Academy_Renewals_${new Date().toISOString().split('T')[0]}.csv`;
    }

    // Compose CSV string block
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white tracking-tight">Intelligence Reports & Auditing</h2>
          <p className="text-xs text-gray-400">Generate, view, and export metrics detailing subscribers, financial flows, and cohorts.</p>
        </div>

        <button
          onClick={handlePrintReport}
          className="bg-[#16161c] border border-gray-800 hover:border-gray-700 text-gray-300 hover:text-white px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg font-mono shrink-0"
        >
          <FileText className="w-4 h-4 text-amber-500" /> Export PDF Report
        </button>
      </div>

      {/* Grid of exports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Export Card 1: Subscribers list */}
        <div className="p-5 rounded-3xl bg-[#101014] border border-gray-800/80 flex flex-col justify-between group hover:border-yellow-600/10 transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-yellow-600/10 border border-yellow-500/15 flex items-center justify-center text-yellow-500">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Enrollment Database</h3>
            <p className="text-xs text-gray-400">Complete listing of trading students, current plans, contact emails, days remaining, and status tags.</p>
          </div>
          <button
            onClick={() => handleExportCSV('subscribers')}
            className="mt-5 w-full bg-[#16161c] hover:bg-[#1f1f2a] text-xs font-mono text-gray-300 hover:text-amber-400 py-2.5 rounded-xl border border-gray-800 hover:border-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Excel/CSV
          </button>
        </div>

        {/* Export Card 2: Financial Logs */}
        <div className="p-5 rounded-3xl bg-[#101014] border border-gray-800/80 flex flex-col justify-between group hover:border-yellow-600/10 transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-yellow-600/10 border border-yellow-500/15 flex items-center justify-center text-yellow-500">
              <CircleDollarSign className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Financial Billing Logs</h3>
            <p className="text-xs text-gray-400">Invoices, payment dates, amounts paid, payment gateway channels, start dates, and coverage logs.</p>
          </div>
          <button
            onClick={() => handleExportCSV('payments')}
            className="mt-5 w-full bg-[#16161c] hover:bg-[#1f1f2a] text-xs font-mono text-gray-300 hover:text-amber-400 py-2.5 rounded-xl border border-gray-800 hover:border-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Excel/CSV
          </button>
        </div>

        {/* Export Card 3: Renewals list */}
        <div className="p-5 rounded-3xl bg-[#101014] border border-gray-800/80 flex flex-col justify-between group hover:border-yellow-600/10 transition-all">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-yellow-600/10 border border-yellow-500/15 flex items-center justify-center text-yellow-500">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Renewal logs</h3>
            <p className="text-xs text-gray-400">Re-enrollment actions, extended subscription coverage, upgrade plans, and subsequent fee logs.</p>
          </div>
          <button
            onClick={() => handleExportCSV('renewals')}
            className="mt-5 w-full bg-[#16161c] hover:bg-[#1f1f2a] text-xs font-mono text-gray-300 hover:text-amber-400 py-2.5 rounded-xl border border-gray-800 hover:border-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Excel/CSV
          </button>
        </div>
      </div>

      {/* Printable Report Layout Card */}
      <div id="printable-report-block" className="bg-[#101014] border border-gray-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
        <div className="flex border-b border-gray-800/80 pb-5 mb-6 justify-between items-center flex-wrap gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white tracking-tight uppercase">Trading Business Audit Report Summary</h3>
            <p className="text-xs text-gray-400">Generated: 2026-07-17 | Issuer: {settings.businessName}</p>
          </div>
          <span className="text-xs bg-[#241c12] border border-yellow-600/15 text-amber-500 font-mono px-3 py-1 rounded-xl font-bold uppercase">
            AUDITED BALANCE: {currency}{reportData.totalRev.toLocaleString()}
          </span>
        </div>

        {/* Internal metrics columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#16161c]/40 p-4 rounded-2xl border border-gray-800/40 text-center space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Total Revenue</span>
            <span className="text-xl font-bold font-mono text-amber-500">{currency}{reportData.totalRev.toLocaleString()}</span>
          </div>
          <div className="bg-[#16161c]/40 p-4 rounded-2xl border border-gray-800/40 text-center space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Active Students</span>
            <span className="text-xl font-bold font-mono text-emerald-400">{reportData.activeSubs}</span>
          </div>
          <div className="bg-[#16161c]/40 p-4 rounded-2xl border border-gray-800/40 text-center space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Expired Count</span>
            <span className="text-xl font-bold font-mono text-red-500">{reportData.expiredSubs}</span>
          </div>
          <div className="bg-[#16161c]/40 p-4 rounded-2xl border border-gray-800/40 text-center space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Renewed Total</span>
            <span className="text-xl font-bold font-mono text-purple-400">{reportData.renewalCount} ({currency}{reportData.renewalRevenue})</span>
          </div>
        </div>

        {/* Breakdown table */}
        <div className="space-y-4">
          <span className="text-xs text-amber-500 uppercase font-mono font-bold block">Monthly Financial breakdown (2026)</span>
          <div className="overflow-hidden border border-gray-800 rounded-2xl bg-[#16161c]/30">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#16161c] border-b border-gray-800">
                  <th className="py-2.5 px-4 text-xs font-bold text-gray-400 font-mono">Month (2026)</th>
                  <th className="py-2.5 px-4 text-xs font-bold text-gray-400 font-mono">Enrollments Count</th>
                  <th className="py-2.5 px-4 text-xs font-bold text-gray-400 font-mono text-right">Aggregated Fees</th>
                  <th className="py-2.5 px-4 text-xs font-bold text-gray-400 font-mono text-right">Status Indicator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50 text-xs text-gray-300 font-mono">
                {Object.keys(reportData.monthlySum).map(mKey => {
                  const data = reportData.monthlySum[mKey];
                  return (
                    <tr key={mKey} className="hover:bg-[#16161c]/40 transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-white">{mKey}</td>
                      <td className="py-2.5 px-4">{data.count} Payments</td>
                      <td className="py-2.5 px-4 text-right text-gray-100 font-bold">{currency}{data.rev.toLocaleString()}</td>
                      <td className="py-2.5 px-4 text-right">
                        {data.rev > 0 ? (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 font-semibold uppercase">Healthy</span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-gray-900 text-gray-500 font-semibold uppercase">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
