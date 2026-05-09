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
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
      <h2 className="text-xl font-black text-white mb-4">Comments</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-bold text-slate-300">Add a comment</label>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300"
          placeholder="Share your thoughts..."
        />
        {error && <p className="text-sm text-red-300">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-cyan-300 px-6 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200 disabled:opacity-50"
        >
          {loading ? 'Posting...' : 'Post comment'}
        </button>
      </form>

      <div className="mt-8 space-y-6">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-400">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 overflow-hidden rounded-full bg-cyan-300/10 text-cyan-200 flex items-center justify-center font-black">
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
                  <p className="font-bold text-white">{comment.author.name}</p>
                  <p className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <p className="text-slate-300 whitespace-pre-line">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
