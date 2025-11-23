export interface Product {
  id: number;
  name: string;
  price: number;
  currency: string;
  description: string;
  image: string;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface PaynowInitResponse {
  success: boolean;
  redirectUrl?: string; // The URL to redirect the user to for payment
  pollUrl?: string; // The URL to check transaction status
  error?: string;
}

export interface PaynowPaymentDetails {
  items: CartItem[];
  email: string;
  total: number;
  reference: string;
}