'use client';

import Link from 'next/link';
import { useAuthStore, useCartStore } from '@/lib/store';
import { FiShoppingCart, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';

export default function Header() {
  const { user, logout, isAdmin } = useAuthStore();
  const { itemCount } = useCartStore();

  return (
    <header className="bg-secondary text-white shadow-lg sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold">
              <span className="text-primary">Lish</span>
              <span>kara</span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <input
              type="text"
              placeholder="Search for products..."
              className="w-full px-4 py-2 rounded-l-lg text-gray-900 focus:outline-none"
            />
            <button className="bg-primary hover:bg-primary-dark px-6 py-2 rounded-r-lg transition-colors">
              Search
            </button>
          </div>

          {/* Nav Items */}
          <nav className="flex items-center space-x-6">
            {user ? (
              <>
                <Link
                  href="/cart"
                  className="relative hover:text-primary transition-colors"
                >
                  <FiShoppingCart size={24} />
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {itemCount}
                    </span>
                  )}
                </Link>

                {isAdmin() && (
                  <Link
                    href="/admin"
                    className="flex items-center space-x-1 hover:text-primary transition-colors"
                  >
                    <FiSettings size={20} />
                    <span>Admin</span>
                  </Link>
                )}

                <Link
                  href="/orders"
                  className="hover:text-primary transition-colors"
                >
                  Orders
                </Link>

                <div className="flex items-center space-x-2">
                  <FiUser size={20} />
                  <span className="text-sm">{user.fullName}</span>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center space-x-1 hover:text-primary transition-colors"
                >
                  <FiLogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="btn-primary"
              >
                Login
              </Link>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="md:hidden px-4 pb-3">
        <input
          type="text"
          placeholder="Search for products..."
          className="w-full px-4 py-2 rounded-lg text-gray-900 focus:outline-none"
        />
      </div>
    </header>
  );
}
