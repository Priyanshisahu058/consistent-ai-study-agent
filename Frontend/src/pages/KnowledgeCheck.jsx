import { useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { HelpCircle, Lightbulb, CheckCircle, BookOpen } from 'lucide-react'

const SkeletonLoader = () => (
  <div className="grid grid-cols-2 gap-6">
    {[1, 2].map((col) => (
      <div key={col} className="space-y-3">
        {[1, 2, 3].map((i) => (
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
    ))}
  </div>
)

export default function KnowledgeCheck() {
  const [concept, setConcept] = useState('')
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!concept.trim()) return

    setLoading(true)
    setError(null)

    try {
      // Use a specific prompt for the 2-page format
      const prompt = `Explain "${concept}" in exactly TWO sections:

SECTION 1: CORE CONCEPT (Visual & Simple)
- Simple 2-3 sentence explanation anyone can understand
- An everyday analogy
- Why it matters in one sentence

SECTION 2: TECHNICAL IMPLEMENTATION
Then provide exactly 5 Question & Answer pairs covering:
Q1: How does it actually work?
Q2: What are the main components or steps?
Q3: What are common mistakes or edge cases?
Q4: How is this used in real-world applications?
Q5: What's the next concept to learn after this?

Format the response clearly with these sections.`

      const res = await axios.post('/api/simplify', { concept: prompt })
      setAnswer(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to simplify concept')
      // Mock response for demo
      setAnswer({
        coreConcept: 'Think of this concept like [analogy]. In simple terms: [explanation]. Why it matters: [importance]',
        technicalExplanation: 'Here\'s how it technically works: [detailed explanation with implementation details]',
        qaList: [
          { q: 'How does it actually work?', a: 'It works by [mechanism], which involves [process]. This allows [result].' },
          { q: 'What are the main components or steps?', a: '1. [Component/Step 1] - [description]\n2. [Component/Step 2] - [description]\n3. [Component/Step 3] - [description]' },
          { q: 'What are common mistakes or edge cases?', a: 'Common mistakes include [mistake 1], [mistake 2], and forgetting about [mistake 3].' },
          { q: 'How is this used in real-world applications?', a: 'Real-world applications include [use case 1], [use case 2], and [use case 3].' },
          { q: 'What\'s the next concept to learn after this?', a: 'After mastering this, you should learn about [next concept], which builds upon [current concept].' }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-black text-slate-100 mb-2">❓ Knowledge Check</h1>
        <p className="text-slate-400">Paste a difficult concept. We'll break it down in a visual & technical split view.</p>
      </motion.div>

      {/* Input Section */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <form onSubmit={handleSubmit} className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60">
          <label className="block text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <HelpCircle size={18} />
            Paste a concept or question you find confusing
          </label>
          <textarea
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="e.g., 'What's the difference between monads and applicatives in Haskell?'"
            rows="4"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition resize-none mb-4"
          />
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-4 rounded-xl transition duration-300 disabled:opacity-50 shadow-lg shadow-teal-600/30"
          >
            {loading ? '✨ Analyzing...' : '✨ Simplify & Explain'}
          </motion.button>
        </form>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-slate-400">
          (Showing sample explanation)
        </motion.div>
      )}

      {/* Split Screen Book View */}
      {loading ? (
        <SkeletonLoader />
      ) : answer ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid lg:grid-cols-2 gap-6"
        >
          {/* Left Page: Core Concept */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
              <Lightbulb size={28} className="text-amber-500" />
              <h2 className="text-3xl font-black text-slate-100">Visual</h2>
            </div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-lg font-bold text-amber-400 mb-3">Core Concept</h3>
                <div className="bg-slate-800/50 rounded-lg p-6 border border-amber-600/30">
                  <p className="text-slate-300 leading-relaxed text-lg">
                    {answer.coreConcept || 'Loading concept...'}
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-amber-600/10 to-amber-500/5 border border-amber-600/30 rounded-lg p-5 text-center"
              >
                <p className="text-amber-300 font-semibold text-sm">💡 Key Insight</p>
                <p className="text-slate-300 mt-2 text-sm leading-relaxed">
                  Focus on understanding the big picture first, then dive into implementation details.
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Page: Technical Q&A */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-morphism p-8 rounded-2xl border border-slate-700/50 bg-slate-900/60 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
              <CheckCircle size={28} className="text-rose-500" />
              <h2 className="text-3xl font-black text-slate-100">Technical</h2>
            </div>

            {answer.qaList && (
              <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                {answer.qaList.map((qa, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + idx * 0.05 }}
                    className="border border-rose-700/40 rounded-lg overflow-hidden hover:border-rose-600/60 transition"
                  >
                    {/* Question */}
                    <div className="bg-rose-950/30 p-4 border-b border-rose-700/40">
                      <p className="font-semibold text-rose-300 flex items-start gap-2">
                        <span className="text-lg font-black">Q{idx + 1}</span>
                        <span>{qa.q}</span>
                      </p>
                    </div>

                    {/* Answer */}
                    <div className="p-4 bg-slate-800/30">
                      <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                        {qa.a}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <BookOpen size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg">Paste a concept to see the split-view explanation</p>
        </motion.div>
      )}
    </div>
  )
}
