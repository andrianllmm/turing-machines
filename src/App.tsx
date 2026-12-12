import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { type Theme, useTheme } from '@/lib/theme'
import { Overview } from '@/pages/Overview'
import { TopicPage } from '@/pages/TopicPage'
import { topicById } from '@/topics'

function Topic(props: { theme: Theme; onToggleTheme: () => void }) {
  const { topicId } = useParams()
  const topic = topicById(topicId)
  return topic ? <TopicPage key={topic.id} topic={topic} {...props} /> : <Navigate to="/" replace />
}

export default function App() {
  const { theme, toggle } = useTheme()
  return (
    <TooltipProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Overview theme={theme} onToggleTheme={toggle} />} />
          <Route path="/:topicId" element={<Topic theme={theme} onToggleTheme={toggle} />} />
        </Routes>
      </HashRouter>
      <Toaster theme={theme} position="bottom-center" />
    </TooltipProvider>
  )
}
