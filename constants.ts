import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    price: 120.00,
    currency: "USD",
    description: "Premium sound quality with active noise cancellation and 30-hour battery life.",
    category: "Electronics",
    image: "https://picsum.photos/400/400?random=1"
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 85.50,
    currency: "USD",
    description: "Track your heart rate, steps, and sleep patterns with this waterproof smart watch.",
    category: "Wearables",
    image: "https://picsum.photos/400/400?random=2"
  },
  {
    id: 3,
    name: "Mechanical Keyboard",
    price: 150.00,
    currency: "USD",
    description: "Tactile mechanical switches with RGB backlighting for the ultimate typing experience.",
    category: "Electronics",
    image: "https://picsum.photos/400/400?random=3"
  },
  {
    id: 4,
    name: "Minimalist Backpack",
    price: 45.00,
    currency: "USD",
    description: "Water-resistant, durable backpack perfect for daily commutes and travel.",
    category: "Accessories",
    image: "https://picsum.photos/400/400?random=4"
  },
  {
    id: 5,
    name: "Specialty Coffee Beans",
    price: 18.00,
    currency: "USD",
    description: "Single-origin Arabica beans roasted to perfection for a rich flavor profile.",
    category: "Food & Drink",
    image: "https://picsum.photos/400/400?random=5"
  },
  {
    id: 6,
    name: "Ergonomic Office Chair",
    price: 250.00,
    currency: "USD",
    description: "Adjustable lumbar support and breathable mesh back for all-day comfort.",
    category: "Furniture",
    image: "https://picsum.photos/400/400?random=6"
  }
];

// Paynow Configuration (MOCK)
// In a real app, these are stored in .env on the SERVER SIDE only.
export const PAYNOW_INTEGRATION_ID = "12345"; 
export const PAYNOW_INTEGRATION_KEY = "a1b2c3d4-e5f6-7890-1234-567890abcdef"; 
