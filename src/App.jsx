
import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

// Lazy-loaded pages
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Tasks = lazy(() => import('./pages/Tasks'))
const Habits = lazy(() => import('./pages/Habits'))
const Calendar = lazy(() => import('./pages/Calendar'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Settings = lazy(() => import('./pages/Settings'))

// Loading screen
function LoadingScreen() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#38332F] border-t-[#E8798F]" />

      <p className="text-sm font-medium text-[#A8A29E]">
        Loading LifeOS...
      </p>
    </div>
  )
}

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('lifeos_theme') || 'dark'

    document.documentElement.classList.toggle(
      'light',
      savedTheme === 'light'
    )
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black text-white md:flex">

        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header />

          <main className="flex-1 p-6">
            <Suspense fallback={<LoadingScreen />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/habits" element={<Habits />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>

      </div>
    </BrowserRouter>
  )
}

export default App
