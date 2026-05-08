import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>Technical Blog</p>
        <div className="flex gap-5">
          <Link href="/blogs" className="hover:text-blue-600">
            Articles
          </Link>
          <Link href="/dashboard/new" className="hover:text-blue-600">
            Write
          </Link>
          <Link href="/profile" className="hover:text-blue-600">
            Profile
          </Link>
        </div>
      </div>
    </footer>
  );
}
