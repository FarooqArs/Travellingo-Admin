import { useState } from 'react';
import {
  Send,
  Bell,
  Mail,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Ban,
  RotateCcw,
  Inbox,
  ShieldCheck,
  Info,
  X,
  Activity,
  CircleSlash,
  Clock,
} from 'lucide-react';

/*
 * Push / Email Delivery (§16, delivery operations) — FULL UI, sample data only.
 * The operational counterpart to Announcements: per-channel delivery / bounce /
 * failure / open / click metrics, provider health & retries, suppression lists,
 * unsubscribe compliance and the retry/dead-letter queue. Grounded in the real
 * stack: in-app is native (active); push (FCM/APNs) and email providers are
 * ready but NOT connected, so their live metrics are illustrative.
 */

const KPIS = [
  { icon: CheckCircle2, label: 'Delivery rate', value: '98.9%', color: '#12B76A' },
  { icon: AlertTriangle, label: 'Bounce rate', value: '0.6%', color: '#B7791F' },
  { icon: Ban, label: 'Complaint rate', value: '0.02%', color: '#EE562F' },
  { icon: ShieldCheck, label: 'Suppression list', value: '1,284', color: '#0065FE' },
];

const PROVIDERS = [
  { id: 'inapp', icon: Bell, name: 'In-app', provider: 'Native (WebSocket)', status: 'active', sent24: '22.1k', retries: 0, health: 'Healthy', color: '#0065FE' },
  { id: 'push', icon: Smartphone, name: 'Push', provider: 'FCM / APNs', status: 'not_connected', sent24: '—', retries: 0, health: 'Not connected', color: '#7C3AED' },
  { id: 'email', icon: Mail, name: 'Email', provider: 'SMTP / ESP', status: 'not_connected', sent24: '—', retries: 0, health: 'Not connected', color: '#DB2777' },
];

const STATUS = {
  active: 'text-[#12B76A] bg-[#E8F7EE]',
  not_connected: 'text-[#64748B] bg-[#F1F5F9]',
  degraded: 'text-[#B7791F] bg-[#FDF3E2]',
};

const BY_CHANNEL = [
  { label: 'In-app', delivered: 100, color: '#0065FE' },
  { label: 'Push', delivered: 97, color: '#7C3AED' },
  { label: 'Email', delivered: 98, color: '#DB2777' },
];

const FAILURES = [
  { label: 'Hard bounce (invalid address)', pct: 38, color: '#EE562F' },
  { label: 'Invalid / expired push token', pct: 27, color: '#B7791F' },
  { label: 'Soft bounce (mailbox full)', pct: 18, color: '#F5AB00' },
  { label: 'Unsubscribed / opted out', pct: 11, color: '#64748B' },
  { label: 'Rate-limited by provider', pct: 6, color: '#94A3B8' },
];

const QUEUE = [
  { icon: Inbox, label: 'Queued', value: '0', color: '#0065FE' },
  { icon: RotateCcw, label: 'Retrying', value: '0', color: '#B7791F' },
  { icon: Ban, label: 'Dead-letter', value: '2', color: '#EE562F' },
];

const SUPPRESSION = [
  { to: 'u***@gmail.com', ch: 'email', reason: 'Unsubscribed', date: 'Nov 28' },
  { to: 'device_8f21', ch: 'push', reason: 'Invalid token', date: 'Nov 27' },
  { to: 'b***@yahoo.com', ch: 'email', reason: 'Hard bounce', date: 'Nov 25' },
  { to: 'n***@outlook.com', ch: 'email', reason: 'Spam complaint', date: 'Nov 22' },
  { to: 'device_3a90', ch: 'push', reason: 'Uninstalled', date: 'Nov 20' },
];

