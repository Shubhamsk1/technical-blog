'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const BlogEditor = dynamic(() => import('@/app/components/BlogEditor'), {
  ssr: false,
  loading: () => (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="h-[520px] animate-pulse rounded-[1.75rem] border border-white/10 bg-white/[0.04]" />
    </div>
  ),
});

export default function NewBlogPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  return (
    <main className="surface-grid min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 shadow-2xl shadow-cyan-950/20 backdrop-blur">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-300">Editor</p>
          <h1 className="mt-3 text-4xl font-black text-white mb-4">Write your next story</h1>
          <p className="text-slate-300">Create a polished article, save drafts, and publish when you are ready.</p>
        </div>
      </div>
      <BlogEditor />
    </main>
  );
}
