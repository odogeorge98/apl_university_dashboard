import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  bandFor, clearSubmittedRequest, getSubscription, naira, saveSubscriptionChoice, submitSubscriptionRequest,
  type Plan, type SubscriptionState,
} from "../api/subscription";
import { useResource } from "../hooks/useResource";
import { Link, useNavigate } from "../lib/router";
import { Icon } from "../components/Icon";
import { Button, ErrorState, PageLoading, cx, toast } from "../components/ui";
import { PortalTopbar } from "../studio/StudioTopbar";
import { TENANT } from "../lib/tenant";

const TRAIL = "Academic Pavilion · Institution portal · Subscription";
const REP = "Institution representative";

function Foot() {
  return <div className="sub-foot"><span>Academic Pavilion · {TENANT.name}, {TENANT.city} · Illustrative institution data</span><span>Privacy · Help centre</span></div>;
}

function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="stepper">
      {steps.map((s, i) => (
        <li key={s} className={cx(i < current && "done", i === current && "on")}>
          <span>{i < current ? "✓" : String(i + 1).padStart(2, "0")}</span>{s}
        </li>
      ))}
    </ol>
  );
}

function Shell({ children, back, backTo, label }: { children: ReactNode; back: string; backTo: string; label: string }) {
  return (
    <>
      <PortalTopbar trail={TRAIL} sub={REP} />
      <div className="page-pad wide sub">
        <div className="sub-top"><Link to={backTo} className="link-strong">← {back}</Link><span className="eyebrow-r">{label}</span></div>
        {children}
        <Foot />
      </div>
    </>
  );
}

function useSub() {
  const r = useResource(getSubscription, []);
  return r;
}

