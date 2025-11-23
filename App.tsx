import React, { useState } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartSidebar from './components/CartSidebar';
import { CartProvider } from './context/CartContext';
import { MOCK_PRODUCTS } from './constants';

const App: React.FC = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar onCartClick={() => setIsCartOpen(true)} />

        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Featured Products</h1>
            <p className="mt-2 text-gray-600">Quality items for your lifestyle. Integrated with Paynow Zimbabwe.</p>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {MOCK_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </main>

        <footer className="bg-white border-t border-gray-200 py-12">
          <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
            <p>&copy; {new Date().getFullYear()} ZimStore. All rights reserved.</p>
            <p className="mt-2 text-sm">
              <span className="font-semibold text-emerald-600">Paynow</span> Integration Demo.
            </p>
          </div>
        </footer>

        <CartSidebar 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
        />
      </div>
    </CartProvider>
  );
};

export default App;