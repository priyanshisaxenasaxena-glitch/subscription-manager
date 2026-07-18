/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Subscriber, CoursePlan, PaymentMethod } from '../types';
import { calculateEndDate, calculateDaysFromDate, getStatusFromDays } from '../lib/dbService';
import { X, RefreshCw, Calendar, DollarSign, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface RenewalModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscriber: Subscriber | null;
  onSubmit: (id: string, renewData: any) => void;
  currency: string;
}

export default function RenewalModal({
  isOpen,
  onClose,
  subscriber,
  onSubmit,
  currency
}: RenewalModalProps) {
  const [coursePlan, setCoursePlan] = useState<CoursePlan>('1 Month');
  const [paymentDate, setPaymentDate] = useState('2026-07-17');
  const [subscriptionStartDate, setSubscriptionStartDate] = useState('2026-07-17');
  const [paymentAmount, setPaymentAmount] = useState<number>(149);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Stripe');
  const [notes, setNotes] = useState('');

  const planPrices: Record<CoursePlan, number> = {
    '1 Month': 149,
    '3 Months': 399,
    '6 Months': 599,
    '1 Year': 999,
    'Lifetime': 2499
  };

  useEffect(() => {
    if (subscriber && isOpen) {
      // Intelligently calculate default start date:
      // If the subscriber is not expired yet, start the renewal from the exact end of their current subscription!
      // Otherwise, start from today!
      const todayStr = '2026-07-17';
      const currentEndDate = subscriber.subscriptionEndDate;
      const isStillActive = new Date(currentEndDate) > new Date(todayStr);
      
      const defaultStartDate = isStillActive ? currentEndDate : todayStr;
      
      setSubscriptionStartDate(defaultStartDate);
      setPaymentDate(todayStr);
      setCoursePlan(subscriber.coursePlan);
      setPaymentAmount(planPrices[subscriber.coursePlan]);
      setPaymentMethod(subscriber.paymentMethod);
      setNotes(`Subscription renewal for ${subscriber.coursePlan}`);
    }
  }, [subscriber, isOpen]);

  const handlePlanChange = (plan: CoursePlan) => {
    setCoursePlan(plan);
    setPaymentAmount(planPrices[plan]);
  };

  if (!isOpen || !subscriber) return null;

  const computedEndDate = calculateEndDate(subscriptionStartDate, coursePlan);
  const daysRemaining = calculateDaysFromDate(computedEndDate);
  const status = getStatusFromDays(daysRemaining, 7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(subscriber.id, {
      coursePlan,
      paymentDate,
      subscriptionStartDate,
      paymentAmount: Number(paymentAmount),
      paymentMethod,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-[#101014] border border-yellow-600/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8"
      >
        {/* Glows */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl"></div>

        {/* Modal close */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-900/60 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal title */}
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2 bg-emerald-950/40 text-emerald-400 border border-emerald-500/15 rounded-xl">
            <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Process Membership Renewal</h2>
            <p className="text-xs text-gray-400 mt-0.5">Extend trading course access for <b className="text-amber-400 font-sans">{subscriber.fullName}</b>.</p>
          </div>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Current Expiry Notice */}
          <div className="p-3.5 rounded-2xl bg-[#16161c] border border-gray-800/80 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-bold">CURRENT PERIOD ENDS</span>
              <span className="text-gray-300">{subscriber.subscriptionEndDate}</span>
            </div>
            <div className="text-right">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">STATUS</span>
              <span className={`font-bold ${
                subscriber.status === 'Active' ? 'text-emerald-400' : 'text-red-400'
              }`}>{subscriber.status}</span>
            </div>
          </div>

          {/* New Plan Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Extend Access Plan *</label>
            <select
              value={coursePlan}
              onChange={(e) => handlePlanChange(e.target.value as CoursePlan)}
              className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-amber-500/40"
            >
              <option value="1 Month">1 Month Access Plan</option>
              <option value="3 Months">3 Months Access Plan</option>
              <option value="6 Months">6 Months Access Plan</option>
              <option value="1 Year">1 Year Access Plan</option>
              <option value="Lifetime">Lifetime Unlimited Access Plan</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Start Date */}
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Extension Start Date *</label>
              <input
                type="date"
                required
                value={subscriptionStartDate}
                onChange={(e) => setSubscriptionStartDate(e.target.value)}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500/40"
              />
            </div>

            {/* Payment Date */}
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Payment Date *</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Amount */}
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Renewal Fee ({currency}) *</label>
              <input
                type="number"
                required
                min={0}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-sm font-mono text-white focus:outline-none focus:border-amber-500/40"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-xs text-gray-200 focus:outline-none focus:border-amber-500/40"
              >
                <option value="Stripe">Stripe (Card Gateway)</option>
                <option value="PayPal">PayPal Balance</option>
                <option value="Bank Transfer">Bank Wire Transfer</option>
                <option value="Crypto">Crypto (BTC/USDT/ETH)</option>
                <option value="Credit Card">Direct Merchant Card</option>
              </select>
            </div>
          </div>

          {/* Dynamic computed preview box */}
          <div className="p-3.5 bg-[#121f18] border border-emerald-500/15 rounded-2xl flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-emerald-500 block text-[9px] uppercase font-bold tracking-wider">NEW CALCULATED EXPIRY</span>
              <span className="text-gray-100 font-bold">{computedEndDate}</span>
            </div>
            <div className="text-right">
              <span className="text-emerald-500 block text-[9px] uppercase font-bold tracking-wider">FUTURE REMAINING</span>
              <span className="text-emerald-400 font-bold">{daysRemaining} Days</span>
            </div>
          </div>

          {/* Renewal Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Renewal Comments</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40 min-h-[50px]"
              placeholder="e.g. Student paid via Crypto. Confirmed receipt on blockchain."
            />
          </div>

          {/* Action Footer */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-800/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-white bg-[#101014] hover:bg-[#16161c] cursor-pointer transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/5 transition-all cursor-pointer"
            >
              Extend Membership
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