/* ------------------------------------------------------------ 01 · Choose */
export function SubscriptionChoose() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useSub();
  const [sel, setSel] = useState<Plan["id"] | null>(null);
  useEffect(() => { if (data && !sel) setSel(data.selectedPlanId); }, [data, sel]);
  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const chosen = data.plans.find((p) => p.id === (sel ?? data.selectedPlanId))!;
  const pick = (id: Plan["id"]) => { setSel(id); saveSubscriptionChoice({ selectedPlanId: id }); };
  const submitted = data.submitted;

  return (
    <Shell back="Institution overview" backTo="/portal" label="INSTITUTION SUBSCRIPTION · 01 / 03">
      <h1 className="big-h">The right foundation for your institution.</h1>
      <p className="big-sub">Compare academic scope, workspaces and support. Choose one subscription basis for your institution.</p>
      <Stepper steps={["Choose subscription", "Review request", "Institution approval"]} current={submitted ? 2 : 0} />
      {submitted && <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={16} /></span><div><strong>A request is already with us · {submitted.reference}</strong><div>It is waiting for institution and administrator approval. You can still review it below.</div></div></div>}

      <div className="sub-toggle">
        <div className="pill-toggle"><button className="on"><i />Fixed annual plan</button><button onClick={() => nav("/portal/subscription/percentage")}>Percentage-based pricing</button></div>
        <span className="tag-amber">Illustrative proposed pricing</span>
      </div>

      <div className="plans">
        {data.plans.map((p) => {
          const on = p.id === chosen.id;
          return (
            <article key={p.id} className={cx("plan", on && "on")}>
              <header><h2>{p.name}</h2><span className={cx("plan-tag", on && "sel")}>{on ? "Selected" : "Annual fixed"}</span></header>
              <div className="plan-price">{naira(p.price)}</div>
              <small>per year · Proposed institution subscription</small>
              <p className="plan-tag-line">{p.tagline}</p>
              <h4>ACADEMIC ACTIVITY &amp; ACCESS</h4>
              <ul className="ticks">{p.access.map((a) => <li key={a}><b>✓</b>{a}</li>)}</ul>
              <div className="plan-fin"><h4>FINANCE VISIBILITY</h4><p>{p.finance}</p></div>
              <h5>ONBOARDING &amp; SUPPORT</h5>
              <ul className="ticks sm">{p.support.map((a) => <li key={a}><b>✓</b>{a}</li>)}</ul>
              <button className={cx("plan-btn", on && "on")} onClick={() => pick(p.id)} aria-pressed={on}>{on ? `✓ ${p.name} selected` : `Choose ${p.name}`}</button>
            </article>
          );
        })}
      </div>

      <div className="card pct-card">
        <span className="pct-ico">%</span>
        <div><h3>Prefer a tuition-volume basis?</h3><p>Request a percentage-based institution subscription instead of a fixed plan. One rate applies to full annual tuition volume; commercial approval is required.</p></div>
        <Button onClick={() => nav("/portal/subscription/percentage")}>Explore percentage option →</Button>
      </div>

      <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={16} /></span>
        <div><strong>Institution subscription ≠ student school fees</strong><div>These rates fund the institution's use of APL. Student tuition remains student money and is accounted for separately. All rates and finance scopes are proposed examples, not a live offer; implementation scope is agreed during review.</div></div></div>

      <div className="sum-bar">
        <div><strong>{chosen.name} · {naira(chosen.price)} / year</strong><small>No live billing. Institution and administrator approval still apply.</small></div>
        <button onClick={() => nav("/portal/subscription/review")}>Review {chosen.name} plan →</button>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------ 02 · Review */
export function SubscriptionReview() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useSub();
  const [billing, setBilling] = useState<SubscriptionState["billing"] | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<SubscriptionState["submitted"]>(undefined);
  useEffect(() => { if (data && !billing) { setBilling(data.billing); setDone(data.submitted); } }, [data, billing]);
  if (loading || !billing) return error ? <ErrorState message={error} onRetry={reload} /> : <PageLoading />;
  if (!data) return <ErrorState message="No data" onRetry={reload} />;
  const plan = data.plans.find((p) => p.id === data.selectedPlanId)!;
  const valid = billing.institution.trim() && billing.contact.trim() && billing.role.trim() && /^\S+@\S+\.\S+$/.test(billing.email);
  const set = (k: keyof typeof billing, v: string) => setBilling({ ...billing, [k]: v });
  const fixedDone = done?.basis === "fixed" ? done : undefined;

  const request = async () => {
    setBusy(true);
    try { const r = await submitSubscriptionRequest({ basis: "fixed", planId: plan.id, amount: plan.price, period: "Annual · 12 months", billing }); setDone(r); toast.success(`Activation requested · ${r.reference}`); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not send your request"); } finally { setBusy(false); }
  };

  return (
    <Shell back="Choose subscription" backTo="/portal/subscription" label="INSTITUTION SUBSCRIPTION · 02 / 03">
      <h1 className="big-h">Review your {plan.name} request.</h1>
      <p className="big-sub">Confirm the institution, billing contact and annual subscription before requesting activation.</p>
      <Stepper steps={["Choose subscription", "Review request", "Institution approval"]} current={fixedDone ? 2 : 1} />

      <div className="sub-grid">
        <div className="stack">
          <div className="card card-pad">
            <div className="card-head"><h3 className="card-title">Institution &amp; billing contact</h3><span className="tag-grey">Sample institution</span></div>
            <label className="sfield"><span>Institution</span><input value={billing.institution} onChange={(e) => set("institution", e.target.value)} disabled={!!fixedDone} /></label>
            <div className="two"><label className="sfield"><span>Billing contact</span><input value={billing.contact} onChange={(e) => set("contact", e.target.value)} disabled={!!fixedDone} /></label>
              <label className="sfield"><span>Role / department</span><input value={billing.role} onChange={(e) => set("role", e.target.value)} disabled={!!fixedDone} /></label></div>
            <label className="sfield"><span>Billing email</span><input type="email" value={billing.email} onChange={(e) => set("email", e.target.value)} disabled={!!fixedDone} /></label>
            <p className="fine">Illustrative contact only. Commercial correspondence goes to the agreed institution contact.</p>
          </div>
          <div className="card card-pad">
            <h3 className="card-title">What your {plan.name} plan includes</h3>
            <ul className="incl">{plan.includes.map((i) => <li key={i.title}><span>✓</span><div><strong>{i.title}</strong><small>{i.text}</small></div></li>)}</ul>
          </div>
          <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={16} /></span>
            <div><strong>Activation is a request, not automatic access</strong><div>The institution must be verified and institution / administrator approval must be completed before account privileges are granted. Subscription payment alone does not activate an unverified institution.</div></div></div>
        </div>

        <div className="stack">
          <div className="card card-pad sum-card">
            <div className="card-head"><h3 className="card-title big">{plan.name}</h3><span className="plan-tag sel">Selected</span></div>
            <p className="muted small">Fixed annual institution subscription</p>
            <div className="sum-price">{naira(plan.price)}</div>
            <p className="fine">Proposed price · Not a live offer</p>
            <dl className="dl"><div><dt>Billing period</dt><dd>Annual · 12 months</dd></div><div><dt>Subscription</dt><dd>{naira(plan.price)}</dd></div></dl>
            <p className="fine">Period starts on the date agreed during approval. No start date has been confirmed.</p>
            <dl className="dl"><div><dt>Proposed total</dt><dd>{naira(plan.price)}</dd></div></dl>
            <p className="fine">No taxes, discounts or additional charges are assumed in this illustrative total.</p>
            {fixedDone ? (
              <div className="feedback"><span className="eyebrow-s">REQUEST SENT · {fixedDone.reference}</span><strong>Awaiting institution approval</strong>
                <p>Your activation request is with the commercial team. No payment is taken and no account privileges change until institution and administrator approval are complete.</p>
                <Button onClick={() => { clearSubmittedRequest(); setDone(undefined); toast.success("Request withdrawn"); }}>Withdraw request</Button></div>
            ) : (<>
              <Button variant="primary" className="block big" busy={busy} disabled={!valid} onClick={request}>Request activation →</Button>
              <p className="fine">Sends a request for review. No payment is taken and no account privileges change on this concept screen.</p></>)}
          </div>
          <div className="card card-pad">
            <h3 className="card-title">Use percentage pricing instead?</h3>
            <p className="small muted" style={{ margin: "8px 0 14px" }}>Estimate an annual subscription from your institution's tuition volume. This replaces the fixed annual plan; it is not added to it.</p>
            <Button className="block" onClick={() => nav("/portal/subscription/percentage")}>Review percentage option →</Button>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------------------------- Percentage-based request */
const digits = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;

export function SubscriptionPercentage() {
  const nav = useNavigate();
  const { data, loading, error, reload } = useSub();
  const [volume, setVolume] = useState("1,000,000,000");
  const [period] = useState("Annual · 12 months");
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<SubscriptionState["submitted"]>(undefined);
  useEffect(() => { if (data && email === null) { setEmail(data.billing.email); if (data.submitted?.basis === "percentage") setDone(data.submitted); } }, [data, email]);

  const v = digits(volume);
  const band = useMemo(() => bandFor(v), [v]);
  const amount = (v * band.rate) / 100;
  if (loading || email === null) return error ? <ErrorState message={error} onRetry={reload} /> : <PageLoading />;
  if (!data) return <ErrorState message="No data" onRetry={reload} />;
  const valid = v > 0 && /^\S+@\S+\.\S+$/.test(email);

  const submit = async () => {
    setBusy(true);
    try { const r = await submitSubscriptionRequest({ basis: "percentage", tuitionVolume: v, rate: band.rate, amount, period, billing: { ...data.billing, email } }); setDone(r); toast.success(`Sent for commercial approval · ${r.reference}`); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not send your request"); } finally { setBusy(false); }
  };

  return (
    <Shell back="Subscription review" backTo="/portal/subscription/review" label="INSTITUTION SUBSCRIPTION · ALTERNATIVE BASIS">
      <h1 className="big-h">A subscription based on your scale.</h1>
      <p className="big-sub">Estimate the annual institution subscription from tuition volume, then submit it for commercial review.</p>
      <Stepper steps={["Estimate annual volume", "Review calculation", "Commercial approval"]} current={done ? 2 : 1} />
      <div className="banner banner-purple"><span className="banner-ico"><Icon name="info" size={16} /></span>
        <div><strong>An alternative to fixed pricing — never an extra charge</strong><div>This proposed annual subscription replaces a fixed plan such as Starter. Tuition is student money; the amount below is an institution subscription estimate, not a student tuition charge or a deduction instruction.</div></div></div>

      <div className="sub-grid">
        <div className="stack">
          <div className="card card-pad">
            <div className="card-head"><h3 className="card-title big">Annual tuition volume</h3><span className="tag-grey">Illustrative estimate</span></div>
            <div className="kv-row"><span className="muted">Institution</span><b>{data.billing.institution}</b></div>
            <label className="sfield"><span>Estimated total tuition for one year (NGN)</span>
              <input inputMode="numeric" value={volume ? "₦" + volume.replace(/^₦/, "") : ""} disabled={!!done}
                onChange={(e) => { const n = digits(e.target.value); setVolume(n ? n.toLocaleString("en-NG") : ""); }} aria-label="Annual tuition volume" /></label>
            <p className="fine" style={{ marginTop: -4 }}>Use the institution's full annual tuition volume, not one semester or one student's fees.</p>
            <div className="two"><label className="sfield"><span>Estimate period</span><select value={period} disabled><option>{period}</option></select></label>
              <label className="sfield"><span>Billing contact</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!!done} /></label></div>
          </div>
          <div className="card card-pad">
            <h3 className="card-title big">One annual volume. One applicable rate.</h3>
            <p className="small muted" style={{ margin: "8px 0 14px" }}>Choose the band containing the full annual tuition estimate. Apply its rate to the entire volume — this is not a marginal or tier-by-tier calculation.</p>
            <div className="table-wrap"><table className="tbl"><thead><tr><th>Full annual tuition volume</th><th style={{ textAlign: "right" }}>Rate</th></tr></thead>
              <tbody>{data.bands.map((b) => (
                <tr key={b.id} className={cx(b.id === band.id && "band-on")}><td>{b.id === band.id && <b className="ck">✓ </b>}{b.label}</td><td className="rate">{b.rate}%</td></tr>))}</tbody></table></div>
            <p className="fine">At exactly ₦500M, use 2.5%. At exactly ₦1.5B, use 2%. Above ₦1.5B, use 1.5%.</p>
          </div>
          <div className="banner banner-amber"><span className="banner-ico"><Icon name="info" size={16} /></span>
            <div><strong>Scope and access still need approval</strong><div>The final commercial agreement confirms the billing period, implementation scope and price. Institution verification and administrator approval remain separate requirements for account privileges.</div></div></div>
        </div>

        <div className="stack">
          <div className="card card-pad sum-card">
            <span className="tag-soft">Percentage-based · Annual</span>
            <h3 className="card-title big" style={{ margin: "12px 0" }}>Your proposed estimate</h3>
            <dl className="dl"><div><dt>Annual tuition volume</dt><dd>{naira(v)}</dd></div><div><dt>Applicable rate</dt><dd>{band.rate}%</dd></div></dl>
            <p className="formula">{naira(v)} × {band.rate}%</p>
            <div className="sum-price">{naira(amount)}</div>
            <p className="small muted">Proposed annual institution subscription. Not an additional student fee.</p>
            <p className="fine">Illustrative proposed pricing only. No live offer, invoice or charge is created by this estimate.</p>
            <Button variant="primary" className="block big" busy={busy} disabled={!valid || !!done} onClick={submit}>{done ? "Submitted for approval" : "Submit for commercial approval"}</Button>
            <Button className="block" onClick={() => nav("/portal/subscription")}>Back to fixed annual plans</Button>
          </div>
          <div className="card card-pad soft-card">
            <span className="eyebrow-s">AFTER SUBMISSION · {done ? done.reference : "SAMPLE FEEDBACK"}</span>
            <div className="fb-state"><Icon name="clipboard" size={16} />Commercial review pending</div>
            <h3 className="card-title big">Request received for commercial review.</h3>
            <p className="small muted" style={{ margin: "8px 0" }}>The commercial team reviews your declared tuition volume and proposed scope, then contacts your billing representative to agree terms. No subscription is activated at this stage.</p>
            <p className="next">Next: confirm the proposal → complete institution approval.</p>
            {done && <Button onClick={() => { clearSubmittedRequest(); setDone(undefined); toast.success("Request withdrawn"); }}>Withdraw request</Button>}
          </div>
        </div>
      </div>
    </Shell>
  );
}
