import { Clock, Shield, ChevronRight, ClipboardList } from 'lucide-react'
import type { Task } from '../types'

interface Props {
  task: Task
  onFileRegister?: () => void
  fileRegisterLabel?: string
}

export default function Header({ task, onFileRegister, fileRegisterLabel = 'File Risk Register' }: Props) {
  const progress = task.assetsReviewed / task.totalAssets

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800">
      <div className="flex items-center gap-3 px-4 h-14">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Shield size={16} className="text-pink-500" />
          <span className="text-sm font-bold tracking-tight text-pink-500">Wayground</span>
        </div>

        <div className="w-px h-4 bg-slate-700 flex-shrink-0" />

        {/* Ticket info */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs text-slate-400 flex-shrink-0">{task.id}</span>
          <ChevronRight size={12} className="text-slate-600 flex-shrink-0" />
          <span className="text-sm text-slate-200 truncate">{task.title}</span>
          <span className="flex-shrink-0 bg-red-500/15 text-red-400 border border-red-500/40 rounded px-1.5 py-0.5 text-xs font-bold">
            {task.priority}
          </span>
        </div>

        <div className="flex-1" />

        {/* Progress tracker */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-20 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-500 rounded-full transition-all duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="text-xs text-slate-400 whitespace-nowrap">
            <span className="text-slate-200 font-medium">{task.assetsReviewed}</span>
            <span className="text-slate-600"> / </span>
            <span className="text-slate-200 font-medium">{task.totalAssets}</span>
            <span className="text-slate-500"> {task.progressLabel ?? 'Assets'}</span>
          </span>
        </div>

        <div className="w-px h-4 bg-slate-700 flex-shrink-0" />

        {/* File Risk Register CTA */}
        <button
          onClick={onFileRegister}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-cyan-400 border border-cyan-500/40 hover:border-cyan-400 hover:bg-cyan-500/8 rounded transition-colors flex-shrink-0"
        >
          <ClipboardList size={11} />
          {fileRegisterLabel}
        </button>

        <div className="w-px h-4 bg-slate-700 flex-shrink-0" />

        {/* Due time */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 flex-shrink-0">
          <Clock size={12} className="text-slate-500" />
          <span>Due</span>
          <span className="text-slate-200 font-medium">{task.dueTime}</span>
        </div>

        <div className="w-px h-4 bg-slate-700 flex-shrink-0" />

        {/* Avatar */}
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white">
          JA
        </div>
      </div>
    </header>
  )
}
