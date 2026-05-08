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
    where.OR = [
      { title: { contains: search } },
      { excerpt: { contains: search } },
      { tags: { contains: search.toLowerCase() } },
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
    <main className="min-h-screen bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">
            All articles
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-gray-900">
            Explore technical stories and tutorials
          </h1>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Browse the latest developer articles, filter by category, and discover the ideas shaping modern engineering.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_270px]">
          <section className="space-y-8">
            <form method="get" className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <input
                name="search"
                defaultValue={search}
                placeholder="Search articles, tags or excerpts"
                className="w-full rounded-full border border-gray-300 px-5 py-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                className="rounded-full bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700"
              >
                Search
              </button>
            </form>

            <div className="grid gap-6">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="overflow-hidden rounded-3xl border border-gray-200 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {blog.cover ? (
                    <img
                      src={blog.cover}
                      alt={blog.title}
                      className="h-64 w-full object-cover"
                    />
                  ) : (
                    <div className="h-64 w-full bg-slate-100" />
                  )}
                  <div className="p-8">
                    <div className="flex flex-wrap gap-2 mb-3 text-sm font-semibold text-blue-600">
                      <span>{blog.category}</span>
                      {blog.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <Link href={`/blog/${blog.slug}`} className="text-3xl font-semibold text-gray-900 hover:text-blue-600">
                      {blog.title}
                    </Link>
                    <p className="mt-4 text-gray-600 line-clamp-3">{blog.excerpt}</p>
                    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-gray-500">
                      <span>{blog.readTime} min read</span>
                      <span>{new Date(blog.publishedAt || '').toLocaleDateString()}</span>
                    </div>
                    <div className="mt-6 flex items-center gap-3">
                      <div className="h-11 w-11 overflow-hidden rounded-full bg-slate-200">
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
                        <p className="text-sm text-gray-500">{blog.views} views</p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/blogs?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}&page=${Math.max(1, page - 1)}`}
                  className={`rounded-full border px-4 py-2 text-sm ${page === 1 ? 'cursor-not-allowed border-gray-300 text-gray-400' : 'border-gray-300 text-gray-700 hover:bg-white'}`}
                >
                  Previous
                </Link>
                <Link
                  href={`/blogs?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}&page=${Math.min(totalPages, page + 1)}`}
                  className={`rounded-full border px-4 py-2 text-sm ${page >= totalPages ? 'cursor-not-allowed border-gray-300 text-gray-400' : 'border-gray-300 text-gray-700 hover:bg-white'}`}
                >
                  Next
                </Link>
              </div>
            </div>
          </section>

          <aside className="space-y-8 rounded-3xl border border-gray-200 bg-slate-50 p-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
              <div className="grid gap-3">
                {categories.map((item) => (
                  <Link
                    key={item}
                    href={`/blogs?category=${encodeURIComponent(item)}`}
                    className={`block rounded-2xl border px-4 py-3 text-sm font-medium ${category === item ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-transparent bg-white text-gray-700 hover:border-gray-300'}`}
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Writing tools</h3>
              <p className="text-sm text-gray-600">
                Craft stories with ease. Use your dashboard to save drafts, publish instantly, and grow your audience.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
