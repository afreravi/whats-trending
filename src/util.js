export async function fetchJson(url, { headers = {}, timeout } = {}) {
  const res = await fetch(url, {
    headers: {
      accept: 'application/json',
      'user-agent': 'whats-trending/0.1 (+https://afreetools.com)',
      ...headers,
    },
    signal: AbortSignal.timeout(timeout || 12000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
  }
  return res.json();
}

export function formatNumber(n) {
  const v = Number(n) || 0;
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, '')}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(v);
}

export function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}
