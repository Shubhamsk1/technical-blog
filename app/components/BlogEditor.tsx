'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

const editorOptions = {
  extensions: [
    StarterKit,
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        rel: 'noopener noreferrer',
      },
    }),
    Placeholder.configure({
      placeholder: 'Write your article content here...',
    }),
  ],
  editorProps: {
    attributes: {
      class: 'prose prose-slate max-w-full focus:outline-none',
    },
  },
};

type BlogEditorData = {
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  tags?: string[];
  cover?: string | null;
};

export default function BlogEditor({
  initialData = null,
  blogId = null,
}: {
  initialData?: BlogEditorData | null;
  blogId?: string | null;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    category: initialData?.category || '',
    tags: initialData?.tags?.join(', ') || '',
    cover: initialData?.cover || '',
  });
  const [loading, setLoading] = useState(false);

  const editor = useEditor({
    ...editorOptions,
    immediatelyRender: false,
    content: initialData?.content || '',
    onUpdate: ({ editor }) => {
      setFormData((prev) => ({ ...prev, content: editor.getHTML() }));
    },
  });

  useEffect(() => {
    if (editor && initialData?.content) {
      editor.commands.setContent(initialData.content);
    }
  }, [editor, initialData?.content]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent, published = false) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const editorContent = editor?.getHTML() || formData.content;
      const payload = {
        ...formData,
        content: editorContent,
        tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        published,
      };
      const url = blogId ? `/api/blogs/${blogId}` : '/api/blogs';
      const response = await fetch(url, {
        method: blogId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || 'Failed to save blog');
      }

      const blog = await response.json();
      router.push(`/blog/${blog.slug}`);
    } catch (error: any) {
      console.error('Error saving blog:', error);
      alert(error.message || 'Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  const addLink = () => {
    const url = prompt('Enter a link URL');
    if (!url || !editor) return;
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <form className="max-w-4xl mx-auto p-6" onSubmit={(e) => handleSubmit(e, true)}>
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Blog title"
          required
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            required
          >
            <option value="">Select a category</option>
            <option value="Web Development">Web Development</option>
            <option value="Mobile Development">Mobile Development</option>
            <option value="DevOps">DevOps</option>
            <option value="AI/ML">AI/ML</option>
            <option value="Database">Database</option>
            <option value="Security">Security</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="react, nextjs, typescript"
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Excerpt</label>
        <textarea
          name="excerpt"
          value={formData.excerpt}
          onChange={handleChange}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Brief summary of your blog"
          required
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image URL</label>
        <input
          type="url"
          name="cover"
          value={formData.cover}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="https://example.com/image.jpg"
        />
      </div>

      <div className="mb-4 rounded-3xl border border-gray-200 bg-slate-50 p-4">
        <div className="flex flex-wrap gap-2 pb-4">
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Bold
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Italic
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Strike
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Bullet list
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Ordered list
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Quote
          </button>
          <button
            type="button"
            onClick={addLink}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            Link
          </button>
        </div>
        <EditorContent editor={editor} className="min-h-[320px] rounded-3xl bg-white p-6 text-base text-gray-900" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={(e) => handleSubmit(e, false)}
          disabled={loading}
          className="rounded-lg bg-gray-200 px-6 py-2 text-gray-800 hover:bg-gray-300 disabled:opacity-50"
        >
          Save as Draft
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Publishing...' : 'Publish'}
        </button>
      </div>
    </form>
  );
}
