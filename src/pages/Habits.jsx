
import { useEffect, useMemo, useState } from 'react'
import {
  Plus, X, Pencil, Trash2, Flame, Target, CheckCircle2,
  Circle, TrendingUp, Pause, Play, Activity,
} from 'lucide-react'

import { getHabits, saveHabits } from '../utils/storage'

const emptyForm = {
  name: '',
  description: '',
  frequency: 'Daily',
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  color: 'rose',
  category: 'Personal',
}

const colors = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-[#E8798F]',
  amber: 'bg-[#D6AD62]',
  cyan: 'bg-cyan-500',
  violet: 'bg-violet-500',
}

const colorOptions = Object.keys(colors)

const dayOptions = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

const categories = ['Health', 'Study', 'Fitness', 'Work', 'Personal']

function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getScheduleDays(habit) {
  if (Array.isArray(habit.scheduleDays)) return habit.scheduleDays
  if (habit.frequency === 'Weekdays') return [1, 2, 3, 4, 5]
  if (habit.frequency === 'Weekends') return [0, 6]
  return [0, 1, 2, 3, 4, 5, 6]
}

function isScheduled(habit, date) {
  return getScheduleDays(habit).includes(date.getDay())
}

function getStreak(habit) {
  if (habit.paused) return 0

  const completions = new Set(habit.completions || [])
  const current = new Date()
  current.setHours(0, 0, 0, 0)

  let streak = 0
  let checkedFirstScheduledDay = false

  for (let i = 0; i < 3650; i++) {
    const date = new Date(current)
    date.setDate(current.getDate() - i)

    if (!isScheduled(habit, date)) continue

    const key = getDateKey(date)

    if (!checkedFirstScheduledDay) {
      checkedFirstScheduledDay = true
      if (key === getDateKey() && !completions.has(key)) continue
    }

    if (completions.has(key)) streak++
    else break
  }

  return streak
}

function getDaysInMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

