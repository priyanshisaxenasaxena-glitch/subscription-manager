/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Subscriber, 
  PaymentHistory, 
  BusinessSettings, 
  UserSession, 
  UserRole,
  AppNotification,
  CoursePlan,
  PaymentMethod,
  SubscriberStatus
} from '../types';

// Pre-seeded accounts with roles
const DEMO_USERS: UserSession[] = [
  { id: 'u1', email: 'admin@trading.com', fullName: 'Chief Administrator', role: 'Administrator' },
  { id: 'u2', email: 'editor@trading.com', fullName: 'Lead Course Editor', role: 'Editor' },
  { id: 'u3', email: 'viewer@trading.com', fullName: 'Compliance Viewer', role: 'Viewer' }
];

const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: 'Alpha Edge Trading Academy',
  logoUrl: '',
  currency: '$',
  reminderDays: 7,
  theme: 'dark'
};

// Generates an initial list of high-quality mock subscribers
const getInitialSubscribers = (): Subscriber[] => {
  const todayStr = '2026-07-17';
  
  const rawData = [
    {
      id: 'sub-001',
      fullName: 'Alex Mercer',
      phoneNumber: '+1 (555) 123-4567',
      email: 'alex.mercer@gmail.com',
      telegramUsername: '@alex_mercer_fx',
      coursePlan: '6 Months' as CoursePlan,
      paymentDate: '2026-03-15',
      subscriptionStartDate: '2026-03-15',
      subscriptionEndDate: '2026-09-15',
      paymentAmount: 599,
      paymentMethod: 'Crypto' as PaymentMethod,
      notes: 'SMC strategy focus. Proficient in chart markups.'
    },
    {
      id: 'sub-002',
      fullName: 'Sophia Lin',
      phoneNumber: '+886 912 345 678',
      email: 'sophia.l@trading.tw',
      telegramUsername: '@sophia_trades',
      coursePlan: '1 Month' as CoursePlan,
      paymentDate: '2026-07-10',
      subscriptionStartDate: '2026-07-10',
      subscriptionEndDate: '2026-08-10',
      paymentAmount: 149,
      paymentMethod: 'Stripe' as PaymentMethod,
      notes: 'Needs help with risk management rules and stop-loss placement.'
    },
    {
      id: 'sub-003',
      fullName: 'Marcus Aurelius',
      phoneNumber: '+39 333 456789',
      email: 'marcus.fx@rome.it',
      telegramUsername: '@marcus_empire',
      coursePlan: '1 Month' as CoursePlan,
      paymentDate: '2026-06-20',
      subscriptionStartDate: '2026-06-20',
      subscriptionEndDate: '2026-07-20', // Expiring in 3 days from 2026-07-17!
      paymentAmount: 149,
      paymentMethod: 'PayPal' as PaymentMethod,
      notes: 'VIP scalper. Always attends weekly live webinars.'
    },
    {
      id: 'sub-004',
      fullName: 'David Vane',
      phoneNumber: '+44 7911 123456',
      email: 'david.v@crypto.co.uk',
      telegramUsername: '@vane_crypto',
      coursePlan: '3 Months' as CoursePlan,
      paymentDate: '2026-04-10',
      subscriptionStartDate: '2026-04-10',
      subscriptionEndDate: '2026-07-10', // Expired
      paymentAmount: 399,
      paymentMethod: 'Credit Card' as PaymentMethod,
      notes: 'Subscription ended. Follow up about advanced volume profile course.'
    },
    {
      id: 'sub-005',
      fullName: 'Elena Rostova',
      phoneNumber: '+7 901 234-56-78',
      email: 'elena.r@invest.ru',
      telegramUsername: '@elena_golden_cross',
      coursePlan: 'Lifetime' as CoursePlan,
      paymentDate: '2026-01-15',
      subscriptionStartDate: '2026-01-15',
      subscriptionEndDate: '2036-01-15',
      paymentAmount: 2499,
      paymentMethod: 'Bank Transfer' as PaymentMethod,
      notes: 'Lifetime access. Excellent swing trader. Active in Discord community.'
    },
    {
      id: 'sub-006',
      fullName: 'Zack Ryder',
      phoneNumber: '+1 (555) 987-6543',
      email: 'zack.r@apex.com',
      telegramUsername: '@zack_ryder_fx',
      coursePlan: '1 Year' as CoursePlan,
      paymentDate: '2026-07-17', // Joined today!
      subscriptionStartDate: '2026-07-17',
      subscriptionEndDate: '2027-07-17',
      paymentAmount: 999,
      paymentMethod: 'Stripe' as PaymentMethod,
      notes: 'Brand new trader. High motivation.'
    },
    {
      id: 'sub-007',
      fullName: 'Liam O\'Connor',
      phoneNumber: '+353 87 123 4567',
      email: 'liam.oc@trade.ie',
      telegramUsername: '@liam_trades_ie',
      coursePlan: '3 Months' as CoursePlan,
      paymentDate: '2026-07-17', // Joined today!
      subscriptionStartDate: '2026-07-17',
      subscriptionEndDate: '2026-10-17',
      paymentAmount: 399,
      paymentMethod: 'Crypto' as PaymentMethod,
      notes: 'Funded trader trying to learn order flow.'
    }
  ];

  return rawData.map(item => {
    const days = calculateDaysFromDate(item.subscriptionEndDate);
    const status = getStatusFromDays(days, DEFAULT_SETTINGS.reminderDays);
    return {
      ...item,
      status,
      daysRemaining: days,
      createdAt: new Date(item.paymentDate).toISOString(),
      updatedAt: new Date(item.paymentDate).toISOString()
    };
  });
};

