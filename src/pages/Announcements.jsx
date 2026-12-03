import { useState } from 'react';
import {
  Megaphone,
  Bell,
  Mail,
  Smartphone,
  Send,
  CalendarClock,
  Users2,
  FlaskConical,
  Eye,
  LayoutTemplate,
  Globe,
  ShieldCheck,
  AlertTriangle,
  Check,
  X,
  Info,
  TrendingUp,
  CircleSlash,
} from 'lucide-react';

/*
 * Announcements & Notifications (§16) — FULL UI, sample data only (no backend).
 * Mirrors §16: in-app / push / email channels, targeting, scheduling, preview,
 * sent & scheduled list, templates, localization, test sends, opt-in/opt-out
 * enforcement, suppression lists, unsubscribe compliance, delivery / bounce /
 * failure / open / click metrics, provider health & retries, audience-size
 * preview and two-step confirmation for large sends — and NO targeting by
 * sensitive attributes. Targeting uses real non-sensitive segments (plan,
 * country, app version, activity, language). Nothing is actually sent.
 */

const STATS = [
  { icon: Send, label: 'Sent (30d)', value: '12', color: '#0065FE' },
  { icon: CalendarClock, label: 'Scheduled', value: '3', color: '#7C3AED' },
  { icon: Eye, label: 'Avg open rate', value: '41.2%', color: '#12B76A' },
  { icon: TrendingUp, label: 'Avg click rate', value: '8.6%', color: '#DB2777' },
];

const CHANNELS = [
  { id: 'inapp', icon: Bell, label: 'In-app' },
  { id: 'push', icon: Smartphone, label: 'Push' },
  { id: 'email', icon: Mail, label: 'Email' },
];

const SEGMENTS = {
  Plan: ['All', 'Free', 'Pro'],
  Country: ['All', 'Serbia', 'Italy', 'Other'],
  'App version': ['All', '2.3.x', '2.2.x', '≤ 2.1'],
  Activity: ['All', 'Active 30d', 'Dormant'],
  Language: ['All', 'English', 'Serbian'],
};

const CAMPAIGNS = [
  { id: 'AN-214', title: 'Winter in Belgrade — new collection', channels: ['inapp', 'push'], audience: 'All · Serbia', status: 'sent', sent: '14,820', delivered: 98.9, bounce: 0.4, open: 44.1, click: 9.2 },
  { id: 'AN-213', title: 'Pro trial ending reminder', channels: ['email'], audience: 'Free · trialing', status: 'sent', sent: '640', delivered: 97.8, bounce: 1.9, open: 52.3, click: 14.0 },
  { id: 'AN-212', title: 'New: Optimise Route is faster', channels: ['inapp'], audience: 'Active 30d', status: 'sent', sent: '22,100', delivered: 100, bounce: 0, open: 38.5, click: 6.1 },
  { id: 'AN-211', title: 'Holiday hours & support', channels: ['email', 'inapp'], audience: 'All', status: 'scheduled', sent: '—', delivered: null, when: 'Dec 20, 09:00' },
  { id: 'AN-210', title: 'Community itineraries spotlight', channels: ['push'], audience: 'Serbia · 2.3.x', status: 'draft', sent: '—', delivered: null },
];

const TEMPLATES = [
  { name: 'Product update', langs: ['EN', 'SR'], desc: 'Feature launch announcement' },
  { name: 'Trial reminder', langs: ['EN', 'SR'], desc: 'Pro trial ending in N days' },
  { name: 'Seasonal collection', langs: ['EN', 'SR'], desc: 'Curated itineraries push' },
  { name: 'Service notice', langs: ['EN'], desc: 'Maintenance / incident update' },
];

