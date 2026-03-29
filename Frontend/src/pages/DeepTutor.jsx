import { useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { BookOpen, ChevronLeft, Eye, Download } from 'lucide-react'

const SkeletonLoader = () => (
  <div className="space-y-6">
    {[1, 2, 3].map((i) => (
      <motion.div
        key={i}
        className="h-32 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg animate-pulse"
        style={{
          backgroundSize: '200% 100%',
          animation: 'shimmer 2s infinite'
        }}
      />
    ))}
  </div>
)

export default function DeepTutor({ topic, onBack }) {
  const [explanation, setExplanation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [readMode, setReadMode] = useState(false)

  const generateDeepExplanation = async () => {
    setLoading(true)
    setError(null)

    try {
      // Use Feynman Technique prompt
      const feynmanPrompt = `Explain "${topic}" using the Feynman Technique. Structure your response in TWO parts:

PAGE 1: SIMPLE EXPLANATION
- A high-level analogy comparing it to something everyone knows
- The core idea in 2-3 simple sentences
- Why it matters in one sentence

PAGE 2: SOLVED EXAMPLE & INTERVIEW Q&A
- A concrete numerical example or real-world scenario fully worked through
- Then 3 interview-style Q&As:
  Q1: What are the main advantages of [topic]?
  Q2: What are common pitfalls or misconceptions?
  Q3: How would you explain this to someone with no background?

Make it clear, structured, and aimed at someone preparing for an interview or deep learning.`

      const res = await axios.post('/api/simplify', { concept: feynmanPrompt })
      setExplanation(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate explanation')
      // Mock response
      setExplanation({
        simple: `Think of "${topic}" like a simple analogy. At its core, it's about [basic concept]. This matters because [importance].`,
        example: `Real-world example: [Concrete scenario with step-by-step walkthrough]`,
        qa: [
          { q: 'What are the main advantages of this?', a: '[Answer highlighting key benefits]' },
          { q: 'What are common pitfalls or misconceptions?', a: '[Answer warning about mistakes]' },
          { q: 'How would you explain this to someone with no background?', a: '[Answer with ELI5 approach]' }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  // Read Mode (clean, distraction-free)
  if (readMode && explanation) {
    return (
      <div className="min-h-screen bg-white text-slate-900 p-12">
        {/* Progress bar */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-teal-600"></div>

        {/* Header */}
        <motion.button
          onClick={() => setReadMode(false)}
          className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-8 font-semibold"
        >
          <ChevronLeft size={20} />
          Back to Editor
        </motion.button>

        {/* Content */}
        <div className="max-w-3xl mx-auto space-y-12">
          {/* Title */}
          <div>
            <h1 className="text-5xl font-black text-slate-900 mb-2">{topic}</h1>
            <p className="text-xl text-slate-600">A Deep Dive Using the Feynman Technique</p>
          </div>

          {/* Page 1: Simple Explanation */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-12 border-b-2 border-slate-200"
          >
            <h2 className="text-3xl font-bold text-slate-900">Page 1: Simple Explanation</h2>
            <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-line">
              {explanation.simple}
            </p>
          </motion.section>

          {/* Page 2: Solved Example */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6 pb-12 border-b-2 border-slate-200"
          >
            <h2 className="text-3xl font-bold text-slate-900">Page 2: Concrete Example</h2>
            <div className="bg-slate-100 p-8 rounded-lg border-l-4 border-teal-500">
              <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-line">
                {explanation.example}
              </p>
            </div>
          </motion.section>

          {/* Interview Q&A */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <h2 className="text-3xl font-bold text-slate-900">Interview Prep Q&A</h2>
            {explanation.qa?.map((qa, idx) => (
              <div key={idx} className="space-y-3">
                <p className="text-xl font-bold text-teal-600">Q{idx + 1}: {qa.q}</p>
                <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-line">
                  {qa.a}
                </p>
              </div>
            ))}
          </motion.section>

          {/* Footer */}
          <div className="text-center py-12 border-t-2 border-slate-200">
            <p className="text-sm text-slate-600">
              Generated on {new Date().toLocaleDateString()} | Nudge AI Study Quest
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Editor Mode
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 flex items-center gap-2">
            <BookOpen size={28} />
            Deep Tutor: {topic}
          </h2>
          <p className="text-slate-400 mt-1">Feynman Technique explained</p>
        </div>
        {onBack && (
          <motion.button
            onClick={onBack}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg transition"
          >
            <ChevronLeft size={20} />
          </motion.button>
        )}
      </div>

      {/* Generate Button */}
      {!explanation && !loading && (
        <motion.button
          onClick={generateDeepExplanation}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-4 px-6 rounded-xl transition shadow-lg shadow-teal-600/30"
        >
          📖 Generate Deep Explanation
        </motion.button>
      )}

      {/* Loading */}
      {loading && <SkeletonLoader />}

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-950/40 border border-red-800/60 text-red-300 px-6 py-4 rounded-xl text-sm"
        >
          ⚠️ {error} (showing sample content)
        </motion.div>
      )}

      {/* Results */}
      {explanation && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Control Buttons */}
          <div className="flex gap-3">
            <motion.button
              onClick={() => setReadMode(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition"
            >
              <Eye size={18} />
              Read Mode
            </motion.button>
            <motion.button
              onClick={() => {
                const text = `${topic}\n\n${explanation.simple}\n\n${explanation.example}\n\n${explanation.qa?.map(qa => `Q: ${qa.q}\nA: ${qa.a}`).join('\n\n')}`
                const blob = new Blob([text], { type: 'text/plain' })
                const link = document.createElement('a')
                link.href = URL.createObjectURL(blob)
                link.download = `${topic}-deep-dive.txt`
                link.click()
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg transition"
            >
              <Download size={18} />
              Export
            </motion.button>
          </div>

          {/* Simple Explanation */}
          <div className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60">
            <h3 className="text-2xl font-bold text-teal-400 mb-4">Simple Explanation</h3>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">
              {explanation.simple}
            </p>
          </div>

          {/* Example */}
          <div className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60">
            <h3 className="text-2xl font-bold text-amber-400 mb-4">Concrete Example</h3>
            <div className="bg-slate-800/50 p-6 rounded-lg border-l-4 border-amber-500 text-slate-300 whitespace-pre-line leading-relaxed">
              {explanation.example}
            </div>
          </div>

          {/* Q&A */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-rose-400">Interview Q&A</h3>
            {explanation.qa?.map((qa, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-morphism p-6 rounded-xl border border-slate-700/50 bg-slate-900/60"
              >
                <p className="font-bold text-rose-400 mb-3">Q{idx + 1}: {qa.q}</p>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                  {qa.a}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
