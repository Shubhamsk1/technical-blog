'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BlogEditor from '@/app/components/BlogEditor';

export default function NewBlogPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Write your next story</h1>
          <p className="text-gray-600">Create a polished article with a clean editor, save drafts, and publish when you are ready.</p>
        </div>
        <BlogEditor />
      </div>
    </main>
  );
}
