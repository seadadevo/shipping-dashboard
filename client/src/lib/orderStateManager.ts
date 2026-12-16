import type { OrderState, UserRole, OrderStateChangeRequest, OrderStateChangeResponse } from '../types/index';

/**
 * Order State Transition Rules
 * This defines which roles can transition between which states
 */
/**
 * ===================================================================
 * COMPREHENSIVE ORDER STATUS PERMISSION SYSTEM
 * ===================================================================
 * 
 * 1. ORDER STATUSES:
 * - Pending: Order created and awaiting processing by staff
 * - Processing: Order is being prepared and processed by employee
 * - On the Way: Order is out for delivery with delivery agent
 * - Delivered: Order successfully delivered to customer (FINAL STATE)
 * - Cancelled: Order has been cancelled and will not be fulfilled
 * 
 * 2. CRITICAL RULES:
 * - Delivery Agent CANNOT revert Delivered to any previous state
 * - After Delivered, all roles have select DISABLED except Admin
 * - Merchant can ONLY VIEW status, cannot modify anything
 * - Cancelled cannot be undone except by Admin
 * - Only Admin/Employee can move Pending → Processing
 * - Only Admin/Employee can assign delivery agent
 * 
 * 3. ROLE PERMISSIONS:
 * 
 * ADMIN:
 * - Full control over all status transitions
 * - Can undo Delivered and Cancelled states
 * - Can override any business rule
 * 
 * EMPLOYEE:
 * - Can start processing: Pending → Processing
 * - Can cancel before delivery: Pending/Processing → Cancelled
 * - Cannot modify once with Delivery Agent (On the Way)
 * - Cannot modify Delivered orders
 * - Cannot undo Cancelled
 * 
 * MERCHANT:
 * - Can cancel orders in Pending or Processing status
 * - Cannot modify orders once with Delivery Agent (On the Way)
 * - Cannot modify Delivered or already Cancelled orders
 * - Can only view order information for other statuses
 * 
 * DELIVERY AGENT (courier):
 * - Can only work in delivery pipeline
 * - Can pick up: Processing → On the Way
 * - Can complete: On the Way → Delivered
 * - Cannot revert Delivered
 * - Cannot modify Cancelled orders
 * ===================================================================
 */
const STATE_TRANSITION_RULES: Record<UserRole, Record<OrderState, OrderState[]>> = {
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

/**
 * Check if a role can transition from current state to new state
 */
export const canChangeOrderState = (
  userRole: UserRole, 
  currentState: OrderState, 
  newState: OrderState
): boolean => {
  const allowedTransitions = STATE_TRANSITION_RULES[userRole]?.[currentState] || [];
  return allowedTransitions.includes(newState);
};

/**
 * Get all possible states that a role can transition to from current state
 */
export const getAllowedNextStates = (
  userRole: UserRole, 
  currentState: OrderState
): OrderState[] => {
  return STATE_TRANSITION_RULES[userRole]?.[currentState] || [];
};

/**
 * Check if the status select should be completely disabled
 * CRITICAL RULES:
 * - Delivered orders: Only Admin can modify
 * - Merchant: Can cancel Pending/Processing orders only
 */
export const isStatusSelectDisabled = (
  userRole: UserRole,
  currentState: OrderState
): boolean => {
  // Delivered orders: Only admin can modify
  if (currentState === 'Delivered' && userRole !== 'admin') {
    return true;
  }

  // Cancelled orders: Only admin can undo
  if (currentState === 'Cancelled' && userRole !== 'admin') {
    return true;
  }

  // Check if user has any allowed transitions
  const allowedTransitions = getAllowedNextStates(userRole, currentState);
  return allowedTransitions.length === 0;
};

/**
 * Get all status options that should appear in the dropdown
 * This returns ALL statuses, but some may be disabled
 */
export const getStatusDropdownOptions = (
  userRole: UserRole,
  currentState: OrderState
): { value: OrderState; label: string; disabled: boolean; reason?: string }[] => {
  const allStatuses: OrderState[] = ['Pending', 'Processing', 'On the Way', 'Delivered', 'Cancelled'];
  const allowedTransitions = getAllowedNextStates(userRole, currentState);

  return allStatuses.map(status => {
    const isAllowed = allowedTransitions.includes(status);
    const isCurrent = status === currentState;
    
    const disabled = !isAllowed || isCurrent;
    let reason: string | undefined;

    if (isCurrent) {
      reason = 'الحالة الحالية';
    } else if (!isAllowed) {
      reason = getDisabledReason(userRole, currentState, status);
    }

    return {
      value: status,
      label: STATE_LABELS[status].ar,
      disabled,
      reason
    };
  });
};

/**
 * Get reason why a status option is disabled
 */
export * from "./orderStateMessages";
