/**
 * Export utility functions for generating reports in various formats
 */

import type { Order, User, ShippingType, City, WeightSetting } from "../types";

/**
 * Convert data to CSV format
 */
export function convertToCSV(data: any[], headers: string[]): string {
  const csvRows: string[] = [];
  
  // Add headers
  csvRows.push(headers.join(','));
  
  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      // Escape quotes and wrap in quotes if contains comma
      const escaped = ('' + value).replace(/"/g, '\\"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
}

/**
 * Download a file with given content
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  
  URL.revokeObjectURL(url);
}

/**
 * Export orders to CSV
 */
export function exportOrdersToCSV(orders: Order[], filename: string = 'orders.csv') {
  const data = orders.map(order => ({
    'رقم الطلب': order._id,
    'اسم العميل': order.customerName,
    'رقم الهاتف': order.customerPhone1,
    'البريد الإلكتروني': order.customerEmail || '',
    'المحافظة': order.governorate,
    'المدينة': order.city,
    'الشارع': order.street,
    'نوع الطلب': order.orderType,
    'نوع الشحن': order.shippingType,
    'نوع الدفع': order.paymentType,
    'الوزن الكلي': order.totalWeight,
    'تكلفة الطلب': order.orderCost,
    'الحالة': order.status,
    'تاريخ الإنشاء': new Date(order.createdAt).toLocaleDateString('ar-EG'),
    'الفرع': order.branch || '',
    'توصيل قرية': order.isVillageDelivery ? 'نعم' : 'لا',
  }));
  
  const headers = Object.keys(data[0] || {});
  const csv = convertToCSV(data, headers);
  downloadFile(csv, filename, 'text/csv;charset=utf-8;');
}

/**
 * Export orders to Excel-compatible format
 */
export function exportOrdersToExcel(orders: Order[], filename: string = 'orders.xlsx') {
  // For Excel, we use CSV with UTF-8 BOM for proper Arabic support
  const data = orders.map(order => ({
    'رقم الطلب': order._id,
    'اسم العميل': order.customerName,
    'رقم الهاتف': order.customerPhone1,
    'البريد الإلكتروني': order.customerEmail || '',
    'المحافظة': order.governorate,
    'المدينة': order.city,
    'الشارع': order.street,
    'نوع الطلب': order.orderType,
    'نوع الشحن': order.shippingType,
    'نوع الدفع': order.paymentType,
    'الوزن الكلي': order.totalWeight,
    'تكلفة الطلب': order.orderCost,
    'الحالة': order.status,
    'تاريخ الإنشاء': new Date(order.createdAt).toLocaleDateString('ar-EG'),
    'الفرع': order.branch || '',
    'توصيل قرية': order.isVillageDelivery ? 'نعم' : 'لا',
  }));
  
  const headers = Object.keys(data[0] || {});
  const csv = '\uFEFF' + convertToCSV(data, headers); // Add BOM for Excel
  downloadFile(csv, filename, 'text/csv;charset=utf-8;');
}

/**
 * Export data to CSV
 */
export * from "./reportExport";
