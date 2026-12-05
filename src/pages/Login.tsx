import { useEffect, useState, type FormEvent } from "react";
import { USE_MOCKS } from "../api/client";
import { requestAccount } from "../api/auth";
import { useAuth } from "../lib/auth";
import { Link, useNavigate } from "../lib/router";
import { TENANT } from "../lib/tenant";
import { AuthFoot, AuthTop, HelpModal, TenantPill } from "../components/AuthParts";
import { Icon } from "../components/Icon";
import { Button, Field, Modal, toast } from "../components/ui";

export const NEXT_KEY = "apl.next";
/** Sends people to the right workspace for their role; never to the other role's area. */
export const landing = (kind: string | undefined, next: string | null) => {
  const home = kind === "student" ? "/student" : "/portal";
  return next && next.startsWith(home) ? next : home;
};

export default function Login() {
  const { user, ready, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const [req, setReq] = useState(false);

  useEffect(() => { document.title = `Sign in · ${TENANT.name}`; }, []);
  useEffect(() => { if (ready && user) nav(landing(user.kind, sessionStorage.getItem(NEXT_KEY)), { replace: true }); }, [ready, user, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const u = await login(email.trim(), password, remember);
      const next = landing(u.kind, sessionStorage.getItem(NEXT_KEY));
      sessionStorage.removeItem(NEXT_KEY);
      toast.success("Welcome back — entering your workspace");
      nav(next, { replace: true });
    } catch (err) { setError(err instanceof Error ? err.message : "Sign in failed. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <div className="signin">
      <aside className="signin-brand">
        <div className="si-logo"><span>A</span><b>Academic<br />Pavilion</b></div>
        <div className="si-mid">
          <span className="si-pill">A FAMILIAR PLACE TO MOVE FORWARD</span>
          <h1>One Platform. <em>Every Academic</em> Journey.</h1>
          <p>Your records, your academic progress and your next chapter — all in the right institution context.</p>
          <div className="si-tenant">
            <div className="si-tenant-top">
              <span className="si-tico"><Icon name="departments" size={16} /></span>
              <div><strong>{TENANT.name}</strong><small>{TENANT.location} · {TENANT.domain}</small></div>
              <span className="si-verified">VERIFIED</span>
            </div>
            <p>Your role and access are determined by your verified account, never by a role selector.</p>
          </div>
        </div>
        <small className="si-foot">Academic Pavilion · Product concept · Fictional institution</small>
      </aside>

      <section className="signin-main">
        <AuthTop onHelp={() => setHelp(true)} />
        <form className="signin-form" onSubmit={submit} noValidate>
          <TenantPill />
          <h2>Welcome back.</h2>
          <p className="sf-sub">Sign in to continue to your university workspace.</p>

          {error && <div className="login-err" role="alert">{error}</div>}

          <label className="sf"><span>EMAIL ADDRESS</span>
            <input type="email" autoComplete="username" placeholder="you@student.imo.edu.ng" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </label>
          <label className="sf"><span>PASSWORD</span>
            <div className="sf-pw">
              <input type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
            </div>
          </label>
          <div className="sf-row">
            <label className="sf-check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember this device</label>
            <Link to="/recover" className="sf-link">Forgot password?</Link>
          </div>
          <button className="sf-submit" type="submit" disabled={busy || !email || !password}>{busy ? <span className="spinner" /> : null}Sign in securely →</button>
          <div className="sf-or"><span>OR</span></div>
          <Link to="/" className="sf-guest">Continue as guest</Link>
          <p className="sf-new">New here? <button type="button" onClick={() => setReq(true)}>Request a student or guardian account</button></p>
          {USE_MOCKS && <p className="sf-demo"><b>Demo mode:</b> use any email and a password of 6+ characters.</p>}
          <p className="sf-new light">Setting up a new institution? <Link to="/onboarding" className="sf-link">Connect your institution</Link></p>
        </form>
        <AuthFoot />
      </section>

      <HelpModal open={help} onClose={() => setHelp(false)} />
      <RequestAccount open={req} onClose={() => setReq(false)} />
    </div>
  );
}

function RequestAccount({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState({ name: "", email: "", type: "student" as "student" | "guardian", reference: "" });
  const [busy, setBusy] = useState(false);
  const ok = f.name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(f.email) && f.reference.trim().length > 2;
  const send = async () => {
    setBusy(true);
    try { const r = await requestAccount(f); toast.success(`Request sent · ${r.reference}. ${TENANT.name} will verify it before any access is granted.`); setF({ name: "", email: "", type: "student", reference: "" }); onClose(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not send your request"); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Request an account" sub={`${TENANT.name} verifies every request before access is granted.`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={!ok} onClick={send}>Send request</Button></>}>
      <Field label="I am a"><select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as "student" | "guardian" })}><option value="student">Student</option><option value="guardian">Parent / guardian</option></select></Field>
      <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Email address"><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
      <Field label={f.type === "student" ? "Matriculation number" : "Your ward's matriculation number"}><input value={f.reference} placeholder="e.g. CSC/24/001" onChange={(e) => setF({ ...f, reference: e.target.value })} /></Field>
    </Modal>
  );
}
