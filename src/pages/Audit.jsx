import { useState, useMemo } from 'react';
import {
  ScrollText,
  Download,
  Search,
  ShieldAlert,
  Fingerprint,
  Monitor,
  Clock,
  X,
  Info,
  CheckCircle2,
  Lock,
  ArrowRight,
} from 'lucide-react';

/*
 * Activity Log / Audit Trail (§18) — FULL UI, sample data only (no backend).
 * Mirrors §18: timestamped admin actions with actor, target, reason; filters &
 * role-based visibility; old/new non-sensitive values, correlation ID,
 * IP/device metadata, approval records and export. Covers reads of restricted
 * private data, refunds, role changes, feature toggles, prompt publishing and
 * routing-provider changes. Tamper-evident (hash-chained) with a stated
 * retention/archival policy — no "never deletable" claim. Action strings match
 * the backend admin_audit_log (e.g. user.suspend, review.hide, billing.refund).
 */

const ACTIONS = {
  'user.suspend': { label: 'Suspend user', cat: 'User', high: false },
  'user.role': { label: 'Change user role', cat: 'User', high: true },
  'review.hide': { label: 'Hide review', cat: 'Content', high: false },
  'content.hide': { label: 'Hide content', cat: 'Content', high: false },
  'billing.refund': { label: 'Issue refund', cat: 'Billing', high: true },
  'ai.publish': { label: 'Publish prompt version', cat: 'AI', high: true },
  'routing.configure': { label: 'Change routing provider', cat: 'Routing', high: true },
  'staff.manage': { label: 'Manage staff', cat: 'Staff', high: true },
  'privacy.export': { label: 'Export user data', cat: 'Privacy', high: true },
  'private.read': { label: 'Read restricted private trip', cat: 'Privacy', high: true },
  'feature.toggle': { label: 'Toggle production feature', cat: 'Settings', high: true },
};

const CAT_CLS = {
  User: 'text-[#0065FE] bg-[#EAF2FF]',
  Content: 'text-[#7C3AED] bg-[#F3EEFE]',
  Billing: 'text-[#12B76A] bg-[#E8F7EE]',
  AI: 'text-[#DB2777] bg-[#FDEBF4]',
  Routing: 'text-[#0EA5E9] bg-[#E6F6FD]',
  Staff: 'text-[#B7791F] bg-[#FDF3E2]',
  Privacy: 'text-[#EE562F] bg-[#FDECEC]',
  Settings: 'text-[#64748B] bg-[#F1F5F9]',
};

