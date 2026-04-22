/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, FormEvent } from "react";

type TrialResult = {
  nctId: string;
  oneLineSummary: string;
  whatIsBeingTested: string;
  whoItsFor: string;
  studyBasics: {
    phase: string;
    typeOfStudy: string;
    estimatedLength: string;
    estimatedEnrollment: string;
    locations: string;
    sponsor: string;
  };
  youMayBeAGoodFitIf: string[];
  youMayNotBeAGoodFitIf: string[];
  thingsToAskYourDoctor: string[];
  faq: { question: string; answer: string }[];
  confidence: "high" | "medium" | "low";
  confidenceNotes: string;
  disclaimer: string;
};

const SAMPLE_ID = "NCT05474690";

export default function Home() {
  const [nctId, setNctId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrialResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const id = nctId.trim().toUpperCase();
    if (!id) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const resp = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nctId: id }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
      } else {
        setResult(data as TrialResult);
      }
    } catch (err: any) {
      setError(`Network error: ${err?.message ?? "please try again."}`);
    } finally {
      setLoading(false);
    }
  }

  function useSample() {
    setNctId(SAMPLE_ID);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DisclaimerBanner />

      <main className="flex-1">
        {/* Hero + Input */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-10">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-teal-100 text-teal-800 px-3 py-1 text-xs font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            TrialTranslate
          </div>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.1]">
            Understand any clinical trial in plain English.
          </h1>
          <p className="mt-5 text-lg text-slate-600 leading-relaxed">
            Paste an NCT ID from ClinicalTrials.gov and we&apos;ll turn the
            medical jargon into something a patient or caregiver can actually
            read — with a clear list of what to ask your doctor.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <label
              htmlFor="nctId"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              NCT ID
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="nctId"
                type="text"
                placeholder="NCT05474690"
                value={nctId}
                onChange={(e) => setNctId(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                disabled={loading || !nctId.trim()}
                className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {loading ? "Translating…" : "Translate"}
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              Try{" "}
              <button
                type="button"
                onClick={useSample}
                className="font-mono text-teal-700 hover:text-teal-900 underline underline-offset-2"
              >
                {SAMPLE_ID}
              </button>{" "}
              as a sample.
            </p>
          </form>
        </section>

        {/* Results */}
        <section className="max-w-3xl mx-auto px-5 sm:px-8 pb-16">
          {loading && <LoadingCard />}
          {error && !loading && <ErrorCard message={error} />}
          {result && !loading && <ResultView result={result} />}
        </section>
      </main>

      <FooterDisclaimer />
    </div>
  );
}

/* ---------- Banners ---------- */

function DisclaimerBanner() {
  return (
    <div className="w-full bg-amber-50 border-b border-amber-200 text-amber-900">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3 text-sm flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full bg-amber-200 text-amber-900 font-bold text-xs">
          !
        </span>
        <p>
          <span className="font-semibold">Not medical advice.</span>{" "}
          TrialTranslate is an AI-generated summary tool. Always confirm with
          your doctor or the trial coordinator before acting.
        </p>
      </div>
    </div>
  );
}

function FooterDisclaimer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 text-sm text-slate-600 space-y-2">
        <p className="font-semibold text-slate-800">Important</p>
        <p>
          TrialTranslate uses AI to summarize public clinical trial listings
          from ClinicalTrials.gov. It is not a doctor, does not determine
          eligibility, and may occasionally be inaccurate. Always confirm with
          your doctor or the trial coordinator before acting.
        </p>
        <p className="pt-2 text-xs text-slate-500">
          © {new Date().getFullYear()} TrialTranslate · Data from{" "}
          <a
            href="https://clinicaltrials.gov"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-slate-800"
          >
            ClinicalTrials.gov
          </a>
        </p>
      </div>
    </footer>
  );
}

/* ---------- Loading / Error ---------- */

function LoadingCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center gap-4">
        <Spinner />
        <div>
          <p className="font-medium text-slate-900">
            Translating the trial…
          </p>
          <p className="text-sm text-slate-500 mt-0.5">
            This usually takes 5–15 seconds while Claude reads the protocol.
          </p>
        </div>
      </div>
      <div className="mt-6 space-y-3">
        <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-6 w-6 animate-spin text-teal-600"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="4"
      />
      <path
        d="M22 12a10 10 0 0 1-10 10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-red-200 text-red-800 font-bold">
          ×
        </span>
        <div>
          <p className="font-semibold text-red-900">We hit a snag</p>
          <p className="text-sm text-red-800 mt-1">{message}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Result ---------- */

function ResultView({ result }: { result: TrialResult }) {
  return (
    <div className="space-y-8">
      {/* Header card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="font-mono text-sm text-slate-500">
            {result.nctId}
          </span>
          <ConfidenceBadge
            level={result.confidence}
            note={result.confidenceNotes}
          />
          <a
            href={`https://clinicaltrials.gov/study/${result.nctId}`}
            target="_blank"
            rel="noreferrer"
            className="ml-auto text-sm text-teal-700 hover:text-teal-900 underline underline-offset-2"
          >
            View on ClinicalTrials.gov ↗
          </a>
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 leading-snug">
          {result.oneLineSummary}
        </h2>
      </div>

      {/* What's being tested */}
      <Section title="What's being tested">
        <p className="text-slate-700 leading-relaxed">
          {result.whatIsBeingTested}
        </p>
      </Section>

      {/* Who it's for */}
      <Section title="Who it's for">
        <p className="text-slate-700 leading-relaxed">{result.whoItsFor}</p>
      </Section>

      {/* Study basics */}
      <Section title="Study basics">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          <BasicRow label="Phase" value={result.studyBasics.phase} />
          <BasicRow label="Type" value={result.studyBasics.typeOfStudy} />
          <BasicRow
            label="Length"
            value={result.studyBasics.estimatedLength}
          />
          <BasicRow
            label="Enrollment"
            value={result.studyBasics.estimatedEnrollment}
          />
          <BasicRow
            label="Locations"
            value={result.studyBasics.locations}
          />
          <BasicRow label="Sponsor" value={result.studyBasics.sponsor} />
        </div>
      </Section>

      {/* Good fit */}
      <Section title="You may be a good fit if…">
        <ul className="space-y-3">
          {result.youMayBeAGoodFitIf.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold">
                ✓
              </span>
              <span className="text-slate-700 leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Not a good fit */}
      <Section title="You may NOT be a good fit if…">
        <ul className="space-y-3">
          {result.youMayNotBeAGoodFitIf.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-red-100 text-red-700 font-bold">
                ×
              </span>
              <span className="text-slate-700 leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Ask your doctor */}
      <Section title="Things to ask your doctor">
        <ul className="space-y-3">
          {result.thingsToAskYourDoctor.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-sky-100 text-sky-700 font-bold">
                ?
              </span>
              <span className="text-slate-700 leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* FAQ */}
      <Section title="Frequently asked">
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {result.faq.map((qa, i) => (
            <FaqItem key={i} question={qa.question} answer={qa.answer} />
          ))}
        </div>
      </Section>

      {/* Final disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <p>{result.disclaimer}</p>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
}

function BasicRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500 font-medium">
        {label}
      </dt>
      <dd className="mt-1 text-slate-800 leading-snug">{value}</dd>
    </div>
  );
}

function ConfidenceBadge({
  level,
  note,
}: {
  level: "high" | "medium" | "low";
  note: string;
}) {
  const styles: Record<typeof level, string> = {
    high: "bg-emerald-100 text-emerald-800 border-emerald-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    low: "bg-red-100 text-red-800 border-red-200",
  };
  const labels: Record<typeof level, string> = {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence",
  };
  return (
    <span
      title={note}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[level]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[level]}
    </span>
  );
}

function FaqItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 py-2 text-left"
        aria-expanded={open}
      >
        <span className="font-medium text-slate-900">{question}</span>
        <span
          className={`flex-none text-slate-400 transition-transform ${
            open ? "rotate-45" : ""
          }`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      {open && (
        <p className="mt-1 pb-3 text-slate-700 leading-relaxed">{answer}</p>
      )}
    </div>
  );
}
