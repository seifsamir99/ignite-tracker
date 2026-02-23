'use client'

import { useState, useEffect } from 'react'
import { Save, RefreshCw, Clock, Youtube } from 'lucide-react'
import { getSettings, saveSettings } from '@/lib/storage'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    timezone: 'Asia/Dubai',
    youtubeChannelId: '',
    startDate: new Date().toISOString().split('T')[0]
  })
  const [isSaving, setIsSaving] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = getSettings()
    setSettings({
      timezone: stored.timezone,
      youtubeChannelId: stored.youtube_channel_id,
      startDate: stored.start_date,
    })
    setLoaded(true)
  }, [])

  const handleSave = () => {
    setIsSaving(true)
    saveSettings({
      timezone: settings.timezone,
      youtube_channel_id: settings.youtubeChannelId,
      start_date: settings.startDate,
    })
    setTimeout(() => {
      setIsSaving(false)
      alert('Settings saved!')
    }, 300)
  }

  const handleFetchYouTube = async () => {
    setIsFetching(true)
    try {
      const response = await fetch('/api/youtube')
      const data = await response.json()
      if (response.ok && data.stats) {
        alert(`YouTube stats fetched! Subscribers: ${data.stats.subscriberCount.toLocaleString()}`)
      } else {
        alert('Failed to fetch YouTube stats: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error(error)
      alert('Error fetching YouTube stats')
    }
    setIsFetching(false)
  }

  if (!loaded) {
    return (
      <div className="p-4 md:p-8 max-w-2xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-8" />
          <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
        Settings
      </h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-8">
        Configure your tracker preferences
      </p>

      <div className="space-y-6">
        {/* Schedule Settings */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="h-5 w-5 text-zinc-500" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Schedule
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Timezone
              </label>
              <select
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              >
                <option value="Asia/Dubai">Dubai (GMT+4)</option>
                <option value="America/New_York">New York (EST)</option>
                <option value="America/Los_Angeles">Los Angeles (PST)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Europe/Paris">Paris (CET)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Start Date (Day 1)
              </label>
              <input
                type="date"
                value={settings.startDate}
                onChange={(e) => setSettings({ ...settings, startDate: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        {/* YouTube Settings */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-3 mb-4">
            <Youtube className="h-5 w-5 text-zinc-500" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              YouTube Integration
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Channel ID
              </label>
              <input
                type="text"
                value={settings.youtubeChannelId}
                onChange={(e) => setSettings({ ...settings, youtubeChannelId: e.target.value })}
                placeholder="UCxxxxxxxxxxxxxxxx"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <p className="mt-1 text-xs text-zinc-500">
                Find your channel ID at youtube.com/account_advanced
              </p>
            </div>

            <button
              onClick={handleFetchYouTube}
              disabled={isFetching}
              className="flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              {isFetching ? 'Fetching...' : 'Fetch YouTube Stats Now'}
            </button>
          </div>
        </div>

        {/* Info Note */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <strong>Note:</strong> Settings are stored in your browser localStorage.
            They will persist across sessions but not sync across devices.
          </p>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 py-3 font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
