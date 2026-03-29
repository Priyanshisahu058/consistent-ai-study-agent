import { motion } from 'framer-motion'
import { BookOpen, Library, HelpCircle, History, Trash2 } from 'lucide-react'
import { StudyStorage } from '../utils/storage'
import { useState } from 'react'

export default function Sidebar({ activePage, setActivePage, streak = 0, level = 1 }) {
  const [sessions, setSessions] = useState(StudyStorage.getAllSessions())
  const [showHistory, setShowHistory] = useState(false)

  const pages = [
    { id: 'scheduler', label: 'Command Center', icon: BookOpen, description: 'Create & manage plans' },
    { id: 'vault', label: 'Resource Vault', icon: Library, description: 'Videos & PDFs' },
    { id: 'qa', label: 'Knowledge Check', icon: HelpCircle, description: 'Q&A & Summaries' }
  ]

  const handleDeleteSession = (id) => {
    StudyStorage.deleteSession(id)
    setSessions(StudyStorage.getAllSessions())
  }

  const handleLoadSession = (session) => {
    // This would trigger loading the session in CommandCenter
    setActivePage('scheduler')
    // You could dispatch an event or use context to load the session
    window.dispatchEvent(new CustomEvent('loadSession', { detail: session }))
  }

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-700/50 h-screen sticky top-0 flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50 flex-shrink-0">
        <h1 className="text-2xl font-black text-slate-100">🎓 Nudge AI</h1>
        <p className="text-xs text-slate-400 mt-1">Study Quest</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {pages.map((page) => (
          <motion.button
            key={page.id}
            onClick={() => setActivePage(page.id)}
            className={`w-full text-left p-4 rounded-xl transition-all ${
              activePage === page.id
                ? 'bg-teal-600/30 border border-teal-500/50 text-teal-300'
                : 'text-slate-400 hover:bg-slate-800/50 border border-transparent'
            }`}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <page.icon size={20} />
              <div>
                <p className="font-semibold text-sm">{page.label}</p>
                <p className="text-xs text-slate-500">{page.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </nav>

      {/* History Section */}
      <div className="border-t border-slate-700/50 p-4 space-y-3 flex-shrink-0">
        <motion.button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center gap-2 text-slate-300 hover:text-slate-100 transition font-semibold text-sm"
          whileHover={{ x: 4 }}
        >
          <History size={18} />
          Past Goals ({sessions.length})
        </motion.button>

        {showHistory && sessions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar"
          >
            {sessions.slice(-5).reverse().map((session) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 hover:border-teal-600/50 transition group"
              >
                <p className="text-xs font-semibold text-slate-300 truncate mb-2">
                  {session.topic}
                </p>
                <div className="flex gap-2 text-xs">
                  <motion.button
                    onClick={() => handleLoadSession(session)}
                    className="flex-1 bg-teal-600/50 hover:bg-teal-600 text-teal-200 rounded px-2 py-1 transition"
                    whileHover={{ scale: 1.05 }}
                  >
                    Load
                  </motion.button>
                  <motion.button
                    onClick={() => handleDeleteSession(session.id)}
                    className="flex-1 bg-red-600/50 hover:bg-red-600 text-red-200 rounded px-2 py-1 transition flex items-center justify-center gap-1"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Trash2 size={12} />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {showHistory && sessions.length === 0 && (
          <p className="text-xs text-slate-500 italic">No saved sessions yet</p>
        )}
      </div>

      {/* User Stats Footer */}
      <div className="p-4 border-t border-slate-700/50 space-y-3 flex-shrink-0">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">Current Streak</p>
          <p className="text-2xl font-black text-amber-500">{streak} 🔥</p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">Level</p>
          <p className="text-2xl font-black text-teal-400">Lv. {level}</p>
        </div>
      </div>
    </aside>
  )
}
