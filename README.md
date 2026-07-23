# Art Vault App

**The visual art cataloging app powered by Monarch Art Vault skill + ROSTR Agent Core**

Upload photos → AI catalogs → Export spreadsheet → Publish to marketplaces

## Stack

- **Frontend**: Next.js 15 + React 19 + Tailwind + shadcn/ui
- **Backend**: ROSTR Agent Core (PAL + NPAO orchestration)
- **Database**: Supabase (Postgres + Storage)
- **AI**: Claude Sonnet 4 via Anthropic API
- **Auth**: Supabase Auth (Google, email)

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Art Vault App                         │
├─────────────────────────────────────────────────────────┤
│  Next.js Frontend                                        │
│  ├── /upload     → Drag & drop photos                   │
│  ├── /catalog    → View/edit cataloged works            │
│  ├── /review     → Approve duplicates/metadata          │
│  ├── /export     → CSV/Excel/Google Sheets              │
│  └── /publish    → Marketplace drafts                   │
├─────────────────────────────────────────────────────────┤
│  ROSTR Agent Core                                        │
│  ├── PAL         → Intent compilation                   │
│  ├── NPAO        → Phase routing (intake/catalog/prep)  │
│  └── Agents      → Cataloger, Deduper, Preparer         │
├─────────────────────────────────────────────────────────┤
│  Supabase                                                │
│  ├── works       → Cataloged art records                │
│  ├── assets      → File metadata + hashes               │
│  ├── storage     → Originals + thumbnails               │
│  └── approvals   → Audit log                            │
└─────────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# Install
pnpm install

# Set up environment
cp .env.example .env.local
# Add: ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY

# Run dev
pnpm dev
```

## Monarch Art Vault Skill

This app is the hosted implementation of the open-source [Monarch Art Vault](https://github.com/diamitani/monarch-art-vault) skill.

## License

MIT — Diamitani Industries
