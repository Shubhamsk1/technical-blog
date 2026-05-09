import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import CommentSection from '@/app/components/CommentSection';
import { normalizeTags } from '@/lib/blogs';
import dynamic from 'next/dynamic';

const BlockNoteRenderer = dynamic(() => import('@/app/components/BlockNoteRenderer'), { ssr: false });

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await prisma.blog.findFirst({
    where: { slug, published: true },
    include: {
      author: {
        select: { name: true, avatar: true, bio: true },
      },
      comments: {
        include: {
          author: {
            select: { id: true, name: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: { likes: true },
      },
    },
  });

  if (!blog) {
    notFound();
  }

  const comments = blog.comments.map((comment) => ({
    ...comment,
    createdAt: comment.createdAt.toISOString(),
  }));
  const tags = normalizeTags(blog.tags);

  return (
    <main className="surface-grid min-h-screen py-16 text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="rounded-[2rem] overflow-hidden border border-white/10 bg-white/[0.06] shadow-2xl shadow-cyan-950/20 backdrop-blur">
            {blog.cover ? (
              <img src={blog.cover} alt={blog.title} className="h-96 w-full object-cover" />
            ) : (
              <div className="h-96 w-full bg-[radial-gradient(circle_at_20%_20%,rgba(103,232,249,0.32),transparent_30%),linear-gradient(135deg,#0f172a,#111827_45%,#581c87)]" />
            )}
            <div className="space-y-5 p-8">
              <div className="flex flex-wrap items-center gap-3 text-sm text-cyan-300 font-bold">
                <span>{blog.category}</span>
                {tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-cyan-300/10 px-3 py-1 text-cyan-200">
                    #{tag}
                  </span>
                ))}
              </div>
              <h1 className="text-4xl font-black leading-tight text-white sm:text-6xl">{blog.title}</h1>
              <p className="text-lg leading-8 text-slate-300">{blog.excerpt}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-slate-800">
                    {blog.author.avatar ? (
                      <img
                        src={blog.author.avatar}
                        alt={blog.author.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm text-slate-300">
                        {blog.author.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-white">{blog.author.name}</p>
                    <p className="text-slate-400">{blog.author.bio || 'Developer and storyteller'}</p>
                  </div>
                </div>
                <span>{new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}</span>
                <span>{blog.readTime} min read</span>
                <span>{blog.views} views</span>
              </div>
            </div>
          </div>

          <article className="max-w-none rounded-[2rem] border border-white/10 bg-slate-950/75 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur">
            <BlockNoteRenderer content={blog.content} />
          </article>

          <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
                <h2 className="text-xl font-black text-white mb-3">About the author</h2>
                <p className="text-slate-300">{blog.author.bio || 'A builder who shares practical tutorials, architecture guides and technical essays.'}</p>
              </div>

              <CommentSection blogId={blog.id} initialComments={comments} />
            </div>

            <aside className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
              <h3 className="text-lg font-black text-white mb-4">Quick stats</h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li>
                  <span className="font-black text-white">{blog._count.likes}</span> likes
                </li>
                <li>
                  <span className="font-black text-white">{blog.comments.length}</span> comments
                </li>
                <li>
                  Category: <span className="font-black text-white">{blog.category}</span>
                </li>
              </ul>
              <div className="mt-6 rounded-3xl bg-cyan-300/10 p-5">
                <p className="text-sm text-cyan-100">Want to keep creating stories like this? Open your dashboard and publish instantly.</p>
                <Link href="/dashboard/new" className="mt-4 inline-block rounded-full bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200">
                  Write an article
                </Link>
              </div>
            </aside>
          </section>
        </div>
      </div>
    </main>
  );
}
