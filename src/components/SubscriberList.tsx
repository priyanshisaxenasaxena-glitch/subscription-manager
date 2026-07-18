/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Subscriber, CoursePlan, PaymentMethod, SubscriberStatus, UserSession } from '../types';
import { 
  Search, 
  Filter, 
  User, 
  Eye, 
  Edit3, 
  RefreshCw, 
  Trash2, 
  Plus, 
  X, 
  Calendar,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';

interface SubscriberListProps {
  subscribers: Subscriber[];
  currentUser: UserSession | null;
  currency: string;
  onViewSubscriber: (id: string) => void;
  onEditSubscriber: (id: string) => void;
  onRenewSubscriber: (id: string) => void;
  onDeleteSubscriber: (id: string) => void;
  onAddSubscriber: () => void;
}

export default function SubscriberList({
  subscribers,
  currentUser,
  currency,
  onViewSubscriber,
  onEditSubscriber,
  onRenewSubscriber,
  onDeleteSubscriber,
  onAddSubscriber
}: SubscriberListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [planFilter, setPlanFilter] = useState<string>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [startDateRange, setStartDateRange] = useState('');
  const [endDateRange, setEndDateRange] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Compute stats and lists
  const filteredSubscribers = useMemo(() => {
    return subscribers.filter(sub => {
      // 1. Text Search
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        sub.fullName.toLowerCase().includes(searchLower) ||
        sub.phoneNumber.includes(searchTerm) ||
        sub.telegramUsername.toLowerCase().includes(searchLower) ||
        (sub.email && sub.email.toLowerCase().includes(searchLower));

      // 2. Status Filter
      const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;

      // 3. Plan Filter
      const matchesPlan = planFilter === 'All' || sub.coursePlan === planFilter;

      // 4. Method Filter
      const matchesMethod = methodFilter === 'All' || sub.paymentMethod === methodFilter;

      // 5. Date Range Filter
      let matchesDates = true;
      if (startDateRange) {
        matchesDates = matchesDates && sub.paymentDate >= startDateRange;
      }
      if (endDateRange) {
        matchesDates = matchesDates && sub.paymentDate <= endDateRange;
      }

      return matchesSearch && matchesStatus && matchesPlan && matchesMethod && matchesDates;
    });
  }, [subscribers, searchTerm, statusFilter, planFilter, methodFilter, startDateRange, endDateRange]);

  // Handle pagination division
  const paginatedSubscribers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSubscribers.slice(start, start + itemsPerPage);
  }, [filteredSubscribers, currentPage]);

  const totalPages = Math.ceil(filteredSubscribers.length / itemsPerPage) || 1;

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setPlanFilter('All');
    setMethodFilter('All');
    setStartDateRange('');
    setEndDateRange('');
  };

  const isViewer = currentUser?.role === 'Viewer';
  const isAdmin = currentUser?.role === 'Administrator';

  return (
    <div className="space-y-6 font-sans">
      {/* Search and Quick Filters Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#101014] p-4 rounded-3xl border border-gray-800/80">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          {/* Text Input Search */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#16161c] border border-gray-800 rounded-2xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
              placeholder="Search by name, phone, email, or telegram..."
            />
          </div>

          <div className="flex gap-2">
            {/* Toggle advanced filters */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-semibold font-sans flex items-center gap-2 transition-all cursor-pointer ${
                showFilters || statusFilter !== 'All' || planFilter !== 'All' || methodFilter !== 'All' || startDateRange || endDateRange
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                  : 'bg-[#16161c] border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <Filter className="w-4 h-4" /> Filters
            </button>

            {/* Clear Filters Button if active */}
            {(searchTerm || statusFilter !== 'All' || planFilter !== 'All' || methodFilter !== 'All' || startDateRange || endDateRange) && (
              <button
                onClick={handleResetFilters}
                className="px-4 py-2.5 rounded-2xl border border-gray-800 bg-[#16161c] text-xs font-mono text-gray-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Action button Add Subscriber */}
        <button
          onClick={onAddSubscriber}
          disabled={isViewer}
          className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-semibold rounded-2xl py-2.5 px-5 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
          title={isViewer ? 'Viewers cannot add subscribers' : 'Add new subscriber'}
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Subscriber
        </button>
      </div>

      {/* Advanced Filter drawer */}
      {showFilters && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#101014] border border-gray-800 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shadow-xl"
        >
          {/* Status filter */}
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Subscription Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 px-3 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          {/* Plan filter */}
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Course Plan</label>
            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 px-3 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40"
            >
              <option value="All">All Plans</option>
              <option value="1 Month">1 Month</option>
              <option value="3 Months">3 Months</option>
              <option value="6 Months">6 Months</option>
              <option value="1 Year">1 Year</option>
              <option value="Lifetime">Lifetime</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Payment Method</label>
            <select
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 px-3 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40"
            >
              <option value="All">All Methods</option>
              <option value="Stripe">Stripe</option>
              <option value="PayPal">PayPal</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Crypto">Crypto</option>
              <option value="Credit Card">Credit Card</option>
            </select>
          </div>

          {/* Date range selection */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">From Date</label>
              <input
                type="date"
                value={startDateRange}
                onChange={(e) => {
                  setStartDateRange(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-xs text-gray-300 focus:outline-none focus:border-amber-500/40 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">To Date</label>
              <input
                type="date"
                value={endDateRange}
                onChange={(e) => {
                  setEndDateRange(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2 px-3 text-xs text-gray-300 focus:outline-none focus:border-amber-500/40 font-mono"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Role Notice Banner */}
      {isViewer && (
        <div className="p-3 bg-amber-950/20 border border-amber-500/10 text-amber-300 text-xs rounded-2xl flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>RBAC NOTICE: You are logged in as a <b>Viewer</b>. Creating, modifying, renewing, or deleting subscribers has been disabled.</span>
        </div>
      )}

      {/* Subscribers Table Container */}
      <div className="bg-[#101014] border border-gray-800/80 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-800/80 bg-[#16161c]/40">
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Subscriber</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Contact details</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Course Plan</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">Payment Date</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Start & End</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider">Expiry Status</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Paid</th>
                <th className="py-4 px-5 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {paginatedSubscribers.map((sub, idx) => {
                const initials = sub.fullName.split(' ').map(n => n[0]).join('').slice(0, 2);
                
                // Color mapping
                const colors = [
                  'from-amber-400 to-yellow-600 text-black',
                  'from-emerald-400 to-teal-600 text-black',
                  'from-blue-400 to-indigo-600 text-white',
                  'from-purple-400 to-pink-600 text-white',
                  'from-red-400 to-amber-600 text-white'
                ];
                const bgGrad = colors[idx % colors.length];

                return (
                  <tr key={sub.id} className="hover:bg-[#16161c]/40 transition-colors group">
                    {/* Primary profile column */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${bgGrad} flex items-center justify-center font-bold text-xs shadow-md shrink-0`}>
                          {initials}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <h4 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors truncate">
                            {sub.fullName}
                          </h4>
                          <span className="text-[11px] font-mono text-amber-500 font-medium block">
                            {sub.telegramUsername}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Contact columns */}
                    <td className="py-4 px-5 text-xs text-gray-300 hidden sm:table-cell">
                      <span className="block font-mono">{sub.phoneNumber}</span>
                      <span className="text-gray-500 text-[11px] block truncate max-w-[150px]">{sub.email || 'N/A'}</span>
                    </td>

                    {/* Course plan details */}
                    <td className="py-4 px-5">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#1c1c24] border border-gray-800 text-gray-200">
                        {sub.coursePlan}
                      </span>
                    </td>

                    {/* Payment dates */}
                    <td className="py-4 px-5 text-xs text-gray-400 font-mono hidden md:table-cell">
                      {sub.paymentDate}
                    </td>

                    {/* Dates start & end */}
                    <td className="py-4 px-5 text-xs text-gray-400 font-mono hidden lg:table-cell space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500/50"></span>
                        <span>S: {sub.subscriptionStartDate}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500/50"></span>
                        <span>E: {sub.subscriptionEndDate}</span>
                      </div>
                    </td>

                    {/* Days remaining with status pills */}
                    <td className="py-4 px-5">
                      <div className="space-y-1">
                        {sub.status === 'Active' && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded-full font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            Active
                          </span>
                        )}
                        {sub.status === 'Expiring Soon' && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-amber-400 bg-amber-950/40 border border-amber-500/20 px-2 py-0.5 rounded-full font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                            Expiring Soon
                          </span>
                        )}
                        {sub.status === 'Expired' && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-red-400 bg-red-950/40 border border-red-500/20 px-2 py-0.5 rounded-full font-sans">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                            Expired
                          </span>
                        )}
                        <span className="block text-[11px] text-gray-500 font-mono">
                          {sub.daysRemaining} days remaining
                        </span>
                      </div>
                    </td>

                    {/* Paid amounts with payment method indicator */}
                    <td className="py-4 px-5 text-right">
                      <span className="text-sm font-semibold font-mono text-gray-200 block">
                        {currency}{sub.paymentAmount}
                      </span>
                      <span className="text-[10px] font-sans text-gray-500">
                        via {sub.paymentMethod}
                      </span>
                    </td>

                    {/* Custom actionable icons */}
                    <td className="py-4 px-5">
                      <div className="flex justify-center items-center gap-1.5">
                        {/* View Action */}
                        <button
                          onClick={() => onViewSubscriber(sub.id)}
                          className="p-2 rounded-xl bg-gray-800/40 hover:bg-[#1e1e24] border border-gray-800 text-gray-400 hover:text-white transition-all cursor-pointer"
                          title="View subscriber file"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit Action */}
                        <button
                          onClick={() => onEditSubscriber(sub.id)}
                          disabled={isViewer}
                          className="p-2 rounded-xl bg-gray-800/40 hover:bg-[#1e1e24] border border-gray-800 text-gray-400 hover:text-amber-400 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          title={isViewer ? 'Viewers cannot modify records' : 'Edit profile'}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Renew Action */}
                        <button
                          onClick={() => onRenewSubscriber(sub.id)}
                          disabled={isViewer}
                          className="p-2 rounded-xl bg-gray-800/40 hover:bg-[#1e1e24] border border-gray-800 text-gray-400 hover:text-emerald-400 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          title={isViewer ? 'Viewers cannot process renewals' : 'Renew subscription'}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Action (Strictly Admin-Only) */}
                        <button
                          onClick={() => onDeleteSubscriber(sub.id)}
                          disabled={!isAdmin}
                          className={`p-2 rounded-xl border transition-all cursor-pointer ${
                            isAdmin 
                              ? 'bg-red-950/10 hover:bg-red-950/40 border-red-900/40 text-red-400 hover:text-red-300' 
                              : 'bg-gray-800/20 border-gray-800 text-gray-600 cursor-not-allowed opacity-35'
                          }`}
                          title={isAdmin ? 'Delete record permanently' : 'Only Administrators can delete records'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredSubscribers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-500 font-mono text-sm">
                    No subscribers found matching the query filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginated Footer */}
        {filteredSubscribers.length > 0 && (
          <div className="flex items-center justify-between p-4 bg-[#16161c]/30 border-t border-gray-800/80">
            <span className="text-xs font-mono text-gray-500">
              Showing {Math.min(filteredSubscribers.length, (currentPage - 1) * itemsPerPage + 1)}-
              {Math.min(filteredSubscribers.length, currentPage * itemsPerPage)} of {filteredSubscribers.length} subscribers
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-2 rounded-xl bg-[#16161c] border border-gray-800 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="p-2 rounded-xl bg-[#16161c] border border-gray-800 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
