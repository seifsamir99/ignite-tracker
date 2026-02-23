'use client'

import { TaskCard } from '@/components/TaskCard'
import { StatsCard } from '@/components/StatsCard'
import { ProgressRing } from '@/components/ProgressRing'
import { getTasksForDate as getTaskDefinitions, formatDate, getDayNumber, calculateScore } from '@/lib/tasks'
import { getTasksForDate as getStoredTasks, getSettings, getStatsForDate, StoredTask } from '@/lib/storage'
import { Users, Video, Flame } from 'lucide-react'
import { format } from 'date-fns'
import { useState, useEffect } from 'react'

interface TaskWithStatus {
  type: string
  name: string
  description: string
  status: 'pending' | 'completed' | 'missed'
  date: string
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<TaskWithStatus[]>([])
  const [dayNumber, setDayNumber] = useState(1)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    youtube_subs: 0,
    shorts_views: 0,
    skool_members: 0,
  })

  const loadData = () => {
    const today = new Date()
    const dateStr = format(today, 'yyyy-MM-dd')

    // Get task definitions for today
    const taskDefinitions = getTaskDefinitions(today)

    // Get stored tasks for today
    const storedTasks = getStoredTasks(dateStr)

    // Get settings for day number calculation
    const settings = getSettings()
    const startDate = new Date(settings.start_date)
    setDayNumber(getDayNumber(startDate, today))

    // Merge definitions with stored status
    const mergedTasks = taskDefinitions.map(def => {
      const stored = storedTasks.find(t => t.task_type === def.type)
      return {
        type: def.type,
        name: def.name,
        description: def.description,
        status: (stored?.status || 'pending') as 'pending' | 'completed' | 'missed',
        date: dateStr,
      }
    })

    setTasks(mergedTasks)

    // Get latest stats
    const todayStats = getStatsForDate(dateStr)
    if (todayStats) {
      setStats({
        youtube_subs: todayStats.youtube_subs,
        shorts_views: todayStats.shorts_views,
        skool_members: todayStats.skool_members,
      })
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const today = new Date()
  const completedCount = tasks.filter(t => t.status === 'completed').length
  const totalCount = tasks.length
  const progress = calculateScore(completedCount, totalCount)

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-4" />
          <div className="h-6 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
            <div className="md:col-span-3 grid grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mb-2">
          <Flame className="h-5 w-5" />
          <span className="text-sm font-medium">Day {dayNumber}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          {formatDate(today)}
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
          {completedCount} of {totalCount} tasks completed
        </p>
      </div>

      {/* Progress and Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="md:col-span-1 flex justify-center items-center p-6 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <ProgressRing progress={progress} />
        </div>

        <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatsCard
            label="Subscribers"
            value={stats.youtube_subs}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            label="Shorts Views (7d)"
            value={stats.shorts_views}
            icon={<Video className="h-5 w-5" />}
          />
          <StatsCard
            label="Skool Members"
            value={stats.skool_members}
            icon={<Users className="h-5 w-5" />}
          />
        </div>
      </div>

      {/* Today's Tasks */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          Today&apos;s Tasks
        </h2>
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.type}
              type={task.type}
              name={task.name}
              description={task.description}
              status={task.status}
              date={task.date}
              onComplete={loadData}
            />
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500 dark:text-zinc-400">
              No tasks scheduled for today. Take a rest day! 🎉
            </p>
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-orange-50 to-red-50 p-6 dark:border-zinc-800 dark:from-orange-950/50 dark:to-red-950/50">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
          Daily Reminder
        </h3>
        <ul className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
          <li>• Use OpusClip to find clips, but manually review before posting</li>
          <li>• Reply to ALL comments - engagement matters</li>
          <li>• Stay on niche - only AI/automation content</li>
          <li>• Consistency beats perfection</li>
        </ul>
      </div>
    </div>
  )
}
