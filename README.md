# Ignite Tracker

A simple personal accountability tracker for the Ignite AI content growth plan. Track daily tasks, monitor YouTube stats, and stay consistent.

## Features

- **Daily Dashboard**: See today's tasks and progress at a glance
- **Task Completion**: Mark tasks done with one click
- **YouTube Integration**: Fetch subscriber count and views on demand
- **History Calendar**: Visual calendar of completed/missed tasks
- **Stats Charts**: Track growth over time
- **Local Storage**: All data stored in your browser (no database required)

## Quick Start

```bash
cd ignite-tracker
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Setup YouTube Stats (Optional)

To enable YouTube stats fetching:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project and enable YouTube Data API v3
3. Create an API key
4. Find your channel ID at youtube.com/account_advanced
5. Add to `.env.local`:

```env
YOUTUBE_API_KEY=your_api_key
YOUTUBE_CHANNEL_ID=UCxxxxxxxxxxxxxxxx
```

## Task Schedule

Based on the Ignite AI growth plan:

| Day | Tasks |
|-----|-------|
| Monday | Short, Skool post, Comments |
| Tuesday | Short, Comments |
| Wednesday | Short, Long-form video, Comments |
| Thursday | Short, Skool Live Q&A, Comments |
| Friday | Short, Comments |
| Saturday | Short, Skool post, Comments |
| Sunday | Rest / Batch create Shorts |

## Data Storage

All data is stored in your browser's localStorage:
- **Tasks**: Completion status by date
- **Settings**: Timezone, start date, channel ID
- **Stats**: YouTube data when fetched

Data persists across browser sessions but does not sync across devices.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Storage**: Browser localStorage

## Deploy to Vercel

1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Add YouTube environment variables (optional)
4. Deploy!

## License

MIT - Built for Ignite AI
