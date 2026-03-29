import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { BookOpen, Zap, CheckCircle, MapPin, ExternalLink, Calendar, Download, FileUp, X } from 'lucide-react'
import SmartSearchLinks from '../components/SmartSearchLinks'
import { StudyStorage, calendarExport } from '../utils/storage'

const SkeletonLoader = () => (
  <div className="space-y-4">
    {[1, 2, 3, 4, 5].map((i) => (
      <motion.div
        key={i}
        className="h-24 bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl animate-pulse"
        style={{
          backgroundSize: '200% 100%',
          animation: 'shimmer 2s infinite'
        }}
      />
    ))}
  </div>
)

export default function CommandCenter({ onPlanCreated }) {
  const [topic, setTopic] = useState('')
  const [numDays, setNumDays] = useState(5)
  const [difficulty, setDifficulty] = useState('intermediate')
  const [context, setContext] = useState('')
  const [pdfFile, setPdfFile] = useState(null)
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [missedDay, setMissedDay] = useState(false)
  const [adaptiveMode, setAdaptiveMode] = useState(false)

  const [streak, setStreak] = useState(0)
  const [xp, setXp] = useState(0)
  const [level, setLevel] = useState(1)
  const [tasksCompleted, setTasksCompleted] = useState(0)

  // Generate dynamic timeline with topic-specific phase names
  const generateTimeline = (days, topicName = topic, diff = difficulty, ctx = context) => {
    // Topic-specific phase templates
    const topicKeywords = {
      react: ['React Fundamentals', 'Components & JSX', 'State & Hooks', 'Side Effects & Lifecycle', 'Advanced Patterns', 'Production Ready'],
      javascript: ['JS Basics', 'ES6+ Features', 'Async & Promises', 'DOM & Events', 'Advanced Patterns', 'Best Practices'],
      python: ['Python Basics', 'Data Types & Functions', 'OOP Concepts', 'Libraries & Modules', 'Advanced Topics', 'Real-world Projects'],
      'machine learning': ['ML Fundamentals', 'Data Preprocessing', 'Algorithms & Models', 'Model Evaluation', 'Deep Learning', 'Production Deployment'],
      'web design': ['Design Principles', 'HTML & CSS', 'Responsive Design', 'User Experience', 'Advanced Layouts', 'Best Practices'],
      'node.js': ['Node Basics', 'Express Fundamentals', 'Middleware & Routing', 'Databases', 'Advanced Features', 'Deployment'],
      'typescript': ['TypeScript Basics', 'Types & Interfaces', 'Advanced Types', 'Generics & Decorators', 'Best Patterns', 'Production Setup'],
      'vue.js': ['Vue Fundamentals', 'Components & Props', 'State & Reactivity', 'Advanced Features', 'Performance', 'Real-world Apps']
    }

    // Find matching topic or use generic phases
    let phases = []
    const lowerTopic = topicName.toLowerCase()
    
    for (const [key, value] of Object.entries(topicKeywords)) {
      if (lowerTopic.includes(key)) {
        phases = value
        break
      }
    }

    // If no match found, generate generic phases
    if (phases.length === 0) {
      const difficultyMod = diff === 'advanced' ? 'Advanced ' : diff === 'beginner' ? 'Basic ' : ''
      phases = [
        `${topicName} Fundamentals`,
        `${topicName} Core Concepts`,
        `${topicName} Implementation`,
        `${topicName} Optimization`,
        `${topicName} Advanced Topics`,
        `${topicName} Mastery & Review`
      ]
    }

    // Adjust number of phases to match days
    const numPhases = Math.min(days, 6)
    const selectedPhases = phases.slice(0, numPhases)

    // Generate descriptions based on context
    const descriptions = {
      0: ctx ? `Master ${topicName} from your ${ctx} perspective` : `Understand the core fundamentals of ${topicName}`,
      1: ctx ? `Build practical skills with ${ctx} experience` : `Explore key concepts and mechanisms`,
      2: `Hands-on practice and real-world implementation`,
      3: ctx ? `Optimize using ${ctx} best practices` : `Optimize and refine your knowledge`,
      4: `Advanced techniques and pattern mastery`,
      5: `Review, consolidate, and prepare for real-world use`
    }

    const timeline = []
    const daysPerPhase = Math.ceil(days / numPhases)

    for (let i = 0; i < days; i++) {
      const phaseIndex = Math.floor(i / daysPerPhase) % selectedPhases.length
      const currentPhase = selectedPhases[phaseIndex]
      const dayInPhase = (i % daysPerPhase) + 1

      timeline.push({
        day: i + 1,
        title: daysPerPhase > 1 ? `${currentPhase} (Day ${dayInPhase}/${daysPerPhase})` : currentPhase,
        description: descriptions[phaseIndex] || `Learn and master this phase of ${topicName}`,
        videoQuery: `${topicName} ${currentPhase.toLowerCase()} tutorial`,
        phase: currentPhase
      })
    }

    return timeline
  }

  const [timelineData, setTimelineData] = useState(generateTimeline(5, topic, difficulty, context))

  // Update timeline when numDays, topic, difficulty, or context changes
  useEffect(() => {
    setTimelineData(generateTimeline(parseInt(numDays) || 5, topic, difficulty, context))
  }, [numDays, topic, difficulty, context])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      const newTimeline = generateTimeline(parseInt(numDays), topic, difficulty, context)
      setTimelineData(newTimeline)

      // Generate the plan with all user inputs
      const res = {
        topic,
        numDays: parseInt(numDays),
        difficulty,
        context,
        timeline: newTimeline,
        hasPdf: !!pdfFile,
        pdfName: pdfFile?.name || null,
        pdfSize: pdfFile ? `${(pdfFile.size / 1024 / 1024).toFixed(2)} MB` : null,
        timestamp: new Date().toISOString()
      }
      
      setResponse(res)
      setXp(xp + 100)
      setTasksCompleted(tasksCompleted + 1)
      
      // Save to localStorage
      StudyStorage.savePlan(topic, difficulty, res)
      
      // Notify parent component
      if (onPlanCreated) {
        onPlanCreated(res)
      }
      
      // Clear PDF after saving
      setPdfFile(null)
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to generate study plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePdfChange = (e) => {
    try {
      const file = e.target.files?.[0]
      if (!file) {
        console.log('No file selected')
        return
      }

      if (file.type !== 'application/pdf') {
        setError('Please upload a valid PDF file (.pdf)')
        setTimeout(() => setError(null), 3000)
        return
      }

      const maxSize = 10 * 1024 * 1024 // 10MB max
      if (file.size > maxSize) {
        setError('PDF file must be less than 10MB')
        setTimeout(() => setError(null), 3000)
        return
      }

      setPdfFile(file)
      console.log('PDF selected:', file.name)
    } catch (err) {
      console.error('Error handling PDF:', err)
      setError('Error reading PDF file')
      setTimeout(() => setError(null), 3000)
    }
  }

  const removePdf = () => {
    setPdfFile(null)
  }

  const handleLifeHappened = () => {
    setAdaptiveMode(true)
    setMissedDay(true)
    setStreak(0)
  }

  const generateYouTubeLink = (query) => {
    const searchQuery = `${topic} ${query}`.replace(/\s+/g, '+')
    return `https://www.youtube.com/results?search_query=${searchQuery}`
  }

  return (
    <div className="space-y-8">
      {/* Adaptive Buffer Alert */}
      {missedDay && !adaptiveMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-950/40 border border-blue-800/60 text-blue-300 px-6 py-4 rounded-xl"
        >
          <p className="font-semibold mb-2">✨ Adaptive Buffer Activated</p>
          <p className="text-sm">We adjusted your next 2 days. No need to reschedule—just focus when you're ready.</p>
        </motion.div>
      )}

      {/* Life Happened Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-morphism p-6 rounded-2xl border border-slate-700/50 bg-slate-900/60"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-100 mb-1">Missed a Day?</h3>
            <p className="text-sm text-slate-400">Let us adjust your plan automatically</p>
          </div>
          <motion.button
            onClick={handleLifeHappened}
            disabled={adaptiveMode}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              adaptiveMode
                ? 'bg-slate-700 text-slate-500'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
            whileHover={!adaptiveMode ? { scale: 1.05 } : {}}
            whileTap={!adaptiveMode ? { scale: 0.95 } : {}}
          >
            {adaptiveMode ? 'Buffer Applied ✓' : 'Life Happened'}
          </motion.button>
        </div>
      </motion.div>

      {/* Form Section */}
      <div className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60">
        <h2 className="text-2xl font-bold text-slate-100 mb-6 flex items-center gap-2">
          <BookOpen size={24} />
          Generate Study Plan
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
              <BookOpen size={16} />
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Machine Learning"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
              📅 How many days?
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={numDays}
              onChange={(e) => setNumDays(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition"
            />
            <p className="text-xs text-slate-400 mt-1">Plan will be divided into: Foundations → Deep Dive → Practice → Integration → Mastery → Revision</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
              <Zap size={16} />
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition"
            >
              <option value="easy">Easy</option>
              <option value="intermediate">Intermediate</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
              <CheckCircle size={16} />
              Context
            </label>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add specific questions or context..."
              rows="4"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition resize-none"
            />
          </div>

          {/* PDF Upload Section */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center gap-1">
              <FileUp size={16} />
              Attach PDF (Optional)
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handlePdfChange}
                className="hidden"
                id="pdf-upload"
              />
              <label
                htmlFor="pdf-upload"
                className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-600/50 rounded-xl hover:border-teal-600/50 bg-slate-800/30 cursor-pointer transition"
              >
                <FileUp size={20} className="text-slate-400" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-300">Click to upload PDF</p>
                  <p className="text-xs text-slate-500">or drag and drop</p>
                </div>
              </label>
            </div>

            {/* Selected PDF Display */}
            {pdfFile && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-center justify-between p-3 bg-teal-900/30 border border-teal-600/50 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <FileUp size={18} className="text-teal-400" />
                  <div>
                    <p className="text-sm font-semibold text-teal-300">{pdfFile.name}</p>
                    <p className="text-xs text-teal-400">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <motion.button
                  type="button"
                  onClick={removePdf}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-1 hover:bg-teal-600/30 rounded transition"
                >
                  <X size={18} className="text-teal-400" />
                </motion.button>
              </motion.div>
            )}
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-4 rounded-xl transition duration-300 disabled:opacity-50 shadow-lg shadow-teal-600/30 hover:shadow-lg hover:shadow-teal-500/40"
          >
            {loading ? '⏳ Generating...' : '✨ + 100 XP'}
          </motion.button>

          {/* Smart Search Links - shown when topic is entered */}
          {topic.trim() && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-4 border-t border-slate-700/50"
            >
              <p className="text-xs font-semibold text-slate-300 mb-3">📚 Quick Resources:</p>
              <SmartSearchLinks topic={topic} />
            </motion.div>
          )}
        </form>
      </div>

      {/* Vertical Timeline */}
      {response || loading ? (
        <div className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              <Calendar size={24} />
              {numDays}-Day Study Timeline
            </h2>
            {response && !loading && (
              <motion.button
                onClick={() => calendarExport.downloadICS(topic, new Date(), parseInt(numDays))}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-600/50 text-blue-400 rounded-lg transition text-sm font-semibold"
              >
                <Download size={16} />
                Export Calendar
              </motion.button>
            )}
          </div>

          {/* Plan Summary Info */}
          {response && !loading && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-slate-800/50 border border-slate-700/50 rounded-lg"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-slate-400 text-xs font-semibold">TOPIC</p>
                  <p className="text-slate-100 font-bold">{topic}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold">DIFFICULTY</p>
                  <p className="text-slate-100 font-bold capitalize">{difficulty}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold">DURATION</p>
                  <p className="text-slate-100 font-bold">{numDays} Days</p>
                </div>
                {response.hasPdf && (
                  <div>
                    <p className="text-slate-400 text-xs font-semibold">📎 PDF</p>
                    <p className="text-teal-400 font-bold truncate">{response.pdfName}</p>
                  </div>
                )}
              </div>
              {context && (
                <p className="text-xs text-slate-400 mt-3 italic">
                  📝 Context: {context}
                </p>
              )}
            </motion.div>
          )}

          {loading ? (
            <SkeletonLoader />
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-teal-600 to-teal-500"></div>

              {/* Timeline items */}
              <div className="space-y-6">
                {timelineData.map((item, idx) => (
                  <motion.div
                    key={item.day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative pl-24"
                  >
                    {/* Timeline dot */}
                    <motion.div
                      className={`absolute left-1 top-1 w-16 h-16 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                        adaptiveMode && item.day === 3
                          ? 'bg-amber-600/80 text-white border-2 border-amber-400 shadow-lg shadow-amber-600/50'
                          : idx < 3
                          ? 'bg-gradient-to-br from-teal-600 to-teal-500 text-white shadow-lg shadow-teal-600/50'
                          : 'bg-slate-800 text-slate-400 border-2 border-slate-600'
                      }`}
                      whileHover={{ scale: 1.1 }}
                    >
                      {idx < 3 ? '✓' : `D${item.day}`}
                    </motion.div>

                    {/* Content card */}
                    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 hover:border-teal-600/50 transition">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-slate-100 text-lg">{item.title}</h3>
                          <p className="text-sm text-slate-400 mt-1">{item.description}</p>
                        </div>
                      </div>

                      {/* Reference Video Button */}
                      {topic && (
                        <a
                          href={generateYouTubeLink(item.videoQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/50 text-red-400 rounded-lg transition text-sm font-semibold hover:no-underline"
                        >
                          <ExternalLink size={16} />
                          Reference Videos
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-950/40 border border-red-800/60 text-red-300 px-4 py-3 rounded-xl text-sm"
        >
          ⚠️ {error}
        </motion.div>
      )}

      {!response && !loading && !error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <p className="text-slate-400 text-lg">🎮 Generate a study plan to see your personalized timeline!</p>
        </motion.div>
      )}
    </div>
  )
}
