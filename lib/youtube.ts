const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
const YOUTUBE_CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID

interface ChannelStats {
  subscriberCount: number
  viewCount: number
  videoCount: number
}

interface VideoStats {
  id: string
  title: string
  views: number
  likes: number
  publishedAt: string
}

export async function getChannelStats(): Promise<ChannelStats | null> {
  if (!YOUTUBE_API_KEY || !YOUTUBE_CHANNEL_ID) {
    console.error('YouTube API key or Channel ID not configured')
    return null
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${YOUTUBE_CHANNEL_ID}&key=${YOUTUBE_API_KEY}`
    )

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`)
    }

    const data = await response.json()

    if (!data.items || data.items.length === 0) {
      throw new Error('Channel not found')
    }

    const stats = data.items[0].statistics

    return {
      subscriberCount: parseInt(stats.subscriberCount, 10),
      viewCount: parseInt(stats.viewCount, 10),
      videoCount: parseInt(stats.videoCount, 10)
    }
  } catch (error) {
    console.error('Error fetching channel stats:', error)
    return null
  }
}

export async function getRecentVideos(maxResults: number = 10): Promise<VideoStats[]> {
  if (!YOUTUBE_API_KEY || !YOUTUBE_CHANNEL_ID) {
    console.error('YouTube API key or Channel ID not configured')
    return []
  }

  try {
    // First, get the uploads playlist ID
    const channelResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${YOUTUBE_CHANNEL_ID}&key=${YOUTUBE_API_KEY}`
    )

    if (!channelResponse.ok) {
      throw new Error(`YouTube API error: ${channelResponse.status}`)
    }

    const channelData = await channelResponse.json()
    const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads

    // Get videos from uploads playlist
    const playlistResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${maxResults}&key=${YOUTUBE_API_KEY}`
    )

    if (!playlistResponse.ok) {
      throw new Error(`YouTube API error: ${playlistResponse.status}`)
    }

    const playlistData = await playlistResponse.json()
    const videoIds = playlistData.items.map((item: any) => item.snippet.resourceId.videoId).join(',')

    // Get statistics for each video
    const statsResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds}&key=${YOUTUBE_API_KEY}`
    )

    if (!statsResponse.ok) {
      throw new Error(`YouTube API error: ${statsResponse.status}`)
    }

    const statsData = await statsResponse.json()

    return statsData.items.map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      views: parseInt(item.statistics.viewCount, 10),
      likes: parseInt(item.statistics.likeCount, 10),
      publishedAt: item.snippet.publishedAt
    }))
  } catch (error) {
    console.error('Error fetching recent videos:', error)
    return []
  }
}

export async function getShortsViews(): Promise<number> {
  // Get recent videos and filter for Shorts (typically < 60 seconds)
  // YouTube API doesn't have a direct Shorts filter, so we get recent uploads
  // and sum views from videos posted in the last 7 days
  const videos = await getRecentVideos(20)

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const recentVideos = videos.filter(v => new Date(v.publishedAt) >= sevenDaysAgo)

  return recentVideos.reduce((sum, video) => sum + video.views, 0)
}
