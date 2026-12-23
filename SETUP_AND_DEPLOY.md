# Rent or Delulu — Zero-Install Launch Guide (5 Minutes, $0/mo)

No Node.js, Git, npm, or Wrangler installation required on your PC. Everything builds and runs in the cloud.

---

## Step 1: Create an Empty GitHub Repo (30 seconds)
1. Go to https://github.com/new
2. Name it `rent-or-delulu` (Public or Private — both work free with Cloudflare Pages).
3. Click **Create repository** (leave it empty).

## Step 2: Create a GitHub Token (30 seconds)
1. Go to https://github.com/settings/tokens/new
2. Give it a note like `rent-or-delulu-publish`.
3. Check **`repo`** (and optionally **`workflow`** if you want automated D1 SQL migrations).
4. Click **Generate token** and copy the `ghp_...` string.

## Step 3: One-Click Publish from Windows
1. Extract this ZIP folder anywhere (e.g. `Desktop\rent-or-delulu`).
2. Double-click **`publish.bat`**.
3. Enter your GitHub username, repo name (`rent-or-delulu`), and token.
4. Wait ~15 seconds — all files upload in one clean commit!
   *(Your token is saved locally in `.env.publish` which is strictly ignored and never uploaded.)*

## Step 4: Go Live Free on Cloudflare Pages (2 minutes)
1. Sign in to https://dash.cloudflare.com (free account).
2. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Pick your `rent-or-delulu` GitHub repo.
4. Use these exact build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Click **Save and Deploy**.
6. In ~45 seconds, your site is live globally at `https://rent-or-delulu.pages.dev` with **unlimited bandwidth**!

> **Good to know:** The game works 100% immediately right after Step 4 (including Daily Mode, 128 global properties, Endless Mode country filters, `ⓘ` Glossary, Locality Hints, and PNG Share Receipts), even before connecting a database!

---

## Step 5 (Optional, 2 Minutes): Turn On Live Global Community Stats & Submissions (Cloudflare D1 — Free)
To enable live global percentiles ("Beat 78% of players") and save community-submitted apartments:
1. In Cloudflare Dashboard → **Storage & Databases** → **D1 SQL Database** → **Create**.
2. Name it `rent-or-delulu-db` and click **Create**.
3. Open `rent-or-delulu-db` → click **Console** tab → copy-paste the SQL from `migrations/0001_init.sql` and click **Execute**.
4. Go back to **Workers & Pages** → select your `rent-or-delulu` Pages project → **Settings** → **Bindings** → **Add** → **D1 database**:
   - **Variable name:** `DB` (must be exact uppercase `DB`)
   - **D1 database:** `rent-or-delulu-db`
5. Click **Save**, then trigger a redeploy (or run `publish.bat` once). Live global stats and submissions are now active!

---

## Adding More Listings Later
Open any file inside `public/data/packs/` (e.g. `india.json`), add new apartment objects following the same structure, and double-click `publish.bat`. Cloudflare auto-deploys your update in 45 seconds.
