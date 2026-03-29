import { useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Video, FileText, Search, ExternalLink } from 'lucide-react'

export default function ResourceVault() {
  const [topic, setTopic] = useState('')
  const [resources, setResources] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!topic.trim()) return

    setLoading(true)
    setError(null)

    try {
      // Call backend to fetch resources
      const res = await axios.post('/api/resources', { topic })
      setResources(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch resources')
      // Mock data for demonstration
      setResources({
        topic: topic,
        videos: [
          { title: '3Blue1Brown - Linear Algebra', url: 'https://youtube.com', channel: '3Blue1Brown', views: '2.5M' },
          { title: 'MIT OpenCourseWare', url: 'https://youtube.com', channel: 'MIT', views: '1.8M' },
          { title: 'Khan Academy Complete', url: 'https://youtube.com', channel: 'Khan Academy', views: '3.2M' }
        ],
        pdfs: [
          { title: 'Introduction & Fundamentals', url: '#', pages: 45 },
          { title: 'Advanced Concepts Guide', url: '#', pages: 63 },
          { title: 'Practice Problems & Solutions', url: '#', pages: 89 }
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
        <h1 className="text-4xl font-black text-slate-100 mb-2">📚 Resource Vault</h1>
        <p className="text-slate-400">Curated videos and PDFs for deeper learning</p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <form onSubmit={handleSearch} className="glass-morphism p-6 rounded-2xl border border-slate-700/50 bg-slate-900/60">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-slate-500" size={20} />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="React, Machine Learning, Physics..."
                className="w-full pl-10 px-4 py-3 bg-slate-800 border border-slate-600/50 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-600/80 focus:ring-2 focus:ring-teal-600/30 transition"
              />
            </div>
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl transition disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search'}
            </motion.button>
          </div>
        </form>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-slate-400">
          (Showing sample resources)
        </motion.div>
      )}

      {/* Results */}
      {resources && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          {/* Videos Section */}
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-4 flex items-center gap-2">
              <Video size={24} className="text-red-500" />
              YouTube Videos ({resources.videos?.length || 0})
            </h2>
            <div className="grid gap-4">
              {resources.videos?.map((video, idx) => (
                <motion.a
                  key={idx}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-morphism p-5 rounded-xl border border-slate-700/50 bg-slate-900/60 hover:border-red-600/50 transition group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-100 group-hover:text-red-400 transition">{video.title}</h3>
                      <p className="text-sm text-slate-400 mt-1">{video.channel}</p>
                      <p className="text-xs text-slate-500 mt-2">{video.views} views</p>
                    </div>
                    <ExternalLink size={20} className="text-slate-500 group-hover:text-red-400 transition" />
                  </div>
                </motion.a>
              ))}
            </div>
          </div>

          {/* PDFs Section */}
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-4 flex items-center gap-2">
              <FileText size={24} className="text-amber-500" />
              PDF Guides ({resources.pdfs?.length || 0})
            </h2>
            <div className="grid gap-4">
              {resources.pdfs?.map((pdf, idx) => (
                <motion.a
                  key={idx}
                  href={pdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-morphism p-5 rounded-xl border border-slate-700/50 bg-slate-900/60 hover:border-amber-600/50 transition group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-100 group-hover:text-amber-400 transition">{pdf.title}</h3>
                      <p className="text-sm text-slate-400 mt-1">{pdf.pages} pages</p>
                    </div>
                    <FileText size={24} className="text-amber-500 group-hover:text-amber-400 transition" />
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {!resources && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <p className="text-slate-400 text-lg">Search for a topic to discover learning resources</p>
        </motion.div>
      )}
    </div>
  )
}
