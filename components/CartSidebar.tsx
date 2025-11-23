import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, Lock, ExternalLink } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { initiatePaynowCheckout } from '../services/paynowService';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const [email, setEmail] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'email' | 'processing'>('cart');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleCheckoutStart = () => {
    if (cart.length === 0) return;
    setCheckoutStep('email');
    setErrorMessage('');
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsCheckingOut(true);
    setCheckoutStep('processing');
    setStatusMessage('Contacting Secure Server...');
    setErrorMessage('');

    try {
      // Create a unique reference for the transaction
      const reference = `INV-${Date.now()}`;
      
      // Call our REAL backend service
      const response = await initiatePaynowCheckout({
        items: cart,
        total: cartTotal,
        email: email,
        reference: reference
      });

      if (response.success && response.redirectUrl) {
        setStatusMessage('Redirecting to Paynow...');
        // Clear cart locally before redirecting, or keep it until return? 
        // Typically you keep it until the success page, but for this demo we'll assume success.
        clearCart();
        
        // REAL REDIRECT
        window.location.href = response.redirectUrl;
      } else {
        setErrorMessage(response.error || 'Payment initialization failed');
        setIsCheckingOut(false);
        setCheckoutStep('email');
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Network error occurred. Ensure backend is running.');
      setIsCheckingOut(false);
      setCheckoutStep('email');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity backdrop-blur-sm" onClick={onClose} />
      
      <div className="absolute inset-y-0 right-0 max-w-md w-full flex">
        <div className="w-full h-full bg-white shadow-xl flex flex-col transform transition-transform">
          {/* Header */}
          <div className="px-4 py-6 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Shopping Cart</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X size={24} />
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-4">
            {checkoutStep === 'processing' ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                <p className="text-lg font-medium text-gray-900">{statusMessage}</p>
                <p className="text-xs text-gray-500 max-w-xs">
                  We are creating a secure transaction with Paynow Zimbabwe. You will be redirected shortly.
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <p>Your cart is empty.</p>
                <button onClick={onClose} className="mt-4 text-emerald-600 font-medium hover:underline">
                  Browse Products
                </button>
              </div>
            ) : checkoutStep === 'email' ? (
              <div className="space-y-6">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                  <p className="text-sm text-blue-700">
                    <strong>Paynow Integration:</strong> Please enter your email. We will generate a secure payment link and email you the details.
                  </p>
                </div>
                
                {errorMessage && (
                   <div className="bg-red-50 border-l-4 border-red-500 p-4">
                    <p className="text-sm text-red-700 font-medium">
                      {errorMessage}
                    </p>
                  </div>
                )}

                <form id="paynow-form" onSubmit={handlePayment} className="space-y-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      className="mt-1 block w-full rounded-md border border-gray-300 bg-white text-gray-900 px-3 py-2 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-gray-400"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                     <h4 className="text-sm font-medium text-gray-900 mb-2">Order Summary</h4>
                     <div className="flex justify-between text-sm text-gray-600">
                       <span>Items ({cart.length})</span>
                       <span>${cartTotal.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between text-lg font-bold text-gray-900 mt-2 pt-2 border-t border-gray-200">
                       <span>Total</span>
                       <span>${cartTotal.toFixed(2)}</span>
                     </div>
                  </div>
                </form>
              </div>
            ) : (
              // Step: 'cart' - List items
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900">
                          <h3 className="line-clamp-1">{item.name}</h3>
                          <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">{item.category}</p>
                      </div>
                      <div className="flex flex-1 items-end justify-between text-sm">
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-gray-100 text-gray-600"
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="px-2 font-medium text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-gray-100 text-gray-600"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="font-medium text-red-500 hover:text-red-600 flex items-center gap-1"
                        >
                          <Trash2 size={16} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {cart.length > 0 && checkoutStep !== 'processing' && (
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              {checkoutStep === 'cart' ? (
                <>
                  <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                    <p>Subtotal</p>
                    <p>${cartTotal.toFixed(2)}</p>
                  </div>
                  <p className="mt-0.5 text-sm text-gray-500 mb-6">
                    Shipping and taxes calculated at checkout.
                  </p>
                  <button
                    onClick={handleCheckoutStart}
                    className="w-full flex items-center justify-center rounded-md border border-transparent bg-emerald-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-emerald-700"
                  >
                    Proceed to Paynow
                  </button>
                </>
              ) : (
                <div className="flex gap-3">
                   <button
                    onClick={() => {
                      setCheckoutStep('cart');
                      setErrorMessage('');
                    }}
                    className="flex-1 rounded-md border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    form="paynow-form"
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 rounded-md border border-transparent bg-emerald-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Lock size={18} />
                    <span className="truncate">Confirm & Pay</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;
