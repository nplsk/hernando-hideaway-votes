# Hernando's Hideaway — Design Vote Gallery

Shareable voting gallery for t-shirt mockups, logo sketches, and shirt colors.

## Run locally

```bash
npm install
cp .env.example .env   # add your Supabase anon key
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173), enter your name, and heart favorites.

Votes sync live via Supabase so everyone on the same link sees the same tally.

## Sections

- **Mockups** — filtered by design family (Classic, High Sun, Infinite Waves, Other)
- **Logo Sketches** — SVG mark explorations
- **Shirt Colors** — blank colorways by blank style
- **Results** — live leaderboard + your picks

## Environment

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```
