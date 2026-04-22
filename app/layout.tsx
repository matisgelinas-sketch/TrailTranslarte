import type { Metadata } from "next";
import "./globals.css";
// import { Analytics } from "@vercel/analytics/react"; // Optional — enable Vercel Analytics later

export const metadata: Metadata = {
  title: "TrialTranslate — Clinical trials in plain English",
  description:
    "Paste any ClinicalTrials.gov NCT ID and get a plain-English breakdown of the study, who it's for, and what to ask your doctor.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        {children}
        {/* <Analytics /> */}
      </body>
    </html>
  );
}
