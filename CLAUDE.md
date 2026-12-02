# What's Bitcoin's Price? — Data Dive site

whatsbitcoinsprice.com: live BTC price, a free Up or Down next-move game, "Bitcoin in real life" purchasing-power comparisons, and The Daily Bitcoin find. It is tracked in Operation Data Dive under the slug `bitcoin-price`.

## Quick stats lookup

Before answering questions about traffic or engagement, fetch live data:
```bash
API_KEY=$(grep API_KEY ~/Development/code/data-dive/.env.local | cut -d= -f2)
curl -s -H "X-API-Key: $API_KEY" "https://data-dive-sean-tarzys-projects.vercel.app/api/status/bitcoin-price?period=7d"
```

## Site facts

- **GA4 property:** `properties/263613663` (measurement ID `G-3YJ9Y1X9HP`, set via `NEXT_PUBLIC_MEASUREMENT_ID`), reporting timezone America/Los_Angeles
- **Category:** interactive-tool
- **Deploys:** pushes to `main` deploy to Cloudflare via `.github/workflows/cloudflare-deploy.yml`; change `main` only through a PR
- **Analytics module:** `src/services/analytics.ts`. It is this site's own allowlisted event set, not the shared Data Dive Tier 1/Tier 2 module; see `docs/analytics.md` for the event plan and privacy rules

## Reading the numbers

- Traffic spikes here have so far been scripted browsers, not people (Oct 3–6 and Dec 1, 2026). Before trusting a spike, break it down by minute, country and screen resolution: same-minute arrivals from several countries, 480x720 "iPhones" and identical click paths mean automation.
- `looksAutomated` in the analytics module filters the signals those visits showed. Data before that filter shipped includes them.
- Real engagement shows up as `game_round_locked`, `game_replay` and `newsletter_signup`, which the scripted visits did not produce.