const getInitialPaymentHistory = (subs: Subscriber[]): PaymentHistory[] => {
  return subs.map((sub, i) => ({
    id: `pay-00${i + 1}`,
    subscriberId: sub.id,
    subscriberName: sub.fullName,
    plan: sub.coursePlan,
    amount: sub.paymentAmount,
    paymentDate: sub.paymentDate,
    startDate: sub.subscriptionStartDate,
    endDate: sub.subscriptionEndDate,
    paymentMethod: sub.paymentMethod,
    receiptNumber: `REC-2026-${10000 + i}`,
    notes: sub.notes,
    createdAt: new Date(sub.paymentDate).toISOString()
  }));
};

// Helpers for calculations
export const calculateDaysFromDate = (endDateStr: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

export const getStatusFromDays = (days: number, reminderDays: number): SubscriberStatus => {
  if (days <= 0) return 'Expired';
  if (days <= reminderDays) return 'Expiring Soon';
  return 'Active';
};

export const calculateEndDate = (startDateStr: string, plan: CoursePlan): string => {
  const start = new Date(startDateStr);
  let monthsToAdd = 0;
  
  switch (plan) {
    case '1 Month':
      monthsToAdd = 1;
      break;
    case '3 Months':
      monthsToAdd = 3;
      break;
    case '6 Months':
      monthsToAdd = 6;
      break;
    case '1 Year':
      monthsToAdd = 12;
      break;
    case 'Lifetime':
      monthsToAdd = 120; // 10 years represent lifetime for simplicity
      break;
  }
  
  start.setMonth(start.getMonth() + monthsToAdd);
  return start.toISOString().split('T')[0];
};

// Persistent Storage Handlers
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error loading ${key} from storage:`, error);
    return defaultValue;
  }
};

const setStorageItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);
  }
};

// Storage keys
const KEYS = {
  SUBSCRIBERS: 'trading_dashboard_subscribers',
  PAYMENTS: 'trading_dashboard_payments',
  SETTINGS: 'trading_dashboard_settings',
  SESSION: 'trading_dashboard_session',
  NOTIFICATIONS: 'trading_dashboard_notifications'
};

// Initialize DB with fallback
export const initializeDB = () => {
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    setStorageItem(KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
  if (!localStorage.getItem(KEYS.SUBSCRIBERS)) {
    const initialSubs = getInitialSubscribers();
    setStorageItem(KEYS.SUBSCRIBERS, initialSubs);
    setStorageItem(KEYS.PAYMENTS, getInitialPaymentHistory(initialSubs));
  }
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
    const defaultNotifs: AppNotification[] = [
      {
        id: 'n-1',
        message: 'Welcome to your premium Trading Subscription Panel! All systems operational.',
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: 'n-2',
        message: 'Renewal notice: Marcus Aurelius subscription expires in 3 days.',
        type: 'warning',
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: 'n-3',
        message: 'New Payment Received: $399 from Liam O\'Connor for 3 Months Plan.',
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false
      }
    ];
    setStorageItem(KEYS.NOTIFICATIONS, defaultNotifs);
  }
};

// Run initialization immediately on load
initializeDB();

export const dbService = {
  // --- AUTH SERVICES ---
  login(email: string, password: string): UserSession {
    const cleanedEmail = email.toLowerCase().trim();
    // Simplified validation: password is "<role>123" (e.g. admin123, editor123, viewer123)
    let matchedUser = DEMO_USERS.find(u => u.email === cleanedEmail);
    
    // Fallback registration or verification
    if (!matchedUser) {
      if (cleanedEmail === 'admin@trading.com') {
        matchedUser = DEMO_USERS[0];
      } else if (cleanedEmail === 'editor@trading.com') {
        matchedUser = DEMO_USERS[1];
      } else if (cleanedEmail === 'viewer@trading.com') {
        matchedUser = DEMO_USERS[2];
      } else {
        // Create an Administrator by default for other logins so testing is easy, or match role from password
        const role: UserRole = password.includes('editor') 
          ? 'Editor' 
          : password.includes('viewer') 
          ? 'Viewer' 
          : 'Administrator';
          
        matchedUser = {
          id: `u-${Date.now()}`,
          email: cleanedEmail,
          fullName: cleanedEmail.split('@')[0].toUpperCase(),
          role
        };
      }
    }

    // Verify simple passwords
    const requiredPassword = matchedUser.role.toLowerCase() + '123';
    if (password !== requiredPassword && password !== 'admin123') {
      throw new Error(`Invalid credentials. For role ${matchedUser.role}, please use password "${requiredPassword}".`);
    }

    setStorageItem(KEYS.SESSION, matchedUser);
    return matchedUser;
  },

  logout(): void {
    localStorage.removeItem(KEYS.SESSION);
  },

  getCurrentUser(): UserSession | null {
    return getStorageItem<UserSession | null>(KEYS.SESSION, null);
  },

  // --- SETTINGS SERVICES ---
  getSettings(): BusinessSettings {
    return getStorageItem<BusinessSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  saveSettings(newSettings: BusinessSettings): BusinessSettings {
    setStorageItem(KEYS.SETTINGS, newSettings);
    
    // Re-evaluate subscriber statuses if reminderDays changed
    const subs = this.getSubscribers();
    const updatedSubs = subs.map(sub => {
      const days = calculateDaysFromDate(sub.subscriptionEndDate);
      return {
        ...sub,
        daysRemaining: days,
        status: getStatusFromDays(days, newSettings.reminderDays)
      };
    });
    setStorageItem(KEYS.SUBSCRIBERS, updatedSubs);

    this.addNotification({
      message: 'Business settings updated successfully.',
      type: 'success'
    });

    return newSettings;
  },

  // --- SUBSCRIBER SERVICES ---
  getSubscribers(): Subscriber[] {
    const subs = getStorageItem<Subscriber[]>(KEYS.SUBSCRIBERS, []);
    const settings = this.getSettings();
    
    // Automatically recalculate daysRemaining and status whenever accessed to match "current local time"
    let modified = false;
    const recalculated = subs.map(sub => {
      const days = calculateDaysFromDate(sub.subscriptionEndDate);
      const status = getStatusFromDays(days, settings.reminderDays);
      if (sub.daysRemaining !== days || sub.status !== status) {
        modified = true;
        return { ...sub, daysRemaining: days, status };
      }
      return sub;
    });

    if (modified) {
      setStorageItem(KEYS.SUBSCRIBERS, recalculated);
    }
    return recalculated;
  },

  addSubscriber(subData: Omit<Subscriber, 'id' | 'status' | 'daysRemaining' | 'createdAt' | 'updatedAt'>): Subscriber {
    const user = this.getCurrentUser();
    if (user && user.role === 'Viewer') {
      throw new Error('Unauthorized: Viewers cannot create subscribers.');
    }

    const settings = this.getSettings();
    const id = `sub-${Date.now()}`;
    const daysRemaining = calculateDaysFromDate(subData.subscriptionEndDate);
    const status = getStatusFromDays(daysRemaining, settings.reminderDays);

    const newSubscriber: Subscriber = {
      ...subData,
      id,
      daysRemaining,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const subs = this.getSubscribers();
    subs.unshift(newSubscriber);
    setStorageItem(KEYS.SUBSCRIBERS, subs);

    // Create payment log
    this.addPaymentHistory({
      subscriberId: id,
      subscriberName: newSubscriber.fullName,
      plan: newSubscriber.coursePlan,
      amount: newSubscriber.paymentAmount,
      paymentDate: newSubscriber.paymentDate,
      startDate: newSubscriber.subscriptionStartDate,
      endDate: newSubscriber.subscriptionEndDate,
      paymentMethod: newSubscriber.paymentMethod,
      receiptNumber: `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      notes: newSubscriber.notes || 'Initial course purchase'
    });

    // Notify
    this.addNotification({
      message: `New Subscriber Added: ${newSubscriber.fullName} (${newSubscriber.coursePlan})`,
      type: 'success'
    });

    return newSubscriber;
  },

  updateSubscriber(id: string, subData: Partial<Subscriber>): Subscriber {
    const user = this.getCurrentUser();
    if (user && user.role === 'Viewer') {
      throw new Error('Unauthorized: Viewers cannot modify subscribers.');
    }

    const subs = this.getSubscribers();
    const index = subs.findIndex(s => s.id === id);
    if (index === -1) {
      throw new Error('Subscriber not found');
    }

    const existingSub = subs[index];
    const settings = this.getSettings();

    // If start date or plan changed, recalculate end date if not explicitly passed
    let subscriptionEndDate = subData.subscriptionEndDate || existingSub.subscriptionEndDate;
    if (
      (subData.subscriptionStartDate && subData.subscriptionStartDate !== existingSub.subscriptionStartDate) ||
      (subData.coursePlan && subData.coursePlan !== existingSub.coursePlan)
    ) {
      const start = subData.subscriptionStartDate || existingSub.subscriptionStartDate;
      const plan = subData.coursePlan || existingSub.coursePlan;
      subscriptionEndDate = calculateEndDate(start, plan);
    }

    const daysRemaining = calculateDaysFromDate(subscriptionEndDate);
    const status = getStatusFromDays(daysRemaining, settings.reminderDays);

    const updatedSubscriber: Subscriber = {
      ...existingSub,
      ...subData,
      subscriptionEndDate,
      daysRemaining,
      status,
      updatedAt: new Date().toISOString()
    };

    subs[index] = updatedSubscriber;
    setStorageItem(KEYS.SUBSCRIBERS, subs);

    this.addNotification({
      message: `Profile updated: ${updatedSubscriber.fullName}.`,
      type: 'info'
    });

    return updatedSubscriber;
  },

  renewSubscriber(
    id: string, 
    renewData: {
      coursePlan: CoursePlan;
      paymentDate: string;
      subscriptionStartDate: string;
      paymentAmount: number;
      paymentMethod: PaymentMethod;
      notes?: string;
    }
  ): Subscriber {
    const user = this.getCurrentUser();
    if (user && user.role === 'Viewer') {
      throw new Error('Unauthorized: Viewers cannot renew subscribers.');
    }

    const subs = this.getSubscribers();
    const index = subs.findIndex(s => s.id === id);
    if (index === -1) {
      throw new Error('Subscriber not found');
    }

    const existingSub = subs[index];
    const settings = this.getSettings();

    // Calculate new end date based on renewable parameters
    const newEndDate = calculateEndDate(renewData.subscriptionStartDate, renewData.coursePlan);
    const daysRemaining = calculateDaysFromDate(newEndDate);
    const status = getStatusFromDays(daysRemaining, settings.reminderDays);

    // Construct renewed subscriber details
    const renewedSubscriber: Subscriber = {
      ...existingSub,
      coursePlan: renewData.coursePlan,
      paymentDate: renewData.paymentDate,
      subscriptionStartDate: renewData.subscriptionStartDate,
      subscriptionEndDate: newEndDate,
      paymentAmount: renewData.paymentAmount,
      paymentMethod: renewData.paymentMethod,
      notes: renewData.notes || `Subscription renewed for ${renewData.coursePlan}`,
      daysRemaining,
      status,
      updatedAt: new Date().toISOString()
    };

    subs[index] = renewedSubscriber;
    setStorageItem(KEYS.SUBSCRIBERS, subs);

    // Save previous purchase record into history
    this.addPaymentHistory({
      subscriberId: id,
      subscriberName: renewedSubscriber.fullName,
      plan: renewData.coursePlan,
      amount: renewData.paymentAmount,
      paymentDate: renewData.paymentDate,
      startDate: renewData.subscriptionStartDate,
      endDate: newEndDate,
      paymentMethod: renewData.paymentMethod,
      receiptNumber: `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      notes: renewData.notes || `Course renewal for ${renewData.coursePlan}`
    });

    this.addNotification({
      message: `Subscription Renewed: ${renewedSubscriber.fullName} is now on ${renewedSubscriber.coursePlan} plan.`,
      type: 'success'
    });

    return renewedSubscriber;
  },

  deleteSubscriber(id: string): void {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'Administrator') {
      throw new Error('Unauthorized: Only Administrators have delete permissions.');
    }

    const subs = this.getSubscribers();
    const subToDelete = subs.find(s => s.id === id);
    if (!subToDelete) {
      throw new Error('Subscriber not found');
    }

    const filtered = subs.filter(s => s.id !== id);
    setStorageItem(KEYS.SUBSCRIBERS, filtered);

    // Also clear payment logs for this subscriber to keep DB clean
    const payments = this.getPaymentHistories();
    const remainingPayments = payments.filter(p => p.subscriberId !== id);
    setStorageItem(KEYS.PAYMENTS, remainingPayments);

    this.addNotification({
      message: `Subscriber Deleted: ${subToDelete.fullName}`,
      type: 'error'
    });
  },

  // --- PAYMENT LOG SERVICES ---
  getPaymentHistories(): PaymentHistory[] {
    return getStorageItem<PaymentHistory[]>(KEYS.PAYMENTS, []);
  },

  addPaymentHistory(payData: Omit<PaymentHistory, 'id' | 'createdAt'>): PaymentHistory {
    const id = `pay-${Date.now()}`;
    const newLog: PaymentHistory = {
      ...payData,
      id,
      createdAt: new Date().toISOString()
    };

    const logs = this.getPaymentHistories();
    logs.unshift(newLog);
    setStorageItem(KEYS.PAYMENTS, logs);
    return newLog;
  },

  // --- NOTIFICATION SERVICES ---
  getNotifications(): AppNotification[] {
    return getStorageItem<AppNotification[]>(KEYS.NOTIFICATIONS, []);
  },

  addNotification(notif: { message: string; type: AppNotification['type'] }): AppNotification {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      message: notif.message,
      type: notif.type,
      timestamp: new Date().toISOString(),
      read: false
    };

    const notifs = this.getNotifications();
    notifs.unshift(newNotif);
    // Keep max 20 notifications
    if (notifs.length > 20) {
      notifs.pop();
    }
    setStorageItem(KEYS.NOTIFICATIONS, notifs);
    return newNotif;
  },

  markNotificationAsRead(id: string): void {
    const notifs = this.getNotifications();
    const index = notifs.findIndex(n => n.id === id);
    if (index !== -1) {
      notifs[index].read = true;
      setStorageItem(KEYS.NOTIFICATIONS, notifs);
    }
  },

  clearNotifications(): void {
    setStorageItem(KEYS.NOTIFICATIONS, []);
  }
};
