import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatBlogList } from '@/lib/blogs';

const categories = [
  'Web Development',
  'Mobile Development',
  'DevOps',
  'AI/ML',
  'Database',
  'Security',
];

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; page?: string }>;
}) {
  const query = await searchParams;
  const page = Math.max(1, Number(query.page || 1));
  const limit = 10;
  const skip = (page - 1) * limit;
  const category = query.category || '';
  const search = query.search || '';

  const where: any = { published: true };

  if (category) {
    where.category = category;
  }

  if (search) {
    const normalizedSearch = search.toLowerCase();
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
      { tags: { has: normalizedSearch } },
    ];
  }

  const [rawBlogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip,
      take: limit,
      include: {
        author: {
          select: { name: true, avatar: true },
        },
      },
    }),
    prisma.blog.count({ where }),
  ]);
  const blogs = formatBlogList(rawBlogs);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <main className="surface-grid min-h-screen py-16 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300 font-black">
            All articles
          </p>
          <h1 className="mt-4 text-4xl sm:text-6xl font-black text-white">
            Explore the signal library
          </h1>
          <p className="mt-4 text-slate-300 max-w-2xl mx-auto">
            Search through technical essays, field notes, architecture breakdowns, and production lessons.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_270px]">
          <section className="space-y-8">
            <form method="get" className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-3 backdrop-blur sm:grid-cols-[1fr_auto]">
              <input
                name="search"
                defaultValue={search}
                placeholder="Search articles, tags or excerpts"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-5 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-300"
              />
              <button
                type="submit"
                className="rounded-2xl bg-cyan-300 px-6 py-3 font-black text-slate-950 hover:bg-cyan-200"
              >
                Search
              </button>
            </form>

            <div className="grid gap-6">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] shadow-2xl shadow-slate-950/20 backdrop-blur transition hover:-translate-y-1 hover:border-cyan-300/40"
                >
                  {blog.cover ? (
                    <img
                      src={blog.cover}
                      alt={blog.title}
                      className="h-64 w-full object-cover"
                    />
                  ) : (
                    <div className="h-64 w-full bg-[radial-gradient(circle_at_20%_20%,rgba(103,232,249,0.32),transparent_30%),linear-gradient(135deg,#0f172a,#111827_45%,#581c87)]" />
                  )}
                  <div className="p-8">
                    <div className="flex flex-wrap gap-2 mb-3 text-sm font-bold text-cyan-300">
                      <span>{blog.category}</span>
                      {blog.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-cyan-300/10 px-3 py-1 text-cyan-200">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <Link href={`/blog/${blog.slug}`} className="text-3xl font-black text-white hover:text-cyan-200">
                      {blog.title}
                    </Link>
                    <p className="mt-4 text-slate-300 line-clamp-3">{blog.excerpt}</p>
                    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-500">
                      <span>{blog.readTime} min read</span>
                      <span>{new Date(blog.publishedAt || '').toLocaleDateString()}</span>
                    </div>
                    <div className="mt-6 flex items-center gap-3">
                      <div className="h-11 w-11 overflow-hidden rounded-full bg-slate-800">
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
                        <p className="text-sm text-slate-500">{blog.views} views</p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <p className="text-sm text-slate-400">
                Page {page} of {totalPages}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/blogs?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}&page=${Math.max(1, page - 1)}`}
                  className={`rounded-full border px-4 py-2 text-sm ${page === 1 ? 'cursor-not-allowed border-white/10 text-slate-600' : 'border-white/10 text-slate-200 hover:border-cyan-300/50'}`}
                >
                  Previous
                </Link>
                <Link
                  href={`/blogs?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}&page=${Math.min(totalPages, page + 1)}`}
                  className={`rounded-full border px-4 py-2 text-sm ${page >= totalPages ? 'cursor-not-allowed border-white/10 text-slate-600' : 'border-white/10 text-slate-200 hover:border-cyan-300/50'}`}
                >
                  Next
                </Link>
              </div>
            </div>
          </section>

          <aside className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
            <div>
              <h2 className="text-lg font-black text-white mb-4">Categories</h2>
              <div className="grid gap-3">
                {categories.map((item) => (
                  <Link
                    key={item}
                    href={`/blogs?category=${encodeURIComponent(item)}`}
                    className={`block rounded-2xl border px-4 py-3 text-sm font-bold ${category === item ? 'border-cyan-300 bg-cyan-300 text-slate-950' : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-cyan-300/50'}`}
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-black text-white mb-4">Writing tools</h3>
              <p className="text-sm text-slate-400">
                Craft stories with ease. Use your dashboard to save drafts, publish instantly, and grow your audience.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