const CHMETA = { inapp: { icon: Bell, label: 'In-app', c: '#0065FE' }, push: { icon: Smartphone, label: 'Push', c: '#7C3AED' }, email: { icon: Mail, label: 'Email', c: '#DB2777' } };
const STATUS = { sent: 'text-[#12B76A] bg-[#E8F7EE]', scheduled: 'text-[#7C3AED] bg-[#F3EEFE]', draft: 'text-[#64748B] bg-[#F1F5F9]', sending: 'text-[#0065FE] bg-[#EAF2FF]' };

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Announcements() {
  const [tab, setTab] = useState('compose');
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Announcements &amp; Notifications</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">In-app · push · email · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {STATS.map((s) => (
          <div key={s.label} className="bg-white border border-[#E6EAF1] rounded-xl p-4">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}18`, color: s.color }}><s.icon className="w-[18px] h-[18px]" /></span>
            <p className="text-[22px] font-bold text-[#0F172A] mt-2.5">{s.value}</p>
            <p className="text-[12px] text-[#64748B]">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 mb-4 bg-[#F1F5F9] p-1 rounded-xl w-fit">
        {[['compose', 'Compose'], ['campaigns', 'Sent & Scheduled'], ['templates', 'Templates']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`text-[13px] font-semibold px-4 py-1.5 rounded-lg transition cursor-pointer ${tab === v ? 'bg-white text-[#0065FE] shadow-sm' : 'text-[#64748B] hover:text-[#334155]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'compose' && <Composer />}
      {tab === 'campaigns' && (
        <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Campaign</th><th className="px-4 py-2.5">Channels</th><th className="px-4 py-2.5 hidden md:table-cell">Audience</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 hidden lg:table-cell">Open</th><th className="px-4 py-2.5 hidden lg:table-cell">Click</th>
              </tr></thead>
              <tbody>
                {CAMPAIGNS.map((c) => (
                  <tr key={c.id} onClick={() => setSel(c)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                    <td className="px-4 py-3"><p className="font-semibold text-[#334155] text-[13px]">{c.title}</p><p className="text-[11px] text-[#94A3B8]">{c.id}{c.when ? ` · ${c.when}` : ''}</p></td>
                    <td className="px-4 py-3"><div className="flex gap-1">{c.channels.map((ch) => { const m = CHMETA[ch]; return <span key={ch} className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${m.c}18`, color: m.c }}><m.icon className="w-3.5 h-3.5" /></span>; })}</div></td>
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden md:table-cell">{c.audience}</td>
                    <td className="px-4 py-3"><Badge cls={STATUS[c.status]}>{c.status}</Badge></td>
                    <td className="px-4 py-3 text-[13px] text-[#334155] hidden lg:table-cell">{c.open != null ? `${c.open}%` : '—'}</td>
                    <td className="px-4 py-3 text-[13px] text-[#334155] hidden lg:table-cell">{c.click != null ? `${c.click}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {TEMPLATES.map((t) => (
            <div key={t.name} className="bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:border-[#0065FE] cursor-pointer transition">
              <LayoutTemplate className="w-6 h-6 text-[#0065FE]" />
              <p className="text-[14px] font-bold text-[#0F172A] mt-2.5">{t.name}</p>
              <p className="text-[12px] text-[#64748B] mt-0.5">{t.desc}</p>
              <div className="flex gap-1 mt-3">{t.langs.map((l) => <span key={l} className="text-[10.5px] font-semibold text-[#475569] bg-[#F1F5F9] rounded px-1.5 py-0.5">{l}</span>)}</div>
            </div>
          ))}
        </div>
      )}

      <CampaignDrawer c={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function Composer() {
  const [channels, setChannels] = useState(['inapp']);
  const [lang, setLang] = useState('EN');
  const [seg, setSeg] = useState({ Plan: 'All', Country: 'Serbia', 'App version': 'All', Activity: 'Active 30d', Language: 'All' });
  const [when, setWhen] = useState('now');
  const [title, setTitle] = useState('Winter in Belgrade — new collection');
  const [body, setBody] = useState('Fresh curated itineraries for the season. Tap to explore.');
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const toggle = (id) => setChannels((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const audience = estimateAudience(seg);
  const large = audience > 10000;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Form */}
      <div className="lg:col-span-3 space-y-4">
        <Card title="Channels">
          <div className="flex gap-2">
            {CHANNELS.map((c) => {
              const on = channels.includes(c.id);
              return (
                <button key={c.id} onClick={() => toggle(c.id)} className={`flex-1 flex items-center justify-center gap-1.5 text-[13px] font-semibold py-2.5 rounded-xl border transition cursor-pointer ${on ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#64748B] hover:bg-[#F8FAFF]'}`}>
                  <c.icon className="w-4 h-4" />{c.label}
                </button>
              );
            })}
          </div>
        </Card>

        <Card title="Message" right={<div className="flex gap-1">{['EN', 'SR'].map((l) => <button key={l} onClick={() => setLang(l)} className={`text-[11px] font-semibold px-2 py-0.5 rounded cursor-pointer ${lang === l ? 'bg-[#0065FE] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}>{l}</button>)}</div>}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full border border-[#E6EAF1] rounded-lg text-[13px] px-3 py-2 mb-2 outline-none focus:border-[#0065FE]" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Body" className="w-full border border-[#E6EAF1] rounded-lg text-[13px] px-3 py-2 outline-none focus:border-[#0065FE] resize-none" />
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-1.5"><Globe className="w-3.5 h-3.5" /> Localized per language — {lang === 'EN' ? 'English' : 'Serbian'} variant shown.</p>
        </Card>

        <Card title="Audience" right={<span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0065FE]"><Users2 className="w-3.5 h-3.5" />{audience.toLocaleString()}</span>}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {Object.entries(SEGMENTS).map(([k, opts]) => (
              <div key={k}>
                <p className="text-[11px] font-semibold text-[#64748B] mb-1">{k}</p>
                <select value={seg[k]} onChange={(e) => setSeg((s) => ({ ...s, [k]: e.target.value }))} className="w-full appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2.5"><ShieldCheck className="w-3.5 h-3.5 text-[#12B76A]" /> No targeting by sensitive attributes. Opt-outs &amp; suppression lists are always honored.</p>
        </Card>

        <Card title="Schedule">
          <div className="flex gap-2">
            {[['now', 'Send now'], ['later', 'Schedule']].map(([v, l]) => (
              <button key={v} onClick={() => setWhen(v)} className={`flex items-center gap-1.5 text-[12.5px] font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${when === v ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#64748B]'}`}><CalendarClock className="w-3.5 h-3.5" />{l}</button>
            ))}
            {when === 'later' && <input type="datetime-local" className="border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none" />}
          </div>
        </Card>

        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-3 py-2.5 hover:bg-[#F8FAFF] transition cursor-pointer"><FlaskConical className="w-4 h-4" /> Test send</button>
          <button onClick={() => setConfirm(true)} disabled={!channels.length} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white bg-[#0065FE] rounded-lg px-4 py-2.5 hover:bg-[#0052cc] transition cursor-pointer disabled:opacity-40"><Send className="w-4 h-4" /> Review &amp; send</button>
        </div>
      </div>

      {/* Preview */}
      <div className="lg:col-span-2 space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8]">Preview</p>
        {channels.includes('push') && <PushPreview title={title} body={body} />}
        {channels.includes('inapp') && <InAppPreview title={title} body={body} />}
        {channels.includes('email') && <EmailPreview title={title} body={body} />}
        {!channels.length && <div className="text-[12.5px] text-[#94A3B8] border border-dashed border-[#E6EAF1] rounded-xl p-6 text-center">Pick a channel to preview.</div>}
      </div>

      {confirm && <ConfirmModal audience={audience} large={large} channels={channels} done={done} onConfirm={() => setDone(true)} onClose={() => { setConfirm(false); setDone(false); }} />}
    </div>
  );
}

function estimateAudience(seg) {
  let n = 26500;
  if (seg.Plan === 'Free') n *= 0.9; if (seg.Plan === 'Pro') n *= 0.1;
  if (seg.Country === 'Serbia') n *= 0.6; if (seg.Country === 'Italy') n *= 0.15; if (seg.Country === 'Other') n *= 0.25;
  if (seg['App version'] === '2.3.x') n *= 0.68; if (seg['App version'] === '2.2.x') n *= 0.26; if (seg['App version'] === '≤ 2.1') n *= 0.06;
  if (seg.Activity === 'Active 30d') n *= 0.7; if (seg.Activity === 'Dormant') n *= 0.3;
  if (seg.Language === 'English') n *= 0.55; if (seg.Language === 'Serbian') n *= 0.45;
  return Math.round(n);
}

const Card = ({ title, right, children }) => (
  <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
    <div className="flex items-center justify-between mb-2.5"><p className="text-[12.5px] font-bold text-[#0F172A]">{title}</p>{right}</div>
    {children}
  </div>
);

const PushPreview = ({ title, body }) => (
  <div className="bg-[#0F172A] rounded-2xl p-3">
    <div className="bg-white/95 rounded-xl p-3 flex gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-[#0065FE] flex items-center justify-center text-white text-[11px] font-bold shrink-0">T</div>
      <div className="min-w-0"><p className="text-[12.5px] font-bold text-[#0F172A] truncate">{title || 'Title'}</p><p className="text-[11.5px] text-[#475569] line-clamp-2">{body || 'Body'}</p></div>
    </div>
    <p className="text-[10px] text-white/50 text-center mt-1.5">Push notification</p>
  </div>
);
const InAppPreview = ({ title, body }) => (
  <div className="border border-[#E6EAF1] rounded-2xl p-3">
    <div className="rounded-xl border border-[#EAF2FF] bg-[#F6FAFF] p-3 flex gap-2.5">
      <Megaphone className="w-5 h-5 text-[#0065FE] shrink-0 mt-0.5" />
      <div><p className="text-[12.5px] font-bold text-[#0F172A]">{title || 'Title'}</p><p className="text-[11.5px] text-[#475569]">{body || 'Body'}</p></div>
    </div>
    <p className="text-[10px] text-[#94A3B8] text-center mt-1.5">In-app banner</p>
  </div>
);
const EmailPreview = ({ title, body }) => (
  <div className="border border-[#E6EAF1] rounded-2xl overflow-hidden">
    <div className="bg-[#0065FE] px-4 py-2.5"><span className="text-white text-[12px] font-bold">Travellingo</span></div>
    <div className="p-4"><p className="text-[13px] font-bold text-[#0F172A]">{title || 'Subject'}</p><p className="text-[12px] text-[#475569] mt-1">{body || 'Body'}</p>
      <p className="text-[10px] text-[#94A3B8] mt-3 pt-2 border-t border-[#F1F5F9]">You receive this because you opted in. <span className="underline">Unsubscribe</span></p>
    </div>
    <p className="text-[10px] text-[#94A3B8] text-center pb-2">Email · unsubscribe footer enforced</p>
  </div>
);

function ConfirmModal({ audience, large, channels, done, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0B1220]/50" onClick={onClose} />
      <div className="relative w-full max-w-[420px] bg-white rounded-2xl shadow-xl p-5 animate-[pop_.18s_ease-out]">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
        {!done ? (
          <>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${large ? 'bg-[#FDF3E2] text-[#B7791F]' : 'bg-[#EAF2FF] text-[#0065FE]'}`}>{large ? <AlertTriangle className="w-5 h-5" /> : <Send className="w-5 h-5" />}</div>
            <h3 className="text-[16px] font-bold text-[#0F172A] mt-3">Confirm send</h3>
            <p className="text-[13px] text-[#475569] mt-1">This will reach about <span className="font-bold text-[#0F172A]">{audience.toLocaleString()}</span> people via {channels.map((c) => CHMETA[c].label).join(', ')}.</p>
            {large && <div className="flex items-start gap-2 bg-[#FFF8EC] border border-[#F7E2B6] rounded-lg px-3 py-2 mt-3"><AlertTriangle className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" /><p className="text-[11.5px] text-[#8A6A1F]">Large send (&gt;10k). Two-step confirmation required.</p></div>}
            <div className="flex gap-2 mt-4">
              <button onClick={onClose} className="flex-1 text-[13px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg py-2.5 hover:bg-[#F8FAFF] cursor-pointer">Cancel</button>
              <button onClick={onConfirm} className="flex-1 text-[13px] font-semibold text-white bg-[#0065FE] rounded-lg py-2.5 hover:bg-[#0052cc] cursor-pointer">{large ? 'Confirm large send' : 'Send now'}</button>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-[#E8F7EE] text-[#12B76A] flex items-center justify-center mx-auto"><Check className="w-6 h-6" /></div>
            <h3 className="text-[16px] font-bold text-[#0F172A] mt-3">Queued (demo)</h3>
            <p className="text-[12.5px] text-[#64748B] mt-1">Sample preview only — no message was actually sent. Connect a push/email provider to deliver.</p>
            <button onClick={onClose} className="mt-4 text-[13px] font-semibold text-white bg-[#0065FE] rounded-lg px-5 py-2.5 cursor-pointer">Done</button>
          </div>
        )}
        <style>{`@keyframes pop{from{transform:scale(.96);opacity:0}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}

function CampaignDrawer({ c, onClose }) {
  if (!c) return null;
  const metric = (l, v, suffix = '%') => (
    <div className="rounded-xl bg-[#F6F8FC] p-3"><p className="text-[16px] font-bold text-[#0F172A]">{v == null ? '—' : v + suffix}</p><p className="text-[11px] text-[#94A3B8]">{l}</p></div>
  );
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[440px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex gap-1 mb-2">{c.channels.map((ch) => { const m = CHMETA[ch]; return <span key={ch} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md" style={{ background: `${m.c}18`, color: m.c }}><m.icon className="w-3 h-3" />{m.label}</span>; })}</div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{c.title}</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{c.id} · {c.audience} · <Badge cls={STATUS[c.status]}>{c.status}</Badge></p>
        </div>
        <div className="p-5 space-y-5">
          {c.status === 'sent' ? (
            <>
              <div className="rounded-xl bg-[#EAF2FF] p-3 flex items-center justify-between"><span className="text-[12.5px] text-[#334155]">Recipients</span><span className="text-[16px] font-bold text-[#0065FE]">{c.sent}</span></div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Delivery metrics</p>
                <div className="grid grid-cols-2 gap-2">{metric('Delivered', c.delivered)}{metric('Bounce', c.bounce)}{metric('Open rate', c.open)}{metric('Click rate', c.click)}</div>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Provider health & retries</p>
                <div className="rounded-xl border border-[#EEF2F7] p-3 space-y-1.5 text-[12.5px]">
                  <div className="flex justify-between"><span className="text-[#475569]">Provider</span><span className="font-semibold text-[#334155]">Mock (demo)</span></div>
                  <div className="flex justify-between"><span className="text-[#475569]">Retries</span><span className="font-semibold text-[#334155]">0</span></div>
                  <div className="flex justify-between"><span className="text-[#475569]">Failures</span><span className="font-semibold text-[#12B76A]">none</span></div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-start gap-2 bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-xl px-3 py-3"><CircleSlash className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" /><p className="text-[12.5px] text-[#64748B] leading-snug">{c.status === 'scheduled' ? `Scheduled for ${c.when}. Metrics appear after send.` : 'Draft — not yet scheduled or sent.'}</p></div>
          )}
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]"><Info className="w-3.5 h-3.5" /> Open/click metrics shown where the channel supports them.</p>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
