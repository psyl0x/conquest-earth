# Conquest: Earth

A turn-based strategy game inspired by Risk and Sean O'Connor's Conquest.

This project is pre-configured to deploy to **GitHub Pages** automatically. Push your code, and a few minutes later it's live on the web.

---

## Putting your game online (GitHub Pages)

Total time: about 10 minutes if you're new to GitHub. Once it's set up, every future change deploys automatically.

### Step 1 — Create a free GitHub account

If you don't have one, sign up at **https://github.com/signup**. Free tier is fine.

### Step 2 — Install Git on your computer (one-time)

Git is the tool that uploads code to GitHub. Check if you have it:

```
git --version
```

If you see a version number, skip to Step 3. Otherwise:
- **Windows:** download from https://git-scm.com (install with defaults)
- **macOS:** open Terminal and run `xcode-select --install`
- **Linux:** `sudo apt install git` (Ubuntu/Debian) or your distro's equivalent

### Step 3 — Create a new repository on GitHub

1. Go to **https://github.com/new**
2. Repository name: anything you like (e.g. `conquest-earth`)
3. Set it to **Public** (required for free GitHub Pages)
4. Don't tick "Add a README" — your local project already has one
5. Click **Create repository**

GitHub will show you a page with setup instructions. Keep this tab open — you'll need the repository URL.

### Step 4 — Push your code to GitHub

Open a terminal **inside the `conquest-gh` folder** (the unzipped project) and run these commands one at a time. Replace `YOUR-URL` with the URL from the GitHub page (looks like `https://github.com/yourname/conquest-earth.git`):

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR-URL
git push -u origin main
```

The first time you push, Git may ask you to log in. The easiest method is via the browser popup it shows. If it asks for a password instead, you'll need a **Personal Access Token** instead of your GitHub password — see https://docs.github.com/en/authentication for the current process.

### Step 5 — Enable GitHub Pages

1. On GitHub, go to your repository → **Settings** tab
2. In the left sidebar, click **Pages**
3. Under "Build and deployment" → **Source**, select **GitHub Actions**
4. That's it — no other settings needed

### Step 6 — Wait for the build

1. Go to your repo's **Actions** tab
2. You'll see a workflow running called "Deploy to GitHub Pages"
3. It takes about 1–2 minutes
4. When the green checkmark appears, your game is live!

### Step 7 — Visit your game

Your URL will be:

```
https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/
```

For example, if your GitHub username is `jane` and the repo is `conquest-earth`:
**https://jane.github.io/conquest-earth/**

You can share this URL with anyone, on any device.

---

## Updating your game later

Make a change in `src/Conquest.jsx`, then in the terminal:

```
git add .
git commit -m "Tweaked the AI"
git push
```

GitHub Actions will rebuild and redeploy automatically. About 2 minutes later your changes are live. You can watch progress under the **Actions** tab.

---

## Running locally first (recommended)

Before publishing, test it on your own machine:

```
npm install
npm run dev
```

Open the URL it shows (usually http://localhost:5173/). Press `Ctrl+C` to stop.

---

## Project structure

```
conquest-gh/
├── .github/
│   └── workflows/
│       └── deploy.yml      ← auto-deploys to GitHub Pages on push
├── src/
│   ├── main.jsx            ← React entry point
│   └── Conquest.jsx        ← the entire game
├── .gitignore              ← keeps node_modules out of GitHub
├── index.html              ← HTML entry, loads Tailwind from CDN
├── package.json            ← dependencies
├── vite.config.js          ← build config (uses './' so it works at any URL)
└── README.md
```

---

## Troubleshooting

**Actions tab shows a red ✗ instead of green ✓** — click into the failed run to see the error. Most common causes: a syntax error in your code, or you haven't set the Pages source to "GitHub Actions" (Step 5).

**Game loads but assets are broken (blank page, missing styles)** — make sure `vite.config.js` has `base: './'`. It's set correctly out of the box.

**"Permission denied" when running git push** — your GitHub credentials aren't configured. Easiest fix on Windows/Mac: install [GitHub CLI](https://cli.github.com/), then run `gh auth login`.

**Wanted a custom domain?** GitHub Pages supports those for free too. In your repo Settings → Pages, there's a "Custom domain" field. You'll need to own the domain and configure DNS — search "GitHub Pages custom domain" for current instructions.

---

## What's in this game

- 42 territories across 6 continents (real world map)
- 5 sea routes: North Atlantic, Bering Strait, South Atlantic, Indian Ocean, Strait of Malacca
- 3 AI opponents with distinct personalities (aggressive / opportunistic / defensive)
- Full Risk-style rules: continent bonuses, escalating card trade-ins, multi-round combat, player elimination

All game logic is in `src/Conquest.jsx`. Continent bonuses, AI difficulty, and the map data live near the top of that file.
