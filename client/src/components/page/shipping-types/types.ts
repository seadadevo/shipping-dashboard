export interface ShippingType {
  _id: string;
  name: string;
  adjustmentAmount: number;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  description?: string;
  isActive: boolean;
}

export const initialState = {
  name: "",
  adjustmentAmount: 0,
  minDeliveryDays: 2,
  maxDeliveryDays: 5,
  description: "",
};

export type ShippingTypeFormData = typeof initialState;
