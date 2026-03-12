import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { getGameBySlug } from '@/lib/mdx';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/login');
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Fetch Pinned Games
  const { data: pinnedRecords } = await supabase
    .from('pinned_games')
    .select('game_slug')
    .eq('user_id', user.id);

  // Map slugs to actual game metadata
  const pinnedGames = pinnedRecords?.map(record => getGameBySlug(record.game_slug)).filter(Boolean) || [];

  // Fetch User's Community Guides
  const { data: userGuides } = await supabase
    .from('community_guides')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <header className="mb-12 border-b border-gray-800 pb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
          Welcome, {profile?.username || user.email.split('@')[0]}
        </h1>
        <p className="text-gray-400 text-lg">
          Manage your pinned games and community guides from your personal dashboard.
        </p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-gray-900/50 p-6 rounded-xl border border-gray-800 shadow-xl">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-purple-500">📌</span> Pinned Games
          </h2>
          {pinnedGames.length > 0 ? (
            <div className="flex flex-col gap-3">
              {pinnedGames.map((game) => (
                <Link
                  key={game.slug}
                  href={`/games/${game.slug}`}
                  className="px-4 py-3 bg-gray-800/60 hover:bg-gray-800 border border-gray-700 hover:border-purple-500 rounded-lg transition-colors flex justify-between items-center group"
                >
                  <span className="font-semibold text-gray-200 group-hover:text-purple-300">
                    {game.title}
                  </span>
                  <span className="text-gray-500 group-hover:text-white">→</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-gray-400 border border-dashed border-gray-800 p-6 text-center rounded-lg">
              You haven't pinned any games yet.
            </div>
          )}
        </section>

        <section className="bg-gray-900/50 p-6 rounded-xl border border-gray-800 shadow-xl">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-purple-500">📝</span> Your Guides
          </h2>
          {userGuides && userGuides.length > 0 ? (
            <div className="flex flex-col gap-4">
              {userGuides.map((guide) => {
                const gameInfo = getGameBySlug(guide.game_slug);
                return (
                  <Link 
                    key={guide.id}
                    href={`/games/${guide.game_slug}`}
                    className="p-4 bg-gray-800/60 hover:bg-gray-800 border border-gray-700 hover:border-purple-500 rounded-lg transition-colors group block"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-purple-400 group-hover:text-purple-300">
                        {guide.title}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {new Date(guide.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400">
                      Game: <strong className="text-gray-300">{gameInfo?.title || guide.game_slug}</strong>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-gray-400 border border-dashed border-gray-800 p-6 text-center rounded-lg">
              You haven't published any guides yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
