import { getGameBySlug } from '@/lib/mdx';
import { notFound } from 'next/navigation';
import Link from 'next/link';

// Map of game slugs to MapGenie embed URLs
const MAP_URLS = {
  'elden-ring': 'https://mapgenie.io/elden-ring/maps/the-lands-between?embed=dark',
  'dark-souls-1': 'https://mapgenie.io/dark-souls/maps/lordran?embed=dark',
  'dark-souls-3': 'https://mapgenie.io/dark-souls-3/maps/lothric?embed=dark',
};

export default async function MapPage({ params }) {
  const resolvedParams = await params;
  const game = getGameBySlug(resolvedParams.gameSlug);

  if (!game) {
    notFound();
  }

  const mapUrl = MAP_URLS[game.slug];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link href={`/games/${game.slug}`} className="text-purple-500 hover:text-purple-400 inline-flex items-center gap-2 mb-4">
          <span>←</span> Back to {game.title}
        </Link>
        <h1 className="text-4xl font-extrabold text-white mb-2">
          {game.title} — Interactive Map
        </h1>
        <p className="text-gray-400">Explore the world, track collectibles, and plan your route.</p>
      </div>

      {/* Map Container */}
      <div className="max-w-7xl mx-auto px-6 pb-12">
        {mapUrl ? (
          <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-2xl shadow-black/40 bg-gray-900">
            <iframe
              src={mapUrl}
              title={`${game.title} Interactive Map`}
              className="w-full border-0"
              style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}
              allowFullScreen
            />
          </div>
        ) : (
          <div className="p-16 text-center border border-dashed border-gray-800 rounded-2xl bg-gray-900/20">
            <svg className="w-16 h-16 text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <h3 className="text-xl font-bold text-gray-400 mb-2">Map Coming Soon</h3>
            <p className="text-gray-500">An interactive map for {game.title} is not available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
