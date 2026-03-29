# BLH — Video Streaming Platform

## Overview

**BLH** — a full-stack video streaming platform inspired by YouTube, Netflix, and TikTok. Dark cinematic design with Poppins font. Features include: Netflix-style banner, Scrolls (TikTok-style shorts), long-form videos, series/episodes, trending, search, user profiles, and a dedicated upload pipeline with FFmpeg HLS processing.

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: 24
- **Package manager**: pnpm
- **TypeScript**: 5.x
- **Frontend**: React + Vite + Tailwind CSS + React Query (`artifacts/blh`)
- **API gateway**: Express 5 + MongoDB (`artifacts/api-server`)
- **Upload service**: Fastify + FFmpeg HLS processing (`artifacts/upload-service`)
- **Database**: MongoDB (via `MONGODB_URI` env var)
- **Auth**: JWT (`JWT_SECRET` env var)
- **CDN**: Local simulation (`/tmp/blh-cdn/`), GCS hook available

## Architecture

```text
workspace/
├── artifacts/
│   ├── blh/                 # React + Vite frontend (served at /)
│   ├── api-server/          # Express API + upload proxy (served at /api)
│   └── upload-service/      # Fastify upload service (port 8008, internal only)
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Zod schemas (codegen)
│   └── db/                  # (legacy Drizzle — unused)
├── scripts/                 # seed.ts for MongoDB
├── pnpm-workspace.yaml
└── replit.md
```

## Services & Ports

| Service | Port | Path | Notes |
|---|---|---|---|
| BLH frontend | 25144 | `/` | React + Vite, hot reload |
| API server | 8080 | `/api` | Express, proxies upload routes |
| Upload service | 8008 | internal | Fastify + FFmpeg HLS |

## Upload Pipeline

1. Browser POSTs multipart video to `/api/upload` (Express proxy)
2. Express forwards to `http://localhost:8008/upload` (upload-service)
3. Upload service saves temp file, creates UploadJob in MongoDB
4. In-memory job queue (no Redis) picks up and processes async:
   - Probe video duration → detect short (≤120s) or long
   - Convert to HLS: 360p/720p/1080p with 6s segments
   - Extract thumbnail at 10%
   - Upload to local CDN (`/tmp/blh-cdn/`) or GCS (when configured)
   - Save metadata to Video/Short MongoDB collection
5. Frontend polls `/api/upload/status/:jobId` every 2s
6. On `completed`, shows thumbnail + navigation buttons

## MongoDB Collections

- **users** — profiles, follower/following counts, verified, avatar
- **videos** — long-form content, HLS playlist URL, thumbnails, engagement
- **shorts** — short-form ≤120s, music pill, part numbers
- **series** — video/short series, episodes, seasons
- **comments** — nested comments on videos/shorts
- **interactions** — likes, saves, shares, watch events
- **uploadjobs** — async processing job status

## Key Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string (required) |
| `JWT_SECRET` | JWT signing secret for upload auth |
| `UPLOAD_PORT` | Upload service port (default 8008) |
| `FFMPEG_BIN` | Path to ffmpeg binary (auto-detected) |
| `VIDEO_CDN_URL` | CDN base URL for HLS (optional, local fallback) |
| `THUMBNAIL_CDN_URL` | CDN base for thumbnails (optional) |

## Frontend Pages

| Route | Component | Description |
|---|---|---|
| `/` | Home | Banner slider + feed (scrolls + videos alternating) |
| `/scrolls` | Scrolls | Full-screen TikTok-style viewer |
| `/search` | Search | 3-column scrolls default, tabs for videos/series |
| `/trending` | Trending | Scrolls/Videos/Series tabs, rank badges |
| `/upload` | Upload | Drag & drop video upload with progress |
| `/profile/:id` | Profile | User channel with stats and content |
| `/video/:id` | VideoDetail | HLS video player |

## Design System

- **Font**: Poppins (600/700) for display, system sans for body
- **Colors**: Deep black `#080808` bg, primary accent (CSS var)
- **Layout**: Slim desktop sidebar `w-52`, always-visible bottom nav
- **Components**: `BottomNav`, `DesktopSidebar`, `TopNav` in `Navigation.tsx`
- **Banner**: 16:9 Netflix-style, no CTA buttons, title bottom-left, dots bottom-center

## HLS Configuration

- Resolutions: 360p (800k), 720p (2500k), 1080p (5000k)
- Segment duration: 6 seconds
- Format: HLS (`.m3u8` master + per-resolution playlists)
- Temp dirs: `/tmp/blh-uploads/` (raw) → `/tmp/blh-hls/` (HLS) → `/tmp/blh-cdn/` (served)
