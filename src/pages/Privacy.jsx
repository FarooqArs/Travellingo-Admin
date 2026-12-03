import { useState } from 'react';
import {
  FileLock2,
  Download,
  Trash2,
  Pencil,
  BellOff,
  Eye,
  Clock,
  UserCheck,
  ShieldAlert,
  AlertTriangle,
  Info,
  X,
  Check,
  Database,
  Timer,
  EyeOff,
} from 'lucide-react';

/*
 * Privacy & Data Requests (§19) — FULL UI, sample data only (no backend).
 * Mirrors §19: data access / export / erasure / correction / consent-withdrawal
 * requests with status, assignee, deadline and audit; retention schedules by
 * data class; access justification + expiry for exceptional support
 * investigations; privacy-incident escalation; and role-based field masking
 * with data minimization in analytics. Data classes map to the real tables
 * (users, trips/stops, ops diagnostics, AI logs, location coords, billing,
 * audit log). Tied to the real privacy.export (owner) permission.
 */

const TYPES = {
  access: { label: 'Access', icon: Eye, cls: 'text-[#0065FE] bg-[#EAF2FF]' },
  export: { label: 'Export', icon: Download, cls: 'text-[#0EA5E9] bg-[#E6F6FD]' },
  erasure: { label: 'Erasure', icon: Trash2, cls: 'text-[#EE562F] bg-[#FDECEC]' },
  correction: { label: 'Correction', icon: Pencil, cls: 'text-[#7C3AED] bg-[#F3EEFE]' },
  consent: { label: 'Consent withdrawal', icon: BellOff, cls: 'text-[#B7791F] bg-[#FDF3E2]' },
};

const STATUS = {
  new: 'text-[#0065FE] bg-[#EAF2FF]',
  verifying: 'text-[#7C3AED] bg-[#F3EEFE]',
  in_progress: 'text-[#B7791F] bg-[#FDF3E2]',
  completed: 'text-[#12B76A] bg-[#E8F7EE]',
  rejected: 'text-[#64748B] bg-[#F1F5F9]',
};

const REQUESTS = [
  { id: 'PR-1042', user: '@ivana.d', type: 'export', status: 'in_progress', assignee: 'Ana Jovanović', due: 'in 12 days', overdue: false },
  { id: 'PR-1041', user: '@stefan.r', type: 'erasure', status: 'verifying', assignee: 'Ivan Urošević', due: 'in 21 days', overdue: false },
  { id: 'PR-1038', user: '@nina.v', type: 'access', status: 'new', assignee: '—', due: 'in 28 days', overdue: false },
  { id: 'PR-1035', user: '@marko.t', type: 'correction', status: 'completed', assignee: 'Ana Jovanović', due: 'done', overdue: false },
  { id: 'PR-1031', user: '@luka.p', type: 'consent', status: 'in_progress', assignee: 'Ivan Urošević', due: 'in 3 days', overdue: false },
  { id: 'PR-1028', user: '@old_acct', type: 'erasure', status: 'in_progress', assignee: 'Ana Jovanović', due: 'overdue 2 days', overdue: true },
];

const RETENTION = [
  { cls: 'User profiles', period: 'Until account deletion + 30d', basis: 'Contract', auto: true },
  { cls: 'Trip data', period: 'Until deleted by user + 30d', basis: 'Contract', auto: true },
  { cls: 'Diagnostics / ops metrics', period: '90 days', basis: 'Legitimate interest', auto: true },
  { cls: 'AI logs', period: '180 days (anonymized after 30d)', basis: 'Legitimate interest', auto: true },
  { cls: 'Location history', period: '30 days', basis: 'Consent', auto: true },
  { cls: 'Billing records', period: '7 years', basis: 'Legal obligation', auto: false },
  { cls: 'Audit logs', period: '2 years, then archived', basis: 'Legal obligation', auto: false },
];

const SUPPORT_ACCESS = [
  { id: 'SA-204', who: 'Ana Jovanović', target: 'trip #4521 · @ivana.d', just: 'Ticket TK-799 · user consent', scope: 'metadata only', expires: 'in 6h', active: true },
  { id: 'SA-201', who: 'Ivan Urošević', target: 'account @stefan.r', just: 'Fraud review · documented exception', scope: 'billing metadata', expires: 'expired', active: false },
];