function Habits() {
  const [habits, setHabits] = useState(getHabits)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const today = getDateKey()
  const now = new Date()

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  const activeHabits = habits.filter(habit => !habit.paused)

  const completedToday = activeHabits.filter(habit =>
    habit.completions?.includes(today)
  ).length

  const scheduledToday = activeHabits.filter(habit =>
    isScheduled(habit, now)
  ).length

  const completionRate = scheduledToday
    ? Math.round((completedToday / scheduledToday) * 100)
    : 0

  const bestStreak = Math.max(0, ...habits.map(habit => getStreak(habit)))

  const monthDays = useMemo(() => {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const totalDays = getDaysInMonth(now)

    return {
      offset: firstDay.getDay(),
      days: Array.from({ length: totalDays }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth(), index + 1)
        return { date, key: getDateKey(date), number: index + 1 }
      }),
    }
  }, [])

  const weeklyStats = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - (6 - index))

      const scheduled = activeHabits.filter(habit => isScheduled(habit, date))
      const completed = scheduled.filter(habit =>
        habit.completions?.includes(getDateKey(date))
      )

      return {
        key: getDateKey(date),
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        scheduled: scheduled.length,
        completed: completed.length,
      }
    })

    const completed = days.reduce((sum, day) => sum + day.completed, 0)
    const scheduled = days.reduce((sum, day) => sum + day.scheduled, 0)

    return {
      days,
      completed,
      rate: scheduled ? Math.round((completed / scheduled) * 100) : 0,
    }
  }, [habits])

  const monthlyStats = useMemo(() => {
    let scheduled = 0
    let completed = 0

    for (const day of monthDays.days) {
      if (day.key > today) continue

      activeHabits.forEach(habit => {
        if (isScheduled(habit, day.date)) {
          scheduled++
          if (habit.completions?.includes(day.key)) completed++
        }
      })
    }

    return {
      completed,
      rate: scheduled ? Math.round((completed / scheduled) * 100) : 0,
    }
  }, [habits])

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => {
      if (name === 'frequency') {
        let scheduleDays = previous.scheduleDays

        if (value === 'Daily') scheduleDays = [0, 1, 2, 3, 4, 5, 6]
        if (value === 'Weekdays') scheduleDays = [1, 2, 3, 4, 5]
        if (value === 'Weekends') scheduleDays = [0, 6]

        return { ...previous, frequency: value, scheduleDays }
      }

      return { ...previous, [name]: value }
    })
  }

  function toggleScheduleDay(day) {
    setForm(previous => {
      const exists = previous.scheduleDays.includes(day)

      return {
        ...previous,
        frequency: 'Custom',
        scheduleDays: exists
          ? previous.scheduleDays.filter(item => item !== day)
          : [...previous.scheduleDays, day].sort(),
      }
    })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim()) return

    if (form.scheduleDays.length === 0) {
      window.alert('Please select at least one scheduled day.')
      return
    }

    const habitData = {
      ...form,
      name: form.name.trim(),
      scheduleDays: [...form.scheduleDays],
    }

    if (editingId) {
      setHabits(previous => previous.map(habit =>
        habit.id === editingId ? { ...habit, ...habitData } : habit
      ))
    } else {
      setHabits(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          ...habitData,
          completions: [],
          paused: false,
          createdAt: new Date().toISOString(),
        },
      ])
    }

    resetForm()
  }

  function editHabit(habit) {
    const scheduleDays = getScheduleDays(habit)
    let frequency = habit.frequency || 'Daily'

    if (!['Daily', 'Weekdays', 'Weekends'].includes(frequency)) {
      frequency = 'Custom'
    }

    if (frequency === 'Daily' && scheduleDays.length !== 7) {
      frequency = 'Custom'
    }

    setForm({
      name: habit.name,
      description: habit.description || '',
      frequency,
      scheduleDays,
      color: habit.color || 'rose',
      category: habit.category || 'Personal',
    })

    setEditingId(habit.id)
    setShowForm(true)
  }

  function toggleHabit(id) {
    setHabits(previous => previous.map(habit => {
      if (habit.id !== id || habit.paused) return habit

      if (!isScheduled(habit, new Date())) {
        window.alert('This habit is not scheduled for today.')
        return habit
      }

      const completions = habit.completions || []
      const alreadyCompleted = completions.includes(today)

      return {
        ...habit,
        completions: alreadyCompleted
          ? completions.filter(date => date !== today)
          : [...completions, today],
      }
    }))
  }

  function togglePause(id) {
    setHabits(previous => previous.map(habit =>
      habit.id === id ? { ...habit, paused: !habit.paused } : habit
    ))
  }

  function deleteHabit(id) {
    if (!window.confirm('Delete this habit and its history?')) return

    setHabits(previous => previous.filter(habit => habit.id !== id))
    if (editingId === id) resetForm()
  }

  function getDayCompletionCount(dayKey) {
    return activeHabits.filter(habit =>
      habit.completions?.includes(dayKey)
    ).length
  }

  function getDayIntensity(dayKey) {
    const count = getDayCompletionCount(dayKey)
    if (!count) return 'bg-[#242424]'
    if (count === 1) return 'bg-[#7C3D4B]'
    if (count <= 3) return 'bg-[#B85F75]'
    return 'bg-[#E8798F]'
  }

  const card = 'rounded-2xl border border-[#38332F] bg-[#181818] p-6 shadow-lg'
  const muted = 'text-[#A8A29E]'
  const heading = 'text-[#F5E9DC]'
  const field = 'w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-[#F5E9DC] outline-none transition focus:border-[#D6AD62]'
  const primaryButton = 'rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-6 py-3 font-semibold text-[#170B0E] shadow-lg shadow-[#E8798F]/10 transition hover:-translate-y-0.5 hover:brightness-110'
  const secondaryButton = 'rounded-xl border border-[#38332F] bg-[#242424] px-6 py-3 text-[#F5E9DC] transition hover:border-[#D6AD62]/50 hover:bg-[#303030]'

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight ${heading}`}>Habit Tracker</h1>
          <p className={`mt-2 ${muted}`}>Build better routines, one day at a time.</p>
        </div>

        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className={primaryButton}
        >
          <Plus size={20} className="mr-2 inline" />
          Add Habit
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: 'Total Habits', value: habits.length, subtitle: `${activeHabits.length} active`, icon: Target, accent: 'text-[#E8798F]' },
          { title: 'Completed Today', value: `${completedToday}/${scheduledToday}`, subtitle: "Today's scheduled habits", icon: CheckCircle2, accent: 'text-[#D6AD62]' },
          { title: 'Best Current Streak', value: `${bestStreak} days`, subtitle: 'Keep your momentum going', icon: Flame, accent: 'text-[#E8798F]' },
          { title: 'Weekly Completions', value: weeklyStats.completed, subtitle: `${weeklyStats.rate}% weekly success`, icon: TrendingUp, accent: 'text-[#D6AD62]' },
        ].map(item => {
          const Icon = item.icon
          return (
            <div key={item.title} className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50 hover:bg-[#242424]">
              <Icon className={`mb-3 ${item.accent}`} size={24} />
              <p className={`text-sm ${muted}`}>{item.title}</p>
              <h2 className={`mt-2 text-3xl font-bold ${heading}`}>{item.value}</h2>
              <p className={`mt-1 text-xs ${muted}`}>{item.subtitle}</p>
            </div>
          )
        })}
      </div>

      {/* Progress */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[
          { title: "Today's Progress", description: 'Habits scheduled for today', rate: completionRate, detail: `${completedToday} of ${scheduledToday} scheduled habits completed` },
          { title: 'Monthly Progress', description: 'Scheduled habit completion this month', rate: monthlyStats.rate, detail: `${monthlyStats.completed} completed scheduled check-ins` },
        ].map(item => (
          <section key={item.title} className={card}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className={`font-semibold ${heading}`}>{item.title}</h2>
                <p className={`mt-1 text-sm ${muted}`}>{item.description}</p>
              </div>
              <span className="text-xl font-bold text-[#E8798F]">{item.rate}%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-[#303030]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
                style={{ width: `${item.rate}%` }}
              />
            </div>

            <p className={`mt-3 text-sm ${muted}`}>{item.detail}</p>
          </section>
        ))}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <section className="rounded-2xl border border-[#E8798F]/30 bg-[#181818] p-6 shadow-xl shadow-black/30">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className={`text-xl font-semibold ${heading}`}>
                {editingId ? 'Edit Habit' : 'Create New Habit'}
              </h2>
              <p className={`mt-1 text-sm ${muted}`}>Set up a routine you want to build.</p>
            </div>
            <button onClick={resetForm} className={`rounded-lg p-2 ${muted} transition hover:bg-[#303030] hover:text-[#E8798F]`}>
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`mb-2 block text-sm ${heading}`}>Habit Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Example: Read 20 pages" required className={field} />
            </div>

            <div>
              <label className={`mb-2 block text-sm ${heading}`}>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows="2" placeholder="Why is this habit important?" className={`${field} resize-none`} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={`mb-2 block text-sm ${heading}`}>Frequency</label>
                <select name="frequency" value={form.frequency} onChange={handleChange} className={field}>
                  <option>Daily</option>
                  <option>Weekdays</option>
                  <option>Weekends</option>
                  <option>Custom</option>
                </select>
              </div>

              <div>
                <label className={`mb-2 block text-sm ${heading}`}>Category</label>
                <select name="category" value={form.category} onChange={handleChange} className={field}>
                  {categories.map(category => <option key={category}>{category}</option>)}
                </select>
              </div>
            </div>

            {form.frequency === 'Custom' && (
              <div>
                <label className={`mb-3 block text-sm ${heading}`}>Select scheduled days</label>
                <div className="flex flex-wrap gap-2">
                  {dayOptions.map(day => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleScheduleDay(day.value)}
                      className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                        form.scheduleDays.includes(day.value)
                          ? 'bg-[#E8798F] text-[#170B0E]'
                          : 'border border-[#38332F] bg-[#242424] text-[#A8A29E] hover:border-[#D6AD62] hover:text-[#F5E9DC]'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className={`mb-3 block text-sm ${heading}`}>Choose a Color</label>
              <div className="flex flex-wrap gap-4">
                {colorOptions.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm(previous => ({ ...previous, color }))}
                    title={color}
                    aria-label={`Choose ${color} color`}
                    className={`h-9 w-9 rounded-full ${colors[color]} transition hover:scale-110 ${
                      form.color === color
                        ? 'ring-2 ring-[#F5E9DC] ring-offset-2 ring-offset-[#181818]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="submit" className={primaryButton}>
                {editingId ? 'Save Changes' : 'Create Habit'}
              </button>
              <button type="button" onClick={resetForm} className={secondaryButton}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {/* Weekly Overview */}
      <section className={card}>
        <div className="mb-5 flex items-center gap-2">
          <Activity className="text-[#D6AD62]" />
          <div>
            <h2 className={`text-lg font-semibold ${heading}`}>Weekly Activity</h2>
            <p className={`text-sm ${muted}`}>Your habit consistency over the last seven days.</p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weeklyStats.days.map(day => {
            const percentage = day.scheduled ? (day.completed / day.scheduled) * 100 : 0
            return (
              <div key={day.key} className="text-center">
                <p className={`mb-2 text-xs ${muted}`}>{day.label}</p>
                <div className="mx-auto flex aspect-square max-w-14 items-center justify-center rounded-xl border border-[#38332F] bg-[#242424] text-sm font-semibold text-[#F5E9DC]">
                  {day.completed}/{day.scheduled}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#303030]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Monthly History */}
      <section className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`font-semibold ${heading}`}>Monthly Habit History</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <span className={`text-xs ${muted}`}>Habits completed per day</span>
        </div>

        <div className={`mb-2 grid grid-cols-7 gap-2 text-center text-xs ${muted}`}>
          {dayOptions.map(day => <span key={day.value}>{day.label}</span>)}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: monthDays.offset }).map((_, index) => <div key={`empty-${index}`} />)}

          {monthDays.days.map(day => {
            const count = getDayCompletionCount(day.key)
            const isFuture = day.key > today

            return (
              <div
                key={day.key}
                title={`${day.key}: ${count} completed habits`}
                className={`flex aspect-square items-center justify-center rounded-lg text-xs transition hover:ring-2 hover:ring-[#D6AD62] ${
                  isFuture ? 'bg-[#242424] text-[#66615D]' : `${getDayIntensity(day.key)} text-[#F5E9DC]`
                } ${day.key === today ? 'ring-2 ring-[#D6AD62]' : ''}`}
              >
                {day.number}
              </div>
            )
          })}
        </div>

        <div className={`mt-4 flex items-center justify-end gap-2 text-xs ${muted}`}>
          Less
          <span className="h-3 w-3 rounded bg-[#242424]" />
          <span className="h-3 w-3 rounded bg-[#7C3D4B]" />
          <span className="h-3 w-3 rounded bg-[#B85F75]" />
          <span className="h-3 w-3 rounded bg-[#E8798F]" />
          More
        </div>
      </section>

      {/* Habit List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-semibold ${heading}`}>My Habits</h2>
            <p className={`mt-1 text-sm ${muted}`}>Manage your daily routines.</p>
          </div>
          <span className="rounded-lg border border-[#38332F] bg-[#181818] px-3 py-2 text-sm text-[#A8A29E]">
            {habits.length} habits
          </span>
        </div>

        {habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#38332F] bg-[#181818] px-5 py-14 text-center">
            <Target size={38} className="mx-auto mb-3 text-[#D6AD62]" />
            <h3 className={`font-semibold ${heading}`}>No habits yet</h3>
            <p className={`mt-2 text-sm ${muted}`}>Create your first habit to start building consistency.</p>
            <button onClick={() => setShowForm(true)} className={`mt-5 ${primaryButton}`}>
              <Plus size={16} className="mr-2 inline" />
              Create Your First Habit
            </button>
          </div>
        ) : (
          habits.map(habit => {
            const completed = habit.completions?.includes(today)
            const scheduled = isScheduled(habit, now)
            const streak = getStreak(habit)

            return (
              <div
                key={habit.id}
                className={`group flex flex-col justify-between gap-4 rounded-2xl border bg-[#181818] p-5 transition-all duration-200 hover:shadow-lg sm:flex-row sm:items-center ${
                  habit.paused
                    ? 'border-[#38332F] opacity-60'
                    : 'border-[#38332F] hover:border-[#D6AD62]/50 hover:bg-[#242424]'
                }`}
              >
                <div className="flex min-w-0 items-start gap-4">
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    disabled={habit.paused || !scheduled}
                    title={habit.paused ? 'Resume this habit to track it' : !scheduled ? 'Not scheduled today' : completed ? 'Undo today' : 'Complete today'}
                    className={`mt-1 shrink-0 transition hover:scale-110 ${
                      completed ? 'text-[#D6AD62]' : 'text-[#A8A29E] hover:text-[#E8798F]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {completed ? <CheckCircle2 size={26} /> : <Circle size={26} />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`h-3 w-3 rounded-full ${colors[habit.color] || colors.rose}`} />

                      <h3 className={`font-semibold ${completed ? 'text-[#D6AD62]' : heading}`}>
                        {habit.name}
                      </h3>

                      {habit.paused && (
                        <span className="rounded-full border border-[#38332F] bg-[#242424] px-2.5 py-1 text-xs text-[#A8A29E]">Paused</span>
                      )}

                      {completed && (
                        <span className="rounded-full bg-[#D6AD62]/10 px-2.5 py-1 text-xs text-[#D6AD62]">Done today</span>
                      )}
                    </div>

                    {habit.description && (
                      <p className={`mt-1 break-words text-sm ${muted}`}>{habit.description}</p>
                    )}

                    <div className={`mt-3 flex flex-wrap gap-3 text-xs ${muted}`}>
                      <span className="rounded-md bg-[#242424] px-2 py-1">{habit.category || 'Personal'}</span>
                      <span className="rounded-md bg-[#242424] px-2 py-1">{habit.frequency || 'Daily'}</span>
                      <span className="flex items-center gap-1 text-[#D6AD62]">
                        <Flame size={14} />
                        {streak} day streak
                      </span>
                      <span>{habit.completions?.length || 0} total completions</span>

                      {!habit.paused && (
                        <span className={scheduled ? 'text-[#E8798F]' : muted}>
                          {scheduled ? 'Scheduled today' : 'Not scheduled today'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 border-t border-[#38332F] pt-3 sm:border-0 sm:pt-0">
                  <button
                    onClick={() => togglePause(habit.id)}
                    title={habit.paused ? 'Resume habit' : 'Pause habit'}
                    className="rounded-lg border border-[#38332F] bg-[#242424] p-2.5 text-[#A8A29E] transition hover:border-[#D6AD62] hover:text-[#D6AD62]"
                  >
                    {habit.paused ? <Play size={18} /> : <Pause size={18} />}
                  </button>

                  <button
                    onClick={() => editHabit(habit)}
                    title="Edit habit"
                    className="rounded-lg border border-[#38332F] bg-[#242424] p-2.5 text-[#A8A29E] transition hover:border-[#E8798F] hover:text-[#E8798F]"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    title="Delete habit"
                    className="rounded-lg border border-[#38332F] bg-[#242424] p-2.5 text-[#A8A29E] transition hover:border-red-500 hover:text-red-400"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}

export default Habits
