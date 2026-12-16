import type { OrderState, UserRole, OrderStateChangeRequest, OrderStateChangeResponse } from '../types/index';

const getDisabledReason = (
  userRole: UserRole,
  currentState: OrderState,
  targetState: OrderState
): string => {
  if (userRole === 'merchant') {
    if (currentState === 'On the Way') {
      return 'لا يمكن إلغاء الطلبات قيد التوصيل';
    }
    if (currentState === 'Delivered') {
      return 'لا يمكن تعديل الطلبات المسلمة';
    }
    if (currentState === 'Cancelled') {
      return 'الطلب ملغي بالفعل';
    }
    if (targetState !== 'Cancelled') {
      return 'التاجر يمكنه فقط إلغاء الطلبات';
    }
  }

  if (userRole === 'courier') {
    if (targetState === 'Cancelled') {
      return 'المندوب لا يمكنه إلغاء الطلبات';
    }
    if (targetState === 'Pending') {
      return 'لا يمكن إرجاع الطلب للانتظار';
    }
    if (currentState === 'Delivered') {
      return 'لا يمكن تعديل الطلبات المسلمة';
    }
  }

  if (userRole === 'employee') {
    if (currentState === 'Delivered') {
      return 'لا يمكن تعديل الطلبات المسلمة - اتصل بالمدير';
    }
    if (currentState === 'On the Way') {
      return 'لا يمكن تعديل الطلبات قيد التوصيل';
    }
    if (currentState === 'Cancelled') {
      return 'لا يمكن التراجع عن الإلغاء - اتصل بالمدير';
    }
    if (targetState === 'On the Way' && currentState === 'Pending') {
      return 'يجب معالجة الطلب أولاً';
    }
  }

  return 'غير مسموح بهذا التحويل';
};

/**
 * Get tooltip message for disabled select
 */
export const getDisabledSelectTooltip = (
  userRole: UserRole,
  currentState: OrderState
): string => {
  if (userRole === 'merchant') {
    if (currentState === 'On the Way') {
      return 'لا يمكن إلغاء الطلبات التي مع مندوب التوصيل';
    }
    if (currentState === 'Delivered') {
      return 'لا يمكن تعديل الطلبات المسلمة';
    }
    if (currentState === 'Cancelled') {
      return 'الطلب ملغي بالفعل. اتصل بالمدير لإعادة تفعيله';
    }
  }

  if (currentState === 'Delivered' && userRole !== 'admin') {
    return 'الطلبات المسلمة لا يمكن تعديلها. فقط المدير يمكنه إجراء تغييرات';
  }

  if (currentState === 'Cancelled' && userRole !== 'admin') {
    return 'لا يمكن التراجع عن الطلبات الملغاة. اتصل بالمدير إذا كنت بحاجة لإعادة تفعيل الطلب';
  }

  if (userRole === 'employee' && currentState === 'On the Way') {
    return 'لا يمكن تعديل الطلبات قيد التوصيل. فقط مندوب التوصيل يمكنه تحديث الحالة';
  }

  if (userRole === 'courier' && currentState === 'Pending') {
    return 'يجب معالجة الطلب من قبل الموظف أولاً قبل أن يتمكن المندوب من العمل عليه';
  }

  return 'لا توجد تحويلات متاحة لهذه الحالة';
};

/**
 * Get error message for invalid state transition
 */
export const getTransitionErrorMessage = (
  userRole: UserRole,
  currentState: OrderState,
  newState: OrderState
): string => {
  const roleMessages: Record<UserRole, string> = {
    admin: 'Admin can change any order state at any time.',
    employee: getEmployeeErrorMessage(currentState, newState),
    merchant: getMerchantErrorMessage(currentState),
    courier: getCourierErrorMessage(currentState, newState)
  };

  return roleMessages[userRole] || 'Invalid state transition.';
};

const getEmployeeErrorMessage = (currentState: OrderState, newState: OrderState): string => {
  if (currentState === 'Pending') {
    return newState === 'Cancelled' 
      ? 'Employee can cancel pending orders.'
      : newState === 'Processing'
        ? 'Employee can start processing pending orders.'
        : 'Employee can only move pending orders to Processing or cancel them.';
  }
  
  if (currentState === 'Processing') {
    return newState === 'Cancelled'
      ? 'Employee can cancel orders that haven\'t been shipped yet.'
      : 'Employee cannot modify orders once they are being processed by delivery.';
  }

  if (currentState === 'Delivered') {
    return 'Employee cannot modify delivered orders. Only Admin can make changes to delivered orders.';
  }

  if (currentState === 'On the Way') {
    return 'Employee cannot modify orders that are out for delivery. Only the delivery agent can update these orders.';
  }

  if (currentState === 'Cancelled') {
    return 'Employee cannot undo cancelled orders. Only Admin can reactivate cancelled orders.';
  }
  
  return 'Employee cannot modify orders in this state.';
};

const getMerchantErrorMessage = (currentState: OrderState): string => {
  return 'Merchant has read-only access and cannot modify order status. Contact support if you need to make changes.';
};

const getCourierErrorMessage = (currentState: OrderState, newState: OrderState): string => {
  if (currentState === 'Delivered') {
    return 'Delivery agent cannot revert delivered orders. If there is an issue, contact your supervisor.';
  }

  if (currentState === 'Cancelled') {
    return 'Cannot work on cancelled orders.';
  }

  if (currentState === 'Pending') {
    return 'Delivery agent can only work on orders that are being processed by employees first.';
  }
  if (currentState === 'Processing' && newState === 'On the Way') {
    return 'Delivery can pick up orders and mark them as On the Way.';
  }
  
  if (currentState === 'On the Way' && newState === 'Delivered') {
    return 'Delivery can mark orders as Delivered once delivered to customer.';
  }
  
  return 'Delivery can only move orders from Processing → On the Way → Delivered.';
};

/**
 * Validate order state change request
 */
export const validateOrderStateChange = (request: OrderStateChangeRequest): OrderStateChangeResponse => {
  const { userRole, newState } = request;

  // For this implementation, we need the current state from the order
  // In a real implementation, you would fetch this from the server
  // For now, we'll validate based on the role and new state only
  
  if (!userRole || !newState) {
    return {
      success: false,
      message: 'User role and new state are required.',
      error: 'Missing required parameters'
    };
  }

  return {
    success: true,
    message: 'State change validation passed.',
    data: {
      orderId: request.orderId,
      previousState: '', // Will be filled by the server
      newState: request.newState,
      stateHistory: `${request.userRole} requested change to ${request.newState}`
    }
  };
};

/**
 * Format state change for display
 */
export const formatStateChange = (
  previousState: OrderState,
  newState: OrderState,
  language: 'en' | 'ar' = 'ar'
): string => {
  const prevLabel = STATE_LABELS[previousState]?.[language] || previousState;
  const newLabel = STATE_LABELS[newState]?.[language] || newState;
  
  return language === 'ar' 
    ? `${prevLabel} ← ${newLabel}`
    : `${prevLabel} → ${newLabel}`;
};

/**
 * Get state badge color for UI
 */
export const getStateBadgeColor = (state: OrderState): string => {
  const colors: Record<OrderState, string> = {
    'Pending': 'bg-yellow-100 text-yellow-800',
    'Processing': 'bg-blue-100 text-blue-800',
    'On the Way': 'bg-purple-100 text-purple-800',
    'Delivered': 'bg-green-100 text-green-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };
  
  return colors[state] || 'bg-gray-100 text-gray-800';
};