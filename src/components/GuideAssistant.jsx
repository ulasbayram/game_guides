'use client'

import { useState, useRef, useEffect } from 'react'

export default function GuideAssistant({ sections, activeSectionIdx, gameTitle, guideTitle }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: `Hey! I'm your AI guide assistant for **${guideTitle}**. Ask me anything about this guide — like "Where should I go after Limgrave?" or "What items should I pick up first?"` }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  // Build a condensed context: section titles + active section content
  const buildContext = () => {
    const tocLines = sections.map((s, i) => `${i + 1}. ${s.title}`).join('\n')
    let context = `GUIDE TABLE OF CONTENTS:\n${tocLines}\n\n`
    
    if (activeSectionIdx >= 0 && sections[activeSectionIdx]) {
      const sec = sections[activeSectionIdx]
      context += `CURRENTLY VIEWING SECTION: "${sec.title}"\n`
      if (sec.steps?.length > 0) context += `Steps:\n${sec.steps.map((s, i) => `${i+1}. ${s}`).join('\n')}\n\n`
      if (sec.rawContent) context += `Content:\n${sec.rawContent.slice(0, 8000)}\n`
    } else {
      // Send a brief overview of all sections
      sections.forEach(sec => {
        context += `## ${sec.title}\n`
        if (sec.steps?.length > 0) context += sec.steps.map((s, i) => `${i+1}. ${s}`).join('\n') + '\n'
        if (sec.rawContent) context += sec.rawContent.slice(0, 1500) + '\n\n'
      })
    }
    return context.slice(0, 15000)
  }

  const handleSend = async () => {
    const question = input.trim()
    if (!question || isLoading) return

    setMessages(prev => [...prev, { role: 'user', text: question }])
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, guideContent: buildContext(), gameTitle, guideTitle }),
      })

      const data = await res.json()

      if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', text: `⚠️ ${data.error}` }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: data.answer }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: '⚠️ Network error. Please try again.' }])
    }

    setIsLoading(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Simple markdown-ish rendering for bold and lists
  const renderText = (text) => {
    return text.split('\n').map((line, i) => {
      // Bold
      let processed = line.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      // Bullet points
      if (line.match(/^[-•]\s/)) {
        processed = `<span class="text-purple-400 mr-1">•</span>${processed.replace(/^[-•]\s/, '')}`
      }
      // Numbered lists
      const numMatch = line.match(/^(\d+)\.\s/)
      if (numMatch) {
        processed = `<span class="text-purple-400 mr-1">${numMatch[1]}.</span>${processed.replace(/^\d+\.\s/, '')}`
      }
      return `<div key="${i}" class="mb-0.5">${processed}</div>`
    }).join('')
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center group ${
          isOpen 
            ? 'bg-gray-800 hover:bg-gray-700 rotate-0' 
            : 'bg-purple-600 hover:bg-purple-500 hover:scale-110 shadow-purple-900/40'
        }`}
        title="AI Guide Assistant"
      >
        {isOpen ? (
          <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
          </svg>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[calc(100vh-8rem)] bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl shadow-black/50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          
          {/* Header */}
          <div className="px-4 py-3 bg-gray-900 border-b border-gray-800 flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white">AI Guide Assistant</h3>
              <p className="text-xs text-gray-500 truncate">{guideTitle}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white rounded-br-md'
                    : 'bg-gray-800/80 text-gray-300 rounded-bl-md border border-gray-700/50'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div dangerouslySetInnerHTML={{ __html: renderText(msg.text) }} />
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-800/80 rounded-2xl rounded-bl-md px-4 py-3 border border-gray-700/50">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 bg-gray-900 border-t border-gray-800 shrink-0">
            <div className="flex items-center gap-2 bg-gray-800 rounded-xl px-3 py-1 border border-gray-700 focus-within:border-purple-500 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about this guide..."
                disabled={isLoading}
                className="flex-1 bg-transparent text-white text-sm py-2 focus:outline-none placeholder-gray-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-1.5 text-purple-400 hover:text-purple-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
