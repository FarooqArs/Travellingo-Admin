import { useState } from 'react';
import {
  Radio,
  Clock,
  RefreshCw,
  AlertTriangle,
  BatteryLow,
  WifiOff,
  Signal,
  MapPin,
  Users2,
  MessageSquare,
  Link2,
  ShieldAlert,
  Info,
  CircleSlash,
  X,
  Smartphone,
  Globe,
} from 'lucide-react';

/*
 * Live Mode Operations (§15) — FULL UI, sample data only (no backend).
 * Live Mode is a CONDITIONAL feature not yet launched in the product, so every
 * metric here is illustrative/pre-launch. The ops surface mirrors §15 exactly:
 * session counts, duration, route recalculations, sync failures,
 * battery/network failure indicators, aggregated by app version & region — plus
 * group-travel live delivery health (invite/sync/chat errors + moderation),
 * which maps to the realtime chat that DOES exist in the website. Private
 * conversation content is never shown, per the spec.
 */

const KPIS = [
  { icon: Radio, label: 'Active sessions', value: '312', sub: 'live now', color: '#12B76A' },
  { icon: Clock, label: 'Avg session', value: '2h 14m', sub: 'duration', color: '#0065FE' },
  { icon: RefreshCw, label: 'Route recalcs', value: '1,840', sub: 'last 24h', color: '#7C3AED' },
  { icon: AlertTriangle, label: 'Sync failures', value: '0.9%', sub: 'of syncs', color: '#EE562F' },
];

const SESSIONS = [
  { id: 'LS-8841', user: 'user_4821', trip: 'Belgrade weekend', dur: '1h 48m', recalcs: 12, sync: '4s ago', battery: 68, net: 'wifi' },
  { id: 'LS-8839', user: 'user_7730', trip: 'Novi Sad day trip', dur: '3h 02m', recalcs: 31, sync: '11s ago', battery: 22, net: '4g' },
  { id: 'LS-8835', user: 'user_1190', trip: 'Danube route', dur: '0h 41m', recalcs: 5, sync: '2s ago', battery: 91, net: 'wifi' },
  { id: 'LS-8830', user: 'user_6655', trip: 'Kalemegdan walk', dur: '2h 27m', recalcs: 18, sync: '1m ago', battery: 14, net: 'none' },
  { id: 'LS-8827', user: 'user_3012', trip: 'Zemun evening', dur: '0h 58m', recalcs: 7, sync: '6s ago', battery: 54, net: '4g' },
];

const BY_VERSION = [
  { label: '2.3.x', pct: 68 },
  { label: '2.2.x', pct: 26 },
  { label: '≤ 2.1', pct: 6 },
];
const BY_REGION = [
  { label: 'Serbia', pct: 72 },
  { label: 'Italy', pct: 14 },
  { label: 'Other', pct: 14 },
];

const SYNC_REASONS = [
  { label: 'GPS signal lost', pct: 46, color: '#EE562F' },
  { label: 'Network timeout', pct: 33, color: '#F5AB00' },
  { label: 'Battery saver throttle', pct: 15, color: '#B7791F' },
  { label: 'App backgrounded', pct: 6, color: '#94A3B8' },
];

const GROUP_HEALTH = [
  { icon: Link2, label: 'Invite delivery', value: '99.4%', err: '18 failed', ok: true },
  { icon: RefreshCw, label: 'Itinerary sync', value: '98.1%', err: '122 retried', ok: true },
  { icon: MessageSquare, label: 'Chat delivery', value: '99.8%', err: '9 failed', ok: true },
  { icon: ShieldAlert, label: 'Moderation events', value: '7', err: 'auto-flagged', ok: false },
];

const NET = {
  wifi: { icon: Signal, cls: 'text-[#12B76A]', label: 'Wi-Fi' },
  '4g': { icon: Signal, cls: 'text-[#0065FE]', label: '4G' },
  none: { icon: WifiOff, cls: 'text-[#EE562F]', label: 'Offline' },
};

