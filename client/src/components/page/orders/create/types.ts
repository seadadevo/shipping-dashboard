export interface Product {
  id: string;
  name: string;
  quantity: number;
  weight: number;
}

export interface MerchantResult {
  _id: string;
  fullName: string;
  storeName?: string;
  phone: string;
}
