'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import GuideAssistant from '@/components/GuideAssistant';

export default function DynamicGuideViewer({ introNode, sections, game, guide, rawGuideContent }) {
  const [activeSectionIdx, setActiveSectionIdx] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentLang = searchParams.get('lang') || 'en';

  const activeSection = activeSectionIdx >= 0 ? sections[activeSectionIdx] : null;

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    if (lang === 'en') {
      router.push(`/games/${game.slug}/guides/${guide.slug}`);
    } else {
      router.push(`/games/${game.slug}/guides/${guide.slug}?lang=${lang}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 flex flex-col lg:flex-row gap-10">
      
      {/* Sidebar */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <Link href={`/games/${game.slug}`} className="text-purple-500 hover:text-purple-400 inline-flex items-center gap-2">
          <span>←</span> Back to {game.title} Hub
        </Link>
        
        {/* Language Selector */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
           <span className="text-gray-400 text-sm font-bold">Language</span>
           <select 
              value={currentLang} 
              onChange={handleLanguageChange}
              className="bg-black text-white text-sm rounded border border-gray-700 px-3 py-1.5 focus:outline-none focus:border-purple-500"
           >
              <option value="en">English (US)</option>
              {/* Note: In a production app you'd read the file system to detect all generated languages dynamically, but this prototype allows forcing TR and ES queries */}
              <option value="tr">Turkish (TR)</option>
              <option value="es">Spanish (ES)</option>
           </select>
        </div>
        
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden sticky top-8 shadow-xl">
          <div className="p-5 bg-gray-900 border-b border-gray-800">
            <h3 className="font-extrabold text-white text-lg mb-3">{guide.data.title || 'Guide Sections'}</h3>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search sections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/60 text-white text-sm rounded-lg border border-gray-700 pl-9 pr-3 py-2 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 placeholder-gray-500 transition-colors"
              />
            </div>
          </div>
          <div className="flex flex-col max-h-[75vh] overflow-y-auto custom-scrollbar">
            <button 
              onClick={() => setActiveSectionIdx(-1)}
              className={`p-4 text-left font-semibold transition-colors border-l-4 ${activeSectionIdx === -1 ? 'bg-purple-600/20 text-purple-400 border-purple-500' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border-transparent'}`}
            >
              Introduction
            </button>
            {sections.map((sec, idx) => {
              if (searchQuery) {
                const q = searchQuery.toLowerCase();
                const matchesTitle = sec.title.toLowerCase().includes(q);
                const matchesSteps = sec.steps.some(s => s.toLowerCase().includes(q));
                const matchesContent = sec.rawContent?.toLowerCase().includes(q);
                if (!matchesTitle && !matchesSteps && !matchesContent) return null;
              }
              return (
                <div key={idx} className="border-t border-gray-800/50">
                  <button 
                    onClick={() => setActiveSectionIdx(idx)}
                    className={`w-full p-4 text-left font-semibold transition-colors flex justify-between items-center border-l-4 ${activeSectionIdx === idx ? 'bg-purple-600/20 text-purple-400 border-purple-500' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border-transparent'}`}
                  >
                    <span className="truncate pr-4">{sec.title}</span>
                    {activeSectionIdx !== idx && <span className="text-xs bg-gray-800/80 px-2 py-1 rounded text-gray-400 shrink-0">{sec.steps.length} steps</span>}
                  </button>
                  
                  {/* Expand Steps if active */}
                  {activeSectionIdx === idx && (
                    <div className="bg-black/30 flex flex-col p-4 gap-3 text-sm">
                      <p className="text-purple-400 font-bold mb-1 border-b border-purple-900/30 pb-2">Quick Reference List:</p>
                      {sec.steps.map((step, sIdx) => (
                        <div key={sIdx} className="flex gap-3 text-gray-400 leading-snug">
                          <span className="shrink-0 text-gray-500">{sIdx + 1}.</span>
                          <span className="text-balance">{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full lg:w-2/3">
        {activeSectionIdx === -1 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="mb-10 text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
                {guide.data.title || 'Untitled Guide'}
              </h1>
              <div className="flex items-center justify-center lg:justify-start gap-4 text-sm text-gray-400">
                <span>By {guide.data.author || 'Community Member'}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  guide.data.difficulty === 'Beginner' ? 'bg-green-900/50 text-green-400' : 
                  guide.data.difficulty === 'Advanced' ? 'bg-red-900/50 text-red-400' : 
                  'bg-blue-900/50 text-blue-400'
                }`}>
                  {guide.data.difficulty || 'Casual'}
                </span>
              </div>
            </header>
            <article className="prose prose-invert max-w-none bg-gray-900/30 p-6 md:p-10 rounded-2xl border border-gray-800 shadow-xl">
              {introNode}
            </article>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
            <header className="mb-2 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-800">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white">
                  {activeSection.title}
                </h1>
                {activeSection.meta && (
                  <div className="text-purple-400 text-sm font-mono mt-3 bg-purple-900/20 inline-block px-3 py-1 rounded border border-purple-800/30">
                    {activeSection.meta}
                  </div>
                )}
              </div>
            </header>

            <div className="bg-gray-900/50 p-6 md:p-10 rounded-2xl border border-gray-800 shadow-xl relative min-h-[50vh]">
              <article className="prose prose-invert max-w-none prose-p:text-gray-300 prose-p:leading-relaxed prose-p:text-lg prose-a:text-purple-400 prose-img:rounded-xl">
                {activeSection.contentNode || (
                  <p className="text-gray-500 italic">This section does not have additional details provided.</p>
                )}
              </article>
            </div>
            
            <div className="flex justify-between items-center mt-2">
              <button 
                onClick={() => setActiveSectionIdx(Math.max(-1, activeSectionIdx - 1))}
                disabled={activeSectionIdx === -1}
                className="px-6 py-3 bg-gray-800 text-white font-semibold rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-700 transition"
              >
                ← Previous Section
              </button>
              
              <button 
                onClick={() => setActiveSectionIdx(Math.min(sections.length - 1, activeSectionIdx + 1))}
                disabled={activeSectionIdx === sections.length - 1}
                className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-purple-500 transition shadow-lg shadow-purple-900/20"
              >
                Next Section →
              </button>
            </div>
          </div>
        )}
      </div>
      {/* AI Guide Assistant */}
      <GuideAssistant 
        sections={sections}
        activeSectionIdx={activeSectionIdx}
        gameTitle={game.title} 
        guideTitle={guide.data.title || 'Game Guide'} 
      />
    </div>
  );
}
