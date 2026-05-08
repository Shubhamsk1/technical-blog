import Link from 'next/link';

const categories = [
  {
    title: 'Web Development',
    description: 'Modern front-end and back-end workflows for production-ready apps.',
  },
  {
    title: 'AI/ML',
    description: 'Machine learning concepts, models, and real-world use cases.',
  },
  {
    title: 'DevOps',
    description: 'Deployment, infrastructure, and continuous delivery guidance.',
  },
  {
    title: 'Mobile Development',
    description: 'Build fast, native-like experiences for mobile devices.',
  },
  {
    title: 'Security',
    description: 'Secure coding, application hardening, and cloud protection.',
  },
  {
    title: 'Database',
    description: 'Design, scale, and optimize data storage and queries.',
  },
];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-white py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600 font-semibold">Browse topics</p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold text-gray-900">Explore categories for technical writing</h1>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">Choose a topic and discover the newest articles, tutorials and deep dives from the developer community.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((category) => (
            <Link
              key={category.title}
              href={`/blogs?category=${encodeURIComponent(category.title)}`}
              className="group block rounded-3xl border border-gray-200 bg-slate-50 p-8 transition hover:-translate-y-1 hover:border-blue-300 hover:bg-white"
            >
              <h2 className="text-2xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600">{category.title}</h2>
              <p className="text-gray-600">{category.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
