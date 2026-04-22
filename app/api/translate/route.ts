/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { buildUserMessage, parseClaudeJson } from "@/lib/trial";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NCT_REGEX = /^NCT\d{8}$/i;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawId = (body?.nctId ?? "").toString().trim().toUpperCase();

    if (!NCT_REGEX.test(rawId)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid NCT ID in the format NCT followed by 8 digits (e.g. NCT05474690).",
        },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Server is missing the ANTHROPIC_API_KEY environment variable.",
        },
        { status: 500 }
      );
    }

    // 1. Fetch the trial from ClinicalTrials.gov v2 API
    const ctUrl = `https://clinicaltrials.gov/api/v2/studies/${rawId}`;
    const ctResp = await fetch(ctUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (ctResp.status === 404) {
      return NextResponse.json(
        {
          error: `No trial found for ${rawId} on ClinicalTrials.gov. Double-check the ID.`,
        },
        { status: 404 }
      );
    }
    if (!ctResp.ok) {
      return NextResponse.json(
        {
          error: `ClinicalTrials.gov returned an error (status ${ctResp.status}). Please try again.`,
        },
        { status: 502 }
      );
    }

    const ctJson: any = await ctResp.json();
    const study = ctJson?.protocolSection;
    if (!study) {
      return NextResponse.json(
        { error: "Trial data was malformed. Please try another NCT ID." },
        { status: 502 }
      );
    }

    // 2. Build user message
    const userMessage = buildUserMessage(study, rawId);

    // 3. Call Claude
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    let resp;
    try {
      resp = await client.messages.create({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 3000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage }],
      });
    } catch (err: any) {
      const message =
        err?.error?.error?.message ||
        err?.message ||
        "Claude could not process this trial. Please try again.";
      return NextResponse.json(
        { error: `AI service error: ${message}` },
        { status: 502 }
      );
    }

    // 4. Extract text
    const firstBlock = resp.content?.[0];
    const text =
      firstBlock && "text" in firstBlock ? (firstBlock as any).text : "";
    if (!text) {
      return NextResponse.json(
        { error: "AI service returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    // 5. Parse JSON (stripping ```json fences if present)
    let parsed: any;
    try {
      parsed = parseClaudeJson(text);
    } catch {
      return NextResponse.json(
        {
          error:
            "AI response was not valid JSON. Please try again in a moment.",
          raw: text.slice(0, 2000),
        },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: `Unexpected server error: ${err?.message ?? "unknown"}`,
      },
      { status: 500 }
    );
  }
}
