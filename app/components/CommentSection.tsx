'use client';

import { useState } from 'react';

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatar?: string | null;
  };
};

export default function CommentSection({
  blogId,
  initialComments,
}: {
  blogId: string;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState<Comment[]>(initialComments || []);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in to post a comment.');
      return;
    }

    if (!content.trim()) {
      setError('Comment cannot be empty.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content, blogId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.error || 'Unable to post comment');
      }

      const newComment = await response.json();
      setComments((prev) => [newComment, ...prev]);
      setContent('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Comments</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">Add a comment</label>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
          className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          placeholder="Share your thoughts..."
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Posting...' : 'Post comment'}
        </button>
      </form>

      <div className="mt-8 space-y-6">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-600">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-3xl border border-gray-100 bg-slate-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 overflow-hidden rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                  {comment.author.avatar ? (
                    <img
                      src={comment.author.avatar}
                      alt={comment.author.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    comment.author.name.charAt(0)
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{comment.author.name}</p>
                  <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <p className="text-gray-700 whitespace-pre-line">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
