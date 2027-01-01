'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cartAPI } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

export default function CartPage() {
  const router = useRouter();
  const { setItemCount } = useCartStore();
  const [cart, setCart] = useState<any>({ cartItems: [], total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await cartAPI.getCart();
      setCart(res.data);
      setItemCount(res.data.itemCount);
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/login');
      } else {
        toast.error('Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      await cartAPI.updateCartItem(itemId, quantity);
      fetchCart();
      toast.success('Cart updated');
    } catch (error) {
      toast.error('Failed to update cart');
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await cartAPI.removeFromCart(itemId);
      fetchCart();
      toast.success('Item removed');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const proceedToCheckout = () => {
    router.push('/checkout');
  };

  if (loading) {
    return (
      <div className="container-custom py-12 text-center">
        <p>Loading cart...</p>
      </div>
    );
  }

  if (cart.cartItems.length === 0) {
    return (
      <div className="container-custom py-12 text-center">
        <div className="max-w-md mx-auto">
          <FiShoppingBag size={80} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">
            Add some products to your cart to see them here!
          </p>
          <button
            onClick={() => router.push('/products')}
            className="btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.cartItems.map((item: any) => (
            <div key={item.id} className="card flex items-center space-x-4">
              {/* Image */}
              <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {item.images && item.images[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{item.name}</h3>
                {item.variant_name && (
                  <p className="text-sm text-gray-600">
                    {item.variant_name}: {item.variant_value}
                  </p>
                )}
                <p className="text-primary font-bold mt-2">
                  ₹{item.finalPrice.toFixed(2)}
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-primary disabled:opacity-50"
                >
                  -
                </button>
                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  disabled={item.quantity >= item.stock_quantity}
                  className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-primary disabled:opacity-50"
                >
                  +
                </button>
              </div>

              {/* Subtotal & Remove */}
              <div className="text-right">
                <p className="font-bold text-lg">₹{item.subtotal.toFixed(2)}</p>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-500 hover:text-red-700 mt-2"
                >
                  <FiTrash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold">₹{cart.total}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold">
                  {parseFloat(cart.total) > 500 ? 'FREE' : '₹50'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span className="font-semibold">
                  ₹{(parseFloat(cart.total) * 0.18).toFixed(2)}
                </span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">
                  ₹
                  {(
                    parseFloat(cart.total) * 1.18 +
                    (parseFloat(cart.total) > 500 ? 0 : 50)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={proceedToCheckout}
              className="w-full btn-primary mb-3"
            >
              Proceed to Checkout
            </button>

            <button
              onClick={() => router.push('/products')}
              className="w-full btn-secondary"
            >
              Continue Shopping
            </button>

            {parseFloat(cart.total) <= 500 && (
              <p className="text-sm text-center text-gray-600 mt-4">
                Add ₹{(500 - parseFloat(cart.total)).toFixed(2)} more for FREE shipping!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
