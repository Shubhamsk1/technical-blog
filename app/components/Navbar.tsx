'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem('token')));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-black tracking-normal text-white">
          SignalForge
        </Link>

        <div className="flex items-center gap-5 text-sm font-semibold text-slate-300">
          <Link href="/blogs" className="hover:text-cyan-300">
            Articles
          </Link>
          <Link href="/categories" className="hover:text-cyan-300">
            Categories
          </Link>
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="hover:text-cyan-300">
                Dashboard
              </Link>
              <Link href="/profile" className="hover:text-cyan-300">
                Profile
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-cyan-300 px-4 py-2 font-black text-slate-950 hover:bg-cyan-200"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
