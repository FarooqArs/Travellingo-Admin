import { useState } from 'react';
import {
  Activity,
  Timer,
  AlertOctagon,
  Gauge,
  Database,
  Server,
  Cpu,
  Route as RouteIcon,
  Sparkles,
  Search,
  MapPin,
  Mail,
  ListChecks,
  CalendarClock,
  BellRing,
  DatabaseBackup,
  ShieldAlert,
  Info,
  X,
  CheckCircle2,
  CircleSlash,
} from 'lucide-react';

/*
 * System Health & Integrations (§17, health half) — FULL UI, sample data only.
 * Mirrors §17's health dashboard: API uptime, p95 latency, error rate,
 * database/Redis status, job queue, scheduled jobs, routing/AI/external
 * integrations; alerts for outages, high latency, queue backlog, expired
 * credentials, billing webhooks and cost spikes; backups, restore-test status
 * and an incident timeline (metadata only). Field names mirror the backend
 * operations snapshot (uptime_seconds, p50/p95/p99_ms, error_rate_5xx,
 * requests_per_min) and the /health checks (database, redis). The Settings half
 * of §17 lives on the Feature Flags & Settings page.
 */

const OK = { label: 'Operational', cls: 'text-[#12B76A] bg-[#E8F7EE]', dot: '#12B76A' };
const DEGRADED = { label: 'Degraded', cls: 'text-[#B7791F] bg-[#FDF3E2]', dot: '#B7791F' };
const DOWN = { label: 'Down', cls: 'text-[#EE562F] bg-[#FDECEC]', dot: '#EE562F' };
const NC = { label: 'Not configured', cls: 'text-[#64748B] bg-[#F1F5F9]', dot: '#CBD5E1' };

const KPIS = [
  { icon: Activity, label: 'API uptime', value: '99.98%', sub: '30d', color: '#12B76A' },
  { icon: Timer, label: 'p95 latency', value: '142 ms', sub: 'p99 318 ms', color: '#0065FE' },
  { icon: AlertOctagon, label: 'Error rate (5xx)', value: '0.04%', sub: '4xx 1.2%', color: '#EE562F' },
  { icon: Gauge, label: 'Requests / min', value: '184', sub: 'current window', color: '#7C3AED' },
];

const CORE = [
  { icon: Server, name: 'Go API', detail: '/v1 · HTTP', st: OK, meta: 'p95 142 ms · uptime 99.98%', color: '#0065FE' },
  { icon: Database, name: 'PostgreSQL / PostGIS', detail: 'primary datastore', st: OK, meta: 'ping 3 ms · check: ok', color: '#12B76A' },
  { icon: Cpu, name: 'Redis', detail: 'route & session cache', st: OK, meta: 'ping 1 ms · check: ok', color: '#EE562F' },
  { icon: Sparkles, name: 'AI service', detail: 'FastAPI · mock provider', st: OK, meta: 'mock · 0 failures', color: '#DB2777' },
  { icon: RouteIcon, name: 'Valhalla routing', detail: 'self-hosted', st: OK, meta: 'Serbia tiles · 211 tiles', color: '#7C3AED' },
];

const INTEGRATIONS = [
  { icon: Search, name: 'Stadia Maps', detail: 'geocoding · search · tiles', st: OK, cred: 'Key valid · renews in 142d', color: '#0EA5E9' },
  { icon: MapPin, name: 'OpenStreetMap / Overpass', detail: 'nearby POIs', st: OK, cred: 'Keyless · mirrors healthy', color: '#12B76A' },
  { icon: Search, name: 'Photon', detail: 'geocode fallback', st: OK, cred: 'Keyless', color: '#64748B' },
  { icon: RouteIcon, name: 'Google Places / Routes', detail: 'alt routing', st: NC, cred: 'No key', color: '#94A3B8' },
  { icon: Mail, name: 'Email / Push provider', detail: 'delivery', st: NC, cred: 'Not connected', color: '#94A3B8' },
];

const JOBS = [
  { name: 'Route cache cleanup', schedule: 'every 15 min', last: '4 min ago', next: 'in 11 min', st: OK },
  { name: 'Valhalla tile freshness check', schedule: 'daily 03:00', last: 'today 03:00', next: 'tomorrow 03:00', st: OK },
  { name: 'Suggestion tags refresh', schedule: 'daily 04:00', last: 'today 04:00', next: 'tomorrow 04:00', st: OK },
  { name: 'Billing webhook reconcile', schedule: 'hourly', last: '22 min ago', next: 'in 38 min', st: OK },
];

const ALERTS = [
  { icon: BellRing, label: 'No active outages', ok: true, sub: 'all core services operational' },
  { icon: Timer, label: 'Latency within SLO', ok: true, sub: 'p95 142 ms < 250 ms target' },
  { icon: ListChecks, label: 'Queue backlog clear', ok: true, sub: '0 jobs waiting' },
  { icon: ShieldAlert, label: 'Stadia key renews in 142d', ok: true, sub: 'no expired credentials' },
];

const INCIDENTS = [
  { date: 'Nov 18', title: 'Overpass mirror timeout', sev: 'minor', note: 'Auto-failover to secondary mirror · 0 user impact', resolved: true },
  { date: 'Oct 02', title: 'Elevated p95 after deploy', sev: 'minor', note: 'Rolled back in 6 min', resolved: true },
];

const SEV = { minor: 'text-[#B7791F] bg-[#FDF3E2]', major: 'text-[#EE562F] bg-[#FDECEC]' };