const Badge = ({ cls, children }) => <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Privacy() {
  const [tab, setTab] = useState('requests');
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Privacy &amp; Data Requests</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">DSARs, retention &amp; support access · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[['Open requests', REQUESTS.filter((r) => r.status !== 'completed' && r.status !== 'rejected').length, '#0065FE'], ['Due ≤ 7 days', 1, '#B7791F'], ['Overdue', REQUESTS.filter((r) => r.overdue).length, '#EE562F'], ['Active support access', SUPPORT_ACCESS.filter((s) => s.active).length, '#7C3AED']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3"><p className="text-[12px] text-[#64748B]">{l}</p><p className="text-[20px] font-bold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-[#F1F5F9] p-1 rounded-xl w-fit">
        {[['requests', 'Requests'], ['retention', 'Retention'], ['access', 'Support Access']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`text-[13px] font-semibold px-4 py-1.5 rounded-lg transition cursor-pointer ${tab === v ? 'bg-white text-[#0065FE] shadow-sm' : 'text-[#64748B] hover:text-[#334155]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Request</th><th className="px-4 py-2.5">Type</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 hidden md:table-cell">Assignee</th><th className="px-4 py-2.5">Deadline</th>
              </tr></thead>
              <tbody>
                {REQUESTS.map((r) => {
                  const t = TYPES[r.type];
                  return (
                    <tr key={r.id} onClick={() => setSel(r)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                      <td className="px-4 py-3"><p className="font-semibold text-[#334155] text-[13px]">{r.id}</p><p className="text-[11px] text-[#94A3B8]">{r.user}</p></td>
                      <td className="px-4 py-3"><Badge cls={t.cls}><t.icon className="w-3 h-3" />{t.label}</Badge></td>
                      <td className="px-4 py-3"><Badge cls={STATUS[r.status]}>{r.status.replace('_', ' ')}</Badge></td>
                      <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden md:table-cell">{r.assignee}</td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${r.overdue ? 'text-[#EE562F]' : r.status === 'completed' ? 'text-[#12B76A]' : 'text-[#334155]'}`}>{r.overdue && <AlertTriangle className="w-3.5 h-3.5" />}{r.due}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'retention' && (
        <>
          <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                  <th className="px-4 py-2.5">Data class</th><th className="px-4 py-2.5">Retention</th><th className="px-4 py-2.5 hidden sm:table-cell">Legal basis</th><th className="px-4 py-2.5">Auto-delete</th>
                </tr></thead>
                <tbody>
                  {RETENTION.map((r) => (
                    <tr key={r.cls} className="border-b border-[#F4F6FA] last:border-0">
                      <td className="px-4 py-3"><span className="flex items-center gap-2 text-[13px] font-semibold text-[#334155]"><Database className="w-4 h-4 text-[#0065FE]" />{r.cls}</span></td>
                      <td className="px-4 py-3 text-[12.5px] text-[#475569]">{r.period}</td>
                      <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden sm:table-cell">{r.basis}</td>
                      <td className="px-4 py-3">{r.auto ? <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#12B76A]"><Check className="w-3.5 h-3.5" />Scheduled</span> : <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#64748B]"><Timer className="w-3.5 h-3.5" />Manual review</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Billing &amp; audit logs are kept to meet legal obligations and aren't auto-purged by user erasure requests.</p>
        </>
      )}

      {tab === 'access' && (
        <>
          <div className="space-y-3">
            {SUPPORT_ACCESS.map((s) => (
              <div key={s.id} className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0F172A]">{s.target}</p>
                    <p className="text-[12px] text-[#64748B] mt-0.5">{s.who} · {s.just}</p>
                  </div>
                  <Badge cls={s.active ? 'text-[#12B76A] bg-[#E8F7EE]' : 'text-[#64748B] bg-[#F1F5F9]'}>{s.active ? 'active' : 'expired'}</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#F1F5F9]">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#475569] bg-[#F1F5F9] rounded-md px-2 py-1"><EyeOff className="w-3.5 h-3.5" />{s.scope}</span>
                  <span className={`inline-flex items-center gap-1 text-[11.5px] font-semibold rounded-md px-2 py-1 ${s.active ? 'text-[#B7791F] bg-[#FDF3E2]' : 'text-[#64748B] bg-[#F1F5F9]'}`}><Clock className="w-3.5 h-3.5" />expires {s.expires}</span>
                  {s.active && <button className="ml-auto text-[12px] font-semibold text-[#EE562F] hover:underline cursor-pointer">Revoke now</button>}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2.5 bg-[#FFF8EC] border border-[#F7E2B6] rounded-xl px-4 py-3 mt-4">
            <ShieldAlert className="w-[18px] h-[18px] text-[#B7791F] shrink-0 mt-0.5" />
            <p className="text-[12.5px] text-[#8A6A1F] leading-snug"><span className="font-semibold">Exceptional access only.</span> Support access requires user consent or a documented exception, a stated justification, limited scope and short expiry. Every grant is audited; raise a <span className="font-semibold">privacy incident</span> if access is misused.</p>
          </div>
        </>
      )}

      {/* Masking note */}
      <div className="flex items-start gap-2.5 bg-[#F6F8FC] border border-[#E6EAF1] rounded-xl px-4 py-3 mt-4">
        <EyeOff className="w-[18px] h-[18px] text-[#0065FE] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#475569] leading-snug"><span className="font-semibold">Role-based field masking &amp; data minimization.</span> Analytics use aggregated, de-identified data; personal fields are masked unless a role explicitly needs them, and private trip content (bookings, companions, live location) is never shown by default.</p>
      </div>

      {sel && <RequestDrawer r={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

function RequestDrawer({ r, onClose }) {
  const t = TYPES[r.type];
  const STEPS = ['Received', 'Identity verified', 'Data gathered', 'Reviewed', 'Fulfilled'];
  const stepIdx = { new: 0, verifying: 1, in_progress: 2, completed: 4, rejected: 3 }[r.status];
  const CLASSES = r.type === 'erasure'
    ? ['User profile', 'Trip data', 'Location history', 'AI logs']
    : r.type === 'consent'
      ? ['Location history', 'Marketing consent']
      : ['User profile', 'Trip data', 'Billing records', 'AI logs'];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-2 mb-1"><Badge cls={t.cls}><t.icon className="w-3 h-3" />{t.label}</Badge><Badge cls={STATUS[r.status]}>{r.status.replace('_', ' ')}</Badge></div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{r.id}</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{r.user} · deadline {r.due}</p>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#F6F8FC] p-3"><p className="text-[13px] font-bold text-[#0F172A]">{r.assignee}</p><p className="text-[10.5px] text-[#94A3B8]">Assignee</p></div>
            <div className={`rounded-xl p-3 ${r.overdue ? 'bg-[#FDECEC]' : 'bg-[#F6F8FC]'}`}><p className={`text-[13px] font-bold ${r.overdue ? 'text-[#EE562F]' : 'text-[#0F172A]'}`}>{r.due}</p><p className="text-[10.5px] text-[#94A3B8]">Deadline (30-day SLA)</p></div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2.5">Workflow</p>
            <div className="space-y-2.5">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center gap-2.5">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${i <= stepIdx ? 'bg-[#12B76A] text-white' : 'bg-[#F1F5F9] text-[#CBD5E1]'}`}>{i <= stepIdx ? <Check className="w-3 h-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-[#CBD5E1]" />}</span>
                  <span className={`text-[12.5px] ${i <= stepIdx ? 'text-[#334155] font-medium' : 'text-[#94A3B8]'}`}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Data classes in scope</p>
            <div className="flex flex-wrap gap-1.5">{CLASSES.map((c) => <span key={c} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#475569] bg-[#F1F5F9] rounded-md px-2 py-1"><Database className="w-3 h-3" />{c}</span>)}</div>
          </div>

          <div className="flex gap-2">
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-white bg-[#0065FE] rounded-lg py-2.5 hover:bg-[#0052cc] transition cursor-pointer"><UserCheck className="w-4 h-4" /> Advance step</button>
            <button className="inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-3 py-2.5 hover:bg-[#F8FAFF] transition cursor-pointer"><Download className="w-4 h-4" /> Export pack</button>
          </div>

          <p className="flex items-start gap-1.5 text-[11px] text-[#94A3B8] leading-snug"><ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px text-[#B7791F]" /> Fulfilment requires identity verification and is written to the audit log. Erasure respects legal-hold data (billing, audit) which is retained per policy.</p>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
