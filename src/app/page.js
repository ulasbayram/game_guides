import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
        The Ultimate <span className="text-purple-500">Gaming</span> Guide
      </h1>
      <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10">
        Your premium source for everything from basics to advanced builds. Uncover strategies, tips, and mechanics in our comprehensive guide library.
      </p>
      <div className="flex gap-4">
        <Link href="/games" className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(168,85,247,0.5)]">
          Explore Library
        </Link>
      </div>
    </div>
  );
}
