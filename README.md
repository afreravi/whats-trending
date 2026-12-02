# whats-trending service

Official-API trending data service for `afreetools.com`. Returns normalized JSON for the
`aft-trending` WordPress plugin.

## Endpoints

| Endpoint | Description |
|---|---|
| `GET /health` | Liveness |
| `GET /api/v1/sources` | Available sources and regions |
| `GET /api/v1/trending?source=youtube&region=US&limit=50` | Normalized items |

`/api/v1/*` requires `x-api-key: $TRENDING_API_TOKEN` when the token is set.

## Sources

| Key | Source | Regions | Key required |
|---|---|---|---|
| `youtube` | YouTube Data API v3 (`chart=mostPopular`) | US, GB, DE, FR, ES, IT, NL | `YOUTUBE_API_KEY` |
| `apps` | Apple iTunes RSS top-free | US, GB, DE, FR, ES, IT, NL | no |
| `wikipedia` | Wikimedia Pageviews | US, GB, DE, FR, ES, IT, NL | no |
| `crypto` | CoinGecko trending | global | no |
| `tech` | Hacker News top stories | global | no |

## Local run

```bash
npm install
TRENDING_API_TOKEN=dev YOUTUBE_API_KEY=... npm start
curl -s localhost:8080/health
curl -s -H 'x-api-key: dev' 'localhost:8080/api/v1/trending?source=apps&region=US&limit=5'
```

## Deploy on Render

1. Push this folder to the repo.
2. Render → New → Web Service → connect the repo.
3. Instance type **Starter** (Free spins down and is not suitable for production).
4. Health check path `/health`.
5. Set env vars: `TRENDING_API_TOKEN`, `YOUTUBE_API_KEY`, `ALLOWED_ORIGIN`.
6. Deploy.

No persistent disk is needed: the service is stateless and caches in memory. The WordPress
plugin stores snapshots for rank deltas.
