
import { useEffect, useState } from 'react'
import {
  Sun,
  Moon,
  Download,
  RotateCcw,
  Save,
  User,
  Palette,
  Database,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react'

import {
  getTasks,
  getHabits,
  getEvents,
} from '../utils/storage'

const PROFILE_KEY = 'lifeos_profile'
const THEME_KEY = 'lifeos_theme'

function Settings() {
  const [name, setName] = useState(() => {
    try {
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY))
      return profile?.name || 'My LifeOS'
    } catch {
      return 'My LifeOS'
    }
  })

  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || 'dark'
  )

  const [message, setMessage] = useState('')

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  function saveProfile() {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({ name: name.trim() || 'My LifeOS' })
    )

    setMessage('Profile settings saved successfully!')
  }

  function exportData() {
    const backup = {
      application: 'LifeOS',
      exportedAt: new Date().toISOString(),
      profile: JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}'),
      theme: localStorage.getItem(THEME_KEY) || 'dark',
      tasks: getTasks(),
      habits: getHabits(),
      events: getEvents(),
    }

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `lifeos-backup-${new Date().toISOString().slice(0, 10)}.json`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)

    setMessage('Your LifeOS backup has been downloaded!')
  }

  function resetData() {
    const confirmed = window.confirm(
      'Are you sure you want to reset all tasks, habits, and calendar events? This action cannot be undone. Export a backup first if you want to keep your data.'
    )

    if (!confirmed) return

    localStorage.removeItem('lifeos_tasks')
    localStorage.removeItem('lifeos_habits')
    localStorage.removeItem('lifeos_events')

    window.location.reload()
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#D6AD62]">
          <Palette size={16} />
          <span>PERSONALIZE YOUR WORKSPACE</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#F5E9DC]">
          Settings
        </h1>

        <p className="mt-2 text-sm text-[#A8A29E]">
          Customize your LifeOS experience and manage your data.
        </p>
      </div>

      {/* Success message */}
      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-[#D6AD62]/30 bg-[#D6AD62]/10 p-4 text-sm text-[#D6AD62]">
          <CheckCircle2 size={19} className="shrink-0" />
          {message}
        </div>
      )}

      {/* Profile */}
      <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 p-3 text-[#E8798F]">
            <User size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-[#F5E9DC]">
              Profile Preferences
            </h2>
            <p className="text-sm text-[#A8A29E]">
              Customize your personal information.
            </p>
          </div>
        </div>

        <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
          Display Name
        </label>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-[#F5E9DC] outline-none placeholder:text-[#78716C] transition focus:border-[#D6AD62] focus:ring-2 focus:ring-[#D6AD62]/10"
        />

        <button
          onClick={saveProfile}
          className="mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-5 py-3 font-semibold text-[#170B0E] shadow-lg shadow-[#E8798F]/10 transition-all hover:-translate-y-0.5 hover:shadow-[#D6AD62]/20"
        >
          <Save size={18} />
          Save Profile
        </button>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl border border-[#D6AD62]/20 bg-[#D6AD62]/10 p-3 text-[#D6AD62]">
            <Palette size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-[#F5E9DC]">
              Appearance
            </h2>
            <p className="text-sm text-[#A8A29E]">
              Choose your preferred application theme.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          {/* Dark mode */}
          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 rounded-xl border p-5 text-left transition-all duration-200 hover:border-[#D6AD62]/50 ${
              theme === 'dark'
                ? 'border-[#E8798F]/50 bg-[#E8798F]/10'
                : 'border-[#38332F] bg-black hover:bg-[#242424]'
            }`}
          >
            <div className="rounded-xl bg-[#242424] p-3 text-[#E8798F]">
              <Moon size={23} />
            </div>

            <div>
              <p className="font-semibold text-[#F5E9DC]">Dark Mode</p>
              <p className="text-xs text-[#A8A29E]">
                Pure black appearance
              </p>
            </div>

            {theme === 'dark' && (
              <CheckCircle2 size={19} className="ml-auto text-[#D6AD62]" />
            )}
          </button>

          {/* Light mode */}
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 rounded-xl border p-5 text-left transition-all duration-200 hover:border-[#D6AD62]/50 ${
              theme === 'light'
                ? 'border-[#D6AD62]/50 bg-[#D6AD62]/10'
                : 'border-[#38332F] bg-black hover:bg-[#242424]'
            }`}
          >
            <div className="rounded-xl bg-[#242424] p-3 text-[#D6AD62]">
              <Sun size={23} />
            </div>

            <div>
              <p className="font-semibold text-[#F5E9DC]">Light Mode</p>
              <p className="text-xs text-[#A8A29E]">
                Light appearance
              </p>
            </div>

            {theme === 'light' && (
              <CheckCircle2 size={19} className="ml-auto text-[#D6AD62]" />
            )}
          </button>
        </div>
      </section>

      {/* Data management */}
      <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl border border-[#D6AD62]/20 bg-[#D6AD62]/10 p-3 text-[#D6AD62]">
            <Database size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-[#F5E9DC]">
              Data Management
            </h2>
            <p className="text-sm text-[#A8A29E]">
              Back up or reset your productivity information.
            </p>
          </div>
        </div>

        <div className="space-y-4">

          {/* Export */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#38332F] bg-black p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-[#F5E9DC]">
                Export Your Data
              </p>
              <p className="mt-1 text-sm text-[#A8A29E]">
                Download tasks, habits, events, and profile as JSON.
              </p>
            </div>

            <button
              onClick={exportData}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-4 py-3 font-semibold text-[#170B0E] transition-all hover:-translate-y-0.5"
            >
              <Download size={18} />
              Export JSON
            </button>
          </div>

          {/* Reset */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8798F]/25 bg-[#E8798F]/5 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert size={21} className="mt-1 shrink-0 text-[#E8798F]" />

              <div>
                <p className="font-semibold text-[#E8798F]">
                  Reset Productivity Data
                </p>
                <p className="mt-1 text-sm text-[#A8A29E]">
                  Permanently delete all tasks, habits, and calendar events.
                </p>
              </div>
            </div>

            <button
              onClick={resetData}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E8798F]/30 bg-[#E8798F]/10 px-4 py-3 font-semibold text-[#E8798F] transition-all hover:border-[#E8798F] hover:bg-[#E8798F]/20"
            >
              <RotateCcw size={18} />
              Reset Data
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <p className="border-t border-[#38332F] pt-5 text-center text-xs text-[#78716C]">
        LifeOS · Personal Productivity Management System
      </p>
    </div>
  )
}

export default Settings
