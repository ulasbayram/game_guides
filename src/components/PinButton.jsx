'use client'

import { useState } from 'react'
import { togglePinGame } from '@/app/games/actions'

export default function PinButton({ gameSlug, initialIsPinned, hasUser }) {
  const [isPinned, setIsPinned] = useState(initialIsPinned)
  const [isLoading, setIsLoading] = useState(false)

  if (!hasUser) {
    return null; // Don't show pin button if not logged in
  }

  const handleToggle = async () => {
    setIsLoading(true)
    const result = await togglePinGame(gameSlug, isPinned)
    
    if (result.error) {
      alert(result.error)
    } else {
      setIsPinned(!isPinned)
    }
    
    setIsLoading(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-lg flex items-center gap-2 ${
        isPinned
          ? 'bg-gray-800 text-gray-300 hover:bg-red-900/40 hover:text-red-400 border border-gray-700 hover:border-red-800'
          : 'bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white border border-purple-500/30 hover:border-purple-500'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span>{isPinned ? '📌 Pinned' : '📍 Pin to Dashboard'}</span>
    </button>
  )
}
