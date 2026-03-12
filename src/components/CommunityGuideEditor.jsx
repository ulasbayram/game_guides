'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitCommunityGuide } from '@/app/games/actions'

export default function CommunityGuideEditor({ gameSlug, gameTitle }) {
  const router = useRouter()
  const [guideTitle, setGuideTitle] = useState('')
  const [sections, setSections] = useState([
    { title: 'Getting Started', steps: ['First step'], content: '' }
  ])
  const [activeSectionIdx, setActiveSectionIdx] = useState(0)
  const [isPublishing, setIsPublishing] = useState(false)
  const [error, setError] = useState('')

  const activeSection = sections[activeSectionIdx]

  // --- Section CRUD ---
  const addSection = () => {
    const newSections = [...sections, { title: 'New Section', steps: ['First step'], content: '' }]
    setSections(newSections)
    setActiveSectionIdx(newSections.length - 1)
  }

  const removeSection = (idx) => {
    if (sections.length <= 1) return
    const newSections = sections.filter((_, i) => i !== idx)
    setSections(newSections)
    if (activeSectionIdx >= newSections.length) {
      setActiveSectionIdx(newSections.length - 1)
    } else if (activeSectionIdx === idx) {
      setActiveSectionIdx(Math.max(0, idx - 1))
    }
  }

  const updateSection = (idx, field, value) => {
    const newSections = [...sections]
    newSections[idx] = { ...newSections[idx], [field]: value }
    setSections(newSections)
  }

  // --- Step CRUD ---
  const addStep = () => {
    const newSteps = [...activeSection.steps, '']
    updateSection(activeSectionIdx, 'steps', newSteps)
  }

  const updateStep = (stepIdx, value) => {
    const newSteps = [...activeSection.steps]
    newSteps[stepIdx] = value
    updateSection(activeSectionIdx, 'steps', newSteps)
  }

  const removeStep = (stepIdx) => {
    if (activeSection.steps.length <= 1) return
    const newSteps = activeSection.steps.filter((_, i) => i !== stepIdx)
    updateSection(activeSectionIdx, 'steps', newSteps)
  }

  // Move section up/down
  const moveSection = (idx, direction) => {
    const newIdx = idx + direction
    if (newIdx < 0 || newIdx >= sections.length) return
    const newSections = [...sections]
    const temp = newSections[idx]
    newSections[idx] = newSections[newIdx]
    newSections[newIdx] = temp
    setSections(newSections)
    setActiveSectionIdx(newIdx)
  }

  // --- Publish ---
  const handlePublish = async () => {
    setIsPublishing(true)
    setError('')

    // Clean up empty steps
    const cleanedSections = sections.map(s => ({
      ...s,
      steps: s.steps.filter(st => st.trim() !== '')
    }))

    const result = await submitCommunityGuide(gameSlug, guideTitle, cleanedSections)

    if (result.error) {
      setError(result.error)
      setIsPublishing(false)
    } else {
      router.push(`/games/${gameSlug}`)
    }
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 flex flex-col gap-6 min-h-screen">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-800">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Guide Title</label>
          <input
            type="text"
            value={guideTitle}
            onChange={(e) => setGuideTitle(e.target.value)}
            placeholder={`My ${gameTitle} Guide`}
            className="w-full bg-transparent text-3xl font-extrabold text-white border-b-2 border-gray-700 focus:border-purple-500 focus:outline-none pb-2 placeholder-gray-600 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => router.push(`/games/${gameSlug}`)}
            className="px-5 py-2.5 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-lg transition-colors font-semibold text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handlePublish}
            disabled={isPublishing || !guideTitle.trim()}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors shadow-lg shadow-purple-900/30 text-sm"
          >
            {isPublishing ? 'Publishing...' : '✨ Publish Guide'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Editor Layout */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1">
        
        {/* Sidebar — Section List */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden sticky top-8 shadow-xl">
            <div className="p-4 bg-gray-900 border-b border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Sections</h3>
              <button
                onClick={addSection}
                className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg font-bold transition-colors"
              >
                + Add Section
              </button>
            </div>
            <div className="flex flex-col max-h-[70vh] overflow-y-auto custom-scrollbar">
              {sections.map((sec, idx) => (
                <div key={idx} className={`border-b border-gray-800/50 last:border-b-0`}>
                  <div
                    onClick={() => setActiveSectionIdx(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveSectionIdx(idx); }}
                    className={`w-full p-4 text-left font-semibold transition-colors flex justify-between items-center border-l-4 cursor-pointer ${
                      activeSectionIdx === idx
                        ? 'bg-purple-600/20 text-purple-400 border-purple-500'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border-transparent'
                    }`}
                  >
                    <span className="truncate pr-2 text-sm">{sec.title || 'Untitled'}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs bg-gray-800/80 px-2 py-0.5 rounded text-gray-500">{sec.steps.length}</span>
                      {/* Reorder buttons */}
                      <button
                        onClick={(e) => { e.stopPropagation(); moveSection(idx, -1); }}
                        disabled={idx === 0}
                        className="text-gray-600 hover:text-gray-300 disabled:opacity-20 text-xs"
                        title="Move up"
                      >▲</button>
                      <button
                        onClick={(e) => { e.stopPropagation(); moveSection(idx, 1); }}
                        disabled={idx === sections.length - 1}
                        className="text-gray-600 hover:text-gray-300 disabled:opacity-20 text-xs"
                        title="Move down"
                      >▼</button>
                      {/* Delete button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); removeSection(idx); }}
                        disabled={sections.length <= 1}
                        className="text-gray-600 hover:text-red-400 disabled:opacity-20 text-xs ml-1"
                        title="Remove section"
                      >✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Editor — Active Section */}
        <div className="w-full lg:w-2/3 flex flex-col gap-6">
          {activeSection && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              
              {/* Section Title */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Section Title</label>
                <input
                  type="text"
                  value={activeSection.title}
                  onChange={(e) => updateSection(activeSectionIdx, 'title', e.target.value)}
                  className="w-full bg-gray-900/50 text-2xl font-bold text-white border border-gray-700 focus:border-purple-500 focus:outline-none rounded-lg px-4 py-3 placeholder-gray-600 transition-colors"
                  placeholder="Section Title"
                />
              </div>

              {/* Steps */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Steps / Quick Reference</label>
                  <button
                    onClick={addStep}
                    className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg font-semibold transition-colors border border-gray-700"
                  >
                    + Add Step
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {activeSection.steps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-3 group">
                      <span className="text-gray-600 text-sm font-mono w-6 text-right shrink-0">{sIdx + 1}.</span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => updateStep(sIdx, e.target.value)}
                        placeholder="Describe this step..."
                        className="flex-1 bg-gray-900/50 text-gray-200 text-sm border border-gray-800 focus:border-purple-500 focus:outline-none rounded-lg px-3 py-2.5 placeholder-gray-600 transition-colors"
                      />
                      <button
                        onClick={() => removeStep(sIdx)}
                        disabled={activeSection.steps.length <= 1}
                        className="text-gray-700 hover:text-red-400 disabled:opacity-20 transition-colors opacity-0 group-hover:opacity-100"
                        title="Remove step"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Content / Description */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Section Content / Description</label>
                <textarea
                  value={activeSection.content}
                  onChange={(e) => updateSection(activeSectionIdx, 'content', e.target.value)}
                  rows={12}
                  placeholder="Write detailed guide content for this section... (Markdown is supported)"
                  className="w-full bg-gray-900/50 text-gray-200 text-sm border border-gray-800 focus:border-purple-500 focus:outline-none rounded-lg px-4 py-3 font-mono placeholder-gray-600 transition-colors resize-vertical"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
