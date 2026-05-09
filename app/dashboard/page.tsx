'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function Dashboard() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchBlogs();
  }, [router]);

  const fetchBlogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/blogs?mine=true&limit=100', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setBlogs(data.blogs || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-slate-300">Loading...</div>;

  return (
    <main className="surface-grid min-h-screen">
    <div className="max-w-6xl mx-auto p-6 py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">My Articles</h1>
          <p className="mt-2 text-slate-300">Manage drafts and published stories from your dashboard.</p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-6 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200"
        >
          Write New Article
        </Link>
      </div>

      {blogs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.06] p-12 text-center backdrop-blur">
          <p className="text-xl font-black text-white">No articles yet</p>
          <p className="mt-3 text-slate-300">Start writing your first technical story and publish it to the community.</p>
          <Link
            href="/dashboard/new"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-cyan-300 px-6 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200"
          >
            Create article
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.06] shadow-2xl shadow-slate-950/20 backdrop-blur">
          <table className="min-w-full border-collapse text-left">
            <thead className="bg-white/[0.06]">
              <tr>
                <th className="px-6 py-4 text-sm font-black text-white">Title</th>
                <th className="px-6 py-4 text-sm font-black text-white">Status</th>
                <th className="px-6 py-4 text-sm font-black text-white">Views</th>
                <th className="px-6 py-4 text-sm font-black text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => (
                <tr key={blog.id} className="border-t border-white/10 hover:bg-white/[0.04]">
                  <td className="px-6 py-4 text-sm text-slate-100">{blog.title}</td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        blog.published ? 'bg-emerald-300/15 text-emerald-200' : 'bg-amber-300/15 text-amber-200'
                      }`}
                    >
                      {blog.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">{blog.views}</td>
                  <td className="px-6 py-4 text-sm space-x-3">
                    <Link href={`/dashboard/${blog.id}`} className="text-cyan-300 hover:text-cyan-200">
                      Edit
                    </Link>
                    {blog.published && (
                      <Link href={`/blog/${blog.slug}`} className="text-slate-400 hover:text-white">
                        View
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    </main>
  );
}
