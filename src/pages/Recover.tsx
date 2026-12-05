import { useEffect, useMemo, useRef, useState } from "react";
import { MOCK_RECOVERY_CODE, maskEmail, requestRecovery, resetPassword, verifyRecoveryCode, type RecoveryChannel } from "../api/auth";
import { USE_MOCKS } from "../api/client";
import { Link, useNavigate } from "../lib/router";
import { AuthFoot, AuthTop, HelpModal, TenantPill } from "../components/AuthParts";
import { toast } from "../components/ui";

type Step = "email" | "code" | "reset" | "done";
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function Recover() {
  const nav = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [channel, setChannel] = useState<RecoveryChannel>("email");
  const [target, setTarget] = useState("");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [token, setToken] = useState("");
  const [expires, setExpires] = useState(0);
  const [resend, setResend] = useState(0);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { document.title = "Account recovery"; }, []);
  useEffect(() => {
    if (step !== "code") return;
    const t = setInterval(() => { setExpires((v) => Math.max(0, v - 1)); setResend((v) => Math.max(0, v - 1)); }, 1000);
    return () => clearInterval(t);
  }, [step]);

  const send = async (ch: RecoveryChannel) => {
    setError(""); setBusy(true);
    try {
      const r = await requestRecovery(email.trim(), ch);
      setChannel(ch); setTarget(r.maskedTarget); setExpires(r.expiresInSeconds); setResend(r.resendInSeconds); setCode(Array(6).fill("")); setStep("code");
      setTimeout(() => boxes.current[0]?.focus(), 50);
    } catch (e) { setError(e instanceof Error ? e.message : "We couldn't send a code. Try again."); }
    finally { setBusy(false); }
  };

  const joined = code.join("");
  const verify = async () => {
    setError(""); setBusy(true);
    try { const r = await verifyRecoveryCode(email.trim(), joined); setToken(r.resetToken); setStep("reset"); }
    catch (e) { setError(e instanceof Error ? e.message : "Verification failed"); }
    finally { setBusy(false); }
  };

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, "");
    if (!d) { const n = [...code]; n[i] = ""; setCode(n); return; }
    const n = [...code];
    d.slice(0, 6 - i).split("").forEach((ch, k) => { n[i + k] = ch; });
    setCode(n);
    boxes.current[Math.min(i + d.length, 5)]?.focus();
  };

  const rules = useMemo(() => [
    { label: "12+ characters", ok: pw.length >= 12 }, { label: "Uppercase", ok: /[A-Z]/.test(pw) },
    { label: "Number", ok: /\d/.test(pw) }, { label: "Symbol", ok: /[^A-Za-z0-9]/.test(pw) },
  ], [pw]);
  const strong = rules.every((r) => r.ok);
  const match = pw.length > 0 && pw === pw2;

  const update = async () => {
    setError(""); setBusy(true);
    try { await resetPassword(email.trim(), token, pw); setStep("done"); toast.success("Password updated"); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update your password"); }
    finally { setBusy(false); }
  };

  return (
    <div className="rec">
      <AuthTop onHelp={() => setHelp(true)} />
      <div className="rec-body">
        {step !== "done" && <TenantPill />}
        {error && <div className="login-err" role="alert">{error}</div>}

        {step === "email" && (<>
          <h1>Let’s get you back in.</h1>
          <p className="rec-sub">Choose a recovery channel for your verified account.</p>
          <label className="rf"><span>Account email</span><input type="email" autoFocus value={email} placeholder="you@student.imo.edu.ng" onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && email && send(channel)} /></label>
          <div className="rec-chips">
            <button className={channel === "email" ? "on" : ""} onClick={() => setChannel("email")}><i />Email code</button>
            <button className={channel === "sms" ? "on" : ""} onClick={() => setChannel("sms")}><i />SMS to •••• 4821</button>
          </div>
          <p className="rec-note">Codes are sent only to verified contact details associated with your account.</p>
          <button className="rec-btn" disabled={busy || !/^\S+@\S+\.\S+$/.test(email)} onClick={() => send(channel)}>{busy && <span className="spinner" />}Send recovery code</button>
        </>)}

        {step === "code" && (<>
          <h1>Check your {channel === "sms" ? "phone" : "inbox"}.</h1>
          <p className="rec-sub">Enter the six-digit code sent to {channel === "sms" ? target : maskEmail(email).replace(/^(.)•••••/, "$1•••••")}.</p>
          <div className="otp" role="group" aria-label="Six-digit code">
            {code.map((c, i) => (
              <input key={i} ref={(el) => { boxes.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={6} value={c} aria-label={`Digit ${i + 1}`}
                onChange={(e) => setDigit(i, e.target.value)} onFocus={(e) => e.target.select()}
                onKeyDown={(e) => { if (e.key === "Backspace" && !code[i] && i > 0) boxes.current[i - 1]?.focus(); if (e.key === "Enter" && joined.length === 6) verify(); }} />
            ))}
          </div>
          <p className="rec-note">{expires > 0 ? <>Code expires in {mmss(expires)} · </> : <>Code expired · </>}
            {resend > 0 ? <>Resend available in {mmss(resend)}</> : <button className="rec-link" onClick={() => send(channel)}>Resend code</button>}</p>
          <button className="rec-link block" onClick={() => send(channel === "email" ? "sms" : "email")}>{channel === "email" ? "Use your verified phone instead" : "Use your email instead"}</button>
          <button className="rec-btn" disabled={busy || joined.length < 6 || expires === 0} onClick={verify}>{busy && <span className="spinner" />}Verify code</button>
          {USE_MOCKS && <p className="sf-demo">Demo code: <b>{MOCK_RECOVERY_CODE}</b></p>}
        </>)}

        {step === "reset" && (<>
          <h1>A fresh start.</h1>
          <p className="rec-sub">Your recovery code was verified. Choose a strong new password.</p>
          <div className="rec-ok">✓ Identity verified</div>
          <label className="rf"><span>New password</span>
            <div className="sf-pw"><input type={show ? "text" : "password"} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /><button type="button" onClick={() => setShow((v) => !v)}>{show ? "Hide" : "Show"}</button></div></label>
          <ul className="rules">{rules.map((r) => <li key={r.label} className={r.ok ? "ok" : ""}>✓ {r.label}</li>)}</ul>
          <label className="rf"><span>Confirm password</span><input type={show ? "text" : "password"} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
          {pw2 && !match && <p className="rec-bad">Passwords don't match yet.</p>}
          <p className="rec-note">Other sessions will be signed out after your password is updated.</p>
          <button className="rec-btn" disabled={busy || !strong || !match} onClick={update}>{busy && <span className="spinner" />}Update password</button>
        </>)}

        {step === "done" && (<>
          <div className="rec-done">✓</div>
          <h1>Password updated.</h1>
          <p className="rec-sub">You can now sign in with your new password. Other devices have been signed out.</p>
          <button className="rec-btn" onClick={() => nav("/login", { replace: true })}>Return to sign in</button>
        </>)}

        {step !== "done" && <Link to="/login" className="rec-return">← Return to sign in</Link>}
        <AuthFoot />
      </div>
      <HelpModal open={help} onClose={() => setHelp(false)} />
    </div>
  );
}
