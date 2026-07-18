/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { dbService } from './lib/dbService';
import { 
  UserSession, 
  Subscriber, 
  PaymentHistory, 
  BusinessSettings, 
  AppNotification 
} from './types';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import SubscriberList from './components/SubscriberList';
import SubscriberFormModal from './components/SubscriberFormModal';
import ProfileModal from './components/ProfileModal';
import RenewalModal from './components/RenewalModal';
import SettingsPanel from './components/SettingsPanel';
import ReportsPanel from './components/ReportsPanel';
import NotificationsFlyout from './components/NotificationsFlyout';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertTriangle, Info, AlertCircle, X, ShieldAlert } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [payments, setPayments] = useState<PaymentHistory[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  // Navigation & UI States
  const [activeView, setActiveView] = useState<'dashboard' | 'subscribers' | 'reports' | 'settings'>('dashboard');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  
  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedSubForEdit, setSelectedSubForEdit] = useState<Subscriber | null>(null);
  
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedSubForView, setSelectedSubForView] = useState<Subscriber | null>(null);
  
  const [renewalModalOpen, setRenewalModalOpen] = useState(false);
  const [selectedSubForRenew, setSelectedSubForRenew] = useState<Subscriber | null>(null);

  // Custom Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'error' | 'info'; id: string } | null>(null);

  // Load and refresh state data from storage
  const loadDataFromDB = useCallback(() => {
    const user = dbService.getCurrentUser();
    setCurrentUser(user);
    
    const allSubs = dbService.getSubscribers();
    setSubscribers(allSubs);
    
    const allPayments = dbService.getPaymentHistories();
    setPayments(allPayments);
    
    const config = dbService.getSettings();
    setSettings(config);
    
    const alerts = dbService.getNotifications();
    setNotifications(alerts);
  }, []);

  // Initial load
  useEffect(() => {
    loadDataFromDB();
  }, [loadDataFromDB]);

  // Dynamic notification generator (expiring checks on startup)
  useEffect(() => {
    if (!currentUser) return;

    // Run custom checks to generate smart real-time warnings
    const subs = dbService.getSubscribers();
    const config = dbService.getSettings();
    const currentAlerts = dbService.getNotifications();

    let addedAlert = false;

    subs.forEach(sub => {
      // 1. Check if expires today
      if (sub.daysRemaining === 0 && sub.status === 'Expired') {
        const message = `Alert: ${sub.fullName}'s subscription has expired. Access suspended.`;
        const alreadyExists = currentAlerts.some(a => a.message === message);
        if (!alreadyExists) {
          dbService.addNotification({ message, type: 'error' });
          addedAlert = true;
        }
      }
      // 2. Check if expires within 3 days
      else if (sub.daysRemaining > 0 && sub.daysRemaining <= 3) {
        const message = `Notice: ${sub.fullName}'s access period expires in ${sub.daysRemaining} days. Contact on Telegram.`;
        const alreadyExists = currentAlerts.some(a => a.message === message);
        if (!alreadyExists) {
          dbService.addNotification({ message, type: 'warning' });
          addedAlert = true;
        }
      }
    });

    if (addedAlert) {
      loadDataFromDB();
    }
  }, [currentUser, loadDataFromDB]);

  // Toast trigger helper
  const triggerToast = useCallback((message: string, type: 'success' | 'warning' | 'error' | 'info') => {
    const id = `toast-${Date.now()}`;
    setToast({ message, type, id });
    
    setTimeout(() => {
      setToast(prev => prev?.id === id ? null : prev);
    }, 3000);
  }, []);

  // Auth operations
  const handleLoginSuccess = (user: UserSession) => {
    setCurrentUser(user);
    loadDataFromDB();
    triggerToast(`Welcome back, ${user.fullName}! Level: ${user.role}`, 'success');
  };

  const handleLogout = () => {
    dbService.logout();
    setCurrentUser(null);
    setActiveView('dashboard');
    triggerToast('Securely logged out from command portal.', 'info');
  };

  // Settings operations
  const handleSaveSettings = (newConfig: BusinessSettings) => {
    try {
      dbService.saveSettings(newConfig);
      loadDataFromDB();
      triggerToast('Business settings successfully saved.', 'success');
    } catch (err: any) {
      triggerToast(err.message || 'Settings update failed.', 'error');
    }
  };

  // Subscriber operations
  const handleOpenAddForm = () => {
    setSelectedSubForEdit(null);
    setFormModalOpen(true);
  };

  const handleOpenEditForm = (id: string) => {
    const sub = subscribers.find(s => s.id === id);
    if (sub) {
      setSelectedSubForEdit(sub);
      setFormModalOpen(true);
    }
  };

  const handleSaveSubscriber = (subData: any) => {
    try {
      if (selectedSubForEdit) {
        // Edit existing
        dbService.updateSubscriber(selectedSubForEdit.id, subData);
        triggerToast(`Updated profile for ${subData.fullName}`, 'success');
      } else {
        // Register new
        dbService.addSubscriber(subData);
        triggerToast(`Successfully registered ${subData.fullName}`, 'success');
      }
      setFormModalOpen(false);
      setSelectedSubForEdit(null);
      loadDataFromDB();
    } catch (err: any) {
      triggerToast(err.message || 'Operation failed.', 'error');
    }
  };

  const handleOpenProfile = (id: string) => {
    const sub = subscribers.find(s => s.id === id);
    if (sub) {
      setSelectedSubForView(sub);
      setProfileModalOpen(true);
    }
  };

  const handleOpenRenewFlow = (id: string) => {
    const sub = subscribers.find(s => s.id === id);
    if (sub) {
      // Close profile if open to avoid visual overlap
      setProfileModalOpen(false);
      setSelectedSubForRenew(sub);
      setRenewalModalOpen(true);
    }
  };

  const handleRenewSubscriberSubmit = (id: string, renewData: any) => {
    try {
      const updatedSub = dbService.renewSubscriber(id, renewData);
      setRenewalModalOpen(false);
      setSelectedSubForRenew(null);
      loadDataFromDB();
      triggerToast(`Successfully renewed access for ${updatedSub.fullName}!`, 'success');
      
      // Open profile view to let them inspect or print receipt immediately!
      setTimeout(() => {
        handleOpenProfile(id);
      }, 300);
    } catch (err: any) {
      triggerToast(err.message || 'Renewal failed.', 'error');
    }
  };

  const handleDeleteSubscriber = (id: string) => {
    const sub = subscribers.find(s => s.id === id);
    if (!sub) return;

    const confirmDelete = window.confirm(`CRITICAL DELETION WARNING:\nAre you absolutely sure you want to permanently delete trading student "${sub.fullName}" and all associated payment receipts?\nThis operation is irreversible.`);
    
    if (confirmDelete) {
      try {
        dbService.deleteSubscriber(id);
        loadDataFromDB();
        triggerToast(`Permanently deleted ${sub.fullName}.`, 'error');
      } catch (err: any) {
        triggerToast(err.message || 'Deletion failed.', 'error');
      }
    }
  };

  // Notification operations
  const handleMarkNotifRead = (id: string) => {
    dbService.markNotificationAsRead(id);
    loadDataFromDB();
  };

  const handleClearNotifs = () => {
    dbService.clearNotifications();
    loadDataFromDB();
    triggerToast('Notification hub cleared.', 'info');
  };

  // Nav actions
  const handleNavigateToSubscribers = () => {
    setActiveView('subscribers');
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const activeCurrency = settings?.currency || '$';

  return (
    <div className="bg-[#060608] min-h-screen text-white relative font-sans antialiased overflow-x-hidden selection:bg-amber-500 selection:text-black">
      
      {/* Sidebar Layout shell */}
      <Sidebar
        currentUser={currentUser}
        notifications={notifications}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={handleLogout}
        onOpenNotifications={() => setNotificationsOpen(true)}
        academyName={settings?.businessName || 'Alpha Edge Academy'}
      >
        {/* Core view router */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {activeView === 'dashboard' && (
              <DashboardOverview
                subscribers={subscribers}
                payments={payments}
                settings={settings || { businessName: 'Alpha Edge', currency: '$', reminderDays: 7, theme: 'dark' }}
                onViewSubscriber={handleOpenProfile}
                onNavigateToSubscribers={handleNavigateToSubscribers}
              />
            )}

            {activeView === 'subscribers' && (
              <SubscriberList
                subscribers={subscribers}
                currentUser={currentUser}
                currency={activeCurrency}
                onViewSubscriber={handleOpenProfile}
                onEditSubscriber={handleOpenEditForm}
                onRenewSubscriber={handleOpenRenewFlow}
                onDeleteSubscriber={handleDeleteSubscriber}
                onAddSubscriber={handleOpenAddForm}
              />
            )}

            {activeView === 'reports' && (
              <ReportsPanel
                subscribers={subscribers}
                payments={payments}
                settings={settings || { businessName: 'Alpha Edge', currency: '$', reminderDays: 7, theme: 'dark' }}
              />
            )}

            {activeView === 'settings' && (
              <SettingsPanel
                settings={settings || { businessName: 'Alpha Edge', currency: '$', reminderDays: 7, theme: 'dark' }}
                currentUser={currentUser}
                onSaveSettings={handleSaveSettings}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </Sidebar>

      {/* --- ALL MODALS STATE HANDLERS --- */}

      {/* 1. Notifications Drawer */}
      <NotificationsFlyout
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotifRead}
        onClearAll={handleClearNotifs}
      />

      {/* 2. Add / Edit Form Modal */}
      <SubscriberFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleSaveSubscriber}
        subscriberToEdit={selectedSubForEdit}
        currency={activeCurrency}
      />

      {/* 3. Subscriber Profile Detail Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        subscriber={selectedSubForView}
        payments={payments}
        settings={settings || { businessName: 'Alpha Edge', currency: '$', reminderDays: 7, theme: 'dark' }}
        currentUser={currentUser}
        onRenew={handleOpenRenewFlow}
      />

      {/* 4. Subscription Renewal Flow Modal */}
      <RenewalModal
        isOpen={renewalModalOpen}
        onClose={() => setRenewalModalOpen(false)}
        subscriber={selectedSubForRenew}
        onSubmit={handleRenewSubscriberSubmit}
        currency={activeCurrency}
      />

      {/* --- GLOBAL FLOATING TOASTS HUB --- */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#121216] border border-yellow-500/20 rounded-2xl p-4 shadow-2xl flex gap-3.5 items-start pointer-events-auto"
          >
            {/* Custom toast icon highlights */}
            <div className="shrink-0 mt-0.5">
              {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
              {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-blue-400" />}
            </div>
            
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-xs font-semibold text-white leading-relaxed">{toast.message}</p>
            </div>

            <button 
              onClick={() => setToast(null)}
              className="p-1 rounded-lg hover:bg-gray-900 text-gray-500 hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
