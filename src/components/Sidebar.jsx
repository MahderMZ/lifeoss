
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  Zap,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Habits', path: '/habits', icon: Target },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Settings', path: '/settings', icon: Settings },
]

function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <aside className="w-full shrink-0 border-b border-[#38332F] bg-black p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-5">

      {/* Brand */}
      <div className="flex items-center justify-between md:mb-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#D6AD62]/30 bg-gradient-to-br from-[#E8798F] to-[#D6AD62] p-2 text-[#170B0E] shadow-lg shadow-[#E8798F]/10">
            <Zap size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F5E9DC]">
              LifeOS
            </h1>
            <p className="text-xs text-[#A8A29E]">
              Personal Workspace
            </p>
          </div>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-[#38332F] bg-[#181818] p-2 text-[#F5E9DC] transition hover:border-[#D6AD62] hover:text-[#D6AD62] md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Navigation */}
      <div className={`${mobileOpen ? 'block' : 'hidden'} mt-6 md:mt-0 md:block`}>

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#A8A29E]">
          Workspace
        </p>

        <nav className="flex flex-col gap-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl border px-4 py-3 transition-all duration-200 ${
                    isActive
                      ? 'border-[#E8798F]/30 bg-[#E8798F]/10 text-[#E8798F] shadow-lg shadow-[#E8798F]/5'
                      : 'border-transparent text-[#A8A29E] hover:border-[#D6AD62]/20 hover:bg-[#242424] hover:text-[#F5E9DC]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        size={20}
                        className="transition-transform duration-200 group-hover:scale-110"
                      />

                      <span className="font-medium">
                        {item.name}
                      </span>
                    </span>

                    {isActive && (
                      <ChevronRight size={17} className="text-[#D6AD62]" />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Productivity message */}
        <div className="mt-10 rounded-2xl border border-[#38332F] bg-[#181818] p-4 transition hover:border-[#D6AD62]/40">

          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6AD62]/20 bg-[#D6AD62]/10 text-[#D6AD62]">
            <Zap size={19} />
          </div>

          <p className="font-semibold text-[#F5E9DC]">
            Stay productive!
          </p>

          <p className="mt-2 text-sm leading-relaxed text-[#A8A29E]">
            Small daily improvements lead to remarkable results.
          </p>

          <div className="mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62]" />
        </div>

        {/* Footer */}
        <div className="mt-8 border-t border-[#38332F] pt-4">
          <p className="text-center text-xs text-[#78716C]">
            LifeOS · Personal Productivity
          </p>
        </div>

      </div>
    </aside>
  )
}

export default Sidebar
