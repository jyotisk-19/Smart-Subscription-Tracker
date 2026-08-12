export interface UserConfiguration {
  currency: string;
  showCurrencySymbol: boolean;
  theme?: 'dark' | 'light';
  monthlyBudget?: number | null;
  dateFormat?: string;
}

export interface Category {
  id?: number;
  name: string;
  icon: string;
  color: string;
}

export interface PaymentMethod {
  id?: number;
  name: string;
  type: 'card' | 'bank' | 'paypal' | 'wallet' | 'other';
  last4?: string;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface Subscription {
  id?: number;
  name: string;
  amount: number;
  dueDate: string;
  due_date?: string;
  icon?: string;
  color?: string;
  account?: string;
  autopay: boolean;
  intervalValue: number;
  intervalUnit: string;
  interval_value?: number;
  interval_unit?: 'days' | 'weeks' | 'months' | 'years';
  notify: boolean;
  currency: string;
  included?: boolean;
  tags?: string[];
  categoryId?: number | null;
  category?: Category | null;
  paymentMethodId?: number | null;
  paymentMethod?: PaymentMethod | null;
  status?: 'active' | 'paused' | 'cancelled';
  url?: string;
  notes?: string;
  createdAt?: string;
}

export interface NtfySettings {
  topic: string;
  domain?: string;
}

export interface ActivityLogEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: number | null;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface AppNotification {
  id: number;
  subscriptionId?: number | null;
  type: 'renewal' | 'price_change' | 'trial_ending' | 'system' | 'budget';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface EmailReminder {
  id: number;
  subscriptionId?: number | null;
  emailTo: string;
  subject: string;
  body: string;
  status: 'sent' | 'failed' | 'queued';
  sentAt: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email?: string;
  name?: string;
  avatar?: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