const REASON_CLS = {
  Unsubscribed: 'text-[#64748B] bg-[#F1F5F9]',
  'Invalid token': 'text-[#B7791F] bg-[#FDF3E2]',
  'Hard bounce': 'text-[#EE562F] bg-[#FDECEC]',
  'Spam complaint': 'text-[#EE562F] bg-[#FDECEC]',
  Uninstalled: 'text-[#64748B] bg-[#F1F5F9]',
};

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Delivery() {
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Push / Email Delivery</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Channel delivery health, suppression &amp; retries · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-white border border-[#E6EAF1] rounded-xl p-4">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${k.color}18`, color: k.color }}><k.icon className="w-[18px] h-[18px]" /></span>
            <p className="text-[22px] font-bold text-[#0F172A] mt-2.5">{k.value}</p>
            <p className="text-[12px] text-[#64748B]">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Provider cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {PROVIDERS.map((p) => (
          <div key={p.id} onClick={() => setSel(p)} className="bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:border-[#0065FE] cursor-pointer transition">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${p.color}18`, color: p.color }}><p.icon className="w-5 h-5" /></span>
              <Badge cls={STATUS[p.status]}>{p.status === 'not_connected' ? 'not connected' : p.status}</Badge>
            </div>
            <p className="text-[15px] font-bold text-[#0F172A] mt-2.5">{p.name}</p>
            <p className="text-[12px] text-[#64748B]">{p.provider}</p>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F1F5F9] text-[12px]">
              <span className="text-[#94A3B8]">Sent 24h <span className="font-semibold text-[#334155]">{p.sent24}</span></span>
              <span className={`inline-flex items-center gap-1 font-semibold ${p.status === 'active' ? 'text-[#12B76A]' : 'text-[#94A3B8]'}`}><Activity className="w-3.5 h-3.5" />{p.health}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Delivery by channel */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Delivery rate by channel</h3>
          <div className="space-y-3">
            {BY_CHANNEL.map((b) => (
              <div key={b.label} className="flex items-center gap-3">
                <span className="w-[56px] text-[12.5px] text-[#475569] shrink-0">{b.label}</span>
                <div className="flex-1 h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${b.delivered}%`, background: b.color }} /></div>
                <span className="w-10 text-right text-[12.5px] font-semibold text-[#334155]">{b.delivered}%</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-4"><Info className="w-3.5 h-3.5" /> Push/email figures are illustrative until providers are connected.</p>
        </div>

        {/* Failure reasons */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Failure &amp; bounce reasons</h3>
          <div className="space-y-2.5">
            {FAILURES.map((f) => (
              <div key={f.label}>
                <div className="flex justify-between text-[12.5px] mb-1"><span className="text-[#475569]">{f.label}</span><span className="font-semibold text-[#334155]">{f.pct}%</span></div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${f.pct}%`, background: f.color }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Retry queue */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-3"><RotateCcw className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Retry &amp; dead-letter queue</h3></div>
        <div className="grid grid-cols-3 gap-3">
          {QUEUE.map((q) => (
            <div key={q.label} className="rounded-xl border border-[#EEF2F7] p-3 text-center">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto" style={{ background: `${q.color}18`, color: q.color }}><q.icon className="w-[17px] h-[17px]" /></span>
              <p className="text-[20px] font-bold text-[#0F172A] mt-2">{q.value}</p>
              <p className="text-[11.5px] text-[#64748B]">{q.label}</p>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Clock className="w-3.5 h-3.5" /> Failed sends retry with exponential backoff (max 3); exhausted messages move to dead-letter for review.</p>
      </div>

      {/* Suppression list */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EEF2F7] flex items-center justify-between">
          <div className="flex items-center gap-2"><ShieldCheck className="w-[18px] h-[18px] text-[#12B76A]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Suppression list</h3></div>
          <span className="text-[11px] text-[#94A3B8]">unsubscribe &amp; opt-out always honored</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Recipient</th><th className="px-4 py-2.5">Channel</th><th className="px-4 py-2.5">Reason</th><th className="px-4 py-2.5 hidden sm:table-cell">Suppressed</th>
            </tr></thead>
            <tbody>
              {SUPPRESSION.map((s, i) => (
                <tr key={i} className="border-b border-[#F4F6FA] last:border-0">
                  <td className="px-4 py-3 text-[13px] font-mono text-[#334155]">{s.to}</td>
                  <td className="px-4 py-3 text-[12.5px] text-[#64748B] capitalize">{s.ch}</td>
                  <td className="px-4 py-3"><Badge cls={REASON_CLS[s.reason]}>{s.reason}</Badge></td>
                  <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden sm:table-cell">{s.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#EEF2F7]">
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]"><Info className="w-3.5 h-3.5" /> Suppressed recipients are automatically excluded from every send — no override. Email includes a compliant unsubscribe footer.</p>
        </div>
      </div>

      <ProviderDrawer p={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function ProviderDrawer({ p, onClose }) {
  if (!p) return null;
  const connected = p.status === 'active';
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[420px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${p.color}18`, color: p.color }}><p.icon className="w-6 h-6" /></span>
            <div><h3 className="text-[16px] font-bold text-[#0F172A]">{p.name} delivery</h3><p className="text-[12.5px] text-[#64748B]">{p.provider}</p></div>
          </div>
        </div>
        <div className="p-5 space-y-5">
          {!connected && (
            <div className="flex items-start gap-2 bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-xl px-3 py-2.5"><CircleSlash className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" /><p className="text-[12px] text-[#64748B] leading-snug">Provider not connected. Add credentials under System → Settings to enable {p.name.toLowerCase()} delivery.</p></div>
          )}
          <div className="grid grid-cols-2 gap-2">
            {[['Sent 24h', p.sent24], ['Retries', p.retries], ['Health', p.health], ['Status', p.status === 'active' ? 'Active' : 'Not connected']].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-[#F6F8FC] p-3"><p className="text-[14px] font-bold text-[#0F172A]">{v}</p><p className="text-[11px] text-[#94A3B8]">{l}</p></div>
            ))}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Retry policy</p>
            <p className="text-[12.5px] text-[#475569] leading-snug">Exponential backoff, maximum 3 attempts. Hard bounces and complaints auto-add to the suppression list; invalid push tokens are pruned.</p>
          </div>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
