import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-white py-24">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">Page not found</p>
        <h1 className="mt-6 text-5xl font-bold text-gray-900">We can't find that page.</h1>
        <p className="mt-4 text-gray-600">The page you are looking for may have been removed or the link is broken.</p>
        <Link href="/" className="mt-10 inline-flex rounded-full bg-blue-600 px-8 py-3 text-sm font-semibold text-white hover:bg-blue-700">
          Back to home
        </Link>
      </div>
    </main>
  );
}
