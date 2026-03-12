import Link from 'next/link';
import { getGameBySlug, getGuidesByGameSlug } from '@/lib/mdx';
import { notFound } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import PinButton from '@/components/PinButton';

export default async function GameHub({ params }) {
  const resolvedParams = await params;
  const game = getGameBySlug(resolvedParams.gameSlug);
  
  if (!game) {
    notFound();
  }

  const guides = getGuidesByGameSlug(resolvedParams.gameSlug);

  // Check auth and pin status
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  let isPinned = false;
  
  if (user) {
    const { data } = await supabase
      .from('pinned_games')
      .select('*')
      .eq('user_id', user.id)
      .eq('game_slug', game.slug)
      .single();
      
    if (data) isPinned = true;
  }

  // Fetch Community Guides
  const { data: communityGuides } = await supabase
    .from('community_guides')
    .select(`
      *,
      profiles:user_id ( username )
    `)
    .eq('game_slug', game.slug)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen">

      {/* === HERO BANNER === */}
      <div className="relative overflow-hidden">
        {/* Background Image */}
        {game.coverImage && (
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={game.coverImage} 
              alt="" 
              className="w-full h-full object-cover scale-110 blur-sm opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-gray-950/60 via-gray-950/80 to-gray-950" />
          </div>
        )}
        {!game.coverImage && (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/80 via-gray-950 to-purple-950/60" />
        )}

        {/* Hero Content */}
        <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-8">
            
            {/* Cover Art */}
            {game.coverImage && (
              <div className="shrink-0 w-48 md:w-56 rounded-xl overflow-hidden shadow-2xl shadow-black/60 border border-white/10 ring-1 ring-purple-500/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={game.coverImage} 
                  alt={game.title} 
                  className="w-full h-auto object-cover"
                />
              </div>
            )}
            
            {/* Title & Meta */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 drop-shadow-lg">
                {game.title}
              </h1>
              
              {game.developer && (
                <p className="text-lg text-gray-300 mb-4">
                  by <span className="text-purple-400 font-semibold">{game.developer}</span>
                  {game.releaseDate && <span className="text-gray-500"> · {game.releaseDate}</span>}
                </p>
              )}

              <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-6">
                {game.genre?.map((g) => (
                  <span key={g} className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-sm font-medium backdrop-blur-sm">
                    {g}
                  </span>
                ))}
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-6">
                {game.platforms?.map((p) => (
                  <span key={p} className="px-3 py-1 bg-gray-800/80 text-gray-300 border border-gray-700/50 rounded-lg text-xs font-semibold backdrop-blur-sm">
                    {p}
                  </span>
                ))}
              </div>
              
              <PinButton gameSlug={game.slug} initialIsPinned={isPinned} hasUser={!!user} />
            </div>
          </div>
        </div>
      </div>

      {/* === MAIN CONTENT === */}
      <div className="max-w-6xl mx-auto px-6 py-12">

        {/* Quick Links — Map & Checklist */}
        <section className="mb-12">
          <div className={`grid grid-cols-1 ${game.slug === 'elden-ring' ? 'md:grid-cols-2' : ''} gap-4`}>
            {game.slug === 'elden-ring' && (
              <Link 
                href={`/games/${game.slug}/map`}
                className="group relative overflow-hidden p-6 bg-gradient-to-br from-blue-900/30 to-blue-950/20 border border-blue-800/30 hover:border-blue-600/50 rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-blue-900/20"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-600/30 transition-colors">
                    <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">Interactive Map</h3>
                    <p className="text-sm text-gray-400">Explore the world, find every secret</p>
                  </div>
                </div>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-600 group-hover:translate-x-1 transition-transform text-xl">→</span>
              </Link>
            )}

            <Link 
              href={`/games/${game.slug}/checklist`}
              className="group relative overflow-hidden p-6 bg-gradient-to-br from-emerald-900/30 to-emerald-950/20 border border-emerald-800/30 hover:border-emerald-600/50 rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-emerald-900/20"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-600/30 transition-colors">
                  <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">Progress Checklist</h3>
                  <p className="text-sm text-gray-400">Track bosses, items & NPCs</p>
                </div>
              </div>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600 group-hover:translate-x-1 transition-transform text-xl">→</span>
            </Link>
          </div>
        </section>
        
        {/* Official Guides */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Official Guides
            <span className="text-sm px-3 py-1 bg-gray-800 text-gray-400 rounded-full font-normal">{guides.length}</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guides.map((guide) => (
              <Link 
                href={`/games/${game.slug}/guides/${guide.slug}`} 
                key={guide.slug}
                className="p-6 bg-gray-900/50 hover:bg-gray-800/70 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 rounded-xl flex justify-between items-center group backdrop-blur-sm shadow-lg hover:shadow-purple-900/10"
              >
                <div>
                  <h3 className="text-lg font-bold text-gray-100 group-hover:text-purple-400 transition-colors mb-1">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-gray-500">Click to view guide →</p>
                </div>
                <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  guide.difficulty === 'Beginner' ? 'bg-green-900/50 text-green-400 border border-green-800/50' : 
                  guide.difficulty === 'Advanced' ? 'bg-red-900/50 text-red-400 border border-red-800/50' : 
                  'bg-blue-900/50 text-blue-400 border border-blue-800/50'
                }`}>
                  {guide.difficulty}
                </span>
              </Link>
            ))}
          </div>
          {guides.length === 0 && (
            <div className="p-10 text-center border border-dashed border-gray-800 rounded-xl text-gray-500 bg-gray-900/20">
              No official guides available for {game.title} yet.
            </div>
          )}
        </section>

        {/* Community Guides */}
        <section>
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Community Guides
            <span className="text-sm px-3 py-1 bg-gray-800 text-gray-400 rounded-full font-normal">{communityGuides?.length || 0}</span>
          </h2>

          <div className="flex flex-col gap-6">
            {communityGuides?.map((guide) => (
              <CommunityGuideCard key={guide.id} guide={guide} />
            ))}

            {(!communityGuides || communityGuides.length === 0) && (
              <div className="p-10 text-center border border-dashed border-gray-800 rounded-xl text-gray-500 bg-gray-900/20">
                No community guides have been submitted yet. Be the first!
              </div>
            )}
          </div>

          {user ? (
            <Link 
              href={`/games/${game.slug}/guides/community/new`}
              className="group block w-full py-5 mt-8 border-2 border-dashed border-gray-700 hover:border-purple-500 text-gray-400 hover:text-purple-400 rounded-xl transition-all font-bold text-center text-lg hover:bg-purple-500/5"
            >
              <span className="group-hover:scale-110 inline-block transition-transform">+</span> Write a Community Guide
            </Link>
          ) : (
            <div className="mt-8 p-8 text-center border border-gray-800 bg-gray-900/30 rounded-xl backdrop-blur-sm">
              <p className="text-gray-400 mb-4">You must be logged in to write a community guide.</p>
              <Link href="/login" className="inline-block bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 px-8 rounded-lg transition-colors shadow-lg shadow-purple-900/20">
                Sign In
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// Sub-component to render a community guide with structured sections
function CommunityGuideCard({ guide }) {
  const sections = guide.sections || [];
  const hasStructuredSections = sections.length > 0;

  return (
    <div className="p-6 bg-gray-900/50 border border-gray-800 rounded-xl shadow-lg hover:border-gray-700 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-purple-400">{guide.title}</h3>
        <div className="text-xs text-gray-500 flex flex-col items-end shrink-0 ml-4">
          <span>By <strong className="text-gray-300">{guide.profiles?.username || 'Anonymous'}</strong></span>
          <span>{new Date(guide.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {hasStructuredSections ? (
        <div className="flex flex-col gap-3">
          {sections.map((sec, idx) => (
            <div key={idx} className="bg-black/30 rounded-lg overflow-hidden border border-gray-800/50">
              <div className="px-4 py-2.5 bg-gray-800/30 border-b border-gray-800/50">
                <h4 className="font-semibold text-gray-200 text-sm">{sec.title}</h4>
              </div>
              {sec.steps?.length > 0 && (
                <div className="px-4 py-3 flex flex-col gap-1.5">
                  {sec.steps.map((step, sIdx) => (
                    <div key={sIdx} className="flex gap-2 text-sm text-gray-400">
                      <span className="text-gray-600 shrink-0">{sIdx + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}
              {sec.content && (
                <div className="px-4 py-3 text-gray-300 text-sm border-t border-gray-800/50 whitespace-pre-wrap">
                  {sec.content}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-gray-300 whitespace-pre-wrap font-mono text-sm bg-black/30 p-4 rounded-lg">
          {guide.content}
        </div>
      )}
    </div>
  );
}
