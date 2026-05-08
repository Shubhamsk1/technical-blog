import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatBlogList } from '@/lib/blogs';

const featuredTopics = ['Architecture', 'Next.js', 'AI Engineering', 'Databases'];

export default async function Home() {
  const rawBlogs = await prisma.blog.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    take: 6,
    include: {
      author: {
        select: {
          name: true,
          avatar: true,
        },
      },
    },
  });
  const blogs = formatBlogList(rawBlogs);
  const hero = blogs[0];
  const secondary = blogs.slice(1, 3);
  const latest = blogs.slice(3);

  return (
    <main className="min-h-screen bg-[#f8f7f2] text-stone-950">
      <section className="border-b border-stone-200 bg-[#f8f7f2]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center">
            <div className="mb-8 flex flex-wrap gap-2">
              {featuredTopics.map((topic) => (
                <Link
                  key={topic}
                  href={`/blogs?search=${encodeURIComponent(topic)}`}
                  className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-900 hover:text-stone-950"
                >
                  {topic}
                </Link>
              ))}
            </div>
            <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-normal text-stone-950 sm:text-6xl lg:text-7xl">
              Engineering notes with a working pulse.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-stone-700">
              A personal technical publication for deep dives, architecture essays,
              practical tutorials, and the messy lessons learned while building
              real software.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/blogs"
                className="rounded-full bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                Start reading
              </Link>
              <Link
                href="/dashboard/new"
                className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-950 transition hover:border-stone-950"
              >
                Write a post
              </Link>
            </div>
          </div>

          {hero ? (
            <Link
              href={`/blog/${hero.slug}`}
              className="group overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              {hero.cover ? (
                <img src={hero.cover} alt={hero.title} className="h-72 w-full object-cover sm:h-96" />
              ) : (
                <div className="h-72 bg-stone-200 sm:h-96" />
              )}
              <div className="p-7">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
                  Featured
                </p>
                <h2 className="mt-3 text-3xl font-black leading-tight text-stone-950 group-hover:text-blue-700">
                  {hero.title}
                </h2>
                <p className="mt-4 line-clamp-3 text-stone-600">{hero.excerpt}</p>
                <div className="mt-6 flex items-center justify-between text-sm text-stone-500">
                  <span>{hero.author.name}</span>
                  <span>{hero.readTime} min read</span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white p-10">
              <h2 className="text-2xl font-bold">Your publication is ready.</h2>
              <p className="mt-3 text-stone-600">Create your first article from the dashboard.</p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                Latest
              </p>
              <h2 className="mt-2 text-3xl font-black text-stone-950">Freshly published</h2>
            </div>
            <Link href="/blogs" className="text-sm font-semibold text-stone-700 hover:text-blue-700">
              View all
            </Link>
          </div>

          <div className="grid gap-5">
            {[...secondary, ...latest].map((blog) => (
              <Link
                key={blog.id}
                href={`/blog/${blog.slug}`}
                className="grid gap-5 rounded-3xl border border-stone-200 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:grid-cols-[220px_1fr]"
              >
                {blog.cover ? (
                  <img src={blog.cover} alt={blog.title} className="h-48 w-full rounded-2xl object-cover sm:h-full" />
                ) : (
                  <div className="h-48 rounded-2xl bg-stone-200 sm:h-full" />
                )}
                <div className="py-2">
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-blue-700">
                    <span>{blog.category}</span>
                    {blog.tags.slice(0, 2).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                  <h3 className="mt-3 text-2xl font-bold leading-tight text-stone-950">
                    {blog.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-stone-600">{blog.excerpt}</p>
                  <p className="mt-5 text-sm text-stone-500">
                    {blog.author.name} · {blog.readTime} min read · {blog.views} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-stone-200 bg-stone-950 p-7 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">Personal OS</p>
          <h2 className="mt-3 text-3xl font-black">A place for ideas before they evaporate.</h2>
          <p className="mt-4 leading-7 text-stone-300">
            Draft privately, publish publicly, collect reader comments, and keep
            your technical thinking in one elegant home.
          </p>
          <Link
            href="/signup"
            className="mt-7 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-blue-50"
          >
            Create your account
          </Link>
        </aside>
      </section>
    </main>
  );
}
