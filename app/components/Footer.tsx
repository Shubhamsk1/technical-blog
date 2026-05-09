import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="font-black text-white">SignalForge</p>
        <div className="flex gap-5">
          <Link href="/blogs" className="hover:text-cyan-300">
            Articles
          </Link>
          <Link href="/dashboard/new" className="hover:text-cyan-300">
            Write
          </Link>
          <Link href="/profile" className="hover:text-cyan-300">
            Profile
          </Link>
        </div>
      </div>
    </footer>
  );
}
