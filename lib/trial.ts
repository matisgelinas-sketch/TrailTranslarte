/* eslint-disable @typescript-eslint/no-explicit-any */
import { USER_TEMPLATE } from "./prompts";

export type ClinicalTrialStudy = any;

/**
 * Fill the USER_TEMPLATE from a ClinicalTrials.gov v2 `protocolSection` object.
 * Caps the locations list at 10 entries before sending to Claude.
 */
export function buildUserMessage(
  study: ClinicalTrialStudy,
  nctId: string
): string {
  const identification = study?.identificationModule ?? {};
  const design = study?.designModule ?? {};
  const status = study?.statusModule ?? {};
  const sponsors = study?.sponsorCollaboratorsModule ?? {};
  const conditions = study?.conditionsModule ?? {};
  const armsInterventions = study?.armsInterventionsModule ?? {};
  const description = study?.descriptionModule ?? {};
  const eligibility = study?.eligibilityModule ?? {};
  const contactsLocations = study?.contactsLocationsModule ?? {};

  const phases: string[] = design?.phases ?? [];
  const conditionsArr: string[] = conditions?.conditions ?? [];
  const interventionsArr: any[] = armsInterventions?.interventions ?? [];
  const locationsArr: any[] = contactsLocations?.locations ?? [];

  const fields: Record<string, string> = {
    nctId,
    briefTitle: identification?.briefTitle ?? "",
    officialTitle: identification?.officialTitle ?? "",
    phase: phases.length ? phases.join(", ") : "Not specified",
    studyType: design?.studyType ?? "",
    overallStatus: status?.overallStatus ?? "",
    enrollmentCount: String(design?.enrollmentInfo?.count ?? "Unknown"),
    leadSponsor: sponsors?.leadSponsor?.name ?? "",
    conditionsList: conditionsArr.join("\n"),
    interventionsList: interventionsArr
      .map(
        (i: any) =>
          `- ${i?.type ?? ""}: ${i?.name ?? ""} — ${i?.description ?? ""}`
      )
      .join("\n"),
    briefSummary: description?.briefSummary ?? "",
    detailedDescription: description?.detailedDescription ?? "",
    eligibilityCriteria: eligibility?.eligibilityCriteria ?? "",
    minimumAge: eligibility?.minimumAge ?? "Not specified",
    maximumAge: eligibility?.maximumAge ?? "Not specified",
    sex: eligibility?.sex ?? "ALL",
    healthyVolunteers: String(eligibility?.healthyVolunteers ?? false),
    locationCount: String(locationsArr.length),
    locationsList: locationsArr
      .slice(0, 10)
      .map(
        (loc: any) =>
          `- ${loc?.facility ?? ""}, ${loc?.city ?? ""}, ${loc?.state ?? ""}, ${loc?.country ?? ""}`
      )
      .join("\n"),
  };

  let out = USER_TEMPLATE;
  for (const [key, value] of Object.entries(fields)) {
    out = out.replaceAll(`{${key}}`, value);
  }
  return out;
}

/**
 * Strip ```json fences from a Claude response and parse the JSON.
 */
export function parseClaudeJson(text: string): any {
  let cleaned = text.trim();
  // Strip leading ```json or ``` fences
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
  cleaned = cleaned.replace(/```\s*$/i, "");
  cleaned = cleaned.trim();

  // Fallback: extract first {...} block if still not clean
  if (!cleaned.startsWith("{")) {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      cleaned = cleaned.slice(first, last + 1);
    }
  }

  return JSON.parse(cleaned);
}
