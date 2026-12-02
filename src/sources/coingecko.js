import { config } from '../config.js';
import { cleanText, fetchJson } from '../util.js';

export async function coingecko() {
  const json = await fetchJson('https://api.coingecko.com/api/v3/search/trending', {
    timeout: config.fetchTimeoutMs,
  });
  const coins = json.coins || [];

  const items = coins.slice(0, config.maxItems).map((entry, index) => {
    const coin = entry.item || {};
    const change = coin.data?.price_change_percentage_24h?.usd;
    const changeNum = change == null ? null : Number(change);
    return {
      rank: index + 1,
      title: cleanText(`${coin.name || 'Unknown'} (${(coin.symbol || '').toUpperCase()})`),
      subtitle: `Market cap rank #${coin.market_cap_rank ?? '—'}`,
      url: coin.id ? `https://www.coingecko.com/en/coins/${coin.id}` : '',
      image: coin.thumb || '',
      metric: changeNum == null ? 'Trending' : `${changeNum >= 0 ? '+' : ''}${changeNum.toFixed(2)}% 24h`,
      metricValue: changeNum,
      publishedAt: '',
      extra: { marketCapRank: coin.market_cap_rank ?? null },
    };
  });

  return { success: true, source: 'crypto', region: 'US', items };
}
