
import { useState } from 'react'
import {
  Search,
  UserCircle,
  X,
  Settings,
  Sparkles,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

function Header() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  let profile = {}

  try {
    profile = JSON.parse(localStorage.getItem('lifeos_profile') || '{}')
  } catch {
    profile = {}
  }

  const displayName = profile.name || 'My LifeOS'

  function handleSearch(e) {
    e.preventDefault()

    const query = search.trim()
    if (!query) return

    navigate(`/tasks?search=${encodeURIComponent(query)}`)
  }

  return (
    <header className="relative flex flex-col justify-between gap-5 border-b border-[#38332F] bg-black px-5 py-5 sm:px-7 lg:flex-row lg:items-center">

      {/* Subtle decorative accent */}
      <div className="absolute bottom-0 left-0 h-px w-32 bg-gradient-to-r from-[#E8798F] to-transparent" />

      {/* Welcome section */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <Sparkles size={15} className="text-[#D6AD62]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A8A29E]">
            Your personal workspace
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-[#F5E9DC] sm:text-2xl">
            Welcome, {displayName}
          </h2>
          <span className="text-xl">👋</span>
        </div>

        <p className="mt-1 text-sm text-[#A8A29E]">
          {today}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="group flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#38332F] bg-[#181818] px-3.5 py-2.5 transition-all duration-200 focus-within:border-[#D6AD62] focus-within:bg-[#242424] sm:flex-none"
        >
          <Search
            size={18}
            className="shrink-0 text-[#A8A29E] transition group-focus-within:text-[#D6AD62]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="min-w-0 bg-transparent text-sm text-[#F5E9DC] outline-none placeholder:text-[#78716C] sm:w-36"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-[#A8A29E] transition hover:text-[#E8798F]"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </form>

        {/* Settings */}
        <Link
          to="/settings"
          className="rounded-xl border border-[#38332F] bg-[#181818] p-2.5 text-[#A8A29E] transition-all duration-200 hover:border-[#D6AD62]/50 hover:bg-[#242424] hover:text-[#D6AD62]"
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={20} />
        </Link>

        {/* Profile */}
        <Link
          to="/settings"
          className="group flex items-center justify-center rounded-xl border border-[#38332F] bg-[#181818] p-2 transition-all duration-200 hover:border-[#E8798F]/50 hover:bg-[#E8798F]/10"
          aria-label="Profile settings"
          title="Profile"
        >
          <UserCircle
            size={23}
            className="text-[#E8798F] transition group-hover:text-[#D6AD62]"
          />
        </Link>

      </div>
    </header>
  )
}

export default Header
