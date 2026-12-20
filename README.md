# Veil of Power Zone engine (DFZ-EcoBoost)

A YouTube channel that runs itself: power, self-mastery and attraction for men - Machiavelli, the Stoics and the
modern gentleman. One 10-15 minute video every morning at **5 AM New York**, 7 days a week, a **Short** 2 hours
later, and comment replies **Mon, Wed and Fri (max 15 per run)**. Runs on GitHub Actions; uses the **DFZ-EcoBoost**
Google Cloud project for YouTube and **Cloudflare Workers AI** (free daily allowance) for the pictures.

## What one daily run does
1. **Finds the topic** from what's working in the niche (200k+ views): "how to control a room without saying a word",
   stoicism, laws of power, the gentleman, charisma, body language, reading people, discipline. Never copies.
2. **Writes the script**: a bold hook, 4-7 principles (what, why, how to use it today), a comment question,
   a weekly challenge. Values built in: self-mastery and respect - never manipulating or degrading anyone.
   Only short public-domain quotes it is sure of (Machiavelli, Marcus Aurelius, Seneca, Epictetus...).
3. **Makes the pictures** with Cloudflare (FLUX.1 schnell) in one dark cinematic oil-painting style, about 42 per
   video plus 6 for the Short and 1 thumbnail, each with a slow camera move. If Cloudflare fails or the free
   allowance runs out, a dark gold fallback background is used - a video is never lost over a picture.
4. **Narrates** with Kokoro's deep British voice (George), slow and measured.
5. **Uploads** at 5 AM with chapters, tags (400-450 characters, the all-channel rule), hashtags, thumbnail and
   playlist; the Short follows; you get an email report.

## Secrets (repo → Settings → Secrets and variables → Actions)
| Secret | What |
|---|---|
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | DFZ-EcoBoost login client (own project = own YouTube daily limit) |
| `DRIVE_REFRESH_TOKEN` | OAuth Playground token, jimmy@voralltech.com (Drive + Gmail) |
| `YT_REFRESH_TOKEN` | OAuth Playground token with the Veil of Power Zone channel selected |
| `GEMINI_API_KEY` | the channel's Gemini key |
| `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` | Cloudflare Workers AI |

## Run it by hand
Actions → "Veil of Power Zone daily video" → Run workflow → `check` (tests every connection incl. Cloudflare and
emails you), `test` (preview in Artifacts, no upload), `publish_now` or `normal`.
