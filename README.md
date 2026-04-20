# TrialTranslate

Paste a ClinicalTrials.gov NCT ID and get a plain-English breakdown of the study — what's being tested, who it's for, eligibility in patient-friendly language, what to ask your doctor, and a confidence badge.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and the **Anthropic Claude API**. Stateless, no database, deploys to Vercel with zero config.

> ⚠️ TrialTranslate is NOT medical advice. It is an AI-generated summary tool. Always confirm with your doctor or the trial coordinator before acting.

---

## How it works

1. User pastes an NCT ID (e.g. `NCT05474690`).
2. The `/api/translate` route fetches the trial from `https://clinicaltrials.gov/api/v2/studies/{nctId}` — no API key needed.
3. The raw JSON is flattened into a prompt via `lib/trial.ts` and sent to Claude Sonnet 4.5.
4. Claude returns structured JSON (schema in `lib/prompts.ts`) and the page renders it.

---

## Getting started (local)

Requirements: **Node.js 18.17+** and an Anthropic API key.

```bash
# 1. Install
npm install

# 2. Add your API key
cp .env.local.example .env.local
# then edit .env.local and paste your key:
#   ANTHROPIC_API_KEY=sk-ant-...

# 3. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and try `NCT05474690`.

### Where to get an Anthropic API key

1. Go to [console.anthropic.com](https://console.anthropic.com).
2. Sign in (or sign up) → **Settings → API Keys → Create Key**.
3. Copy the `sk-ant-…` value into `.env.local`.

You'll also need credits on your Anthropic account — new accounts usually get some free credit.

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
# Install the CLI once
npm i -g vercel

# From the project root, link + deploy
vercel           # first run: link the project (pick defaults)
vercel --prod    # deploy to production
```

Then add your API key as an environment variable:

```bash
vercel env add ANTHROPIC_API_KEY production
# paste your key when prompted, then redeploy:
vercel --prod
```

### Option B — GitHub + Vercel dashboard

1. Push this folder to a new GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial TrialTranslate"
   git branch -M main
   git remote add origin https://github.com/<you>/trialtranslate.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) → **Import Project** → pick the repo.
3. Framework preset is detected automatically (**Next.js**). Leave the build command, output directory, and install command as defaults.
4. In **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your `sk-ant-…` key
   - Environments: Production, Preview, Development
5. Click **Deploy**.

---

## Project structure

```
trialtranslate/
├── app/
│   ├── api/translate/route.ts   # POST { nctId } → Claude → JSON
│   ├── globals.css              # Tailwind base
│   ├── layout.tsx               # Root layout + disclaimer
│   └── page.tsx                 # Landing UI + results rendering
├── lib/
│   ├── prompts.ts               # SYSTEM_PROMPT + USER_TEMPLATE
│   └── trial.ts                 # buildUserMessage() + JSON parsing
├── .env.local.example
├── next.config.mjs
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Notes

- **Runtime:** The API route is pinned to `runtime = 'nodejs'` because the Anthropic SDK doesn't run on the Edge runtime.
- **Timeouts:** Set `maxDuration = 60` for the API route. Claude calls typically take 5–15s.
- **Locations:** The trial builder caps the locations list at 10 entries before sending to Claude, to keep prompts small.
- **JSON parsing:** Responses wrapped in ` ```json ` fences are automatically stripped before parsing.
- **Vercel Analytics:** Import is commented out in `app/layout.tsx`. To enable, `npm install @vercel/analytics` and uncomment.

---

## License

MIT. Data from [ClinicalTrials.gov](https://clinicaltrials.gov).
