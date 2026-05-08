'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem('token')));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-bold text-gray-900">
          Technical Blog
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium text-gray-700">
          <Link href="/blogs" className="hover:text-blue-600">
            Articles
          </Link>
          <Link href="/categories" className="hover:text-blue-600">
            Categories
          </Link>
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="hover:text-blue-600">
                Dashboard
              </Link>
              <Link href="/profile" className="hover:text-blue-600">
                Profile
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
