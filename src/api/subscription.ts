/**
 * Institution subscription service.
 * LIVE MODE contract:
 *   GET  /institution/subscription           -> SubscriptionState
 *   POST /institution/subscription/requests  <- SubscriptionRequest -> { reference, status: "pending_approval", submittedAt }
 * MOCK MODE keeps the choice + request in localStorage so the three-step flow survives a refresh.
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";

export interface Plan {
  id: "beginners" | "starter" | "premium";
  name: string; price: number; tagline: string;
  access: string[]; finance: string; support: string[];
  includes: { title: string; text: string }[];
}
export interface RateBand { id: string; label: string; upTo: number | null; from: number; rate: number }
export interface SubscriptionRequest {
  basis: "fixed" | "percentage";
  planId?: Plan["id"];
  tuitionVolume?: number; rate?: number; amount: number;
  period: string;
  billing: { institution: string; contact: string; role: string; email: string };
}
export interface SubmittedRequest extends SubscriptionRequest { reference: string; status: "pending_approval"; submittedAt: string }
export interface SubscriptionState {
  plans: Plan[]; bands: RateBand[];
  selectedPlanId: Plan["id"];
  billing: { institution: string; contact: string; role: string; email: string };
  submitted?: SubmittedRequest;
}

export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export const bands: RateBand[] = [
  { id: "b1", label: "Up to and including ₦500,000,000", from: 0, upTo: 500_000_000, rate: 2.5 },
  { id: "b2", label: "Above ₦500,000,000, up to and including ₦1,500,000,000", from: 500_000_000, upTo: 1_500_000_000, rate: 2 },
  { id: "b3", label: "Above ₦1,500,000,000", from: 1_500_000_000, upTo: null, rate: 1.5 },
];
/** One annual volume, one applicable rate: exactly ₦500M -> 2.5%, exactly ₦1.5B -> 2%. */
export const bandFor = (volume: number) => bands.find((b) => b.upTo === null || volume <= b.upTo) ?? bands[bands.length - 1];

const plans: Plan[] = [
  { id: "beginners", name: "Beginners", price: 1_250_000, tagline: "A focused foundation for essential institution operations.",
    access: ["1 branded institution workspace", "Admissions, student records and results review", "Admin, staff and student roles"],
    finance: "Essential fee and recorded-entry visibility in a single workspace.", support: ["Standard onboarding", "Email support"],
    includes: [{ title: "One branded workspace", text: "A distinct institution identity for your core operations." }, { title: "Records and results review", text: "Admissions, student records and results review in one place." }, { title: "Essential finance visibility", text: "Fee and recorded-entry visibility in a single workspace." }, { title: "A supported start", text: "Standard onboarding and email support." }] },
  { id: "starter", name: "Starter", price: 3_500_000, tagline: "A connected academic journey for a growing institution.",
    access: ["3 branded institution workspaces", "Admissions through graduation and NYSC", "Admin, staff, student and guardian roles"],
    finance: "Connected finance visibility across three institution workspaces.", support: ["Priority onboarding", "Standard API guidance", "Email and phone support"],
    includes: [{ title: "Three branded workspaces", text: "A distinct institution identity across three connected workspaces." }, { title: "Admissions to graduation / NYSC", text: "Student records, results review and progression in one lifecycle." }, { title: "People and finance visibility", text: "Admin, staff, student and guardian roles; connected fee-record visibility." }, { title: "A supported rollout", text: "Priority onboarding, standard API guidance, email and phone support." }] },
  { id: "premium", name: "Premium", price: 6_500_000, tagline: "Deeper governance for complex institution-wide operations.",
    access: ["Unlimited branded workspaces", "Full academic lifecycle and custom approvals", "Advanced audit controls and role management"],
    finance: "Advanced oversight with custom approval and audit workflows.", support: ["Dedicated training", "Priority SSO / API support", "SLA support"],
    includes: [{ title: "Unlimited branded workspaces", text: "Distinct identities across every faculty or campus." }, { title: "Full lifecycle and custom approvals", text: "Configurable approval chains across the academic lifecycle." }, { title: "Advanced audit and role management", text: "Deeper governance controls and detailed audit trails." }, { title: "Dedicated support", text: "Dedicated training, priority SSO / API support and an SLA." }] },
];

const KEY = "apl.subscription.v1";
interface Saved { selectedPlanId: Plan["id"]; billing: SubscriptionState["billing"]; submitted?: SubmittedRequest }
const defaults = (): Saved => ({ selectedPlanId: "starter", billing: { institution: "Ìmọ University, Ibadan", contact: "Tomi Adeyemi", role: "Institution representative · Finance", email: "finance@imo-university.example" } });
const read = (): Saved => { try { const raw = localStorage.getItem(KEY); return raw ? { ...defaults(), ...JSON.parse(raw) } : defaults(); } catch { return defaults(); } };
const write = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: flow still works for this session */ } };

export const getSubscription = (): Promise<SubscriptionState> =>
  USE_MOCKS ? delay({ plans, bands, ...read() }, 250) : request<SubscriptionState>(endpoints.subscription);

export const saveSubscriptionChoice = (patch: Partial<Pick<Saved, "selectedPlanId" | "billing">>): void => { write({ ...read(), ...patch }); };

export async function submitSubscriptionRequest(payload: SubscriptionRequest): Promise<SubmittedRequest> {
  if (!USE_MOCKS) return request<SubmittedRequest>(endpoints.subscriptionRequest, { method: "POST", body: payload });
  await delay(null, 800);
  const submitted: SubmittedRequest = { ...payload, reference: `SUB-${Math.floor(1000 + Math.random() * 9000)}`, status: "pending_approval", submittedAt: new Date().toISOString() };
  write({ ...read(), submitted, billing: payload.billing });
  return submitted;
}
export const clearSubmittedRequest = () => { const s = read(); delete s.submitted; write(s); };
