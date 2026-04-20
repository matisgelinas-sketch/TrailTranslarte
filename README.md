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


## License

MIT. Data from [ClinicalTrials.gov](https://clinicaltrials.gov).
