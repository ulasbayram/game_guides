import Link from 'next/link';
import { getGames } from '@/lib/mdx';

export default function GamesList() {
  const games = getGames();

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <h1 className="text-4xl font-bold mb-8 text-white">Game Library</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {games.map((game) => (
          <Link href={`/games/${game.slug}`} key={game.slug} className="block group flex flex-col h-full">
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden hover:border-purple-500 transition-all flex flex-col h-full shadow-lg backdrop-blur-sm">
              <div className="aspect-[3/4] bg-gray-700 relative overflow-hidden shrink-0">
                {game.coverImage && (
                  <img src={game.coverImage} alt={game.title} className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105" />
                )}
                {!game.coverImage && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900 to-purple-900">
                    <span className="text-2xl font-bold text-white/50 text-center px-4">{game.title}</span>
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col grow">
                <h2 className="text-xl font-bold text-gray-100 mb-2 line-clamp-2">{game.title}</h2>
                <div className="flex flex-wrap gap-2 text-xs mt-auto">
                  {game.genre?.map((g) => (
                    <span key={g} className="px-2 py-1 bg-gray-700 rounded-full text-gray-300 whitespace-nowrap">{g}</span>
                  ))}
                </div>
              </div>
            </div>
          </Link>
        ))}
        {games.length === 0 && (
          <p className="text-gray-400">No games found. Add some to /content/games.</p>
        )}
      </div>
    </div>
  );
}
