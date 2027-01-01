'use client';

import Link from 'next/link';
import { cartAPI } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { FiShoppingCart } from 'react-icons/fi';

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { setItemCount } = useCartStore();

  const addToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await cartAPI.addToCart(product.id, 1);
      const cartRes = await cartAPI.getCart();
      setItemCount(cartRes.data.itemCount);
      toast.success('Added to cart!');
    } catch (error: any) {
      if (error.response?.status === 401) {
        toast.error('Please login to add items to cart');
      } else {
        toast.error('Failed to add to cart');
      }
    }
  };

  const discount = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.price) / product.compare_at_price) * 100
      )
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="card group cursor-pointer">
        {/* Image */}
        <div className="relative mb-4 overflow-hidden rounded-lg bg-gray-100 aspect-square">
          {product.images && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
          {discount > 0 && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-lg text-sm font-bold">
              {discount}% OFF
            </div>
          )}
        </div>

        {/* Content */}
        <div>
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
          
          {product.brand && (
            <p className="text-gray-500 text-sm mb-2">{product.brand}</p>
          )}

          <div className="flex items-center space-x-2 mb-3">
            <span className="text-2xl font-bold text-primary">
              ₹{parseFloat(product.price).toFixed(2)}
            </span>
            {product.compare_at_price && (
              <span className="text-gray-400 line-through">
                ₹{parseFloat(product.compare_at_price).toFixed(2)}
              </span>
            )}
          </div>

          {product.rating > 0 && (
            <div className="flex items-center space-x-2 mb-3">
              <div className="flex text-yellow-400">
                {'★'.repeat(Math.round(product.rating))}
                {'☆'.repeat(5 - Math.round(product.rating))}
              </div>
              <span className="text-sm text-gray-600">
                ({product.review_count})
              </span>
            </div>
          )}

          <button
            onClick={addToCart}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <FiShoppingCart />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </Link>
  );
}
