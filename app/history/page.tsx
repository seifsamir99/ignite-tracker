'use client'

import { getAllTasks, StoredTask } from '@/lib/storage'
import { format, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns'
import { CheckCircle, XCircle, Circle } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function HistoryPage() {
  const [tasksByDate, setTasksByDate] = useState<Record<string, StoredTask[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const allTasks = getAllTasks()
    setTasksByDate(allTasks)
    setLoading(false)
  }, [])

  const today = new Date()

  // Get all days of current month
  const monthStart = startOfMonth(today)
  const monthEnd = endOfMonth(today)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Calculate daily scores
  const dailyScores = daysInMonth.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd')
    const dayTasks = tasksByDate[dateStr] || []

    if (dayTasks.length === 0) {
      return { date: day, score: null, completed: 0, total: 0 }
    }

    const completed = dayTasks.filter(t => t.status === 'completed').length
    const total = dayTasks.length
    const score = Math.round((completed / total) * 100)

    return { date: day, score, completed, total }
  })

  const getScoreColor = (score: number | null) => {
    if (score === null) return 'bg-zinc-100 dark:bg-zinc-800'
    if (score >= 80) return 'bg-green-500'
    if (score >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-8" />
          <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
        History
      </h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-8">
        {format(today, 'MMMM yyyy')}
      </p>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 mb-8">
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-zinc-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells for days before month starts */}
          {Array.from({ length: (monthStart.getDay() + 6) % 7 }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {dailyScores.map(({ date, score, completed, total }) => {
            const isToday = format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
            const isFuture = date > today

            return (
              <div
                key={format(date, 'yyyy-MM-dd')}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center relative ${
                  isToday ? 'ring-2 ring-orange-500' : ''
                } ${isFuture ? 'opacity-40' : ''}`}
              >
                <div
                  className={`w-full h-full rounded-lg flex flex-col items-center justify-center ${
                    isFuture ? 'bg-zinc-50 dark:bg-zinc-800/50' : getScoreColor(score)
                  } ${score !== null && !isFuture ? 'text-white' : 'text-zinc-600 dark:text-zinc-400'}`}
                >
                  <span className="text-sm font-medium">{format(date, 'd')}</span>
                  {score !== null && !isFuture && (
                    <span className="text-xs">{completed}/{total}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500" />
            <span className="text-zinc-600 dark:text-zinc-400">80%+</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-500" />
            <span className="text-zinc-600 dark:text-zinc-400">50-79%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500" />
            <span className="text-zinc-600 dark:text-zinc-400">&lt;50%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-zinc-100 dark:bg-zinc-800" />
            <span className="text-zinc-600 dark:text-zinc-400">No tasks</span>
          </div>
        </div>
      </div>

      {/* Recent Tasks List */}
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
        Recent Activity
      </h2>

      <div className="space-y-3">
        {Object.entries(tasksByDate)
          .sort(([a], [b]) => b.localeCompare(a))
          .slice(0, 7)
          .map(([date, dayTasks]) => (
            <div
              key={date}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100 mb-3">
                {format(new Date(date), 'EEEE, MMMM d')}
              </h3>
              <div className="space-y-2">
                {dayTasks.map((task, idx) => (
                  <div key={`${task.task_type}-${idx}`} className="flex items-center gap-3">
                    {task.status === 'completed' ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : task.status === 'missed' ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <Circle className="h-5 w-5 text-zinc-400" />
                    )}
                    <span className={task.status === 'completed' ? 'text-zinc-500 line-through' : 'text-zinc-900 dark:text-zinc-100'}>
                      {task.task_name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

        {Object.keys(tasksByDate).length === 0 && (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500 dark:text-zinc-400">
              No task history yet. Start completing tasks to see your progress!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
