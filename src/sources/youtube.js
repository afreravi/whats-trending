import { config } from '../config.js';
import { cleanText, fetchJson, formatNumber } from '../util.js';

export async function youtube(region) {
  if (!config.youtubeKey) {
    throw new Error('YOUTUBE_API_KEY is not configured');
  }
  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('part', 'snippet,statistics');
  url.searchParams.set('chart', 'mostPopular');
  url.searchParams.set('regionCode', region);
  url.searchParams.set('maxResults', String(config.maxItems));
  url.searchParams.set('key', config.youtubeKey);

  const json = await fetchJson(url.toString(), { timeout: config.fetchTimeoutMs });
  const items = (json.items || []).map((video, index) => ({
    rank: index + 1,
    title: cleanText(video.snippet?.title),
    subtitle: cleanText(video.snippet?.channelTitle),
    url: `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`,
    image: video.snippet?.thumbnails?.medium?.url || video.snippet?.thumbnails?.default?.url || '',
    metric: `${formatNumber(Number(video.statistics?.viewCount || 0))} views`,
    metricValue: Number(video.statistics?.viewCount || 0),
    publishedAt: video.snippet?.publishedAt || '',
    extra: { categoryId: video.snippet?.categoryId || '' },
  }));

  return { success: true, source: 'youtube', region, items };
}
