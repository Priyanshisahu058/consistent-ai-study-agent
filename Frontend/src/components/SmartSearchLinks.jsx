import { motion } from 'framer-motion'
import { Video, BookOpen, Code, ExternalLink } from 'lucide-react'

export default function SmartSearchLinks({ topic }) {
  if (!topic) {
    return <div className="text-slate-500 text-sm">Enter a topic to see resource links</div>
  }

  const formatQuery = (str) => str.replace(/\s+/g, '+')
  const query = formatQuery(topic)

  const resources = [
    {
      label: 'YouTube',
      icon: Video,
      color: 'text-red-500',
      bgColor: 'bg-red-950/20 hover:bg-red-950/40',
      url: `https://www.youtube.com/results?search_query=${query}+tutorial`,
      description: 'Video tutorials & explanations'
    },
    {
      label: 'GeeksForGeeks',
      icon: BookOpen,
      color: 'text-green-500',
      bgColor: 'bg-green-950/20 hover:bg-green-950/40',
      url: `https://www.google.com/search?q=site:geeksforgeeks.org+${query}`,
      description: 'Structured guides & articles'
    },
    {
      label: 'Stack Overflow',
      icon: Code,
      color: 'text-orange-500',
      bgColor: 'bg-orange-950/20 hover:bg-orange-950/40',
      url: `https://stackoverflow.com/questions/tagged/${formatQuery(topic.toLowerCase())}`,
      description: 'Q&A & solutions'
    }
  ]

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Resources</p>
      <div className="grid gap-2">
        {resources.map((resource, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${resource.bgColor} border border-slate-700/50 rounded-lg p-3 transition flex items-center gap-3 group hover:no-underline`}
            >
              <resource.icon size={18} className={`${resource.color} group-hover:scale-110 transition`} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-100 text-sm">{resource.label}</p>
                <p className="text-xs text-slate-400">{resource.description}</p>
              </div>
              <ExternalLink size={14} className="text-slate-500 group-hover:text-slate-300 transition flex-shrink-0" />
            </a>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
