'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem('token')));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/70 backdrop-blur-2xl supports-[backdrop-filter]:bg-slate-950/50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3 text-xl font-black tracking-tight text-white transition-opacity hover:opacity-90">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-fuchsia-300 text-slate-950 shadow-lg shadow-cyan-300/20 transition-transform group-hover:scale-105">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span>Signal<span className="text-cyan-300">Forge</span></span>
        </Link>

        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-300 sm:gap-2">
          <Link href="/blogs" className="hidden rounded-full px-4 py-2 transition-all hover:bg-white/5 hover:text-cyan-300 sm:block">
            Articles
          </Link>
          <Link href="/categories" className="hidden rounded-full px-4 py-2 transition-all hover:bg-white/5 hover:text-cyan-300 sm:block">
            Categories
          </Link>
          
          <div className="hidden h-6 w-px bg-white/10 sm:block mx-2"></div>

          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="rounded-full px-4 py-2 transition-all hover:bg-white/5 hover:text-cyan-300">
                Dashboard
              </Link>
              <Link href="/dashboard/new" className="hidden sm:flex ml-1 items-center gap-2 rounded-full bg-cyan-300/10 px-4 py-2 font-bold text-cyan-300 transition-all hover:bg-cyan-300 hover:text-slate-950">
                <span>Write</span>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </Link>
              <Link href="/profile" className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 transition-all hover:bg-white/15 hover:text-cyan-300">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="ml-2 rounded-full bg-white px-6 py-2.5 font-black text-slate-950 shadow-[0_0_15px_rgba(255,255,255,0.15)] transition-all hover:scale-105 hover:bg-cyan-300 hover:shadow-[0_0_20px_rgba(103,232,249,0.3)]"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
