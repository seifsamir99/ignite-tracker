'use client'

import { CheckCircle, Circle, Clock } from 'lucide-react'
import { useState } from 'react'
import { completeTask } from '@/lib/storage'

interface TaskCardProps {
  type: string
  name: string
  description: string
  status: 'pending' | 'completed' | 'missed'
  date: string
  onComplete?: () => void
}

export function TaskCard({ type, name, description, status, date, onComplete }: TaskCardProps) {
  const [currentStatus, setCurrentStatus] = useState(status)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleComplete = () => {
    if (currentStatus === 'completed') return

    setIsAnimating(true)

    // Save to localStorage
    completeTask(date, type, name)
    setCurrentStatus('completed')

    // Callback to refresh parent
    setTimeout(() => {
      setIsAnimating(false)
      onComplete?.()
    }, 300)
  }

  const statusStyles = {
    pending: 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
    completed: 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950',
    missed: 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950'
  }

  const StatusIcon = currentStatus === 'completed' ? CheckCircle : currentStatus === 'missed' ? Clock : Circle

  return (
    <div className={`rounded-xl border p-4 transition-all ${statusStyles[currentStatus]}`}>
      <div className="flex items-start gap-4">
        <button
          onClick={handleComplete}
          disabled={currentStatus !== 'pending'}
          className={`mt-0.5 flex-shrink-0 transition-colors ${
            currentStatus === 'completed'
              ? 'text-green-600 dark:text-green-400'
              : currentStatus === 'missed'
              ? 'text-red-400 dark:text-red-500'
              : 'text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300'
          }`}
        >
          <StatusIcon className={`h-6 w-6 ${isAnimating ? 'animate-pulse' : ''}`} />
        </button>

        <div className="flex-1 min-w-0">
          <h3 className={`font-medium ${
            currentStatus === 'completed' ? 'line-through text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'
          }`}>
            {name}
          </h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        </div>

        {currentStatus === 'pending' && (
          <button
            onClick={handleComplete}
            className="flex-shrink-0 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Done
          </button>
        )}

        {currentStatus === 'completed' && (
          <span className="flex-shrink-0 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-900 dark:text-green-300">
            Completed
          </span>
        )}

        {currentStatus === 'missed' && (
          <span className="flex-shrink-0 rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700 dark:bg-red-900 dark:text-red-300">
            Missed
          </span>
        )}
      </div>
    </div>
  )
}
