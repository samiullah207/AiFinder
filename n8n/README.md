# n8n Workflow Integration

Import `product-hunt-ai-tools-sync.json` into n8n.

## Required n8n environment variables

| Variable | Example | Purpose |
|----------|---------|---------|
| `N8N_API_KEY` | same value as backend `.env` | Authenticates write API calls |
| `AIFINDER_API_BASE_URL` | `http://localhost:3000` | Backend base URL (defaults to localhost) |

## Flow

```
Product Hunt (RSS feed)
  → Extract AI Tools
  → LLM Summary
  → Format Data
  → POST /api/tools/upsert
  → POST /api/tools/pricing (skipped when no plans)
  → POST /api/tools/releases (skipped when no releases)
  → Log Result
```

Direct PostgreSQL writes were removed. Duplicate detection is handled by the backend upsert logic (`productHuntId`, `slug`, or `websiteUrl`).

## Local verification

From the project root:

```powershell
powershell -File scripts/test-n8n-integration.ps1
```
