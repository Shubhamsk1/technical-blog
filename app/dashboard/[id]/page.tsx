'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BlogEditor from '@/app/components/BlogEditor';

export default function EditBlogPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchBlog = async () => {
      try {
        const response = await fetch(`/api/blogs/${params.id}`, {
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
  }, [params.id, router]);

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading article...</div>;
  }

  if (!blog) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Article not found.</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Edit article</h1>
          <p className="text-gray-600">Update your story, switch between draft and published, and refresh your content.</p>
        </div>
        <BlogEditor initialData={blog} blogId={blog.id} />
      </div>
    </main>
  );
}
