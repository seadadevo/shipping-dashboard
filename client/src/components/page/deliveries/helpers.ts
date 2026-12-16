import type { Order } from '../../../types';

  export const formatDate = (date: Date, formatStr: string) => {
    const months = ['يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو', 
                    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = d.getHours() >= 12 ? 'م' : 'ص';
    const hours12 = d.getHours() % 12 || 12;

    if (formatStr === 'dd MMM yyyy') {
      return `${day} ${month} ${year}`;
    } else if (formatStr === 'hh:mm a') {
      return `${hours12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    } else if (formatStr === 'dd/MM/yyyy HH:mm') {
      return `${day}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${year} ${hours}:${minutes}`;
    }
    return date.toLocaleString('ar-EG');
  };

  export const calculateDeliveryTime = (order: Order) => {
    const created = new Date(order.createdAt);
    
    // Try to get delivery date from stateHistory
    let deliveredDate = new Date(order.updatedAt);
    
    if (order.stateHistory && order.stateHistory.length > 0) {
      // Find the last "Delivered" state change
      const deliveredState = order.stateHistory
        .filter((h) => h.newState === 'Delivered')
        .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())[0];
      
      if (deliveredState) {
        deliveredDate = new Date(deliveredState.changedAt);
      }
    }
    
    const hoursDiff = (deliveredDate.getTime() - created.getTime()) / (1000 * 60 * 60);
    return Math.round(hoursDiff);
  };

  export const formatDeliveryTime = (hours: number): string => {
    if (hours < 24) {
      return `${hours} ساعة`;
    }
    
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    
    if (remainingHours === 0) {
      return days === 1 ? 'يوم واحد' : days === 2 ? 'يومان' : days <= 10 ? `${days} أيام` : `${days} يومًا`;
    }
    
    const daysText = days === 1 ? 'يوم' : days === 2 ? 'يومان' : days <= 10 ? `${days} أيام` : `${days} يومًا`;
    const hoursText = remainingHours === 1 ? 'ساعة' : remainingHours === 2 ? 'ساعتان' : remainingHours <= 10 ? `${remainingHours} ساعات` : `${remainingHours} ساعة`;
    
    return `${daysText} و ${hoursText}`;
  };

  export const calculateAverageDeliveryTime = (orders: Order[]): number => {
    if (orders.length === 0) return 0;
    const totalHours = orders.reduce((sum, order) => sum + calculateDeliveryTime(order), 0);
    return Math.round(totalHours / orders.length);
  };
