import { getGameBySlug } from '@/lib/mdx';
import { notFound } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import ChecklistTracker from '@/components/ChecklistTracker';
import fs from 'fs';
import path from 'path';

// Elden Ring uses the fan API, others use local JSON
const ELDEN_RING_API = {
  bosses: 'https://eldenring.fanapis.com/api/bosses?limit=200',
};

async function fetchFromApi(url) {
  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    const json = await res.json();
    return (json.data || []).map(item => ({
      id: item.id,
      name: item.name,
      location: item.location || item.region || '',
    }));
  } catch {
    return [];
  }
}

function loadLocalChecklist(gameSlug) {
  try {
    const filePath = path.join(process.cwd(), 'content', 'checklists', `${gameSlug}.json`);
    const raw = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(raw);
    
    const categories = {};
    if (data.bosses) {
      categories.bosses = data.bosses.map(b => ({
        id: b.id,
        name: b.name,
        location: b.location || '',
      }));
    }
    return categories;
  } catch {
    return {};
  }
}

export default async function ChecklistPage({ params }) {
  const resolvedParams = await params;
  const game = getGameBySlug(resolvedParams.gameSlug);

  if (!game) {
    notFound();
  }

  let categories = {};

  if (game.slug === 'elden-ring') {
    // Fetch from API for Elden Ring
    const bosses = await fetchFromApi(ELDEN_RING_API.bosses);
    if (bosses.length > 0) {
      categories.bosses = bosses;
    }
  }

  // Fall back to or supplement with local JSON data
  const localData = loadLocalChecklist(game.slug);
  for (const [key, items] of Object.entries(localData)) {
    if (!categories[key] || categories[key].length === 0) {
      categories[key] = items;
    }
  }

  // Fetch user progress
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let completedItems = [];
  if (user) {
    const { data } = await supabase
      .from('checklist_progress')
      .select('category, item_id')
      .eq('user_id', user.id)
      .eq('game_slug', game.slug);

    completedItems = data || [];
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <Link href={`/games/${game.slug}`} className="text-purple-500 hover:text-purple-400 inline-flex items-center gap-2 mb-4">
          <span>←</span> Back to {game.title}
        </Link>
        <h1 className="text-4xl font-extrabold text-white mb-2">
          {game.title} — Progress Checklist
        </h1>
        <p className="text-gray-400 mb-8">Track your completion across bosses, items, and NPCs.</p>

        {Object.keys(categories).length > 0 ? (
          <ChecklistTracker 
            gameSlug={game.slug}
            categories={categories}
            completedItems={completedItems}
            hasUser={!!user}
          />
        ) : (
          <div className="p-16 text-center border border-dashed border-gray-800 rounded-2xl bg-gray-900/20">
            <svg className="w-16 h-16 text-gray-700 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <h3 className="text-xl font-bold text-gray-400 mb-2">Checklist Coming Soon</h3>
            <p className="text-gray-500">A progress checklist for {game.title} is not available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
