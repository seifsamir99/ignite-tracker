import { NextRequest, NextResponse } from 'next/server'
import { getChannelStats, getShortsViews } from '@/lib/youtube'

export async function GET(request: NextRequest) {
  try {
    // Fetch YouTube stats
    const channelStats = await getChannelStats()
    const shortsViews = await getShortsViews()

    if (!channelStats) {
      return NextResponse.json(
        { error: 'Failed to fetch YouTube stats. Check your API key and Channel ID.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      stats: {
        subscriberCount: channelStats.subscriberCount,
        viewCount: channelStats.viewCount,
        videoCount: channelStats.videoCount,
        shortsViews: shortsViews,
      }
    })

  } catch (error) {
    console.error('Error fetching YouTube stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
