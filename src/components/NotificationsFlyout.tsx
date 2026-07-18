/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppNotification } from '../types';
import { Bell, CheckCircle, AlertTriangle, Info, AlertCircle, X, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

interface NotificationsFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationsFlyout({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onClearAll
}: NotificationsFlyoutProps) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#101014] border-l border-yellow-600/10 shadow-2xl flex flex-col font-sans">
      {/* Header */}
      <div className="p-4 border-b border-gray-800/80 flex justify-between items-center bg-[#16161c]/60">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-amber-500" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
            )}
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Alert Hub</h3>
            <span className="text-[10px] font-mono text-gray-400">{unreadCount} unread notices</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-900 transition-colors cursor-pointer"
              title="Clear all alerts"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alert Feed List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {notifications.map((notif) => {
          let Icon = Info;
          let iconColor = 'text-blue-400 bg-blue-950/30 border-blue-500/10';
          
          if (notif.type === 'success') {
            Icon = CheckCircle;
            iconColor = 'text-emerald-400 bg-emerald-950/30 border-emerald-500/10';
          } else if (notif.type === 'warning') {
            Icon = AlertTriangle;
            iconColor = 'text-amber-400 bg-amber-950/30 border-amber-500/10';
          } else if (notif.type === 'error') {
            Icon = AlertCircle;
            iconColor = 'text-red-400 bg-red-950/30 border-red-500/10';
          }

          return (
            <div 
              key={notif.id}
              onClick={() => onMarkAsRead(notif.id)}
              className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                notif.read 
                  ? 'bg-[#141418]/40 border-gray-900/60 opacity-60' 
                  : 'bg-[#16161c] border-gray-800 hover:border-yellow-600/15 shadow-md shadow-black/10'
              }`}
            >
              <div className={`p-2 rounded-xl border ${iconColor} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <p className={`text-xs leading-relaxed ${notif.read ? 'text-gray-400' : 'text-gray-200 font-semibold'}`}>
                  {notif.message}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-gray-500">
                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {!notif.read && (
                    <span className="text-[8px] font-bold text-amber-500 uppercase tracking-widest">Mark read</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {notifications.length === 0 && (
          <div className="text-center py-24 space-y-2">
            <Bell className="w-8 h-8 text-gray-700 mx-auto" />
            <p className="text-xs font-mono text-gray-500">Your Alert Feed is pristine.</p>
          </div>
        )}
      </div>
    </div>
  );
}
