import React, { useState } from 'react'

interface Props {
  title?: string
  resetTest?: () => void
}

export function Header({ title, resetTest }: Props) {
  const [mouseTracking, setMouseTracking] = useState(false)

  return (
    <header className="h-16 bg-gradient-to-r from-slate-900/[0.8] via-[#16213e]/[0.8] to-black border-b border-white/5 px-8 flex items-center justify-between backdrop-blur-xl">
      <div className="flex items-center gap-5">
        <div className="text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
          MouseLab
        </div>
        {title && (
          <div className={`px-4 py-1.5 rounded-full border transition-all duration-300 ${
            title === 'Overview' 
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-medium' 
              : 'bg-slate-800/50 border-white/10 text-slate-400'
          }`}>
            {title}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className={`px-3 py-1.5 rounded-full border transition-colors text-xs font-medium flex items-center gap-2 ${
          mouseTracking
            ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
            : 'bg-slate-800/60 border-white/10 text-slate-400'
        }`}>
          {mouseTracking ? <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> : '—'}
          Browser Compatible
        </span>
        
        <button 
          onClick={resetTest && setMouseTracking ? resetTest : () => {}}
          disabled={!resetTest}
          className="px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          RESET
        </button>
      </div>
    </header>
  )
}
