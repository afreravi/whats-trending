import { config } from '../config.js';
import { cleanText, fetchJson } from '../util.js';

export async function apple(region) {
  const cc = String(region || 'US').toLowerCase();
  // The marketingtools host 301s to this canonical host; call it directly to avoid the hop.
  const url = `https://rss.marketingtools.apple.com/api/v2/${cc}/apps/top-free/50/apps.json`;
  const json = await fetchJson(url, { timeout: config.fetchTimeoutMs });
  const results = json.feed?.results || [];

  const items = results.map((app, index) => ({
    rank: index + 1,
    title: cleanText(app.name),
    subtitle: cleanText(app.artistName),
    url: app.url || '',
    image: app.artworkUrl100 || '',
    metric: `#${index + 1} Free`,
    metricValue: null,
    publishedAt: app.releaseDate || '',
    extra: { genres: (app.genres || []).map((g) => g.name).join(', ') },
  }));

  return { success: true, source: 'apps', region, items };
}
