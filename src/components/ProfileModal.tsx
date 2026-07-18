/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Subscriber, PaymentHistory, BusinessSettings, UserSession } from '../types';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  Send, 
  Calendar, 
  DollarSign, 
  Clock, 
  FileText, 
  RefreshCw, 
  Download, 
  Receipt, 
  ShieldCheck,
  CheckCircle,
  TrendingUp,
  Printer
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscriber: Subscriber | null;
  payments: PaymentHistory[];
  settings: BusinessSettings;
  currentUser: UserSession | null;
  onRenew: (id: string) => void;
}

export default function ProfileModal({
  isOpen,
  onClose,
  subscriber,
  payments,
  settings,
  currentUser,
  onRenew
}: ProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'billing' | 'receipt'>('info');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentHistory | null>(null);

  // Filter payments belonging to this subscriber
  const subscriberPayments = useMemo(() => {
    if (!subscriber) return [];
    return payments
      .filter(p => p.subscriberId === subscriber.id)
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
  }, [payments, subscriber]);

  // Set default receipt on billing tab or load
  React.useEffect(() => {
    if (subscriberPayments.length > 0) {
      setSelectedReceipt(subscriberPayments[0]);
    } else {
      setSelectedReceipt(null);
    }
  }, [subscriberPayments]);

  if (!isOpen || !subscriber) return null;

  const isViewer = currentUser?.role === 'Viewer';
  const currency = settings.currency;

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 15 }}
        className="relative w-full max-w-3xl bg-[#101014] border border-yellow-600/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col"
      >
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex justify-between items-start mb-6 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-black flex items-center justify-center font-extrabold text-xl shadow-lg shadow-amber-500/10">
              {subscriber.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white tracking-tight">{subscriber.fullName}</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  subscriber.status === 'Active' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20' : 
                  subscriber.status === 'Expiring Soon' ? 'bg-amber-950/50 text-amber-400 border border-amber-500/20' : 
                  'bg-red-950/50 text-red-400 border border-red-500/20'
                }`}>
                  {subscriber.status}
                </span>
              </div>
              <p className="text-xs font-mono text-amber-500 mt-0.5">{subscriber.telegramUsername}</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-2 rounded-full bg-gray-900/60 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-800/80 mb-6 shrink-0 gap-4">
          <button
            onClick={() => setActiveTab('info')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'info' 
                ? 'text-amber-400 border-b-2 border-amber-400 font-bold' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Overview File
          </button>
          <button
            onClick={() => setActiveTab('billing')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'billing' 
                ? 'text-amber-400 border-b-2 border-amber-400 font-bold' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Billing logs ({subscriberPayments.length})
          </button>
          <button
            onClick={() => setActiveTab('receipt')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'receipt' 
                ? 'text-amber-400 border-b-2 border-amber-400 font-bold' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" /> Receipt Center
          </button>
        </div>

        {/* Modal Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto pr-1 text-sm space-y-6">
          
          {/* TAB 1: OVERVIEW FILE */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Enrollment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#16161c]/50 p-4 rounded-2xl border border-gray-800/40 space-y-3">
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono">Contact Coordinates</span>
                  
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <Phone className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Phone Number</span>
                        <span className="font-mono">{subscriber.phoneNumber}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Email Address</span>
                        <span>{subscriber.email || 'None Registered'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <Send className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Telegram handle</span>
                        <span className="text-amber-400/90 font-mono font-medium">{subscriber.telegramUsername}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#16161c]/50 p-4 rounded-2xl border border-gray-800/40 space-y-3">
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono">Subscription Access</span>
                  
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <Clock className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Current Course Plan</span>
                        <span className="font-semibold text-gray-100">{subscriber.coursePlan}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <Calendar className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Access Window</span>
                        <span className="font-mono text-gray-200">{subscriber.subscriptionStartDate} to {subscriber.subscriptionEndDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-300">
                      <TrendingUp className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <span className="text-gray-500 block text-[9px] uppercase font-mono">Days Remaining</span>
                        <span className="font-mono font-semibold text-amber-400">{subscriber.daysRemaining} Days ({subscriber.status})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Private Notes Section */}
              <div className="bg-[#16161c]/50 p-5 rounded-2xl border border-gray-800/40 space-y-3">
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono block">Mentor & Billing Notes</span>
                <p className="text-xs text-gray-300 leading-relaxed bg-[#101014] p-4 rounded-xl border border-gray-800/60 min-h-[60px] italic">
                  {subscriber.notes || 'No custom annotations captured for this trading student.'}
                </p>
              </div>

              {/* General history analytics summary */}
              <div className="bg-gradient-to-r from-amber-950/10 to-[#101014] p-5 rounded-2xl border border-yellow-600/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-white">Need to extend or renew access?</h4>
                  <p className="text-[11px] text-gray-400 mt-1">This will automatically calculate the next billing cycle, issue a fresh invoice, and preserve logs.</p>
                </div>
                <button
                  disabled={isViewer}
                  onClick={() => onRenew(subscriber.id)}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-semibold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-amber-500/5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  title={isViewer ? 'Viewers cannot renew subscriptions' : 'Renew subscriber'}
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Renew Subscriber
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BILLING LOGS */}
          {activeTab === 'billing' && (
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono block">Billing Log Chronology</span>
              
              <div className="space-y-3">
                {subscriberPayments.map((p, i) => (
                  <div 
                    key={p.id}
                    onClick={() => {
                      setSelectedReceipt(p);
                      setActiveTab('receipt');
                    }}
                    className="p-4 rounded-2xl bg-[#16161c]/60 hover:bg-[#1e1e26] border border-gray-800/60 flex items-center justify-between cursor-pointer group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-yellow-600/10 text-yellow-500 border border-yellow-500/15 flex items-center justify-center font-bold font-mono text-xs">
                        {i + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-white group-hover:text-amber-400 transition-all">{p.plan} Access</h4>
                          <span className="text-[9px] bg-gray-800 px-1.5 py-0.5 rounded text-gray-400 font-mono">{p.receiptNumber}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 font-mono mt-0.5">Paid: {p.paymentDate} | Window: {p.startDate} to {p.endDate}</p>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className="text-xs font-bold text-white font-mono block">{currency}{p.amount}</span>
                        <span className="text-[9px] text-gray-500 uppercase font-mono">{p.paymentMethod}</span>
                      </div>
                      <Download className="w-4 h-4 text-gray-500 group-hover:text-amber-500 transition-colors" />
                    </div>
                  </div>
                ))}

                {subscriberPayments.length === 0 && (
                  <p className="text-center py-12 text-xs font-mono text-gray-500">No invoice receipts recorded for this member.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: RECEIPT CENTER */}
          {activeTab === 'receipt' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono block">Official Billing Invoice</span>
                {selectedReceipt && (
                  <button 
                    onClick={handlePrintReceipt}
                    className="text-xs text-amber-500 hover:text-amber-400 flex items-center gap-1.5 font-mono cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print Invoice
                  </button>
                )}
              </div>

              {selectedReceipt ? (
                /* Print block */
                <div id="printable-receipt-card" className="bg-white text-black p-6 sm:p-8 rounded-3xl border border-gray-300 shadow-xl font-sans relative overflow-hidden text-sm">
                  {/* Watermark brand logo */}
                  <div className="absolute top-[-10%] right-[-5%] w-48 h-48 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
                  
                  {/* Top section: Brand & Receipt Id */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-gray-200 pb-5">
                    <div>
                      <h3 className="text-base font-extrabold text-black tracking-tight uppercase">{settings.businessName}</h3>
                      <p className="text-xs text-gray-500 font-mono">Premium Trading Academy</p>
                    </div>
                    <div className="sm:text-right font-mono text-xs">
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">INVOICE NUMBER</span>
                      <span className="font-bold text-black">{selectedReceipt.receiptNumber}</span>
                    </div>
                  </div>

                  {/* Customer details & Billing dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-gray-100">
                    <div>
                      <span className="text-gray-400 text-[10px] uppercase font-mono font-bold block">BILLED TO</span>
                      <h4 className="font-bold text-black text-sm">{subscriber.fullName}</h4>
                      <p className="text-xs text-gray-600 font-mono mt-0.5">{subscriber.phoneNumber}</p>
                      <p className="text-xs text-gray-600 font-mono">{subscriber.email || 'No email registered'}</p>
                      <p className="text-xs text-amber-600 font-semibold font-mono">{subscriber.telegramUsername}</p>
                    </div>

                    <div className="sm:text-right text-xs">
                      <span className="text-gray-400 text-[10px] uppercase font-mono font-bold block">BILLING DATES</span>
                      <p className="text-gray-700 font-mono mt-0.5"><b className="text-black">Paid Date:</b> {selectedReceipt.paymentDate}</p>
                      <p className="text-gray-700 font-mono"><b className="text-black">Coverage:</b> {selectedReceipt.startDate} to {selectedReceipt.endDate}</p>
                      <p className="text-gray-700 font-mono"><b className="text-black">Method:</b> {selectedReceipt.paymentMethod}</p>
                    </div>
                  </div>

                  {/* Bill details */}
                  <div className="py-5">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Item Description</th>
                          <th className="py-2 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Access Span</th>
                          <th className="py-2 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3">
                            <span className="font-bold text-black block">Mentorship Plan: {selectedReceipt.plan}</span>
                            <span className="text-[11px] text-gray-500 leading-tight">Comprehensive Trading Course Mentorship Cohort. Access to weekly webinars, Discord signals, and video libraries.</span>
                          </td>
                          <td className="py-3 text-right font-mono text-xs text-gray-700">
                            {selectedReceipt.plan}
                          </td>
                          <td className="py-3 text-right font-mono font-semibold text-black">
                            {currency}{selectedReceipt.amount}.00
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Calculations */}
                  <div className="border-t-2 border-gray-200 pt-4 flex justify-between items-center">
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verified Paid in Full</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 text-[10px] uppercase font-mono font-bold block">TOTAL AMOUNT</span>
                      <span className="text-2xl font-extrabold text-black font-mono">{currency}{selectedReceipt.amount}.00</span>
                    </div>
                  </div>

                  <div className="mt-6 text-center text-[10px] text-gray-400 font-mono border-t border-gray-100 pt-4">
                    Thank you for enrolling in {settings.businessName}! All sales are governed by digital terms of service. For help, contact your cohort mentor on Telegram.
                  </div>
                </div>
              ) : (
                <p className="text-center py-12 text-xs font-mono text-gray-500">No receipt logs compiled for selection.</p>
              )}
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
}
