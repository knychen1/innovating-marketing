# Marco's 40th Birthday Invitation - PRD

## Problem Statement
Create a landing page for Marco's 40th birthday invitation. Style: professional, simple, classy, modern, black and gold only (#C9A227). Features include Google Maps integration, RSVP via WhatsApp, countdown timer, Marco's photo, and a "Share your Memories" photo/video gallery with upload/download, admin deletion, and optional text descriptions on hover.

## Tech Stack
- Frontend: React + Tailwind CSS + Lucide React icons
- Backend: FastAPI + Motor (async MongoDB driver)
- Database: MongoDB
- Media Storage: Base64 in MongoDB

## Architecture
- `/app/frontend/src/App.js` — Single-page React app with all sections
- `/app/frontend/src/App.css` — Art Deco black/gold theme styling
- `/app/backend/server.py` — FastAPI with /api prefix routes

## Key API Endpoints
- `GET /api/memories` — Fetch all uploaded media
- `POST /api/memories/upload` — Upload photo/video with optional description (multipart form)
- `DELETE /api/memories/{photo_id}?password=marco40` — Admin delete

## DB Schema (memory_photos collection)
```
{id, filename, content_type, data (base64), description (optional), uploaded_by, uploaded_at}
```

## Implemented Features (All Complete)
- [x] Hero section with countdown timer to Aug 22, 2026
- [x] Marco's photo with grayscale-to-color hover effect
- [x] Event details (date, time, dress code)
- [x] WhatsApp RSVP buttons (prefilled "I'll be there" / "Can't make it")
- [x] Google Maps embed for Soulmate Bar, Vienna
- [x] "Share Your Memories" photo/video gallery
- [x] Upload with optional text descriptions
- [x] Description display on hover (gallery grid) and in lightbox
- [x] Download individual photos and "Download All"
- [x] Admin delete with password protection (marco40)
- [x] Art Deco black & gold theme throughout

## Backlog
- P2: Refactor media storage from Base64/MongoDB to file system (16MB document limit risk)
