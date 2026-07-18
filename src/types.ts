/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Viewer' | 'Editor' | 'Administrator';

export interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export type CoursePlan = '1 Month' | '3 Months' | '6 Months' | '1 Year' | 'Lifetime';

export type PaymentMethod = 'Stripe' | 'PayPal' | 'Bank Transfer' | 'Crypto' | 'Credit Card';

export type SubscriberStatus = 'Active' | 'Expiring Soon' | 'Expired';

export interface Subscriber {
  id: string;
  fullName: string;
  phoneNumber: string;
  email?: string;
  telegramUsername: string;
  coursePlan: CoursePlan;
  paymentDate: string; // YYYY-MM-DD
  subscriptionStartDate: string; // YYYY-MM-DD
  subscriptionEndDate: string; // YYYY-MM-DD
  paymentAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  status: SubscriberStatus;
  daysRemaining: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentHistory {
  id: string;
  subscriberId: string;
  subscriberName: string;
  plan: CoursePlan;
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  receiptNumber: string;
  notes?: string;
  createdAt: string;
}

export interface BusinessSettings {
  businessName: string;
  logoUrl?: string;
  currency: string; // '$', '€', '£', '₹', etc.
  reminderDays: number; // default e.g. 7 days
  theme: 'dark' | 'light';
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}
