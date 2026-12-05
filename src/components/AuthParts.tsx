import type { ReactNode } from "react";
import { Link } from "../lib/router";
import { Modal, Button } from "./ui";
import { TENANT } from "../lib/tenant";
import { useState } from "react";

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Need help signing in?" sub={`${TENANT.name} · ${TENANT.domain}`} footer={<Button variant="primary" onClick={onClose}>Close</Button>}>
      <ul className="plain-list">
        <li><strong>Forgot your password?</strong><small>Use “Forgot password?” on the sign-in page — we send a six-digit code to your verified email or phone.</small></li>
        <li><strong>No account yet?</strong><small>Students and guardians can request an account from the sign-in page. Staff accounts are created by invitation from your institution administrator.</small></li>
        <li><strong>Still stuck?</strong><small>Contact your institution's MIS / ICT office. They can verify your identity and reset access.</small></li>
      </ul>
    </Modal>
  );
}

export function PolicyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Privacy & access policy" footer={<Button variant="primary" onClick={onClose}>Close</Button>}>
      <p className="small">Your role and access are determined by your verified account, never by a role selector. Every sign-in is limited to the institution shown on this page, and changes to records are written to an audit trail.</p>
      <p className="small muted">We only use your contact details to verify your identity and to deliver account notices from your institution.</p>
    </Modal>
  );
}

/** Top bar + footer used by the narrow account screens (sign in help, recovery). */
export function AuthTop({ onHelp }: { onHelp: () => void }) {
  return (
    <div className="auth-top">
      <Link to="/" className="auth-back">← Back to university home</Link>
      <button className="auth-help" onClick={onHelp}>Need help?</button>
    </div>
  );
}

export function AuthFoot() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p className="auth-foot">Protected institution context · <button onClick={() => setOpen(true)}>Privacy &amp; access policy</button></p>
      <PolicyModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function TenantPill({ children }: { children?: ReactNode }) {
  return <div className="tenant-pill">{children ?? `${TENANT.name.toUpperCase()} · ${TENANT.domain.toUpperCase()}`}</div>;
}