export default function Health() {
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-center justify-between mb-4 gap-3">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">System Health &amp; Integrations</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Services, jobs, alerts &amp; incidents · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#12B76A] bg-[#E8F7EE] rounded-full px-3.5 py-1.5"><span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12B76A] opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-[#12B76A]" /></span>All systems operational</span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-white border border-[#E6EAF1] rounded-xl p-4">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${k.color}18`, color: k.color }}><k.icon className="w-[18px] h-[18px]" /></span>
            <p className="text-[22px] font-bold text-[#0F172A] mt-2.5">{k.value}</p>
            <p className="text-[12px] text-[#64748B]">{k.label} · <span className="text-[#94A3B8]">{k.sub}</span></p>
          </div>
        ))}
      </div>

      {/* Core services */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">Core services</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        {CORE.map((s) => (
          <ServiceCard key={s.name} s={s} onClick={() => setSel(s)} />
        ))}
      </div>

      {/* Integrations */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">External integrations</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        {INTEGRATIONS.map((s) => (
          <ServiceCard key={s.name} s={{ ...s, meta: s.cred }} onClick={() => setSel({ ...s, meta: s.cred })} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Jobs */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><CalendarClock className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Scheduled jobs &amp; queue</h3></div>
          <div className="space-y-2">
            {JOBS.map((j) => (
              <div key={j.name} className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-2.5">
                <div><p className="text-[12.5px] font-semibold text-[#334155]">{j.name}</p><p className="text-[11px] text-[#94A3B8]">{j.schedule} · last {j.last} · next {j.next}</p></div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#12B76A]"><CheckCircle2 className="w-3.5 h-3.5" />ok</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><ListChecks className="w-3.5 h-3.5" /> Queue depth: 0 waiting · 0 retrying · 0 dead-letter.</p>
        </div>

        {/* Alerts */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><BellRing className="w-[18px] h-[18px] text-[#B7791F]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Active alerts</h3></div>
          <div className="space-y-2">
            {ALERTS.map((a) => (
              <div key={a.label} className="flex items-start gap-2.5 rounded-xl border border-[#EEF2F7] px-3 py-2.5">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${a.ok ? 'bg-[#E8F7EE] text-[#12B76A]' : 'bg-[#FDECEC] text-[#EE562F]'}`}><a.icon className="w-4 h-4" /></span>
                <div><p className="text-[12.5px] font-semibold text-[#334155]">{a.label}</p><p className="text-[11px] text-[#94A3B8]">{a.sub}</p></div>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Alerts cover outages, latency, queue backlog, expired credentials, billing webhooks &amp; cost spikes.</p>
        </div>
      </div>

      {/* Backups & incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><DatabaseBackup className="w-[18px] h-[18px] text-[#12B76A]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Backups &amp; restore</h3></div>
          <div className="space-y-2 text-[12.5px]">
            <Row k="Last backup" v="today 02:15 · 1.2 GB" ok />
            <Row k="Backup schedule" v="daily 02:00 · 14-day retention" />
            <Row k="Last restore test" v="Nov 24 · passed" ok />
            <Row k="PITR window" v="7 days" />
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Metadata only — infrastructure controls live outside the admin UI.</p>
        </div>

        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><Activity className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Incident timeline</h3></div>
          <div className="space-y-3">
            {INCIDENTS.map((i) => (
              <div key={i.date} className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#12B76A] mt-1.5 shrink-0" />
                <div>
                  <p className="text-[12.5px] font-semibold text-[#334155]">{i.title} <span className={`ml-1 text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${SEV[i.sev]}`}>{i.sev}</span></p>
                  <p className="text-[11px] text-[#94A3B8]">{i.date} · {i.note}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><CheckCircle2 className="w-3.5 h-3.5 text-[#12B76A]" /> No open incidents.</p>
        </div>
      </div>

      <ServiceDrawer s={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function ServiceCard({ s, onClick }) {
  return (
    <div onClick={onClick} className="bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:border-[#0065FE] cursor-pointer transition">
      <div className="flex items-center justify-between">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}18`, color: s.color }}><s.icon className="w-[18px] h-[18px]" /></span>
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${s.st.cls}`}><span className="w-1.5 h-1.5 rounded-full" style={{ background: s.st.dot }} />{s.st.label}</span>
      </div>
      <p className="text-[14px] font-bold text-[#0F172A] mt-2.5">{s.name}</p>
      <p className="text-[12px] text-[#64748B]">{s.detail}</p>
      <p className="text-[11px] text-[#94A3B8] mt-2 pt-2 border-t border-[#F1F5F9]">{s.meta}</p>
    </div>
  );
}

function Row({ k, v, ok }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-[#F4F6FA] last:border-0">
      <span className="text-[#475569]">{k}</span>
      <span className={`font-semibold ${ok ? 'text-[#12B76A]' : 'text-[#334155]'}`}>{v}</span>
    </div>
  );
}

function ServiceDrawer({ s, onClose }) {
  if (!s) return null;
  const nc = s.st === NC;
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[420px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${s.color}18`, color: s.color }}><s.icon className="w-6 h-6" /></span>
            <div><h3 className="text-[16px] font-bold text-[#0F172A]">{s.name}</h3><p className="text-[12.5px] text-[#64748B]">{s.detail}</p></div>
          </div>
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md mt-3 ${s.st.cls}`}><span className="w-1.5 h-1.5 rounded-full" style={{ background: s.st.dot }} />{s.st.label}</span>
        </div>
        <div className="p-5 space-y-5">
          {nc ? (
            <div className="flex items-start gap-2 bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-xl px-3 py-2.5"><CircleSlash className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" /><p className="text-[12px] text-[#64748B] leading-snug">Not configured. No credentials present; this integration is inactive until enabled.</p></div>
          ) : (
            <p className="text-[13px] text-[#475569] leading-snug">{s.meta}</p>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Secrets</p>
            <p className="text-[12.5px] text-[#475569] leading-snug">API keys and credentials are stored outside the admin UI (environment / secret manager) and are never displayed here.</p>
          </div>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
