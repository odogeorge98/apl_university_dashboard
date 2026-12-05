/**
 * Institution onboarding (public).
 * LIVE MODE: POST /public/institution-requests (multipart: fields + crest + authorization) -> { reference, status, submittedAt }
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";

export interface InstitutionRequest {
  legalName: string; category: string; cityState: string; website: string;
  crestName: string; shortName: string; primary: string; accent: string;
  adminName: string; designation: string; adminEmail: string; authorizationName: string;
}
export interface SubmittedInstitution extends InstitutionRequest { reference: string; submittedAt: string; status: "awaiting_platform_approval" }
const KEY = "apl.onboarding.v1";

export const getSubmittedInstitution = (): SubmittedInstitution | null => { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch { return null; } };

export async function submitInstitutionRequest(p: InstitutionRequest, files: { crest?: File; authorization?: File }): Promise<SubmittedInstitution> {
  if (!USE_MOCKS) {
    const form = new FormData();
    Object.entries(p).forEach(([k, v]) => form.append(k, v));
    if (files.crest) form.append("crest", files.crest);
    if (files.authorization) form.append("authorization", files.authorization);
    return request<SubmittedInstitution>(endpoints.onboarding, { method: "POST", body: form });
  }
  await delay(null, 900);
  const s: SubmittedInstitution = { ...p, reference: `APL-UNI-${Math.floor(1000 + Math.random() * 9000)}`, submittedAt: new Date().toISOString(), status: "awaiting_platform_approval" };
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  return s;
}
export const clearSubmittedInstitution = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
