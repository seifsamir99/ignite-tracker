'use client'

import { StatsCard } from '@/components/StatsCard'
import { getStatsArray, saveStats } from '@/lib/storage'
import { Users, Eye, Video, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

interface ChartData {
  date: string
  youtube_subs: number
  youtube_views: number
  shorts_views: number
  skool_members: number
}

export default function StatsPage() {
  const [stats, setStats] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)

  const loadStats = () => {
    const statsArray = getStatsArray()
    const chartData = statsArray.map(({ date, stats }) => ({
      date,
      ...stats,
    }))
    setStats(chartData)
    setLoading(false)
  }

  useEffect(() => {
    loadStats()
  }, [])

  const handleFetchYouTube = async () => {
    setFetching(true)
    try {
      const response = await fetch('/api/youtube')
      const data = await response.json()

      if (response.ok && data.stats) {
        const today = format(new Date(), 'yyyy-MM-dd')
        saveStats(today, {
          youtube_subs: data.stats.subscriberCount,
          youtube_views: data.stats.viewCount,
          shorts_views: data.stats.shortsViews,
          skool_members: 0,
        })
        loadStats()
        alert(`YouTube stats updated! Subscribers: ${data.stats.subscriberCount.toLocaleString()}`)
      } else {
        alert('Failed to fetch YouTube stats: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error(error)
      alert('Error fetching YouTube stats')
    }
    setFetching(false)
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const latest = stats[stats.length - 1] || { youtube_subs: 0, youtube_views: 0, shorts_views: 0, skool_members: 0 }
  const weekAgo = stats[stats.length - 8] || latest

  // Calculate changes
  const subsChange = latest.youtube_subs - weekAgo.youtube_subs
  const viewsChange = latest.youtube_views - weekAgo.youtube_views
  const shortsChange = latest.shorts_views - weekAgo.shorts_views
  const skoolChange = latest.skool_members - weekAgo.skool_members

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          Stats
        </h1>
        <button
          onClick={handleFetchYouTube}
          disabled={fetching}
          className="flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <RefreshCw className={`h-4 w-4 ${fetching ? 'animate-spin' : ''}`} />
          {fetching ? 'Fetching...' : 'Fetch YouTube Stats'}
        </button>
      </div>
      <p className="text-zinc-500 dark:text-zinc-400 mb-8">
        Track your growth over time
      </p>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard
          label="Subscribers"
          value={latest.youtube_subs}
          change={subsChange}
          changeLabel="this week"
          icon={<Users className="h-5 w-5" />}
        />
        <StatsCard
          label="Total Views"
          value={latest.youtube_views}
          change={viewsChange}
          changeLabel="this week"
          icon={<Eye className="h-5 w-5" />}
        />
        <StatsCard
          label="Shorts Views"
          value={latest.shorts_views}
          change={shortsChange}
          changeLabel="this week"
          icon={<Video className="h-5 w-5" />}
        />
        <StatsCard
          label="Skool Members"
          value={latest.skool_members}
          change={skoolChange}
          changeLabel="this week"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      {stats.length > 1 ? (
        <>
          {/* Subscribers Chart */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 mb-6">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
              Subscriber Growth
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).getDate().toString()}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="#9ca3af"
                    domain={['dataMin - 50', 'dataMax + 50']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #3f3f46',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#fafafa' }}
                    formatter={(value) => [typeof value === 'number' ? value.toLocaleString() : value, 'Subscribers']}
                    labelFormatter={(label) => new Date(label as string).toLocaleDateString()}
                  />
                  <Line
                    type="monotone"
                    dataKey="youtube_subs"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Shorts Views Chart */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
              Shorts Views
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).getDate().toString()}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="#9ca3af"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #3f3f46',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#fafafa' }}
                    formatter={(value) => [typeof value === 'number' ? value.toLocaleString() : value, 'Views']}
                    labelFormatter={(label) => new Date(label as string).toLocaleDateString()}
                  />
                  <Line
                    type="monotone"
                    dataKey="shorts_views"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-zinc-500 dark:text-zinc-400 mb-4">
            No stats data yet. Click "Fetch YouTube Stats" to get started!
          </p>
        </div>
      )}

      {/* Note */}
      <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          <strong>Note:</strong> Stats are stored in your browser. Click "Fetch YouTube Stats" to update your data.
          Data will not sync across devices.
        </p>
      </div>
    </div>
  )
}
