'use client'

import { useState, useTransition } from 'react'
import { toggleChecklistItem } from '@/app/games/actions'

export default function ChecklistTracker({ gameSlug, categories, completedItems, hasUser }) {
  const categoryKeys = Object.keys(categories)
  const [activeTab, setActiveTab] = useState(categoryKeys[0] || '')
  const [completed, setCompleted] = useState(new Set(
    completedItems.map(i => `${i.category}::${i.item_id}`)
  ))
  const [isPending, startTransition] = useTransition()
  const [searchQuery, setSearchQuery] = useState('')

  const activeItems = categories[activeTab] || []

  const filteredItems = searchQuery
    ? activeItems.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : activeItems

  const totalForTab = activeItems.length
  const completedForTab = activeItems.filter(item => completed.has(`${activeTab}::${item.id}`)).length
  const progressPercent = totalForTab > 0 ? Math.round((completedForTab / totalForTab) * 100) : 0

  const handleToggle = (itemId) => {
    if (!hasUser) return
    const key = `${activeTab}::${itemId}`
    const isCompleted = completed.has(key)

    // Optimistic update
    setCompleted(prev => {
      const next = new Set(prev)
      if (isCompleted) next.delete(key)
      else next.add(key)
      return next
    })

    startTransition(async () => {
      const result = await toggleChecklistItem(gameSlug, activeTab, itemId, isCompleted)
      if (result.error) {
        // Revert on error
        setCompleted(prev => {
          const next = new Set(prev)
          if (isCompleted) next.add(key)
          else next.delete(key)
          return next
        })
      }
    })
  }

  const tabLabels = {
    bosses: '⚔️ Bosses',
    items: '🎒 Items',
    npcs: '👤 NPCs',
    locations: '📍 Locations',
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categoryKeys.map(key => {
          const count = categories[key]?.length || 0
          const done = categories[key]?.filter(item => completed.has(`${key}::${item.id}`)).length || 0
          return (
            <button
              key={key}
              onClick={() => { setActiveTab(key); setSearchQuery(''); }}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === key
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/30'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-gray-200 border border-gray-800'
              }`}
            >
              {tabLabels[key] || key}
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                activeTab === key ? 'bg-purple-500/50' : 'bg-gray-700/50'
              }`}>
                {done}/{count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-gray-300">
            {tabLabels[activeTab] || activeTab} Progress
          </span>
          <span className="text-sm text-purple-400 font-bold">
            {completedForTab} / {totalForTab} ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-600 to-purple-400 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-gray-900/50 text-white text-sm rounded-xl border border-gray-800 pl-10 pr-4 py-3 focus:outline-none focus:border-purple-500 placeholder-gray-500 transition-colors"
        />
      </div>

      {!hasUser && (
        <div className="bg-yellow-900/20 border border-yellow-800/30 text-yellow-400 px-4 py-3 rounded-xl text-sm text-center">
          Sign in to save your checklist progress across sessions.
        </div>
      )}

      {/* Checklist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredItems.map(item => {
          const key = `${activeTab}::${item.id}`
          const isDone = completed.has(key)
          return (
            <div
              key={item.id}
              onClick={() => handleToggle(item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleToggle(item.id) }}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer select-none group ${
                isDone
                  ? 'bg-purple-900/20 border-purple-800/30 hover:bg-purple-900/30'
                  : 'bg-gray-900/30 border-gray-800 hover:bg-gray-800/50 hover:border-gray-700'
              }`}
            >
              {/* Checkbox */}
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                isDone
                  ? 'bg-purple-600 border-purple-500'
                  : 'border-gray-600 group-hover:border-purple-500/50'
              }`}>
                {isDone && (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm truncate transition-colors ${
                  isDone ? 'text-purple-300 line-through opacity-70' : 'text-gray-200'
                }`}>
                  {item.name}
                </p>
                {item.location && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">{item.location}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="p-8 text-center text-gray-500 border border-dashed border-gray-800 rounded-xl">
          {searchQuery ? `No ${activeTab} found matching "${searchQuery}"` : `No ${activeTab} data available.`}
        </div>
      )}
    </div>
  )
}
