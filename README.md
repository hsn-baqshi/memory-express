# Princess Poppy's Memory Express

A gentle photographic-memory train adventure for a nearly-four-year-old princess
lover with a wonderful memory. Ride the Dream Line through five pastel worlds,
meet nine animal friends, and learn a little English on every stop.

**Play:** https://hsn-baqshi.github.io/memory-express/

## The journey

- **20 stops** across Firefly Hollow, Petal Station, Shell Cove, Moonbeam Meadow
  and Rainbow Castle.
- **Three memories at every stop** — 60 short, gentle rounds.
- **Five different memory mechanics**:
  - **Memory Trail** — watch a path of glowing friends, then tap the same path.
  - **Parade Seats** — remember exactly who sat in each seat.
  - **Best Friends** — remember which friends were holding hands.
  - **Who Is Missing?** — study a group photo, then spot the absent friend.
  - **Pack the Train** — recall exactly which friends were on the tray.
- **A living world** — every completed stop lights a lantern, wakes an animal
  friend, and blooms flowers in the world behind the game. The train keeps
  travelling, the clouds drift, fireflies twinkle and the background changes
  with each world.
- **English word magic** — tap friends and treasures while studying to hear
  their English names. Every stop teaches a new word, and every completed stop
  unlocks a narrated two-sentence animal story in the **Memory Book**.
- **No pressure** — no timers, no failure screens, no penalties, no ads, no
  accounts, no analytics, no purchases. Unlimited retries and Pip's hints.

After all twenty lanterns glow, the Rainbow Castle finale gathers every friend
for a keepsake celebration.

## For grown-ups

- Progress is saved on the device automatically.
- Sound can be switched off with the speaker button in the top bar.
- Once opened online, the whole game works offline (all art and narration is
  cached by the service worker).
- On a tablet, use **Add to Home Screen** for a full-screen app-like experience.

## Development

```bash
npm install
npm start              # http://localhost:8130
npm run build:sw       # regenerate the offline service worker
npx playwright test    # full end-to-end suite
```

The static game lives in `www/`. Narration scripts live in
`tools/narration-lines.json`; regenerate clips with:

```bash
python tools/generate-audio.py
```

The voice is `en-US-AnaNeural` via `edge-tts`.

## Privacy

The game stores only local progress and a sound preference. It makes no network
requests after loading and collects nothing.
