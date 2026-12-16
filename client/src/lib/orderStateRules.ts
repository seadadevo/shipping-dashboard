import type { OrderState, UserRole } from '../types/index';

export const STATE_TRANSITION_RULES: Record<UserRole, Record<OrderState, OrderState[]>> = {
  admin: {
    'Pending': ['Processing', 'On the Way', 'Delivered', 'Cancelled'],
    'Processing': ['Pending', 'On the Way', 'Delivered', 'Cancelled'],
    'On the Way': ['Pending', 'Processing', 'Delivered', 'Cancelled'],
    'Delivered': ['Pending', 'Processing', 'On the Way', 'Cancelled'], // Admin can undo Delivered
    'Cancelled': ['Pending', 'Processing', 'On the Way', 'Delivered'] // Admin can undo Cancelled
  },
  employee: {
    'Pending': ['Processing', 'Cancelled'], // Can start processing or cancel
    'Processing': ['Pending', 'Cancelled'], // Can revert to pending or cancel if not shipped yet
    'On the Way': [], // Cannot modify once with delivery agent
    'Delivered': [], // Cannot modify delivered orders
    'Cancelled': [] // Cannot undo cancelled
  },
  merchant: {
    'Pending': ['Cancelled'], // Merchant can cancel pending orders
    'Processing': ['Cancelled'], // Merchant can cancel processing orders
    'On the Way': [], // Cannot cancel orders with delivery agent
    'Delivered': [], // Cannot modify delivered orders
    'Cancelled': [] // Cannot undo cancelled
  },
  courier: {
    'Pending': [], // Cannot touch pending orders
    'Processing': ['On the Way', 'Delivered'], // Can pick up for delivery or mark as delivered directly
    'On the Way': ['Processing', 'Delivered'], // Can revert to processing or complete delivery
    'Delivered': [], // CRITICAL: Cannot revert delivered
    'Cancelled': [] // Cannot work on cancelled orders
  }
};

/**
 * State labels in Arabic and English
 */
export const STATE_LABELS: Record<OrderState, { en: string; ar: string }> = {
  'Pending': { en: 'Pending', ar: 'قيد الانتظار' },
  'Processing': { en: 'Processing', ar: 'قيد المعالجة' },
  'On the Way': { en: 'On the Way', ar: 'في الطريق' },
  'Delivered': { en: 'Delivered', ar: 'تم التسليم' },
  'Cancelled': { en: 'Cancelled', ar: 'ملغي' }
};