const EVENTS = [
  { id: 'a9f2', ts: 'Dec 03 · 14:21', actor: 'Ivan Urošević', role: 'owner', action: 'billing.refund', target: 'SUB-5a40 · @stefan.r', reason: 'Duplicate charge reported in ticket TK-812', from: 'active', to: 'refunded $9.99', cid: 'cor_7f21a9', ip: '91.14.x.x · Belgrade', device: 'Chrome · macOS', reauth: true },
  { id: 'b1c8', ts: 'Dec 03 · 11:48', actor: 'Ana Jovanović', role: 'admin', action: 'user.role', target: '@marko.t', reason: 'Promoted to trusted contributor', from: 'user', to: 'moderator', cid: 'cor_5a0e13', ip: '91.14.x.x · Belgrade', device: 'Chrome · Windows', reauth: true },
  { id: 'c7d3', ts: 'Dec 03 · 10:05', actor: 'Ivan Urošević', role: 'owner', action: 'ai.publish', target: 'Trip Planner · v4', reason: 'Improved pacing prompt; passed test suite', from: 'draft', to: 'published', cid: 'cor_2b9c77', ip: '91.14.x.x · Belgrade', device: 'Chrome · macOS', reauth: true },
  { id: 'd4e9', ts: 'Dec 02 · 18:33', actor: 'Marko Petrović', role: 'moderator', action: 'review.hide', target: 'review #8821 on Kalemegdan', reason: 'Spam / promotional link', from: 'visible', to: 'hidden', cid: 'cor_9e11a2', ip: '91.14.x.x · Novi Sad', device: 'Firefox · Windows', reauth: false },
  { id: 'e2f1', ts: 'Dec 02 · 16:10', actor: 'Ivan Urošević', role: 'owner', action: 'routing.configure', target: 'Routing engine', reason: 'Confirm Valhalla after tile rebuild', from: 'Valhalla', to: 'Valhalla (verified)', cid: 'cor_44c0de', ip: '91.14.x.x · Belgrade', device: 'Chrome · macOS', reauth: true },
  { id: 'f8a0', ts: 'Dec 02 · 09:52', actor: 'Jelena Nikolić', role: 'moderator', action: 'content.hide', target: 'itinerary "Danube in a day"', reason: 'Reported · copied description', from: 'public', to: 'hidden', cid: 'cor_61b7f4', ip: '91.14.x.x · Belgrade', device: 'Chrome · Android', reauth: false },
  { id: 'g3b7', ts: 'Dec 01 · 20:14', actor: 'Ana Jovanović', role: 'admin', action: 'private.read', target: 'trip #4521 (support access)', reason: 'User consent · ticket TK-799 · 24h scope', from: '—', to: 'metadata read', cid: 'cor_0d9a3e', ip: '91.14.x.x · Belgrade', device: 'Chrome · Windows', reauth: true },
  { id: 'h6c2', ts: 'Dec 01 · 13:40', actor: 'Ivan Urošević', role: 'owner', action: 'feature.toggle', target: 'Group Chat (production)', reason: 'Beta rollout to 25%', from: 'off', to: 'on · 25%', cid: 'cor_88fe12', ip: '91.14.x.x · Belgrade', device: 'Chrome · macOS', reauth: true },
];

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Audit() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [actor, setActor] = useState('all');
  const [sel, setSel] = useState(null);

  const actors = useMemo(() => [...new Set(EVENTS.map((e) => e.actor))], []);
  const rows = EVENTS.filter((e) => {
    const m = ACTIONS[e.action];
    if (cat !== 'all' && m.cat !== cat) return false;
    if (actor !== 'all' && e.actor !== actor) return false;
    if (q && !(`${e.actor} ${m.label} ${e.target} ${e.reason} ${e.cid}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Audit Log</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Timestamped admin actions · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <button className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-3 py-2 hover:bg-[#F8FAFF] transition cursor-pointer"><Download className="w-4 h-4" /> Export</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[['Events today', EVENTS.filter((e) => e.ts.startsWith('Dec 03')).length, '#0065FE'], ['High-risk (30d)', EVENTS.filter((e) => ACTIONS[e.action].high).length, '#EE562F'], ['Actors', actors.length, '#7C3AED'], ['Retention', '2 yrs', '#12B76A']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3"><p className="text-[12px] text-[#64748B]">{l}</p><p className="text-[20px] font-bold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>

      {/* Tamper-evident banner */}
      <div className="flex items-start gap-2.5 bg-[#F6F8FC] border border-[#E6EAF1] rounded-xl px-4 py-3 mb-4">
        <Fingerprint className="w-[18px] h-[18px] text-[#0065FE] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#475569] leading-snug"><span className="font-semibold">Tamper-evident &amp; append-only.</span> Each entry is hash-chained to the previous one, so edits are detectable. Entries are retained per policy (2 years, then archived) and access to the log is itself monitored — within what applicable law allows.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actor, action, target, correlation ID…" className="w-full border border-[#E6EAF1] rounded-lg text-[12.5px] pl-9 pr-3 py-2 outline-none focus:border-[#0065FE]" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-2 outline-none cursor-pointer">
          <option value="all">All categories</option>
          {[...new Set(Object.values(ACTIONS).map((a) => a.cat))].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={actor} onChange={(e) => setActor(e.target.value)} className="appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-2 outline-none cursor-pointer">
          <option value="all">All actors</option>
          {actors.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Time</th><th className="px-4 py-2.5">Actor</th><th className="px-4 py-2.5">Action</th><th className="px-4 py-2.5 hidden md:table-cell">Target</th><th className="px-4 py-2.5 hidden lg:table-cell">Correlation</th>
            </tr></thead>
            <tbody>
              {rows.map((e) => {
                const m = ACTIONS[e.action];
                return (
                  <tr key={e.id} onClick={() => setSel(e)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] whitespace-nowrap">{e.ts}</td>
                    <td className="px-4 py-3"><p className="text-[13px] font-semibold text-[#334155]">{e.actor}</p><p className="text-[11px] text-[#94A3B8] capitalize">{e.role}</p></td>
                    <td className="px-4 py-3"><span className="flex items-center gap-1.5"><Badge cls={CAT_CLS[m.cat]}>{m.label}</Badge>{m.high && <ShieldAlert className="w-3.5 h-3.5 text-[#EE562F]" />}</span></td>
                    <td className="px-4 py-3 text-[12.5px] text-[#475569] hidden md:table-cell">{e.target}</td>
                    <td className="px-4 py-3 text-[11px] font-mono text-[#94A3B8] hidden lg:table-cell">{e.cid}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-[13px] text-[#94A3B8]">No matching events.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {sel && <EventDrawer e={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

function EventDrawer({ e, onClose }) {
  const m = ACTIONS[e.action];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-2 mb-1"><Badge cls={CAT_CLS[m.cat]}>{m.cat}</Badge>{m.high && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EE562F]"><ShieldAlert className="w-3.5 h-3.5" />High-risk</span>}</div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{m.label}</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{e.ts}</p>
        </div>
        <div className="p-5 space-y-5">
          <Field label="Actor"><span className="text-[13px] text-[#334155] font-semibold">{e.actor}</span> <span className="text-[12px] text-[#94A3B8] capitalize">· {e.role}</span></Field>
          <Field label="Target"><span className="text-[13px] text-[#334155]">{e.target}</span></Field>
          <Field label="Reason"><span className="text-[13px] text-[#475569]">{e.reason}</span></Field>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Change (non-sensitive)</p>
            <div className="flex items-center gap-2 rounded-xl border border-[#EEF2F7] px-3 py-2.5">
              <span className="text-[12.5px] text-[#64748B] bg-[#F1F5F9] rounded px-2 py-0.5">{e.from}</span>
              <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
              <span className="text-[12.5px] font-semibold text-[#0F172A] bg-[#EAF2FF] rounded px-2 py-0.5">{e.to}</span>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Request metadata</p>
            <div className="rounded-xl border border-[#EEF2F7] p-3 space-y-1.5 text-[12.5px]">
              <MetaRow icon={Fingerprint} k="Correlation ID" v={e.cid} mono />
              <MetaRow icon={Monitor} k="IP · location" v={e.ip} />
              <MetaRow icon={Monitor} k="Device" v={e.device} />
              <MetaRow icon={Lock} k="Re-authenticated" v={e.reauth ? 'Yes' : 'Not required'} ok={e.reauth} />
            </div>
          </div>

          {m.high && (
            <div className="flex items-start gap-2 bg-[#E8F7EE] border border-[#BEE7CE] rounded-xl px-3 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#12875A] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#196B47] leading-snug">Approval record: re-authentication captured and this high-risk action is retained for review.</p>
            </div>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]"><Info className="w-3.5 h-3.5" /> Visible to roles with <span className="font-mono">audit.read</span>. Sensitive field values are redacted from the log.</p>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}

const Field = ({ label, children }) => (
  <div><p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-1">{label}</p><div>{children}</div></div>
);
const MetaRow = ({ icon: Icon, k, v, mono, ok }) => (
  <div className="flex items-center justify-between">
    <span className="flex items-center gap-1.5 text-[#64748B]"><Icon className="w-3.5 h-3.5" />{k}</span>
    <span className={`font-semibold ${ok ? 'text-[#12B76A]' : 'text-[#334155]'} ${mono ? 'font-mono text-[12px]' : ''}`}>{v}</span>
  </div>
);
