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
  const latest = blogs.slice(1);

  return (
    <main className="surface-grid min-h-screen text-slate-100">
      <section className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_460px] lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <div className="mb-8 flex flex-wrap gap-2">
              {featuredTopics.map((topic) => (
                <Link
                  key={topic}
                  href={`/blogs?search=${encodeURIComponent(topic)}`}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-cyan-300/60 hover:text-cyan-200"
                >
                  {topic}
                </Link>
              ))}
            </div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.24em] text-cyan-300">
              Personal technical dispatch
            </p>
            <h1 className="max-w-5xl text-5xl font-black leading-[0.92] tracking-normal text-white sm:text-7xl lg:text-8xl">
              Ship notes, not noise.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
              Deep technical writing for systems, AI tooling, architecture, and
              the decisions that survive production.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/blogs"
                className="rounded-full bg-cyan-300 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-200"
              >
                Start reading
              </Link>
              <Link
                href="/dashboard/new"
                className="rounded-full border border-white/10 bg-white/[0.06] px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:border-fuchsia-300/60 hover:bg-fuchsia-300/10"
              >
                Write a post
              </Link>
            </div>
          </div>

          {hero ? (
            <Link
              href={`/blog/${hero.slug}`}
              className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.07] shadow-2xl shadow-cyan-950/30 backdrop-blur transition hover:-translate-y-1 hover:border-cyan-300/40"
            >
              {hero.cover ? (
                <img src={hero.cover} alt={hero.title} className="h-72 w-full object-cover sm:h-96" />
              ) : (
                <div className="h-72 bg-[radial-gradient(circle_at_20%_20%,rgba(103,232,249,0.35),transparent_32%),linear-gradient(135deg,#0f172a,#111827_45%,#581c87)] sm:h-96" />
              )}
              <div className="p-7">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Featured
                </p>
                <h2 className="mt-3 text-3xl font-black leading-tight text-white group-hover:text-cyan-200">
                  {hero.title}
                </h2>
                <p className="mt-4 line-clamp-3 text-slate-300">{hero.excerpt}</p>
                <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
                  <span>{hero.author.name}</span>
                  <span>{hero.readTime} min read</span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/[0.06] p-10 backdrop-blur">
              <h2 className="text-2xl font-black text-white">Your publication is ready.</h2>
              <p className="mt-3 text-slate-300">Create your first article from the dashboard.</p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-fuchsia-300">
                Latest
              </p>
              <h2 className="mt-2 text-3xl font-black text-white">Fresh signals</h2>
            </div>
            <Link href="/blogs" className="text-sm font-bold text-slate-300 hover:text-cyan-300">
              View all
            </Link>
          </div>

          <div className="grid gap-5">
            {latest.map((blog) => (
              <Link
                key={blog.id}
                href={`/blog/${blog.slug}`}
                className="grid gap-5 rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur transition hover:-translate-y-1 hover:border-cyan-300/40 sm:grid-cols-[220px_1fr]"
              >
                {blog.cover ? (
                  <img src={blog.cover} alt={blog.title} className="h-48 w-full rounded-2xl object-cover sm:h-full" />
                ) : (
                  <div className="h-48 rounded-2xl bg-[radial-gradient(circle_at_20%_20%,rgba(103,232,249,0.32),transparent_30%),linear-gradient(135deg,#0f172a,#111827_45%,#581c87)] sm:h-full" />
                )}
                <div className="py-2">
                  <div className="flex flex-wrap gap-2 text-xs font-bold text-cyan-300">
                    <span>{blog.category}</span>
                    {blog.tags.slice(0, 2).map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </div>
                  <h3 className="mt-3 text-2xl font-black leading-tight text-white">
                    {blog.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-slate-300">{blog.excerpt}</p>
                  <p className="mt-5 text-sm text-slate-500">
                    {blog.author.name} · {blog.readTime} min read · {blog.views} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-7 text-white shadow-2xl shadow-cyan-950/20 backdrop-blur">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-200">Writing OS</p>
          <h2 className="mt-3 text-3xl font-black">A studio for durable technical taste.</h2>
          <p className="mt-4 leading-7 text-slate-300">
            Draft privately, publish publicly, collect comments, and keep your
            best technical thinking in one sharp place.
          </p>
          <Link
            href="/signup"
            className="mt-7 inline-flex rounded-full bg-white px-5 py-3 text-sm font-black text-slate-950 hover:bg-cyan-50"
          >
            Create your account
          </Link>
        </aside>
      </section>
    </main>
  );
}
