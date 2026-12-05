import { useMemo, useRef, useState, type ReactNode } from "react";
import { clearSubmittedInstitution, getSubmittedInstitution, submitInstitutionRequest, type SubmittedInstitution } from "../api/onboarding";
import { Link } from "../lib/router";
import { Icon } from "../components/Icon";
import { Button, Modal, cx, toast } from "../components/ui";

const CATEGORIES = ["Public university", "Private university", "Polytechnic", "College of education", "Other institution"];
const hex = /^#[0-9a-f]{6}$/i;
const slug = (s: string) => s.toLowerCase().replace(/\buniversity\b/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 24) || "your-institution";

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <label className={cx("ob-f", wide && "wide")}><span>{label}</span>{children}</label>;
}

export default function Onboarding() {
  const [f, setF] = useState({ legalName: "", category: CATEGORIES[1], cityState: "", website: "", shortName: "", primary: "#4F46E5", accent: "#7C3AED", adminName: "", designation: "", adminEmail: "" });
  const [crest, setCrest] = useState<File | undefined>();
  const [auth, setAuth] = useState<File | undefined>();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedInstitution | null>(() => getSubmittedInstitution());
  const [view, setView] = useState(false);
  const crestRef = useRef<HTMLInputElement>(null);
  const authRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  const short = f.shortName || f.legalName;
  const address = `${slug(short)}.apl.ng`;
  const errors = useMemo(() => {
    const e: string[] = [];
    if (f.legalName.trim().length < 3) e.push("Enter the legal institution name.");
    if (!f.cityState.trim()) e.push("Enter the city and state.");
    if (!hex.test(f.primary) || !hex.test(f.accent)) e.push("Colours must be hex values like #4F46E5.");
    if (f.adminName.trim().length < 3) e.push("Enter the administrator's full name.");
    if (!f.designation.trim()) e.push("Enter the official designation.");
    if (!/^\S+@\S+\.\S+$/.test(f.adminEmail)) e.push("Enter a valid institutional email.");
    if (!auth) e.push("Upload the official authorization letter.");
    if (!agree) e.push("Confirm that you are authorized to submit this request.");
    return e;
  }, [f, auth, agree]);

  const submit = async () => {
    setBusy(true);
    try {
      const s = await submitInstitutionRequest({ ...f, shortName: f.shortName || f.legalName, crestName: crest?.name ?? "", authorizationName: auth?.name ?? "" }, { crest, authorization: auth });
      setSubmitted(s); window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not submit your request"); } finally { setBusy(false); }
  };
  const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const file = (x?: File) => (x ? `${x.name} · ${Math.max(1, Math.round(x.size / 1024))} KB` : "");

  return (
    <div className="ob">
      <header className="ob-top"><Link to="/login" className="ob-logo"><span>A</span><b>Academic<br />Pavilion</b></Link><Link to="/login" className="link-strong">← Back to Academic Pavilion</Link></header>
      <h1>Your institution, connected.</h1>
      <p className="ob-sub">Submit your institution's identity, branding and administrator authorization. No tenant or account privilege is created before approval.</p>

      <div className="ob-grid">
        <div className="stack">
          <section className="card ob-card"><h2>Institution details</h2><p className="ob-hint">{submitted ? `Institution request · ${submitted.reference}` : "New institution request"}</p>
            <div className="ob-two">
              <Field label="Legal institution name"><input value={f.legalName} onChange={(e) => set("legalName", e.target.value)} placeholder="e.g. Oriade University" /></Field>
              <Field label="Institution category"><select value={f.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="City and state"><input value={f.cityState} onChange={(e) => set("cityState", e.target.value)} placeholder="e.g. Osogbo, Osun State" /></Field>
              <Field label="Institution website"><input value={f.website} onChange={(e) => set("website", e.target.value)} placeholder="e.g. oriade.edu.ng" /></Field>
            </div></section>

          <section className="card ob-card"><h2>Institution identity &amp; branding</h2>
            <div className="ob-two">
              <Field label="Uploaded crest">
                <input ref={crestRef} type="file" accept="image/*" hidden onChange={(e) => setCrest(e.target.files?.[0])} />
                <span className="ob-file">{crest ? file(crest) : "No crest uploaded"} · <button type="button" onClick={() => crestRef.current?.click()}>{crest ? "Replace" : "Upload"}</button></span></Field>
              <Field label="Requested short name"><input value={f.shortName} onChange={(e) => set("shortName", e.target.value)} placeholder={f.legalName || "Short name"} /></Field>
              <Field label="Primary colour"><span className="ob-color"><input type="color" value={hex.test(f.primary) ? f.primary : "#4f46e5"} onChange={(e) => set("primary", e.target.value.toUpperCase())} /><input value={f.primary} maxLength={7} onChange={(e) => set("primary", e.target.value)} /></span></Field>
              <Field label="Accent colour"><span className="ob-color"><input type="color" value={hex.test(f.accent) ? f.accent : "#7c3aed"} onChange={(e) => set("accent", e.target.value.toUpperCase())} /><input value={f.accent} maxLength={7} onChange={(e) => set("accent", e.target.value)} /></span></Field>
            </div>
            <div className="banner banner-purple" style={{ marginTop: 14 }}><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>Requested address: {address}</strong><div>The system confirms availability and provisions a tenant-bound address only after approval.</div></div></div></section>

          <section className="card ob-card"><h2>Administrator verification</h2>
            <div className="ob-two">
              <Field label="Full name"><input value={f.adminName} onChange={(e) => set("adminName", e.target.value)} placeholder="e.g. Dr. Funmi Adeyemi" /></Field>
              <Field label="Official designation"><input value={f.designation} onChange={(e) => set("designation", e.target.value)} placeholder="e.g. Registrar" /></Field>
              <Field label="Institutional email" wide><input type="email" value={f.adminEmail} onChange={(e) => set("adminEmail", e.target.value)} placeholder="registrar@institution.edu.ng" /></Field>
              <Field label="Official authorization" wide>
                <input ref={authRef} type="file" accept=".pdf,image/*" hidden onChange={(e) => setAuth(e.target.files?.[0])} />
                <span className="ob-file">{auth ? `${file(auth)} · Uploaded` : "No letter uploaded"} · <button type="button" onClick={() => authRef.current?.click()}>{auth ? "Replace" : "Upload PDF"}</button></span></Field>
            </div>
            <label className="check" style={{ margin: "14px 0" }}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I am authorized to submit this request on behalf of the institution.</label>
            {errors.length > 0 && (f.legalName || f.adminName) && <ul className="ob-errs">{errors.slice(0, 3).map((e) => <li key={e}>{e}</li>)}</ul>}
            <Button variant="primary" busy={busy} disabled={errors.length > 0 || !!submitted} onClick={submit}>{submitted ? "Request submitted" : "Submit institution request"}</Button></section>
        </div>

        <div className="stack">
          <section className="card ob-card"><h2>What happens next?</h2>
            <ol className="next-list"><li><strong>Institution identity review</strong><small>Registration documents and institution contact are checked.</small></li>
              <li><strong>Administrator verification</strong><small>Authority to manage this institution must be confirmed.</small></li>
              <li><strong>Platform decision</strong><small>Portal provisioning on approval. Rejection includes a reason.</small></li></ol></section>

          {submitted ? (
            <section className="card ob-card"><h2>Request submitted</h2><p className="ob-hint">Intentional post-submission feedback state</p>
              <span className="tag-amber">Awaiting platform approval</span>
              <h3 className="ob-big">Your request is with us.</h3>
              <p className="small muted">{submitted.reference} · Submitted {when(submitted.submittedAt)}</p>
              <p className="small" style={{ margin: "12px 0 4px" }}><b>{submitted.legalName} · {submitted.cityState}</b></p>
              <p className="small muted">Administrator: {submitted.adminName}<br />{submitted.adminEmail}</p>
              <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={14} /></span><div><strong>No administrator access is granted yet</strong><div>The verified contact will receive the review outcome. No completion date is promised.</div></div></div>
              <div className="btn-row"><Button onClick={() => setView(true)}>View submitted request</Button><Button onClick={() => { clearSubmittedInstitution(); setSubmitted(null); setAgree(false); }}>Start a new request</Button></div>
            </section>
          ) : <p className="fine">Your request is reviewed by the platform team. You will be told the outcome at your institutional email.</p>}
          <p className="fine">Branding and institution data are illustrative. Onboarding does not let an applicant self-assign operational privileges.</p>
        </div>
      </div>

      <Modal open={view && !!submitted} onClose={() => setView(false)} title="Submitted request" sub={submitted?.reference} footer={<Button variant="primary" onClick={() => setView(false)}>Close</Button>}>
        {submitted && <dl className="dl view">{([["Legal name", submitted.legalName], ["Category", submitted.category], ["City and state", submitted.cityState], ["Website", submitted.website || "—"], ["Short name", submitted.shortName], ["Brand colours", `${submitted.primary} · ${submitted.accent}`], ["Crest", submitted.crestName || "—"], ["Administrator", `${submitted.adminName} (${submitted.designation})`], ["Email", submitted.adminEmail], ["Authorization", submitted.authorizationName]] as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </Modal>
    </div>
  );
}
