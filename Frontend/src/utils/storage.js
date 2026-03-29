// LocalStorage management for study sessions
export const StudyStorage = {
  // Save a new study session
  savePlan: (topic, difficulty, response) => {
    const sessions = StudyStorage.getAllSessions()
    const newSession = {
      id: Date.now(),
      topic,
      difficulty,
      response,
      createdAt: new Date().toISOString(),
      status: 'active'
    }
    sessions.push(newSession)
    localStorage.setItem('study_sessions', JSON.stringify(sessions))
    return newSession
  },

  // Get all saved sessions
  getAllSessions: () => {
    const stored = localStorage.getItem('study_sessions')
    return stored ? JSON.parse(stored) : []
  },

  // Get a specific session by ID
  getSession: (id) => {
    const sessions = StudyStorage.getAllSessions()
    return sessions.find(s => s.id === id)
  },

  // Delete a session
  deleteSession: (id) => {
    const sessions = StudyStorage.getAllSessions()
    const filtered = sessions.filter(s => s.id !== id)
    localStorage.setItem('study_sessions', JSON.stringify(filtered))
  },

  // Clear all sessions
  clearAll: () => {
    localStorage.removeItem('study_sessions')
  }
}

// ICS Calendar file generator
export const calendarExport = {
  generateICS: (topic, startDate, days = 5) => {
    const events = []
    const start = new Date(startDate)

    const dayTitles = ['Foundations', 'Deep Dive', 'Practice', 'Integration', 'Mastery']
    const descriptions = [
      'Learn core concepts and definitions',
      'Understand the mechanics and inner workings',
      'Apply knowledge through hands-on practice',
      'Integrate with real-world applications',
      'Master advanced patterns and techniques'
    ]

    for (let i = 0; i < days; i++) {
      const eventDate = new Date(start)
      eventDate.setDate(eventDate.getDate() + i)

      const eventStart = new Date(eventDate.setHours(9, 0, 0, 0))
      const eventEnd = new Date(eventDate.setHours(10, 30, 0, 0))

      const icsEvent = {
        title: `${topic} - ${dayTitles[i] || 'Study Session'}`,
        description: descriptions[i] || 'Study session',
        startTime: formatICSDateTime(eventStart),
        endTime: formatICSDateTime(eventEnd)
      }

      events.push(icsEvent)
    }

    // Generate ICS format
    let ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Nudge AI//Study Quest//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${topic} Study Plan
X-WR-TIMEZONE:UTC
`

    events.forEach(event => {
      ics += `BEGIN:VEVENT
SUMMARY:${event.title}
DESCRIPTION:${event.description}
DTSTART:${event.startTime}
DTEND:${event.endTime}
UID:${Date.now()}-${Math.random()}@nudge-ai
DTSTAMP:${formatICSDateTime(new Date())}
CREATED:${formatICSDateTime(new Date())}
LAST-MODIFIED:${formatICSDateTime(new Date())}
LOCATION:Online
STATUS:CONFIRMED
END:VEVENT
`
    })

    ics += 'END:VCALENDAR'
    return ics
  },

  // Download ICS file
  downloadICS: (topic, startDate, days = 5) => {
    const icsContent = calendarExport.generateICS(topic, startDate, days)
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.setAttribute('href', URL.createObjectURL(blob))
    link.setAttribute('download', `${topic}-study-plan.ics`)
    link.click()
  }
}

// Helper function to format date for ICS
const formatICSDateTime = (date) => {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  const hours = String(date.getUTCHours()).padStart(2, '0')
  const minutes = String(date.getUTCMinutes()).padStart(2, '0')
  const seconds = String(date.getUTCSeconds()).padStart(2, '0')
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`
}
