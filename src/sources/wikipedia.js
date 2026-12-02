import { config } from '../config.js';
import { fetchJson, formatNumber, safeDecode } from '../util.js';

const PROJECTS = {
  US: 'en.wikipedia',
  GB: 'en.wikipedia',
  DE: 'de.wikipedia',
  FR: 'fr.wikipedia',
  ES: 'es.wikipedia',
  IT: 'it.wikipedia',
  NL: 'nl.wikipedia',
};

const SKIP = new Set([
  'Main_Page',
  'Special:Search',
  'Special:Log',
  'Wikipedia:Featured_articles',
  '-',
]);

export async function wikipedia(region) {
  const project = PROJECTS[region] || 'en.wikipedia';
  const lang = project.split('.')[0];
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/${project}/all-access/${y}/${m}/${day}`;

  const json = await fetchJson(url, { timeout: config.fetchTimeoutMs });
  const articles = json.items?.[0]?.articles || [];

  const items = articles
    .filter(
      (a) =>
        a.article &&
        !SKIP.has(a.article) &&
        !a.article.includes(':') &&
        !a.article.startsWith('Special:'),
    )
    .slice(0, config.maxItems)
    .map((a, index) => ({
      rank: index + 1,
      title: safeDecode(a.article).replace(/_/g, ' '),
      subtitle: project,
      url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(a.article)}`,
      image: '',
      metric: `${formatNumber(a.views)} views`,
      metricValue: a.views,
      publishedAt: '',
      extra: { project },
    }));

  return { success: true, source: 'wikipedia', region, items };
}
