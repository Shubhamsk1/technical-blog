import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import CommentSection from '@/app/components/CommentSection';
import { normalizeTags } from '@/lib/blogs';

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
    <main className="min-h-screen bg-white py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="rounded-3xl overflow-hidden border border-gray-200 shadow-sm">
            {blog.cover ? (
              <img src={blog.cover} alt={blog.title} className="h-96 w-full object-cover" />
            ) : (
              <div className="h-96 w-full bg-slate-100" />
            )}
            <div className="space-y-4 bg-white p-8">
              <div className="flex flex-wrap items-center gap-3 text-sm text-blue-600 font-semibold">
                <span>{blog.category}</span>
                {tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                    #{tag}
                  </span>
                ))}
              </div>
              <h1 className="text-4xl font-bold text-gray-900">{blog.title}</h1>
              <p className="text-lg text-gray-600">{blog.excerpt}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-slate-200">
                    {blog.author.avatar ? (
                      <img
                        src={blog.author.avatar}
                        alt={blog.author.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm text-gray-600">
                        {blog.author.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{blog.author.name}</p>
                    <p className="text-gray-500">{blog.author.bio || 'Developer and storyteller'}</p>
                  </div>
                </div>
                <span>{new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}</span>
                <span>{blog.readTime} min read</span>
                <span>{blog.views} views</span>
              </div>
            </div>
          </div>

          <article className="prose prose-slate max-w-none rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
            <div dangerouslySetInnerHTML={{ __html: blog.content }} />
          </article>

          <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <div className="rounded-3xl border border-gray-200 bg-slate-50 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">About the author</h2>
                <p className="text-gray-600">{blog.author.bio || 'A builder who shares practical tutorials, architecture guides and technical essays.'}</p>
              </div>

              <CommentSection blogId={blog.id} initialComments={comments} />
            </div>

            <aside className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick stats</h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li>
                  <span className="font-semibold text-gray-900">{blog._count.likes}</span> likes
                </li>
                <li>
                  <span className="font-semibold text-gray-900">{blog.comments.length}</span> comments
                </li>
                <li>
                  Category: <span className="font-semibold text-gray-900">{blog.category}</span>
                </li>
              </ul>
              <div className="mt-6 rounded-3xl bg-blue-50 p-5">
                <p className="text-sm text-blue-900">Want to keep creating stories like this? Open your dashboard and publish instantly.</p>
                <Link href="/dashboard/new" className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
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
