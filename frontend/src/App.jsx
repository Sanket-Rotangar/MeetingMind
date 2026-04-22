import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import AppLayout from './componts/AppLayout'
import { MeetingProvider } from './componts/MeetingDataContext'
import TargetCursor from './componts/TargetCursor'
import { ThemeProvider } from './ThemeContext'
import ExportsPage from './pages/ExportsPage'
import LandingPage from './pages/LandingPage'
import NotFoundPage from './pages/NotFoundPage'
import SharedMeetingPage from './pages/SharedMeetingPage'
import SummaryPage from './pages/SummaryPage'
import WorkspacePage from './pages/WorkspacePage'

function App() {
  return (
    <ThemeProvider>
      <MeetingProvider>
        <BrowserRouter>
          <TargetCursor
            targetSelector=".cursor-target"
            spinDuration={2.5}
            hoverDuration={0.2}
            parallaxOn={true}
          />
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/workspace" element={<WorkspacePage />} />
              <Route path="/summary" element={<SummaryPage />} />
              <Route path="/exports" element={<ExportsPage />} />
              <Route path="/share/:shareToken" element={<SharedMeetingPage />} />
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MeetingProvider>
    </ThemeProvider>
  )
}

export default App
