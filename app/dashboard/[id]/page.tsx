'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const BlogEditor = dynamic(() => import('@/app/components/BlogEditor'), {
  ssr: false,
  loading: () => (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="h-[520px] animate-pulse rounded-[1.75rem] border border-white/10 bg-white/[0.04]" />
    </div>
  ),
});

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const blogId = params.id;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchBlog = async () => {
      try {
        const response = await fetch(`/api/blogs/${blogId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          router.push('/dashboard');
          return;
        }

        const data = await response.json();
        setBlog(data);
      } catch (error) {
        console.error(error);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [blogId, router]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-300">Loading article...</div>;
  }

  if (!blog) {
    return <div className="min-h-screen flex items-center justify-center text-slate-300">Article not found.</div>;
  }

  return (
    <main className="surface-grid min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 shadow-2xl shadow-cyan-950/20 backdrop-blur">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-300">Editor</p>
          <h1 className="mt-3 text-4xl font-black text-white mb-4">Edit article</h1>
          <p className="text-slate-300">Update your story, switch between draft and published, and refresh your content.</p>
        </div>
      </div>
      <BlogEditor initialData={blog} blogId={blog.id} />
    </main>
  );
}
