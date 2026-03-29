import { useState, useEffect } from 'react'
import './App.css'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import Sidebar from './components/Sidebar'
import CommandCenter from './pages/CommandCenter'
import ResourceVault from './pages/ResourceVault'
import KnowledgeCheck from './pages/KnowledgeCheck'

function App() {
  const [activePage, setActivePage] = useState('scheduler')
  const [streak, setStreak] = useState(0)
  const [xp, setXp] = useState(0)
  const [level, setLevel] = useState(1)
  const [tasksCompleted, setTasksCompleted] = useState(0)
  const [isNewUser, setIsNewUser] = useState(true)

  // Initialize from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('user_stats')
    if (saved) {
      const stats = JSON.parse(saved)
      setStreak(stats.streak || 0)
      setXp(stats.xp || 0)
      setLevel(stats.level || 1)
      setTasksCompleted(stats.tasksCompleted || 0)
      setIsNewUser(false)
    }
  }, [])

  // Save stats to localStorage when they change
  useEffect(() => {
    localStorage.setItem('user_stats', JSON.stringify({
      streak,
      xp,
      level,
      tasksCompleted,
      lastUpdated: new Date().toISOString()
    }))
  }, [streak, xp, level, tasksCompleted])

  const handleReset = () => {
    if (window.confirm('🚨 This will reset ALL your progress including saved plans. Are you sure?')) {
      localStorage.removeItem('user_stats')
      localStorage.removeItem('study_sessions')
      setStreak(0)
      setXp(0)
      setLevel(1)
      setTasksCompleted(0)
      setIsNewUser(true)
      setActivePage('scheduler')
      window.location.reload()
    }
  }

  const calculateLevelProgress = () => {
    const xpPerLevel = 2500
    return ((xp % xpPerLevel) / xpPerLevel) * 100
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-700/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative flex h-screen">
        {/* Sidebar */}
        <Sidebar 
          activePage={activePage} 
          setActivePage={setActivePage}
          streak={streak}
          level={level}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-8 max-w-6xl">
            {/* New User Welcome */}
            {isNewUser && activePage === 'scheduler' && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-gradient-to-r from-teal-500/20 to-teal-600/20 border border-teal-500/50 rounded-xl text-teal-200"
              >
                <p className="font-bold">👋 Welcome to Nudge AI! You're starting your learning journey from Day 0.</p>
                <p className="text-sm mt-1">Create your first study plan to begin earning XP and building your knowledge!</p>
              </motion.div>
            )}

            {/* Top Stats Bar */}
            <div className="grid grid-cols-3 md:grid-cols-4 gap-4 mb-8">
              {/* Streak Counter */}
              <div className="glass-morphism p-6 rounded-2xl border border-amber-700/40 hover:border-amber-600/60 transition bg-slate-900/60">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-amber-600/80 font-semibold tracking-wider">FIRE STREAK</p>
                    <p className="text-4xl font-black text-amber-500 mt-1">{streak}</p>
                    <p className="text-xs text-amber-600/70 mt-1">days in a row</p>
                  </div>
                  <div className="text-7xl animate-bounce">🔥</div>
                </div>
              </div>

              {/* Level & XP */}
              <div className="glass-morphism p-6 rounded-2xl border border-teal-800/40 hover:border-teal-700/60 transition bg-slate-900/60">
                <p className="text-xs text-teal-600/80 font-semibold tracking-wider mb-4">LEVEL UP PROGRESS</p>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl font-black text-teal-400">Lv.{level}</span>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-teal-600 to-teal-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${calculateLevelProgress()}%` }}
                      transition={{ duration: 0.5 }}
                    ></motion.div>
                  </div>
                </div>
                <p className="text-xs text-teal-600/70">{xp % 2500} / 2500 XP</p>
              </div>

              {/* Tasks Completed */}
              <div className="glass-morphism p-6 rounded-2xl border border-rose-800/40 hover:border-rose-700/60 transition bg-slate-900/60">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-rose-600/80 font-semibold tracking-wider">COMPLETED</p>
                    <p className="text-4xl font-black text-rose-400 mt-1">{tasksCompleted}</p>
                    <p className="text-xs text-rose-600/70 mt-1">study sessions</p>
                  </div>
                  <div className="text-6xl">🎯</div>
                </div>
              </div>

              {/* Reset Button */}
              <div className="glass-morphism p-4 rounded-2xl border border-slate-700/50 hover:border-red-600/50 transition bg-slate-900/60 flex items-center justify-center">
                <motion.button
                  onClick={handleReset}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-2 text-red-400 hover:text-red-300 transition w-full"
                  title="Reset all progress"
                >
                  <RotateCcw size={24} />
                  <p className="text-xs font-semibold">Reset</p>
                </motion.button>
              </div>
            </div>

            {/* Page Content */}
            {activePage === 'scheduler' && (
              <CommandCenter 
                onPlanCreated={(data) => {
                  setXp(xp + 100)
                  setTasksCompleted(tasksCompleted + 1)
                  setIsNewUser(false)
                }}
              />
            )}
            {activePage === 'vault' && <ResourceVault />}
            {activePage === 'qa' && <KnowledgeCheck />}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
