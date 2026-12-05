import { useEffect, useState } from "react";
import { getIntegrations, saveIntegrationDraft } from "../api/institution";
import { useResource } from "../hooks/useResource";
import { Icon } from "../components/Icon";
import { Footer, INSTITUTION, PageHeader } from "../components/Shell";
import { Badge, Banner, Button, Card, ErrorState, Modal, PageLoading, toast } from "../components/ui";

export default function Integrations() {
  const { data, loading, error, reload } = useResource(getIntegrations, []);
  const [selected, setSelected] = useState("payment");
  const [contact, setContact] = useState("");
  const [scope, setScope] = useState("");
  const [saving, setSaving] = useState(false);
  const [review, setReview] = useState<string | null>(null);

  const cat = data?.categories.find((c) => c.id === selected);
  useEffect(() => { if (cat) { setContact(cat.finance); setScope(cat.scope); } }, [cat?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <PageLoading />;
  if (error || !data || !cat) return <ErrorState message={error ?? "No data"} onRetry={reload} />;

  const allDone = data.checklist.every((c) => c.done);
  const reviewCat = data.categories.find((c) => c.id === review);
  const save = async () => {
    setSaving(true);
    try { await saveIntegrationDraft(cat.id, { financeContact: contact, scope }); toast.success("Requirements draft saved"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not save draft"); }
    finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title="Connect thoughtfully, not by assumption." sub={`Institution integrations · ${INSTITUTION.name} · Proposed setup workspace`}
        actions={<span className="inst-chip"><i />{INSTITUTION.name}</span>} />
      <div className="page-pad">
        <Banner title={data.banner.title}>{data.banner.body}</Banner>

        <div className="grid-3 mt-s">
          {data.categories.map((c) => (
            <Card key={c.id} className="int-card">
              <div className="int-top"><span className="int-ico"><Icon name={c.icon} size={20} /></span></div>
              <div className="int-title"><h3>{c.title}</h3><Badge tone="grey">Not connected</Badge></div>
              <p>{c.summary}</p>
              <Button className="block" onClick={() => { setSelected(c.id); setReview(c.id); }}>Review requirements</Button>
            </Card>
          ))}
        </div>

        <div className="grid-2 mt wide-left">
          <Card>
            <h3 className="card-title">Connection readiness checklist</h3>
            <p className="card-sub">Pre-activation requirements · All must be met before any connector is enabled</p>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Requirement</th><th>Owner</th><th>State</th></tr></thead>
                <tbody>{data.checklist.map((c) => <tr key={c.id}><td><strong>{c.requirement}</strong></td><td className="muted">{c.owner}</td><td><Badge tone={c.tone}>{c.state}</Badge></td></tr>)}</tbody>
              </table>
            </div>
            <p className="fine">Secrets should never be displayed in a public design artifact or stored in frontend configuration.</p>
          </Card>
          <Card>
            <h3 className="card-title">Institution configuration draft</h3>
            <p className="card-sub">Proposed · {cat.title}</p>
            <div className="ro-field"><span>Connection category</span><b>{cat.title} · Proposed</b></div>
            <label className="ro-field"><span>Institution finance contact</span><input value={contact} onChange={(e) => setContact(e.target.value)} type="email" /></label>
            <label className="ro-field"><span>Intended scope</span><input value={scope} onChange={(e) => setScope(e.target.value)} /></label>
            <Button variant="dark" className="block" busy={saving} onClick={save}>Save requirements draft</Button>
            <Button className="block" disabled={!allDone} title={allDone ? "" : "Resolve all checklist items first"}>Activate integration</Button>
            <div className="note-box">Activation requires all checklist items to be resolved and platform co-approval.</div>
          </Card>
        </div>
        <Footer />
      </div>

      <Modal open={!!reviewCat} onClose={() => setReview(null)} title={reviewCat?.title ?? ""} sub="Requirements to agree before activation"
        footer={<><Button onClick={() => setReview(null)}>Close</Button><Button variant="primary" onClick={() => { setReview(null); toast.success("Draft opened below — complete and save it"); }}>Start requirements draft</Button></>}>
        <p className="small">{reviewCat?.summary}</p>
        <ul className="plain-list">
          {data.checklist.map((c) => <li key={c.id}><strong>{c.requirement}</strong><small>{c.owner} · {c.state}</small></li>)}
        </ul>
      </Modal>
    </>
  );
}
