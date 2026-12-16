
import { useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  X,
  ListTodo,
  Clock,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'

import { getTasks, saveTasks } from '../utils/storage'

const emptyForm = {
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: '',
}

function Tasks() {
  const [searchParams] = useSearchParams()
  const [tasks, setTasks] = useState(getTasks)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [search, setSearch] = useState(
    () => searchParams.get('search') || ''
  )
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const completedCount = tasks.filter(task => task.completed).length
  const pendingCount = tasks.length - completedCount

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task =>
        task.title.toLowerCase().includes(search.toLowerCase())
      )
      .filter(task => {
        if (statusFilter === 'Completed') return task.completed
        if (statusFilter === 'Pending') return !task.completed
        return true
      })
      .filter(task => {
        if (priorityFilter === 'All') return true
        return task.priority === priorityFilter
      })
      .sort((a, b) => {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      })
  }, [tasks, search, statusFilter, priorityFilter])

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.title.trim()) return

    if (editingId) {
      setTasks(previous =>
        previous.map(task =>
          task.id === editingId
            ? { ...task, ...form, title: form.title.trim() }
            : task
        )
      )
    } else {
      const newTask = {
        id: crypto.randomUUID(),
        ...form,
        title: form.title.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      }

      setTasks(previous => [...previous, newTask])
    }

    resetForm()
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
  }

  function editTask(task) {
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'Medium',
      dueDate: task.dueDate || '',
    })

    setEditingId(task.id)
    setShowForm(true)
  }

  function toggleTask(id) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  function deleteTask(id) {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    setTasks(previous => previous.filter(task => task.id !== id))

    if (editingId === id) resetForm()
  }

  function priorityStyle(priority) {
    const styles = {
      High: 'border-[#E8798F]/20 bg-[#E8798F]/10 text-[#E8798F]',
      Medium: 'border-[#D6AD62]/20 bg-[#D6AD62]/10 text-[#D6AD62]',
      Low: 'border-[#A8A29E]/20 bg-[#A8A29E]/10 text-[#A8A29E]',
    }

    return styles[priority] || styles.Medium
  }

  const inputStyle =
    'w-full rounded-xl border border-[#38332F] bg-black px-4 py-3 text-[#F5E9DC] outline-none transition placeholder:text-[#78716C] focus:border-[#D6AD62]'

  const selectStyle =
    'rounded-xl border border-[#38332F] bg-[#181818] px-4 py-3 text-[#F5E9DC] outline-none transition focus:border-[#D6AD62]'

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#F5E9DC]">
            My Tasks
          </h1>
          <p className="mt-2 text-[#A8A29E]">
            Organize your work and get things done.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-5 py-3 font-semibold text-[#170B0E] shadow-lg shadow-[#E8798F]/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[#D6AD62]/20"
        >
          <Plus size={20} />
          Add New Task
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50">
          <ListTodo className="mb-3 text-[#E8798F]" size={23} />
          <p className="text-sm text-[#A8A29E]">Total Tasks</p>
          <h2 className="mt-1 text-3xl font-bold text-[#F5E9DC]">
            {tasks.length}
          </h2>
        </div>

        <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50">
          <Clock className="mb-3 text-[#D6AD62]" size={23} />
          <p className="text-sm text-[#A8A29E]">Pending Tasks</p>
          <h2 className="mt-1 text-3xl font-bold text-[#F5E9DC]">
            {pendingCount}
          </h2>
        </div>

        <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50">
          <CheckCircle2 className="mb-3 text-[#D6AD62]" size={23} />
          <p className="text-sm text-[#A8A29E]">Completed Tasks</p>
          <h2 className="mt-1 text-3xl font-bold text-[#F5E9DC]">
            {completedCount}
          </h2>
        </div>

      </div>

      {/* Add / Edit Task Form */}
      {showForm && (
        <section className="rounded-2xl border border-[#D6AD62]/30 bg-[#181818] p-6 shadow-xl">

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[#F5E9DC]">
                {editingId ? 'Edit Task' : 'Create New Task'}
              </h2>
              <p className="mt-1 text-sm text-[#A8A29E]">
                Fill in the details below.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="rounded-lg p-2 text-[#A8A29E] transition hover:bg-[#2B2B2B] hover:text-[#E8798F]"
              title="Close form"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm text-[#F5E9DC]">
                Task Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="What do you need to accomplish?"
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#F5E9DC]">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add some details..."
                rows="3"
                className={`${inputStyle} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-[#F5E9DC]">
                  Priority
                </label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#F5E9DC]">
                  Due Date
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  className={inputStyle}
                />
              </div>

            </div>

            <div className="flex flex-wrap gap-3 pt-2">

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-[#E8798F] to-[#D6AD62] px-6 py-3 font-semibold text-[#170B0E] transition hover:brightness-110"
              >
                {editingId ? 'Save Changes' : 'Create Task'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-[#38332F] bg-[#242424] px-6 py-3 text-[#F5E9DC] transition hover:border-[#D6AD62]/50 hover:bg-[#2B2B2B]"
              >
                Cancel
              </button>

            </div>
          </form>
        </section>
      )}

      {/* Search and Filters */}
      <section className="flex flex-col gap-3 lg:flex-row">

        <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#38332F] bg-[#181818] px-4 transition focus-within:border-[#D6AD62]">
          <Search size={20} className="shrink-0 text-[#A8A29E]" />

          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search your tasks..."
            className="w-full bg-transparent py-3 text-[#F5E9DC] outline-none placeholder:text-[#78716C]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
          className={selectStyle}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={event => setPriorityFilter(event.target.value)}
          className={selectStyle}
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

      </section>

      {/* Task List */}
      <section className="space-y-4">

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#F5E9DC]">
            Your Tasks
          </h2>
          <span className="text-sm text-[#A8A29E]">
            {filteredTasks.length} tasks found
          </span>
        </div>

        {filteredTasks.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-[#38332F] bg-[#181818] px-5 py-14 text-center">
            <AlertCircle size={38} className="mx-auto mb-3 text-[#A8A29E]" />

            <h3 className="font-semibold text-[#F5E9DC]">No tasks found</h3>

            <p className="mt-2 text-sm text-[#A8A29E]">
              Add a task or change your search and filters.
            </p>
          </div>

        ) : (

          filteredTasks.map(task => (

            <div
              key={task.id}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#38332F] bg-[#181818] p-5 transition-all duration-200 hover:border-[#D6AD62]/40 hover:shadow-lg hover:shadow-[#D6AD62]/5 sm:flex-row sm:items-center"
            >

              <div className="flex min-w-0 items-start gap-4">

                <button
                  onClick={() => toggleTask(task.id)}
                  title={task.completed ? 'Mark as pending' : 'Complete task'}
                  className="mt-1 shrink-0 text-[#A8A29E] transition hover:text-[#D6AD62]"
                >
                  {task.completed ? (
                    <CheckCircle2 size={23} className="text-[#D6AD62]" />
                  ) : (
                    <Circle size={23} />
                  )}
                </button>

                <div className="min-w-0">
                  <h3
                    className={`font-semibold ${
                      task.completed
                        ? 'text-[#78716C] line-through'
                        : 'text-[#F5E9DC]'
                    }`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="mt-1 break-words text-sm text-[#A8A29E]">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3">

                    <span className={`rounded-full border px-3 py-1 text-xs font-medium ${priorityStyle(task.priority)}`}>
                      {task.priority} Priority
                    </span>

                    <span
                      className={`text-xs ${
                        task.completed
                          ? 'text-[#D6AD62]'
                          : 'text-[#E8798F]'
                      }`}
                    >
                      {task.completed ? 'Completed' : 'Pending'}
                    </span>

                    {task.dueDate && (
                      <span className="flex items-center gap-1 text-xs text-[#A8A29E]">
                        <CalendarDays size={14} />
                        {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()}
                      </span>
                    )}

                  </div>
                </div>

              </div>

              <div className="flex shrink-0 items-center gap-2">

                <button
                  onClick={() => editTask(task)}
                  title="Edit task"
                  className="rounded-lg border border-[#38332F] bg-[#242424] p-2.5 text-[#A8A29E] transition hover:border-[#D6AD62] hover:bg-[#D6AD62]/10 hover:text-[#D6AD62]"
                >
                  <Pencil size={18} />
                </button>

                <button
                  onClick={() => deleteTask(task.id)}
                  title="Delete task"
                  className="rounded-lg border border-[#38332F] bg-[#242424] p-2.5 text-[#A8A29E] transition hover:border-[#E8798F] hover:bg-[#E8798F]/10 hover:text-[#E8798F]"
                >
                  <Trash2 size={18} />
                </button>

              </div>

            </div>

          ))

        )}

      </section>

    </div>
  )
}

export default Tasks
