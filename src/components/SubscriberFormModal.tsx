/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Subscriber, CoursePlan, PaymentMethod } from '../types';
import { calculateEndDate, calculateDaysFromDate, getStatusFromDays } from '../lib/dbService';
import { X, Calendar, DollarSign, FileText, Send, Phone, User, Mail, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface SubscriberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (subData: any) => void;
  subscriberToEdit?: Subscriber | null;
  currency: string;
}

export default function SubscriberFormModal({
  isOpen,
  onClose,
  onSubmit,
  subscriberToEdit,
  currency
}: SubscriberFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [coursePlan, setCoursePlan] = useState<CoursePlan>('1 Month');
  const [paymentDate, setPaymentDate] = useState('2026-07-17');
  const [subscriptionStartDate, setSubscriptionStartDate] = useState('2026-07-17');
  const [paymentAmount, setPaymentAmount] = useState<number>(149);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Stripe');
  const [notes, setNotes] = useState('');

  // Default price recommendations based on plan
  const planPrices: Record<CoursePlan, number> = {
    '1 Month': 149,
    '3 Months': 399,
    '6 Months': 599,
    '1 Year': 999,
    'Lifetime': 2499
  };

  // Pre-fill if editing
  useEffect(() => {
    if (subscriberToEdit) {
      setFullName(subscriberToEdit.fullName);
      setPhoneNumber(subscriberToEdit.phoneNumber);
      setEmail(subscriberToEdit.email || '');
      setTelegramUsername(subscriberToEdit.telegramUsername);
      setCoursePlan(subscriberToEdit.coursePlan);
      setPaymentDate(subscriberToEdit.paymentDate);
      setSubscriptionStartDate(subscriberToEdit.subscriptionStartDate);
      setPaymentAmount(subscriberToEdit.paymentAmount);
      setPaymentMethod(subscriberToEdit.paymentMethod);
      setNotes(subscriberToEdit.notes || '');
    } else {
      // Clear for new
      setFullName('');
      setPhoneNumber('');
      setEmail('');
      setTelegramUsername('');
      setCoursePlan('1 Month');
      setPaymentDate('2026-07-17');
      setSubscriptionStartDate('2026-07-17');
      setPaymentAmount(149);
      setPaymentMethod('Stripe');
      setNotes('');
    }
  }, [subscriberToEdit, isOpen]);

  // Handle plan swaps to automatically adjust price recommendation
  const handlePlanChange = (plan: CoursePlan) => {
    setCoursePlan(plan);
    if (!subscriberToEdit) {
      setPaymentAmount(planPrices[plan]);
    }
  };

  // Dynamically calculate the subscription end date based on current selections
  const computedEndDate = calculateEndDate(subscriptionStartDate || '2026-07-17', coursePlan);
  const days = calculateDaysFromDate(computedEndDate);
  const status = getStatusFromDays(days, 7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phoneNumber || !telegramUsername) return;

    onSubmit({
      fullName,
      phoneNumber,
      email: email || undefined,
      telegramUsername: telegramUsername.startsWith('@') ? telegramUsername : `@${telegramUsername}`,
      coursePlan,
      paymentDate,
      subscriptionStartDate,
      subscriptionEndDate: computedEndDate,
      paymentAmount: Number(paymentAmount),
      paymentMethod,
      notes
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl bg-[#101014] border border-yellow-600/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8"
      >
        {/* Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[150px] h-[150px] bg-yellow-600/5 rounded-full blur-[60px] pointer-events-none"></div>

        {/* Modal close button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2.5 rounded-full bg-gray-900/60 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal title */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            {subscriberToEdit ? 'Modify Subscriber File' : 'Register New Course Student'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Fill in the billing and registration details. Access period will calculate automatically.
          </p>
        </div>

        {/* Modal body */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Personal Details */}
          <div className="bg-[#16161c]/50 p-4 rounded-2xl border border-gray-800/50 space-y-4">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Student Profile Information</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Full Name *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50"
                    placeholder="e.g. Liam O'Connor"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Phone Number *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50"
                    placeholder="e.g. +353 87 123 4567"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Email Address (Optional)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50"
                    placeholder="e.g. liam@gmail.com"
                  />
                </div>
              </div>

              {/* Telegram Handle */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Telegram Handle *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Send className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={telegramUsername}
                    onChange={(e) => setTelegramUsername(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50"
                    placeholder="e.g. @liam_trades_ie"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Plan and Billing details */}
          <div className="bg-[#16161c]/50 p-4 rounded-2xl border border-gray-800/50 space-y-4">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Billing and Access Plan</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Course Plan selection */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Course Cohort Plan *</label>
                <select
                  value={coursePlan}
                  onChange={(e) => handlePlanChange(e.target.value as CoursePlan)}
                  className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50"
                >
                  <option value="1 Month">1 Month Access</option>
                  <option value="3 Months">3 Months Access</option>
                  <option value="6 Months">6 Months Access</option>
                  <option value="1 Year">1 Year Access</option>
                  <option value="Lifetime">Lifetime Unlimited Access</option>
                </select>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Payment Method *</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 px-3 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50"
                >
                  <option value="Stripe">Stripe (Card Gateway)</option>
                  <option value="PayPal">PayPal Balance</option>
                  <option value="Bank Transfer">Bank Wire Transfer</option>
                  <option value="Crypto">Crypto (BTC/USDT/ETH)</option>
                  <option value="Credit Card">Direct Merchant Card</option>
                </select>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Subscription Start Date *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    type="date"
                    required
                    value={subscriptionStartDate}
                    onChange={(e) => setSubscriptionStartDate(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-xs font-mono text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Payment Date */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Payment Date *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-xs font-mono text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Payment Amount */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Amount Paid ({currency}) *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                    <span className="text-xs font-mono font-medium text-gray-400">{currency}</span>
                  </span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-8 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50 font-mono"
                    placeholder="e.g. 599"
                  />
                </div>
              </div>

              {/* Dynamic Auto-Calculated End Date Summary Box */}
              <div className="p-3 bg-[#1e1a12] border border-yellow-600/20 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-amber-500 font-mono block uppercase">Computed Access Expiry</span>
                  <span className="text-xs font-mono font-bold text-white">{computedEndDate}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block font-mono">DAYS REMAINING</span>
                  <span className={`text-xs font-bold font-mono ${
                    status === 'Active' ? 'text-emerald-400' : status === 'Expiring Soon' ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {days} Days ({status})
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Enrollment Notes / Student Assessment</label>
              <div className="relative">
                <span className="absolute top-2.5 left-3 text-gray-500">
                  <FileText className="w-4 h-4" />
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#101014] border border-gray-800 rounded-xl py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-amber-500/50 min-h-[60px]"
                  placeholder="e.g. Student prefers swing trading. Needs mentorship on multi-timeframe analysis."
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-white bg-[#101014] hover:bg-[#16161c] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/5 hover:shadow-amber-500/15 transition-all cursor-pointer"
            >
              {subscriberToEdit ? 'Save Changes' : 'Confirm Registration'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
