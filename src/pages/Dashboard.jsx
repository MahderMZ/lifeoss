
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  CalendarDays,
  ArrowRight,
  ListTodo,
  Plus,
  BarChart3,
  Flame,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import { getTasks, getHabits, getEvents } from '../utils/storage'

function Dashboard() {
  const tasks = useMemo(() => getTasks(), [])
  const habits = useMemo(() => getHabits(), [])
  const events = useMemo(() => getEvents(), [])

  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const completedTasks = tasks.filter(task => task.completed).length
  const pendingTasks = tasks.length - completedTasks
  const activeHabits = habits.filter(habit => !habit.paused)

  const todayTasks = tasks.filter(task => task.dueDate === todayKey)
  const todayCompleted = todayTasks.filter(task => task.completed).length

  const taskProgress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const todayTaskProgress = todayTasks.length
    ? Math.round((todayCompleted / todayTasks.length) * 100)
    : 0

  const completedHabits = activeHabits.filter(habit =>
    (habit.completions || []).includes(todayKey)
  ).length

  const habitProgress = activeHabits.length
    ? Math.round((completedHabits / activeHabits.length) * 100)
    : 0

  const upcomingEvents = [...events]
    .filter(event => event.date >= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4)

  const recentTasks = [...tasks]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 5)

  let profile = {}

  try {
    profile = JSON.parse(localStorage.getItem('lifeos_profile') || '{}')
  } catch {
    profile = {}
  }

  const displayName = profile.name || 'My LifeOS'

  const quickActions = [
    {
      title: 'Add New Task',
      description: 'Organize your work',
      icon: Plus,
      path: '/tasks',
    },
    {
      title: 'Track Habits',
      description: 'Build better routines',
      icon: Flame,
      path: '/habits',
    },
    {
      title: 'View Calendar',
      description: 'Manage your schedule',
      icon: CalendarDays,
      path: '/calendar',
    },
    {
      title: 'View Analytics',
      description: 'Analyze your progress',
      icon: BarChart3,
      path: '/analytics',
    },
  ]

  return (
    <div className="space-y-8">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-xl sm:p-8">
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D6AD62]/20 bg-[#D6AD62]/10 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D6AD62]" />
            <p className="text-xs font-semibold tracking-widest text-[#D6AD62]">
              YOUR PRODUCTIVITY SPACE
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#F5E9DC] sm:text-3xl">
            Welcome back, {displayName}!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A8A29E]">
            Stay focused, manage your priorities, and make progress
            toward your goals one day at a time.
          </p>

          <Link
            to="/tasks"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-5 py-3 text-sm font-bold text-[#170B0E] shadow-lg shadow-[#E8798F]/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[#D6AD62]/20"
          >
            Manage Tasks
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[#E8798F]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-[#D6AD62]/10 blur-3xl" />
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#F5E9DC]">
            Productivity Overview
          </h2>
          <p className="mt-1 text-sm text-[#A8A29E]">
            A summary of your current progress.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={tasks.length}
            subtitle="Tasks created"
            icon={CheckCircle2}
          />

          <StatCard
            title="Completed"
            value={completedTasks}
            subtitle="Tasks completed"
            icon={TrendingUp}
          />

          <StatCard
            title="Pending"
            value={pendingTasks}
            subtitle="Tasks remaining"
            icon={Clock}
          />

          <StatCard
            title="Active Habits"
            value={activeHabits.length}
            subtitle="Habits you're tracking"
            icon={Target}
          />
        </div>
      </section>

      {/* Progress and Quick Actions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Today's Progress */}
        <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F5E9DC]">
              Today's Progress
            </h2>
            <p className="mt-1 text-sm text-[#A8A29E]">
              Keep moving toward your daily goals.
            </p>
          </div>

          <div className="space-y-7">

            {/* Overall Tasks */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[#A8A29E]">
                  Overall task completion
                </span>
                <span className="text-sm font-semibold text-[#F5E9DC]">
                  {taskProgress}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#2B2B2B]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
                  style={{ width: `${taskProgress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-[#A8A29E]">
                {completedTasks} of {tasks.length} tasks completed
              </p>
            </div>

            {/* Today's Tasks */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[#A8A29E]">
                  Today's tasks
                </span>
                <span className="text-sm font-semibold text-[#F5E9DC]">
                  {todayTaskProgress}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#2B2B2B]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
                  style={{ width: `${todayTaskProgress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-[#A8A29E]">
                {todayCompleted} of {todayTasks.length} tasks completed today
              </p>
            </div>

            {/* Habits */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[#A8A29E]">
                  Today's habit progress
                </span>
                <span className="text-sm font-semibold text-[#F5E9DC]">
                  {habitProgress}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#2B2B2B]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
                  style={{ width: `${habitProgress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-[#A8A29E]">
                {completedHabits} of {activeHabits.length} habits completed today
              </p>
            </div>

          </div>
        </section>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F5E9DC]">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-[#A8A29E]">
              Quickly access your productivity tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {quickActions.map(action => {
              const Icon = action.icon

              return (
                <Link
                  key={action.title}
                  to={action.path}
                  className="group rounded-xl border border-[#38332F] bg-black p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#D6AD62]/50 hover:bg-[#242424]"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 text-[#E8798F] transition group-hover:border-[#D6AD62]/30 group-hover:bg-[#D6AD62]/10 group-hover:text-[#D6AD62]">
                    <Icon size={21} />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#F5E9DC]">
                        {action.title}
                      </p>
                      <p className="mt-1 text-xs text-[#A8A29E]">
                        {action.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={16}
                      className="shrink-0 text-[#78716C] transition group-hover:translate-x-1 group-hover:text-[#D6AD62]"
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

      </div>

      {/* Recent Tasks */}
      <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#F5E9DC]">
              Recent Tasks
            </h2>
            <p className="mt-1 text-sm text-[#A8A29E]">
              Your latest created tasks.
            </p>
          </div>

          <Link
            to="/tasks"
            className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#E8798F] transition hover:text-[#D6AD62]"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {recentTasks.length > 0 ? (
          <div className="space-y-3">
            {recentTasks.map(task => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#38332F] bg-black p-4 transition hover:border-[#D6AD62]/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {task.completed ? (
                    <CheckCircle2 className="shrink-0 text-[#D6AD62]" />
                  ) : (
                    <ListTodo className="shrink-0 text-[#E8798F]" />
                  )}

                  <div className="min-w-0">
                    <p className={`truncate text-sm font-medium ${
                      task.completed
                        ? 'text-[#78716C] line-through'
                        : 'text-[#F5E9DC]'
                    }`}>
                      {task.title}
                    </p>

                    <p className="mt-1 text-xs text-[#A8A29E]">
                      {task.dueDate || 'No due date'}
                    </p>
                  </div>
                </div>

                <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
                  task.completed
                    ? 'border-[#D6AD62]/20 bg-[#D6AD62]/10 text-[#D6AD62]'
                    : 'border-[#E8798F]/20 bg-[#E8798F]/10 text-[#E8798F]'
                }`}>
                  {task.completed ? 'Completed' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#38332F] py-10 text-center">
            <ListTodo size={30} className="mx-auto mb-3 text-[#78716C]" />
            <p className="text-sm font-medium text-[#F5E9DC]">
              No tasks yet
            </p>
            <p className="mt-1 text-xs text-[#A8A29E]">
              Create your first task to get started.
            </p>
            <Link
              to="/tasks"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#E8798F] transition hover:text-[#D6AD62]"
            >
              <Plus size={16} />
              Add your first task
            </Link>
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#F5E9DC]">
              Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-[#A8A29E]">
              Keep track of your upcoming schedule.
            </p>
          </div>

          <Link
            to="/calendar"
            className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#E8798F] transition hover:text-[#D6AD62]"
          >
            Calendar
            <ArrowRight size={16} />
          </Link>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="space-y-3">
            {upcomingEvents.map(event => (
              <div
                key={event.id}
                className="flex items-center gap-3 rounded-xl border border-[#38332F] bg-black p-4 transition hover:border-[#D6AD62]/40"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 text-[#E8798F]">
                  <CalendarDays size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#F5E9DC]">
                    {event.title}
                  </p>

                  <p className="mt-1 text-xs text-[#A8A29E]">
                    {event.date} {event.time ? `· ${event.time}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#38332F] py-10 text-center">
            <CalendarDays size={30} className="mx-auto mb-3 text-[#78716C]" />
            <p className="text-sm font-medium text-[#F5E9DC]">
              No upcoming events
            </p>
            <p className="mt-1 text-xs text-[#A8A29E]">
              Your upcoming calendar events will appear here.
            </p>
            <Link
              to="/calendar"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#E8798F] transition hover:text-[#D6AD62]"
            >
              Open Calendar
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>

    </div>
  )
}

export default Dashboard
