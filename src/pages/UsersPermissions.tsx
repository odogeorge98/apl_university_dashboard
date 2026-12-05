import { useMemo, useState } from "react";
import { getRoles, inviteUser, requestAccessChange } from "../api/institution";
import { useResource } from "../hooks/useResource";
import { Icon } from "../components/Icon";
import { Footer, PageHeader } from "../components/Shell";
import { Banner, Button, Card, ErrorState, Field, Modal, PageLoading, toast } from "../components/ui";

const policyFilters = [
  { id: "all", label: "Institution policy" },
  { id: "staff", label: "Staff roles" },
  { id: "learner", label: "Students & guardians" },
  { id: "audit", label: "Audit" },
] as const;

export default function UsersPermissions() {
  const { data, loading, error, reload } = useResource(getRoles, []);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof policyFilters)[number]["id"]>("all");
  const [userId, setUserId] = useState("u1");
  const [invite, setInvite] = useState(false);
  const [change, setChange] = useState(false);

  const rows = useMemo(() => (data?.rows ?? []).filter((r) => {
    const t = q.trim().toLowerCase();
    return (filter === "all" || r.group === filter) && (!t || Object.values(r).join(" ").toLowerCase().includes(t));
  }), [data, q, filter]);

  if (loading) return <PageLoading />;
  if (error || !data) return <ErrorState message={error ?? "No data"} onRetry={reload} />;
  const user = data.users.find((u) => u.id === userId) ?? data.users[0];

  return (
    <>
      <PageHeader title="The right access. The right scope." sub="Ìmọ University · Institution account permissions" actions={<Button variant="primary" onClick={() => setInvite(true)}>Invite authorized user</Button>} />
      <div className="page-pad">
        <Banner tone="purple" icon="info" title="Scope is part of every permission">A role label alone is not sufficient. Institution, department, assigned-course and own-record checks must be enforced server-side. Users cannot grant themselves privileges.</Banner>

        <Card className="mt-s">
          <h3 className="card-title">Role permission matrix</h3>
          <p className="card-sub">View = read-only · Manage = create/update within the named scope · — = no access</p>
          <div className="toolbar">
            <div className="search"><Icon name="search" size={15} /><input placeholder="Search role or permission…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search role or permission" /></div>
            <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Policy filter">{policyFilters.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
          </div>
          <div className="table-wrap">
            <table className="tbl matrix">
              <thead><tr><th>Role</th><th>Data scope</th><th>Records</th><th>Results</th><th>Finance</th><th>Approval</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={6} className="empty">No roles match.</td></tr>}
                {rows.map((r) => (
                  <tr key={r.role}><td><strong>{r.role}</strong></td><td className="muted">{r.scope}</td><td>{r.records}</td><td>{r.results}</td><td className="muted">{r.finance}</td><td>{r.approval}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid-2 mt wide-left">
          <Card>
            <h3 className="card-title">User access assignment</h3>
            <label className="ro-field"><span>User</span>
              <select value={userId} onChange={(e) => setUserId(e.target.value)}>{data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            </label>
            <div className="ro-field"><span>Assigned role</span><b>{user.role}</b></div>
            <div className="ro-field"><span>Scope boundary</span><b>{user.scope}</b></div>
            <p className="small muted">Changes require an authorized administrator and a recorded reason. Department and course scope never expands automatically.</p>
            <Button onClick={() => setChange(true)}>Review access change</Button>
          </Card>
          <Card>
            <h3 className="card-title">Governance boundaries</h3>
            <ul className="gov-list">
              {data.governance.map((g) => <li key={g.title}><i className={`dot ${g.tone === "amber" ? "amber" : "grey"}`} /><div><strong>{g.title}</strong><small>{g.body}</small></div></li>)}
            </ul>
          </Card>
        </div>

        <div className="banner banner-amber gov"><span className="banner-ico"><Icon name="alert" size={16} /></span>
          <div><strong>Institution-owned records, governed access</strong> — This account is restricted to Ìmọ University. Student identity and contact corrections are handled by MIS / ICT with an audit record.</div></div>
        <Footer />
      </div>

      <InviteModal open={invite} onClose={() => setInvite(false)} roles={data.rows.filter((r) => r.group !== "learner").map((r) => r.role)} />
      <ChangeModal open={change} onClose={() => setChange(false)} user={user} roles={data.rows.map((r) => r.role)} />
    </>
  );
}

function InviteModal({ open, onClose, roles }: { open: boolean; onClose: () => void; roles: string[] }) {
  const [email, setEmail] = useState(""); const [role, setRole] = useState(roles[1] ?? roles[0]); const [scope, setScope] = useState("Ìmọ University"); const [busy, setBusy] = useState(false);
  const valid = /^\S+@\S+\.\S+$/.test(email);
  const send = async () => {
    setBusy(true);
    try { await inviteUser({ email, role, scope }); toast.success(`Invitation sent to ${email}`); setEmail(""); onClose(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not send invitation"); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Invite authorized user" sub="The invitee receives scoped access only"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={!valid} onClick={send}>Send invitation</Button></>}>
      <Field label="Email address"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@imo.edu.ng" /></Field>
      <Field label="Role"><select value={role} onChange={(e) => setRole(e.target.value)}>{roles.map((r) => <option key={r}>{r}</option>)}</select></Field>
      <Field label="Scope boundary"><input value={scope} onChange={(e) => setScope(e.target.value)} /></Field>
    </Modal>
  );
}

function ChangeModal({ open, onClose, user, roles }: { open: boolean; onClose: () => void; user: { id: string; name: string; role: string; scope: string }; roles: string[] }) {
  const [role, setRole] = useState(user.role); const [scope, setScope] = useState(user.scope); const [reason, setReason] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { const r = await requestAccessChange({ userId: user.id, role, scope, reason }); toast.success(`Access change submitted${r.reference ? ` · ${r.reference}` : ""}`); setReason(""); onClose(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not submit change"); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Review access change" sub={user.name}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" busy={busy} disabled={reason.trim().length < 10} onClick={submit}>Submit for approval</Button></>}>
      <Field label="Assigned role"><select value={role} onChange={(e) => setRole(e.target.value)}>{roles.map((r) => <option key={r}>{r}</option>)}</select></Field>
      <Field label="Scope boundary"><input value={scope} onChange={(e) => setScope(e.target.value)} /></Field>
      <Field label="Recorded reason (min. 10 characters)"><textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
    </Modal>
  );
}
