/**
 * Authentication service.
 * MOCK MODE: accepts any valid email with a password of 6+ characters. An address containing "student" signs in as the sample student; anything else signs in as an institution admin.
 * LIVE MODE: POST /auth/login { email, password } -> { token, user }   ·   GET /auth/me -> user
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";

export interface AuthUser { name: string; email: string; role: string; institution: string; kind: "institution" | "student"; matric?: string }
export interface Session { token: string; user: AuthUser }

export async function login(email: string, password: string): Promise<Session> {
  if (!USE_MOCKS) return request<Session>(endpoints.login, { method: "POST", body: { email, password } });
  await delay(null, 700);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter a valid email address.");
  if (password.length < 6) throw new Error("That email and password combination doesn't match our records.");
  const token = `mock.${btoa(email)}.${Date.now()}`;
  // Role comes from the verified account, never from a selector. In demo mode any "student" address signs in as the sample student.
  if (/student/i.test(email)) return { token, user: { name: "Amina Yusuf", email, role: "Student", institution: "Ìmọ University", kind: "student", matric: "CSC/24/001" } };
  const local = email.split("@")[0].replace(/[._-]+/g, " ");
  const name = local.replace(/\b\w/g, (c) => c.toUpperCase());
  return { token, user: { name: name || "Institution Admin", email, role: "Institution Admin", institution: "Ìmọ University", kind: "institution" } };
}

export const fetchMe = (): Promise<AuthUser> => request<AuthUser>(endpoints.me);
export const logoutRequest = async (): Promise<void> => { if (!USE_MOCKS) await request<void>(endpoints.logout, { method: "POST" }).catch(() => undefined); };

/* ------------------------------------------------------------- Account recovery
 * LIVE MODE contract:
 *   POST /auth/recovery/request  { email, channel: "email" | "sms" } -> { maskedTarget, expiresInSeconds, resendInSeconds }
 *   POST /auth/recovery/verify   { email, code }                    -> { resetToken }
 *   POST /auth/recovery/reset    { email, resetToken, password }    -> void  (other sessions are revoked server-side)
 * MOCK MODE: any account works; the code is always 482169.
 */
export type RecoveryChannel = "email" | "sms";
export const MOCK_RECOVERY_CODE = "482169";

export const maskEmail = (email: string) => {
  const [u = "", d = ""] = email.split("@");
  return `${u.slice(0, 1)}•••••@${d}`;
};

export async function requestRecovery(email: string, channel: RecoveryChannel): Promise<{ maskedTarget: string; expiresInSeconds: number; resendInSeconds: number }> {
  if (!USE_MOCKS) return request(endpoints.recoveryRequest, { method: "POST", body: { email, channel } });
  await delay(null, 700);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter the email address linked to your account.");
  return { maskedTarget: channel === "sms" ? "•••• 4821" : maskEmail(email), expiresInSeconds: 272, resendInSeconds: 28 };
}

export async function verifyRecoveryCode(email: string, code: string): Promise<{ resetToken: string }> {
  if (!USE_MOCKS) return request(endpoints.recoveryVerify, { method: "POST", body: { email, code } });
  await delay(null, 600);
  if (code !== MOCK_RECOVERY_CODE) throw new Error("That code isn't right. Check it and try again.");
  return { resetToken: `reset.${Date.now()}` };
}

export async function resetPassword(email: string, resetToken: string, password: string): Promise<void> {
  if (!USE_MOCKS) return request(endpoints.recoveryReset, { method: "POST", body: { email, resetToken, password } });
  await delay(null, 700);
  if (!resetToken) throw new Error("Your recovery session has expired. Start again.");
}

/** "New here? Request a student or guardian account" */
export async function requestAccount(payload: { name: string; email: string; type: "student" | "guardian"; reference: string }): Promise<{ reference: string }> {
  if (!USE_MOCKS) return request(endpoints.accountRequest, { method: "POST", body: payload });
  await delay(null, 700);
  return { reference: `ACC-${Math.floor(1000 + Math.random() * 9000)}` };
}
