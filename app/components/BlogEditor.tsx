'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote, createReactBlockSpec } from "@blocknote/react";
import { BlockNoteSchema, defaultBlockSpecs } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

const Excalidraw = dynamic(
  () => import('@excalidraw/excalidraw').then((mod) => mod.Excalidraw),
  { ssr: false }
);

export const ExcalidrawBlock = createReactBlockSpec(
  {
    type: "excalidraw",
    propSchema: {
      data: {
        default: "{}",
      },
    },
    content: "none",
  },
  {
    render: () => {
      return (
        <div
          contentEditable={false}
          style={{
            position: 'relative',
            width: '100%',
            height: '600px',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
            margin: '2rem 0',
            background: '#fff',
          }}
        >
          <Excalidraw />
        </div>
      );
    },
  }
);

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    excalidraw: ExcalidrawBlock(),
  },
});

const categories = [
  'Web Development',
  'Mobile Development',
  'DevOps',
  'AI/ML',
  'Database',
  'Security',
];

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
    category: initialData?.category || '',
    tags: initialData?.tags?.join(', ') || '',
    cover: initialData?.cover || '',
  });
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'write' | 'preview'>('write');

  let parsedContent;
  try {
     parsedContent = initialData?.content ? JSON.parse(initialData.content) : undefined;
  } catch(e) {
     parsedContent = undefined; // If old data was HTML
  }

  const editor = useCreateBlockNote({
    schema,
    initialContent: parsedContent,
  });

  const stats = useMemo(() => {
    const words = editor ? editor.document.reduce((acc, block) => acc + (block.content as any)?.length || 0, 0) : 0;
    return {
      words,
      readTime: Math.max(1, Math.ceil(words / 200)),
      tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean).length,
    };
  }, [editor, formData.tags]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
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

      const editorContent = JSON.stringify(editor.document);
      const payload = {
        ...formData,
        content: editorContent,
        tags: formData.tags.split(',').map((tag) => tag.trim().toLowerCase()).filter(Boolean),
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

  const insertWhiteboard = () => {
    editor.insertBlocks([{ type: "excalidraw" }], editor.getTextCursorPosition().block, "after");
  };

  return (
    <form
      className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8"
      onSubmit={(e) => handleSubmit(e, true)}
    >
      <section className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950/80 shadow-2xl shadow-cyan-950/20 backdrop-blur">
        <div className="border-b border-white/10 bg-white/[0.04] p-4">
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full bg-transparent text-4xl font-black leading-tight text-white outline-none placeholder:text-slate-600 sm:text-5xl"
            placeholder="Untitled technical essay"
            required
          />
          <textarea
            name="excerpt"
            value={formData.excerpt}
            onChange={handleChange}
            rows={2}
            className="mt-4 w-full resize-none bg-transparent text-base leading-7 text-slate-300 outline-none placeholder:text-slate-600"
            placeholder="One crisp sentence that makes the reader care."
            required
          />
        </div>

        <div className="sticky top-[73px] z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/95 p-3 backdrop-blur-xl">
          <button 
             type="button" 
             onClick={insertWhiteboard} 
             className="rounded-lg bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-300 border border-cyan-300/20 hover:bg-cyan-300 hover:text-slate-950 transition"
          >
            + Add Whiteboard
          </button>
          <div className="flex rounded-xl border border-white/10 bg-white/[0.05] p-1">
            {(['write', 'preview'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                  view === mode ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {view === 'write' ? (
          <div className="py-6 px-2 min-h-[520px]">
             <BlockNoteView editor={editor} theme="dark" />
          </div>
        ) : (
          <article
            className="editor-prose min-h-[520px] max-w-none px-7 py-6 text-slate-100"
          >
             <p className="text-slate-400 italic">Preview is rendering BlockNote view in read-only mode.</p>
             <div className="mt-8 pointer-events-none">
               <BlockNoteView editor={editor} theme="dark" editable={false} />
             </div>
          </article>
        )}
      </section>

      <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
        <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-fuchsia-950/10 backdrop-blur">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-2xl font-black text-white">{stats.words}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Words</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-2xl font-black text-white">{stats.readTime}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Min</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-2xl font-black text-white">{stats.tags}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Tags</p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
          <label className="block text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"
            required
          >
            <option value="">Select</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label className="mt-5 block text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            Tags
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-cyan-300"
            placeholder="nextjs, systems, ai"
          />

          <label className="mt-5 block text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
            Cover
          </label>
          <input
            type="url"
            name="cover"
            value={formData.cover}
            onChange={handleChange}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-cyan-300"
            placeholder="https://..."
          />
        </div>

        {formData.cover && (
          <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.06]">
            <img src={formData.cover} alt="" className="h-48 w-full object-cover" />
          </div>
        )}

        <div className="grid gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-cyan-300 px-6 py-4 text-sm font-black text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50"
          >
            {loading ? 'Publishing...' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            disabled={loading}
            className="rounded-2xl border border-white/10 bg-white/[0.06] px-6 py-4 text-sm font-bold text-white transition hover:border-fuchsia-300/50 hover:bg-fuchsia-300/10 disabled:opacity-50"
          >
            Save draft
          </button>
        </div>
      </aside>
    </form>
  );
}
