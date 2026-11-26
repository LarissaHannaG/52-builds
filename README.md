# 52 Builds

One small thing built with AI every week, for a year. This is the public log.

A plain static site with no build step and no dependencies:

```
index.html     page structure
styles.css     all styling
app.js         renders the grid, stats and log from builds.json
builds.json    ← the only file you edit week to week
media/         demo clips (mp4/webm preferred, gif works too)
favicon.svg
```

## Preview locally

`fetch()` needs a server, so opening `index.html` straight from disk won't load the builds. Run one of these from this folder, then open http://localhost:8000:

```
python3 -m http.server 8000
# or
npx serve -l 8000
```

## Log a week

1. Add an object to the top of `builds` in `builds.json`:

```json
{
  "week": 3,
  "status": "wip",
  "title": "Name of the build",
  "summary": "One or two sentences on what it is.",
  "problem": "",
  "approach": "",
  "wrong": "",
  "time": "",
  "lesson": "",
  "tools": ["Claude Code"],
  "links": [{ "label": "Live demo", "url": "https://…" }],
  "media": { "src": "", "shape": "wide", "alt": "What the clip shows" }
}
```

2. On ship day, fill in the blanks and set `"status": "shipped"`. The grid stamps the week, and the streak and counters update by themselves.

Field notes:
- `status`: `"wip"`, `"shipped"` or `"joker"`. A joker week keeps the streak alive without an entry.
- `media.shape`: `"phone"` for mobile apps, `"wide"` for web or desktop.
- `media.src`: a path like `media/week-03.mp4`. Leave it empty to show the "Demo GIF coming soon" placeholder.
- `start` (top of the file) is the Monday of week 1. Every week number and deadline is counted from it.

## Making the demo clip

Record 5–10 seconds of the best moment, then shrink it to a small looping video:

```
ffmpeg -i recording.mov -t 10 -vf "fps=30,scale=720:-2" -an -c:v libx264 -crf 28 -preset veryfast -movflags +faststart media/week-03.mp4
```

For a phone recording, use `scale=-2:1280` instead. An mp4 like this is usually 10× smaller than the same clip as a GIF, and it autoplays muted on a loop.

## Deploy on GitHub Pages

1. Create a public repo, e.g. `52-builds`, and push this folder to `main`.
2. In the repo, go to Settings → Pages → Build and deployment → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`.
3. The site goes live at `https://<your-username>.github.io/52-builds/` within a minute or two. Every push to `main` redeploys it.

Optional: add a custom domain under the same Settings → Pages screen.
