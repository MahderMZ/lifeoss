
import { useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import {
  BarChart3,
  CheckCircle2,
  Circle,
  ListTodo,
  TrendingUp,
  Target,
  CalendarDays,
  Clock,
  Sparkles,
  Activity,
} from 'lucide-react'

import { getTasks, getHabits, getEvents } from '../utils/storage'

const COLORS = ['#E8798F', '#D6AD62']

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isScheduled(habit, date) {
  if (habit.paused) return false

  const day = date.getDay()

  if (Array.isArray(habit.scheduleDays)) {
    return habit.scheduleDays.includes(day)
  }

  if (habit.frequency === 'Weekdays') {
    return day >= 1 && day <= 5
  }

  if (habit.frequency === 'Weekends') {
    return day === 0 || day === 6
  }

  return true
}

function formatEventDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)

  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(time) {
  if (!time) return ''

  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

const tooltipStyle = {
  backgroundColor: '#181818',
  border: '1px solid #38332F',
  borderRadius: '12px',
  color: '#F5E9DC',
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50 hover:bg-[#242424]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#A8A29E]">{title}</p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5E9DC]">
            {value}
          </h2>

          <p className="mt-1 text-xs text-[#78716C]">{subtitle}</p>
        </div>

        <div className={`rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-[#F5E9DC]">{title}</h2>
        <p className="mt-1 text-sm text-[#A8A29E]">{subtitle}</p>
      </div>

      {children}
    </section>
  )
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center text-center">
      <BarChart3 size={35} className="mb-3 text-[#78716C]" />
      <p className="text-sm text-[#A8A29E]">{message}</p>
    </div>
  )
}

function Analytics() {
  const tasks = useMemo(() => getTasks(), [])
  const habits = useMemo(() => getHabits(), [])
  const events = useMemo(() => getEvents(), [])

  const completedTasks = tasks.filter(task => task.completed).length
  const pendingTasks = tasks.length - completedTasks

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const activeHabits = habits.filter(habit => !habit.paused)

  const highPriority = tasks.filter(
    task => task.priority?.toLowerCase() === 'high'
  ).length

  const todayKey = getDateKey(new Date())

  const todayTasks = tasks.filter(task => task.dueDate === todayKey)
  const todayCompleted = todayTasks.filter(task => task.completed).length

  const priorityData = ['High', 'Medium', 'Low'].map(priority => ({
    name: priority,
    tasks: tasks.filter(
      task => task.priority?.toLowerCase() === priority.toLowerCase()
    ).length,
  }))

  const statusData = [
    { name: 'Completed', value: completedTasks },
    { name: 'Pending', value: pendingTasks },
  ].filter(item => item.value > 0)

  const weeklyHabitData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - index))

    const dateKey = getDateKey(date)

    const scheduled = activeHabits.filter(habit =>
      isScheduled(habit, date)
    )

    const completed = scheduled.filter(habit =>
      (habit.completions || []).includes(dateKey)
    )

    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      completed: completed.length,
      scheduled: scheduled.length,
    }
  })

  const habitProgress = activeHabits.map(habit => {
    let scheduledDays = 0
    let completedDays = 0

    for (let index = 0; index < 30; index++) {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - index)

      if (isScheduled(habit, date)) {
        scheduledDays++

        if ((habit.completions || []).includes(getDateKey(date))) {
          completedDays++
        }
      }
    }

    const percentage = scheduledDays
      ? Math.round((completedDays / scheduledDays) * 100)
      : 0

    return {
      id: habit.id,
      name: habit.name,
      category: habit.category || 'General',
      completedDays,
      percentage,
    }
  })

  const upcomingEvents = events
    .filter(event => event.date >= todayKey)
    .sort((a, b) => {
      const dateComparison = a.date.localeCompare(b.date)
      if (dateComparison !== 0) return dateComparison
      return (a.time || '').localeCompare(b.time || '')
    })
    .slice(0, 5)

  const weeklyCompleted = weeklyHabitData.reduce(
    (sum, day) => sum + day.completed,
    0
  )

  const weeklyScheduled = weeklyHabitData.reduce(
    (sum, day) => sum + day.scheduled,
    0
  )

  const weeklyRate = weeklyScheduled
    ? Math.round((weeklyCompleted / weeklyScheduled) * 100)
    : 0

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#D6AD62]">
          <Activity size={16} />
          <span>PRODUCTIVITY INSIGHTS</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#F5E9DC] sm:text-4xl">
          Analytics & Reports
        </h1>

        <p className="mt-2 text-sm text-[#A8A29E] sm:text-base">
          Understand your productivity and track your progress.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={tasks.length}
          subtitle="All your saved tasks"
          icon={ListTodo}
          color="text-[#E8798F]"
        />

        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          subtitle="Tasks you have finished"
          icon={CheckCircle2}
          color="text-[#D6AD62]"
        />

        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          subtitle="Tasks still to complete"
          icon={Circle}
          color="text-[#E8798F]"
        />

        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          subtitle="Overall task completion"
          icon={TrendingUp}
          color="text-[#D6AD62]"
        />
      </div>

      {/* Productivity overview */}
      <section className="overflow-hidden rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg sm:p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#E8798F]">
              <Sparkles size={18} />
              <span className="text-sm font-medium">Your productivity overview</span>
            </div>

            <h2 className="text-xl font-bold text-[#F5E9DC]">
              Keep making progress.
            </h2>

            <p className="mt-1 text-sm text-[#A8A29E]">
              Your overall task completion progress.
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-3xl font-bold text-[#D6AD62]">
              {completionRate}%
            </p>
            <p className="text-xs text-[#A8A29E]">Tasks completed</p>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#2B2B2B]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-700"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-between gap-3 text-xs text-[#A8A29E]">
          <span>{completedTasks} completed</span>
          <span>{pendingTasks} remaining</span>
        </div>
      </section>

      {/* Task charts */}
      <div className="grid gap-6 lg:grid-cols-2">

        <ChartCard
          title="Task Status"
          subtitle="Completed versus pending tasks"
        >
          {statusData.length > 0 ? (
            <>
              <div className="relative h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index]} />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#F5E9DC]">
                    {tasks.length}
                  </span>
                  <span className="text-xs text-[#A8A29E]">Total Tasks</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-6">
                <div className="flex items-center gap-2 text-sm text-[#A8A29E]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E8798F]" />
                  Completed ({completedTasks})
                </div>

                <div className="flex items-center gap-2 text-sm text-[#A8A29E]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D6AD62]" />
                  Pending ({pendingTasks})
                </div>
              </div>
            </>
          ) : (
            <EmptyChart message="Add tasks to see your task statistics." />
          )}
        </ChartCard>

        <ChartCard
          title="Tasks by Priority"
          subtitle="Distribution of your task priorities"
        >
          {tasks.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={priorityData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#38332F"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#A8A29E"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#A8A29E"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    cursor={{ fill: '#FFFFFF', opacity: 0.04 }}
                    contentStyle={tooltipStyle}
                  />

                  <Bar
                    dataKey="tasks"
                    name="Tasks"
                    fill="#E8798F"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={55}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="Create tasks to see priority distribution." />
          )}

          <div className="mt-4 flex flex-wrap gap-4 border-t border-[#38332F] pt-4 text-xs text-[#A8A29E]">
            <span>High: {priorityData[0].tasks}</span>
            <span>Medium: {priorityData[1].tasks}</span>
            <span>Low: {priorityData[2].tasks}</span>
          </div>
        </ChartCard>
      </div>

      {/* Habit activity */}
      <ChartCard
        title="Weekly Habit Activity"
        subtitle="Completed and scheduled habits over the last seven days"
      >
        {activeHabits.length > 0 ? (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-[#D6AD62]">
                  {weeklyRate}%
                </p>
                <p className="text-xs text-[#A8A29E]">
                  Weekly completion rate
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#A8A29E]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E8798F]" />
                  Completed
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D6AD62]" />
                  Scheduled
                </span>
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyHabitData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#38332F"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    stroke="#A8A29E"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    stroke="#A8A29E"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    cursor={{ fill: '#FFFFFF', opacity: 0.04 }}
                    contentStyle={tooltipStyle}
                  />

                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="#E8798F"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="scheduled"
                    name="Scheduled"
                    fill="#D6AD62"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <EmptyChart message="Create an active habit to see weekly activity." />
        )}
      </ChartCard>

      {/* Individual habit progress */}
      <ChartCard
        title="Habit Progress"
        subtitle="Your completion rate for each active habit over the last 30 days"
      >
        {habitProgress.length > 0 ? (
          <div className="space-y-6">
            {habitProgress.map(habit => (
              <div key={habit.id}>
                <div className="mb-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#F5E9DC]">
                      {habit.name}
                    </p>

                    <p className="mt-1 text-xs text-[#A8A29E]">
                      {habit.category} · {habit.completedDays} completed days out of 30
                    </p>
                  </div>

                  <span className="text-sm font-bold text-[#D6AD62]">
                    {habit.percentage}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#2B2B2B]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-500"
                    style={{ width: `${habit.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <Target size={32} className="mx-auto mb-3 text-[#78716C]" />
            <p className="text-sm text-[#A8A29E]">
              Create an active habit to see your progress.
            </p>
          </div>
        )}
      </ChartCard>

      {/* Additional statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#D6AD62]/20 bg-[#D6AD62]/10 p-3 text-[#D6AD62]">
              <Clock size={21} />
            </div>

            <div>
              <p className="text-sm text-[#A8A29E]">Today's Tasks</p>
              <h3 className="mt-1 text-2xl font-bold text-[#F5E9DC]">
                {todayCompleted}/{todayTasks.length}
              </h3>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#A8A29E]">
            Tasks due today that have been completed.
          </p>
        </div>

        <div className="rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 p-3 text-[#E8798F]">
              <Target size={21} />
            </div>

            <div>
              <p className="text-sm text-[#A8A29E]">High Priority Tasks</p>
              <h3 className="mt-1 text-2xl font-bold text-[#F5E9DC]">
                {highPriority}
              </h3>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#A8A29E]">
            Tasks marked as high priority.
          </p>
        </div>
      </div>

      {/* Upcoming events */}
      <ChartCard
        title="Upcoming Events"
        subtitle="Your next five scheduled calendar events"
      >
        {upcomingEvents.length > 0 ? (
          <div className="space-y-3">
            {upcomingEvents.map(event => (
              <div
                key={event.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#38332F] bg-black p-4 transition hover:border-[#D6AD62]/40 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 p-3 text-[#E8798F]">
                    <CalendarDays size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="break-words font-semibold text-[#F5E9DC]">
                      {event.title}
                    </p>

                    <p className="mt-1 text-xs text-[#A8A29E]">
                      {event.category || 'Event'}
                      {event.time ? ` · ${formatTime(event.time)}` : ''}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg border border-[#D6AD62]/20 bg-[#D6AD62]/10 px-3 py-2 text-xs font-medium text-[#D6AD62]">
                  {formatEventDate(event.date)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <CalendarDays size={32} className="mx-auto mb-3 text-[#78716C]" />

            <p className="font-medium text-[#F5E9DC]">
              No upcoming events
            </p>

            <p className="mt-1 text-sm text-[#A8A29E]">
              Add events in your Calendar to see them here.
            </p>
          </div>
        )}
      </ChartCard>

      {/* Footer */}
      <div className="flex items-center justify-center gap-2 pb-2 text-xs text-[#78716C]">
        <Activity size={14} />
        <span>LifeOS Productivity Analytics</span>
      </div>
    </div>
  )
}

export default Analytics
