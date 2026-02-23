// localStorage-based storage for Ignite Tracker
// All data persists in the browser

const STORAGE_KEYS = {
  TASKS: 'ignite-tasks',
  SETTINGS: 'ignite-settings',
  STATS: 'ignite-stats',
}

// Types
export interface StoredTask {
  task_type: string
  task_name: string
  status: 'pending' | 'completed' | 'missed'
  completed_at: string | null
}

export interface Settings {
  timezone: string
  start_date: string
  youtube_channel_id: string
}

export interface DailyStats {
  youtube_subs: number
  youtube_views: number
  shorts_views: number
  skool_members: number
}

// Helper to safely access localStorage (handles SSR)
const getStorage = () => {
  if (typeof window === 'undefined') return null
  return window.localStorage
}

// ============ TASKS ============

export function getTasksForDate(date: string): StoredTask[] {
  const storage = getStorage()
  if (!storage) return []

  const allTasks = JSON.parse(storage.getItem(STORAGE_KEYS.TASKS) || '{}')
  return allTasks[date] || []
}

export function getAllTasks(): Record<string, StoredTask[]> {
  const storage = getStorage()
  if (!storage) return {}

  return JSON.parse(storage.getItem(STORAGE_KEYS.TASKS) || '{}')
}

export function saveTask(
  date: string,
  taskType: string,
  taskName: string,
  status: 'pending' | 'completed' | 'missed'
): void {
  const storage = getStorage()
  if (!storage) return

  const allTasks = JSON.parse(storage.getItem(STORAGE_KEYS.TASKS) || '{}')

  if (!allTasks[date]) {
    allTasks[date] = []
  }

  // Find existing task or add new one
  const existingIndex = allTasks[date].findIndex(
    (t: StoredTask) => t.task_type === taskType
  )

  const task: StoredTask = {
    task_type: taskType,
    task_name: taskName,
    status,
    completed_at: status === 'completed' ? new Date().toISOString() : null,
  }

  if (existingIndex >= 0) {
    allTasks[date][existingIndex] = task
  } else {
    allTasks[date].push(task)
  }

  storage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks))
}

export function completeTask(date: string, taskType: string, taskName: string): void {
  saveTask(date, taskType, taskName, 'completed')
}

// ============ SETTINGS ============

const DEFAULT_SETTINGS: Settings = {
  timezone: 'Asia/Dubai',
  start_date: new Date().toISOString().split('T')[0],
  youtube_channel_id: '',
}

export function getSettings(): Settings {
  const storage = getStorage()
  if (!storage) return DEFAULT_SETTINGS

  const stored = storage.getItem(STORAGE_KEYS.SETTINGS)
  if (!stored) return DEFAULT_SETTINGS

  return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
}

export function saveSettings(settings: Partial<Settings>): void {
  const storage = getStorage()
  if (!storage) return

  const current = getSettings()
  const updated = { ...current, ...settings }
  storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated))
}

// ============ STATS ============

export function getStatsForDate(date: string): DailyStats | null {
  const storage = getStorage()
  if (!storage) return null

  const allStats = JSON.parse(storage.getItem(STORAGE_KEYS.STATS) || '{}')
  return allStats[date] || null
}

export function getAllStats(): Record<string, DailyStats> {
  const storage = getStorage()
  if (!storage) return {}

  return JSON.parse(storage.getItem(STORAGE_KEYS.STATS) || '{}')
}

export function saveStats(date: string, stats: Partial<DailyStats>): void {
  const storage = getStorage()
  if (!storage) return

  const allStats = JSON.parse(storage.getItem(STORAGE_KEYS.STATS) || '{}')

  allStats[date] = {
    youtube_subs: 0,
    youtube_views: 0,
    shorts_views: 0,
    skool_members: 0,
    ...allStats[date],
    ...stats,
  }

  storage.setItem(STORAGE_KEYS.STATS, JSON.stringify(allStats))
}

// Get stats as array sorted by date (for charts)
export function getStatsArray(): { date: string; stats: DailyStats }[] {
  const allStats = getAllStats()
  return Object.entries(allStats)
    .map(([date, stats]) => ({ date, stats }))
    .sort((a, b) => a.date.localeCompare(b.date))
}
