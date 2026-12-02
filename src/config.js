export const config = {
  port: Number(process.env.PORT || 8080),
  token: process.env.TRENDING_API_TOKEN || '',
  youtubeKey: process.env.YOUTUBE_API_KEY || '',
  allowedOrigin: process.env.ALLOWED_ORIGIN || 'https://afreetools.com',
  cacheTtlMs: Math.max(1, Number(process.env.CACHE_TTL_MINUTES || 30)) * 60 * 1000,
  fetchTimeoutMs: Math.max(1000, Number(process.env.FETCH_TIMEOUT_MS || 12000)),
  maxItems: Math.max(1, Math.min(50, Number(process.env.MAX_ITEMS || 50))),
  version: '0.1.0',
};
