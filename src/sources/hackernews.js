import { config } from '../config.js';
import { cleanText, fetchJson } from '../util.js';

export async function hackernews() {
  const ids = await fetchJson('https://hacker-news.firebaseio.com/v0/topstories.json', {
    timeout: config.fetchTimeoutMs,
  });
  const top = (Array.isArray(ids) ? ids : []).slice(0, config.maxItems);

  const stories = await Promise.all(
    top.map((id) =>
      fetchJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
        timeout: config.fetchTimeoutMs,
      }).catch(() => null),
    ),
  );

  const items = stories
    .filter((s) => s && s.title)
    .map((s, index) => ({
      rank: index + 1,
      title: cleanText(s.title),
      subtitle: s.by ? `by ${s.by}` : '',
      url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
      image: '',
      metric: `${s.score || 0} points`,
      metricValue: s.score || 0,
      publishedAt: s.time ? new Date(s.time * 1000).toISOString() : '',
      extra: {
        comments: s.descendants || 0,
        hnUrl: `https://news.ycombinator.com/item?id=${s.id}`,
      },
    }));

  return { success: true, source: 'tech', region: 'US', items };
}