export default function LiveModeOps() {
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Live Mode Operations</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Real-time trip sessions &amp; sync health · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Pre-launch banner */}
      <div className="flex items-start gap-2.5 bg-[#FFF8EC] border border-[#F7E2B6] rounded-xl px-4 py-3 mb-4">
        <CircleSlash className="w-[18px] h-[18px] text-[#B7791F] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#8A6A1F] leading-snug">
          <span className="font-semibold">Conditional feature — not yet launched.</span> Live Mode ships when the on-trip product feature is released. Metrics below are illustrative so operations tooling is ready on day one. Group-travel delivery maps to the realtime chat already in the app.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-white border border-[#E6EAF1] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${k.color}18`, color: k.color }}><k.icon className="w-[18px] h-[18px]" /></span>
            </div>
            <p className="text-[22px] font-bold text-[#0F172A] mt-2.5">{k.value}</p>
            <p className="text-[12px] text-[#64748B]">{k.label} · <span className="text-[#94A3B8]">{k.sub}</span></p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        {/* Active sessions table */}
        <div className="xl:col-span-2 bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EEF2F7] flex items-center gap-2">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12B76A] opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-[#12B76A]" /></span>
            <h3 className="text-[14px] font-bold text-[#0F172A]">Active sessions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                  <th className="px-4 py-2.5">Session</th><th className="px-4 py-2.5 hidden sm:table-cell">Trip</th><th className="px-4 py-2.5">Duration</th><th className="px-4 py-2.5 hidden md:table-cell">Recalcs</th><th className="px-4 py-2.5">Battery</th><th className="px-4 py-2.5">Net</th>
                </tr>
              </thead>
              <tbody>
                {SESSIONS.map((s) => {
                  const n = NET[s.net];
                  return (
                    <tr key={s.id} onClick={() => setSel(s)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                      <td className="px-4 py-3"><p className="font-semibold text-[#334155] text-[13px]">{s.id}</p><p className="text-[11px] text-[#94A3B8]">{s.user}</p></td>
                      <td className="px-4 py-3 text-[13px] text-[#334155] hidden sm:table-cell">{s.trip}</td>
                      <td className="px-4 py-3 text-[13px] text-[#334155]">{s.dur}</td>
                      <td className="px-4 py-3 text-[13px] text-[#64748B] hidden md:table-cell">{s.recalcs}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${s.battery <= 20 ? 'text-[#EE562F]' : s.battery <= 40 ? 'text-[#B7791F]' : 'text-[#334155]'}`}>
                          {s.battery <= 20 && <BatteryLow className="w-3.5 h-3.5" />}{s.battery}%
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${n.cls}`}><n.icon className="w-3.5 h-3.5" />{n.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sync failures */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Sync failure reasons</h3>
          <div className="space-y-3">
            {SYNC_REASONS.map((r) => (
              <div key={r.label}>
                <div className="flex justify-between text-[12.5px] mb-1"><span className="text-[#475569]">{r.label}</span><span className="font-semibold text-[#334155]">{r.pct}%</span></div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: r.color }} /></div>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-4"><Info className="w-3.5 h-3.5" /> Battery/network signals captured where the device permits.</p>
        </div>
      </div>

      {/* Aggregates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Aggregate title="Sessions by app version" icon={Smartphone} rows={BY_VERSION} />
        <Aggregate title="Sessions by region" icon={Globe} rows={BY_REGION} />
      </div>

      {/* Group travel delivery */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1"><Users2 className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Group travel delivery health</h3></div>
        <p className="text-[11.5px] text-[#94A3B8] mb-3.5">Invite, sync &amp; chat reliability for shared trips. Private conversation content is never shown.</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {GROUP_HEALTH.map((g) => (
            <div key={g.label} className="rounded-xl border border-[#EEF2F7] p-3">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${g.ok ? 'bg-[#E8F7EE] text-[#12B76A]' : 'bg-[#FDECEC] text-[#EE562F]'}`}><g.icon className="w-[17px] h-[17px]" /></span>
              <p className="text-[18px] font-bold text-[#0F172A] mt-2">{g.value}</p>
              <p className="text-[12px] text-[#64748B]">{g.label}</p>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">{g.err}</p>
            </div>
          ))}
        </div>
      </div>

      <SessionDrawer s={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function Aggregate({ title, icon: Icon, rows }) {
  return (
    <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3"><Icon className="w-[17px] h-[17px] text-[#64748B]" /><h3 className="text-[14px] font-bold text-[#0F172A]">{title}</h3></div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3">
            <span className="w-[72px] text-[12.5px] text-[#475569] shrink-0">{r.label}</span>
            <div className="flex-1 h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full bg-[#0065FE]" style={{ width: `${r.pct}%` }} /></div>
            <span className="w-10 text-right text-[12.5px] font-semibold text-[#334155]">{r.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SessionDrawer({ s, onClose }) {
  if (!s) return null;
  const n = NET[s.net];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[440px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#12B76A] mb-1"><span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12B76A] opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-[#12B76A]" /></span>LIVE</div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{s.id}</h3>
          <p className="text-[12.5px] text-[#64748B]">{s.user} · {s.trip}</p>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            {[['Duration', s.dur], ['Route recalcs', s.recalcs], ['Battery', `${s.battery}%`], ['Last sync', s.sync]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-[#F6F8FC] p-3"><p className="text-[16px] font-bold text-[#0F172A]">{v}</p><p className="text-[11px] text-[#94A3B8]">{l}</p></div>
            ))}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Connectivity</p>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1.5 rounded-lg bg-[#F1F5F9] ${n.cls}`}><n.icon className="w-4 h-4" />{n.label}</span>
              <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1.5 rounded-lg bg-[#F1F5F9] ${s.battery <= 20 ? 'text-[#EE562F]' : 'text-[#334155]'}`}><BatteryLow className="w-4 h-4" />{s.battery}%</span>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Current position</p>
            <div className="flex items-center gap-2 rounded-xl border border-[#EEF2F7] px-3 py-2.5 text-[12.5px] text-[#475569]"><MapPin className="w-4 h-4 text-[#0065FE]" /> Approx. Stari Grad, Belgrade · updated {s.sync}</div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Coarse location only; precise coordinates are not exposed to staff.</p>
          </div>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
