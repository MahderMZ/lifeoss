
import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  X,
  Search,
  ListTodo,
  Target,
  CalendarCheck,
  Sparkles,
} from 'lucide-react'

import {
  getTasks,
  saveTasks,
  getHabits,
  saveHabits,
  getEvents,
  saveEvents,
} from '../utils/storage'

const emptyForm = {
  title: '',
  description: '',
  date: '',
  time: '09:00',
  category: 'Personal',
  priority: 'Medium',
}

const eventColors = {
  Personal: 'bg-[#E8798F]',
  Work: 'bg-[#D6AD62]',
  Study: 'bg-[#C49A6C]',
  Meeting: 'bg-[#E8B56F]',
  Health: 'bg-[#A9A17C]',
  Other: 'bg-[#B58A9B]',
}

const categoryOptions = [
  'Personal',
  'Work',
  'Study',
  'Meeting',
  'Health',
  'Other',
]

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseDate(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function shiftDate(date, amount) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function startOfWeek(date) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  result.setDate(result.getDate() - result.getDay())
  return result
}

function getHabitDays(habit) {
  if (Array.isArray(habit.scheduleDays)) return habit.scheduleDays
  if (habit.frequency === 'Weekdays') return [1, 2, 3, 4, 5]
  if (habit.frequency === 'Weekends') return [0, 6]
  return [0, 1, 2, 3, 4, 5, 6]
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(time) {
  if (!time) return '09:00 AM'

  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function SummaryCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50 hover:bg-[#242424]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#A8A29E]">{title}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5E9DC]">
            {value}
          </h2>
          <p className="mt-1 text-xs text-[#A8A29E]">{subtitle}</p>
        </div>

        <div className={`rounded-xl border border-[#D6AD62]/20 bg-[#D6AD62]/10 p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

function Calendar() {
  const [tasks, setTasks] = useState(getTasks)
  const [habits, setHabits] = useState(getHabits)
  const [events, setEvents] = useState(getEvents)

  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()))
  const [view, setView] = useState('Month')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    saveEvents(events)
  }, [events])

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  const selectedDateObject = parseDate(selectedDate)
  const todayKey = dateKey(new Date())

  const monthLabel = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const visibleDates = useMemo(() => {
    if (view === 'Day') return [parseDate(selectedDate)]

    if (view === 'Week') {
      const start = startOfWeek(parseDate(selectedDate))
      return Array.from({ length: 7 }, (_, index) =>
        shiftDate(start, index)
      )
    }

    const firstDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    )

    const start = startOfWeek(firstDay)

    return Array.from({ length: 42 }, (_, index) =>
      shiftDate(start, index)
    )
  }, [view, selectedDate, currentDate])

  function getItemsForDate(date) {
    const key = dateKey(date)

    const dateTasks = tasks
      .filter(task => task.dueDate === key)
      .map(task => ({
        id: task.id,
        title: task.title,
        type: 'Task',
        completed: Boolean(task.completed),
        priority: task.priority || 'Medium',
        description: task.description || '',
      }))

    const dateHabits = habits
      .filter(habit =>
        !habit.paused && getHabitDays(habit).includes(date.getDay())
      )
      .map(habit => ({
        id: habit.id,
        title: habit.name,
        type: 'Habit',
        completed: (habit.completions || []).includes(key),
        description: habit.description || '',
        color: habit.color || 'rose',
      }))

    const dateEvents = events
      .filter(event => event.date === key)
      .map(event => ({
        ...event,
        type: 'Event',
        completed: false,
      }))

    return [...dateEvents, ...dateTasks, ...dateHabits]
  }

  const selectedItems = useMemo(
    () => getItemsForDate(selectedDateObject),
    [tasks, habits, events, selectedDate]
  )

  const visibleItems = selectedItems.filter(item => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter = filter === 'All' || item.type === filter

    return matchesSearch && matchesFilter
  })

  const eventCount = events.length
  const taskCount = tasks.filter(task => !task.completed).length
  const habitCount = habits.filter(habit => !habit.paused).length

  const selectedCompleted = selectedItems.filter(
    item => item.completed
  ).length

  const selectedProgress = selectedItems.length
    ? Math.round((selectedCompleted / selectedItems.length) * 100)
    : 0

  function changePeriod(direction) {
    if (view === 'Day') {
      const next = shiftDate(selectedDateObject, direction)
      setSelectedDate(dateKey(next))
      setCurrentDate(next)
      return
    }

    if (view === 'Week') {
      const next = shiftDate(selectedDateObject, direction * 7)
      setSelectedDate(dateKey(next))
      setCurrentDate(next)
      return
    }

    const next = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + direction,
      1
    )

    setCurrentDate(next)
    setSelectedDate(dateKey(next))
  }

  function goToday() {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(dateKey(today))
  }

  function openNewEvent() {
    setForm({ ...emptyForm, date: selectedDate })
    setEditingId(null)
    setShowForm(true)
  }

  function openEditEvent(event) {
    setForm({
      title: event.title,
      description: event.description || '',
      date: event.date,
      time: event.time || '09:00',
      category: event.category || 'Personal',
      priority: event.priority || 'Medium',
    })

    setEditingId(event.id)
    setShowForm(true)
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.title.trim() || !form.date) return

    const eventData = {
      ...form,
      title: form.title.trim(),
    }

    if (editingId) {
      setEvents(previous => previous.map(item =>
        item.id === editingId
          ? { ...item, ...eventData }
          : item
      ))
    } else {
      setEvents(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          ...eventData,
          createdAt: new Date().toISOString(),
        },
      ])
    }

    setSelectedDate(form.date)
    setCurrentDate(parseDate(form.date))
    resetForm()
  }

  function deleteEvent(id) {
    if (!window.confirm('Delete this calendar event?')) return

    setEvents(previous => previous.filter(event => event.id !== id))

    if (editingId === id) resetForm()
  }

  function toggleTask(id) {
    setTasks(previous => previous.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ))
  }

  function toggleHabit(id) {
    setHabits(previous => previous.map(habit => {
      if (habit.id !== id) return habit

      const completions = habit.completions || []
      const alreadyCompleted = completions.includes(selectedDate)

      return {
        ...habit,
        completions: alreadyCompleted
          ? completions.filter(date => date !== selectedDate)
          : [...completions, selectedDate],
      }
    }))
  }

  function getDayCounts(date) {
    const items = getItemsForDate(date)

    return {
      events: items.filter(item => item.type === 'Event').length,
      tasks: items.filter(item => item.type === 'Task').length,
      habits: items.filter(item => item.type === 'Habit').length,
    }
  }

  function getTypeColor(item) {
    if (item.type === 'Task') {
      return item.completed ? 'bg-[#D6AD62]' : 'bg-[#E8798F]'
    }

    if (item.type === 'Habit') {
      return item.completed ? 'bg-[#D6AD62]' : 'bg-[#B58A9B]'
    }

    return eventColors[item.category] || eventColors.Other
  }

  function renderCalendarDay(date) {
    const key = dateKey(date)
    const isSelected = key === selectedDate
    const isToday = key === todayKey
    const isCurrentMonth = date.getMonth() === currentDate.getMonth()

    const counts = getDayCounts(date)
    const total = counts.events + counts.tasks + counts.habits

    return (
      <button
        key={key}
        type="button"
        onClick={() => {
          setSelectedDate(key)
          setCurrentDate(date)
        }}
        className={`group min-h-24 rounded-xl border p-2 text-left transition duration-200 sm:min-h-28 sm:p-3 ${
          isSelected
            ? 'border-[#E8798F]/60 bg-[#E8798F]/10 shadow-lg shadow-[#E8798F]/5'
            : 'border-[#38332F] bg-black hover:border-[#D6AD62]/50 hover:bg-[#242424]'
        } ${!isCurrentMonth && view === 'Month' ? 'opacity-35' : ''}`}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm ${
            isToday
              ? 'bg-gradient-to-br from-[#E8798F] to-[#D6AD62] font-bold text-[#170B0E]'
              : isSelected
                ? 'bg-[#E8798F]/15 font-semibold text-[#E8798F]'
                : 'text-[#A8A29E] group-hover:text-[#F5E9DC]'
          }`}>
            {date.getDate()}
          </span>

          {total > 0 && (
            <span className="text-xs text-[#A8A29E]">{total}</span>
          )}
        </div>

        <div className="space-y-1.5">
          {counts.events > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8798F]" />
              <span className="hidden text-xs text-[#A8A29E] sm:inline">
                {counts.events} events
              </span>
            </div>
          )}

          {counts.tasks > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6AD62]" />
              <span className="hidden text-xs text-[#A8A29E] sm:inline">
                {counts.tasks} tasks
              </span>
            </div>
          )}

          {counts.habits > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B58A9B]" />
              <span className="hidden text-xs text-[#A8A29E] sm:inline">
                {counts.habits} habits
              </span>
            </div>
          )}
        </div>
      </button>
    )
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E8798F]">
            <CalendarDays size={16} />
            <span>PLAN YOUR TIME</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#F5E9DC] sm:text-4xl">
            Calendar
          </h1>

          <p className="mt-2 text-sm text-[#A8A29E] sm:text-base">
            Keep your tasks, habits and events organized in one place.
          </p>
        </div>

        <button
          onClick={openNewEvent}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-5 py-3 font-semibold text-[#170B0E] shadow-lg shadow-[#E8798F]/10 transition hover:brightness-110 active:scale-[0.98]"
        >
          <Plus size={19} />
          Add Event
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Pending Tasks"
          value={taskCount}
          subtitle="Tasks still to complete"
          icon={ListTodo}
          color="text-[#D6AD62]"
        />

        <SummaryCard
          title="Active Habits"
          value={habitCount}
          subtitle="Habits currently running"
          icon={Target}
          color="text-[#E8798F]"
        />

        <SummaryCard
          title="Total Events"
          value={eventCount}
          subtitle="Events in your calendar"
          icon={CalendarCheck}
          color="text-[#D6AD62]"
        />
      </div>

      {/* Calendar */}
      <section className="overflow-hidden rounded-2xl border border-[#38332F] bg-[#181818] p-4 shadow-xl sm:p-6">

        {/* Calendar toolbar */}
        <div className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-[#38332F] bg-black p-1">
              <button
                onClick={() => changePeriod(-1)}
                className="rounded-lg p-2 text-[#A8A29E] transition hover:bg-[#242424] hover:text-[#D6AD62]"
                title="Previous"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={() => changePeriod(1)}
                className="rounded-lg p-2 text-[#A8A29E] transition hover:bg-[#242424] hover:text-[#D6AD62]"
                title="Next"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <h2 className="min-w-36 text-lg font-bold text-[#F5E9DC]">
              {view === 'Month'
                ? monthLabel
                : view === 'Week'
                  ? `Week of ${selectedDateObject.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}`
                  : selectedDateObject.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
            </h2>

            <button
              onClick={goToday}
              className="rounded-lg border border-[#38332F] px-3 py-2 text-sm font-medium text-[#F5E9DC] transition hover:border-[#D6AD62] hover:bg-[#D6AD62]/10 hover:text-[#D6AD62]"
            >
              Today
            </button>
          </div>

          <div className="flex w-full rounded-xl border border-[#38332F] bg-black p-1 sm:w-auto">
            {['Month', 'Week', 'Day'].map(option => (
              <button
                key={option}
                onClick={() => setView(option)}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition sm:flex-none ${
                  view === option
                    ? 'bg-gradient-to-r from-[#E8798F] to-[#D6AD62] text-[#170B0E] shadow-lg'
                    : 'text-[#A8A29E] hover:text-[#F5E9DC]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[#38332F] pb-5 text-xs text-[#A8A29E]">
          <span className="font-medium text-[#F5E9DC]">Calendar legend</span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8798F]" />
            Events
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D6AD62]" />
            Tasks
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B58A9B]" />
            Habits
          </span>
        </div>

        {/* Month view */}
        {view === 'Month' && (
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {weekdays.map(day => (
              <div
                key={day}
                className="pb-3 text-center text-xs font-semibold uppercase tracking-wide text-[#A8A29E]"
              >
                {day}
              </div>
            ))}

            {visibleDates.map(renderCalendarDay)}
          </div>
        )}

        {/* Week view */}
        {view === 'Week' && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {visibleDates.map(renderCalendarDay)}
          </div>
        )}

        {/* Day view */}
        {view === 'Day' && (
          <div className="space-y-2">
            <div className="mb-3 text-sm font-medium text-[#A8A29E]">
              {weekdays[selectedDateObject.getDay()]}
            </div>
            {visibleDates.map(renderCalendarDay)}
          </div>
        )}
      </section>

      {/* Daily schedule */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <Sparkles size={17} className="text-[#D6AD62]" />
              <h2 className="text-xl font-bold text-[#F5E9DC]">
                Daily Schedule
              </h2>
            </div>

            <p className="text-sm text-[#A8A29E]">
              {formatDate(selectedDateObject)}
            </p>
          </div>

          <span className="rounded-lg border border-[#38332F] bg-[#181818] px-3 py-2 text-xs text-[#A8A29E]">
            {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Daily progress */}
        <div className="rounded-2xl border border-[#38332F] bg-[#181818] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#F5E9DC]">
                Daily completion
              </p>
              <p className="mt-1 text-xs text-[#A8A29E]">
                Completed tasks and habits for this day
              </p>
            </div>

            <span className="text-lg font-bold text-[#E8798F]">
              {selectedProgress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#38332F]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
              style={{ width: `${selectedProgress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-[#A8A29E]">
            {selectedCompleted} of {selectedItems.length} items completed
          </p>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#38332F] bg-[#181818] px-4 transition focus-within:border-[#D6AD62]">
            <Search size={18} className="shrink-0 text-[#A8A29E]" />

            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search this day's schedule..."
              className="w-full bg-transparent py-3 text-sm text-[#F5E9DC] outline-none placeholder:text-[#78716C]"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-[#A8A29E] hover:text-[#E8798F]"
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            value={filter}
            onChange={event => setFilter(event.target.value)}
            className="rounded-xl border border-[#38332F] bg-[#181818] px-4 py-3 text-sm text-[#F5E9DC] outline-none transition focus:border-[#D6AD62]"
          >
            <option value="All">All Items</option>
            <option value="Event">Events</option>
            <option value="Task">Tasks</option>
            <option value="Habit">Habits</option>
          </select>
        </div>

        {/* Schedule items */}
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#38332F] bg-[#181818] px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#38332F] bg-[#242424]">
              <CalendarDays size={27} className="text-[#A8A29E]" />
            </div>

            <h3 className="font-semibold text-[#F5E9DC]">
              Nothing scheduled
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#A8A29E]">
              No matching tasks, habits or events on this date.
              Add an event or choose another day.
            </p>

            <button
              onClick={openNewEvent}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-4 py-2.5 text-sm font-semibold text-[#170B0E] transition hover:brightness-110"
            >
              <Plus size={17} />
              Add an event
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleItems.map(item => (
              <div
                key={`${item.type}-${item.id}`}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#38332F] bg-[#181818] p-4 transition duration-200 hover:border-[#D6AD62]/40 hover:bg-[#242424] sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {item.type === 'Task' || item.type === 'Habit' ? (
                    <button
                      onClick={() => item.type === 'Task'
                        ? toggleTask(item.id)
                        : toggleHabit(item.id)
                      }
                      title={item.completed ? 'Mark incomplete' : 'Mark complete'}
                      className="mt-1 shrink-0 transition hover:scale-110"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="text-[#D6AD62]" size={23} />
                      ) : (
                        <Circle className="text-[#A8A29E]" size={23} />
                      )}
                    </button>
                  ) : (
                    <span className={`mt-2 h-3 w-3 shrink-0 rounded-full ${getTypeColor(item)}`} />
                  )}

                  <div className="min-w-0">
                    <h3 className={`break-words font-semibold ${
                      item.completed
                        ? 'text-[#78716C] line-through'
                        : 'text-[#F5E9DC]'
                    }`}>
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-1 break-words text-sm text-[#A8A29E]">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#A8A29E]">
                      <span className="rounded-full border border-[#38332F] bg-black px-2.5 py-1">
                        {item.type}
                      </span>

                      {item.type === 'Event' && (
                        <>
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {formatTime(item.time)}
                          </span>

                          <span>{item.category}</span>

                          <span className={`rounded-full px-2 py-1 ${
                            item.priority === 'High'
                              ? 'bg-[#E8798F]/10 text-[#E8798F]'
                              : item.priority === 'Low'
                                ? 'bg-[#242424] text-[#A8A29E]'
                                : 'bg-[#D6AD62]/10 text-[#D6AD62]'
                          }`}>
                            {item.priority} priority
                          </span>
                        </>
                      )}

                      {item.type === 'Task' && (
                        <span>{item.priority} priority</span>
                      )}

                      {item.type === 'Habit' && (
                        <span>
                          {item.completed ? 'Completed' : 'Scheduled habit'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {item.type === 'Event' && (
                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => openEditEvent(item)}
                      title="Edit event"
                      className="rounded-lg border border-[#38332F] bg-black p-2.5 text-[#A8A29E] transition hover:border-[#D6AD62] hover:bg-[#D6AD62]/10 hover:text-[#D6AD62]"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => deleteEvent(item.id)}
                      title="Delete event"
                      className="rounded-lg border border-[#38332F] bg-black p-2.5 text-[#A8A29E] transition hover:border-[#E8798F] hover:bg-[#E8798F]/10 hover:text-[#E8798F]"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Create/Edit Event Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <section className="my-auto w-full max-w-xl rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-2xl sm:p-7">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="mb-1 flex items-center gap-2 text-sm text-[#E8798F]">
                  <CalendarDays size={16} />
                  Calendar event
                </div>

                <h2 className="text-xl font-bold text-[#F5E9DC]">
                  {editingId ? 'Edit Event' : 'Create New Event'}
                </h2>
              </div>

              <button
                onClick={resetForm}
                className="rounded-lg p-2 text-[#A8A29E] transition hover:bg-[#242424] hover:text-[#E8798F]"
                title="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                  Event Title *
                </label>

                <input
                  value={form.title}
                  onChange={event => setForm(previous => ({
                    ...previous,
                    title: event.target.value,
                  }))}
                  placeholder="Example: Project meeting"
                  required
                  className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none transition placeholder:text-[#78716C] focus:border-[#D6AD62]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={event => setForm(previous => ({
                    ...previous,
                    description: event.target.value,
                  }))}
                  rows="3"
                  placeholder="Add event details..."
                  className="w-full resize-none rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none transition placeholder:text-[#78716C] focus:border-[#D6AD62]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                    Date *
                  </label>

                  <input
                    type="date"
                    value={form.date}
                    onChange={event => setForm(previous => ({
                      ...previous,
                      date: event.target.value,
                    }))}
                    required
                    className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none focus:border-[#D6AD62]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                    Time
                  </label>

                  <input
                    type="time"
                    value={form.time}
                    onChange={event => setForm(previous => ({
                      ...previous,
                      time: event.target.value,
                    }))}
                    className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none focus:border-[#D6AD62]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                    Category
                  </label>

                  <select
                    value={form.category}
                    onChange={event => setForm(previous => ({
                      ...previous,
                      category: event.target.value,
                    }))}
                    className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none focus:border-[#D6AD62]"
                  >
                    {categoryOptions.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#F5E9DC]">
                    Priority
                  </label>

                  <select
                    value={form.priority}
                    onChange={event => setForm(previous => ({
                      ...previous,
                      priority: event.target.value,
                    }))}
                    className="w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-sm text-[#F5E9DC] outline-none focus:border-[#D6AD62]"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#38332F] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 rounded-xl border border-[#38332F] bg-[#242424] px-5 py-3 text-sm font-medium text-[#F5E9DC] transition hover:border-[#D6AD62]/50 hover:bg-[#2b2b2b]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-5 py-3 text-sm font-semibold text-[#170B0E] transition hover:brightness-110"
                >
                  {editingId ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default Calendar
