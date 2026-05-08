'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(storedUser));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading profile...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Your profile</h1>
              <p className="mt-3 text-gray-600">Manage your account and access your drafts, published articles, and profile settings.</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Logout
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-gray-200 bg-slate-50 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile details</h2>
              <p className="text-gray-600">Name</p>
              <p className="mt-1 text-xl font-semibold text-gray-900">{user.name}</p>
            </div>
            <div className="rounded-3xl border border-gray-200 bg-slate-50 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account</h2>
              <p className="text-gray-600">Email</p>
              <p className="mt-1 text-xl font-semibold text-gray-900">{user.email}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
