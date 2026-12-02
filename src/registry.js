import { youtube } from './sources/youtube.js';
import { apple } from './sources/apple.js';
import { wikipedia } from './sources/wikipedia.js';
import { coingecko } from './sources/coingecko.js';
import { hackernews } from './sources/hackernews.js';

export const SOURCES = {
  youtube: { label: 'YouTube Trending', regions: true, load: youtube },
  apps: { label: 'Top Apps Today', regions: true, load: apple },
  wikipedia: { label: 'Most-Read Wikipedia', regions: true, load: wikipedia },
  crypto: { label: 'Trending Crypto', regions: false, load: coingecko },
  tech: { label: 'Trending in Tech', regions: false, load: hackernews },
};

export const REGIONS = {
  US: 'United States',
  GB: 'United Kingdom',
  DE: 'Germany',
  FR: 'France',
  ES: 'Spain',
  IT: 'Italy',
  NL: 'Netherlands',
};
