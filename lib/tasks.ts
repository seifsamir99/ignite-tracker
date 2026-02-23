import { format, getDay } from 'date-fns'

export interface TaskDefinition {
  type: 'short' | 'longform' | 'skool_post' | 'skool_live' | 'comments' | 'skool_outreach'
  name: string
  description: string
  days: number[] // 0 = Sunday, 1 = Monday, etc.
}

// Task schedule based on the growth plan
export const TASK_DEFINITIONS: TaskDefinition[] = [
  {
    type: 'short',
    name: 'Post YouTube Short',
    description: 'Post 1 Short from your existing videos (use OpusClip, review manually)',
    days: [1, 2, 3, 4, 5, 6] // Monday to Saturday
  },
  {
    type: 'longform',
    name: 'Post Long-form Video',
    description: 'Upload your weekly long-form video (no promotion!)',
    days: [3] // Wednesday only
  },
  {
    type: 'skool_post',
    name: 'Post on Skool',
    description: 'Share value content or discussion post in Skool community',
    days: [1, 6] // Monday and Saturday
  },
  {
    type: 'skool_live',
    name: 'Skool Live Q&A',
    description: 'Host live Q&A session (even if only 2 people show up!)',
    days: [4] // Thursday
  },
  {
    type: 'comments',
    name: 'Reply to Comments',
    description: 'Reply to ALL comments on YouTube and Skool',
    days: [1, 2, 3, 4, 5, 6] // Monday to Saturday
  },
  {
    type: 'skool_outreach',
    name: 'Engage Other Skool Communities',
    description: 'Post value in 2-3 other communities, engage genuinely, drive interest to yours',
    days: [1, 2, 3, 4, 5, 6] // Monday to Saturday
  }
]

// Get tasks for a specific date
export function getTasksForDate(date: Date): TaskDefinition[] {
  const dayOfWeek = getDay(date)
  return TASK_DEFINITIONS.filter(task => task.days.includes(dayOfWeek))
}

// Get task count for a date
export function getTaskCountForDate(date: Date): number {
  return getTasksForDate(date).length
}

// Format date for display
export function formatDate(date: Date): string {
  return format(date, 'EEEE, MMMM d, yyyy')
}

// Get day number since start (Day 1, Day 2, etc.)
export function getDayNumber(startDate: Date, currentDate: Date): number {
  const diffTime = Math.abs(currentDate.getTime() - startDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays + 1
}

// Calculate completion score
export function calculateScore(completed: number, total: number): number {
  if (total === 0) return 100
  return Math.round((completed / total) * 100)
}

// Get streak emoji based on weeks
export function getStreakEmoji(weeks: number): string {
  if (weeks >= 12) return '🏆'
  if (weeks >= 8) return '⭐'
  if (weeks >= 4) return '🔥'
  if (weeks >= 2) return '✨'
  return '🌱'
}
