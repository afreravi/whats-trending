import { config } from './config.js';
import { getCached } from './cache.js';
import { REGIONS, SOURCES } from './registry.js';

export async function trending(source, region, limit) {
  const def = SOURCES[source];
  if (!def) {
    const err = new Error(`Unknown source: ${source}`);
    err.status = 400;
    throw err;
  }
  const reg = def.regions ? String(region || 'US').toUpperCase() : 'US';
  if (def.regions && !REGIONS[reg]) {
    const err = new Error(`Unknown region: ${region}`);
    err.status = 400;
    throw err;
  }

  const data = await getCached(source, reg, () => def.load(reg), config.cacheTtlMs);
  const out = { ...data };
  if (limit && Array.isArray(out.items)) {
    out.items = out.items.slice(0, limit);
  }
  return out;
}

export function sourcesPayload() {
  const sources = {};
  for (const [key, def] of Object.entries(SOURCES)) {
    sources[key] = { label: def.label, regions: def.regions };
  }
  return { success: true, sources, regions: REGIONS };
}
