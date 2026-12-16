const TASKS_KEY = 'lifeos_tasks'
const HABITS_KEY = 'lifeos_habits'
const EVENTS_KEY = 'lifeos_events'

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch (error) {
    console.error(`Could not load ${key}:`, error)
    return []
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error(`Could not save ${key}:`, error)
  }
}

export const getTasks = () => loadData(TASKS_KEY)
export const saveTasks = (tasks) => saveData(TASKS_KEY, tasks)

export const getHabits = () => loadData(HABITS_KEY)
export const saveHabits = (habits) => saveData(HABITS_KEY, habits)

export const getEvents = () => loadData(EVENTS_KEY)
export const saveEvents = (events) => saveData(EVENTS_KEY, events)