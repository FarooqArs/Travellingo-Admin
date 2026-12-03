import { useState } from 'react';
import {
  Coins,
  Server,
  Sparkles,
  MapPin,
  Route as RouteIcon,
  Search,
  Mail,
  Cloud,
  TrendingUp,
  AlertTriangle,
  Gauge,
  ShieldCheck,
  Info,
  X,
  Zap,
  CircleSlash,
} from 'lucide-react';

/*
 * API Costs & Unit Economics (§13) — FULL UI, sample data only (no backend).
 * Mirrors §13: cost by provider & feature (AI, maps/places/routes, geocoding,
 * weather, email/push), requests/quota/estimated-vs-confirmed bill, cost per
 * user / itinerary / route / successful AI generation, margins by plan, heavy
 * users, anomalous spikes, budget thresholds & alerts, and guardrails (per-user
 * quotas, concurrency limits, daily budgets, backoff, fallback).
 *
 * Grounded in the real stack: AI is the MOCK provider ($0), routing is
 * self-hosted Valhalla (fixed infra, not per-request), geocoding/search is
 * Stadia (configured), POIs are OSM/Overpass + Photon (keyless, $0), and Google
 * Places/Routes + email/push are NOT configured. So current variable spend is
 * ~$0 and the real recurring cost is fixed infrastructure — shown honestly.
 */

const KPIS = [
  { icon: Coins, label: 'Variable spend (30d)', value: '$0.00', sub: 'mock / keyless / self-hosted', color: '#12B76A' },
  { icon: Server, label: 'Fixed infra (est.)', value: '$184/mo', sub: 'server · db · redis', color: '#0065FE' },
  { icon: Gauge, label: 'Cost / active user', value: '$0.007', sub: 'infra allocated', color: '#7C3AED' },
  { icon: Sparkles, label: 'Cost / AI generation', value: '$0.00', sub: 'mock provider', color: '#DB2777' },
];

// provider | feature | requests 30d | estimated | confirmed invoice | status
const PROVIDERS = [
  { icon: Sparkles, name: 'Mock AI', powers: 'Itineraries · route suggestions', reqs: '48.2k', est: '$0.00', inv: '$0.00', status: 'active', note: 'OpenAI / Anthropic planned — no key', color: '#DB2777' },
  { icon: Search, name: 'Stadia Maps', powers: 'Geocoding · search · tiles', reqs: '126k', est: '$0.00', inv: '—', status: 'configured', note: 'Free/dev tier — within quota', color: '#0EA5E9' },
  { icon: RouteIcon, name: 'Valhalla (self-hosted)', powers: 'Routing · optimise day', reqs: '31.4k', est: 'infra', inv: '—', status: 'self-hosted', note: 'Fixed server cost, not per-request', color: '#0065FE' },
  { icon: MapPin, name: 'OpenStreetMap / Overpass', powers: 'Nearby POIs', reqs: '54.0k', est: '$0.00', inv: '—', status: 'active', note: 'Keyless — attribution required', color: '#12B76A' },
  { icon: Search, name: 'Photon', powers: 'Geocode fallback', reqs: '2.1k', est: '$0.00', inv: '—', status: 'fallback', note: 'Keyless fallback', color: '#64748B' },
  { icon: RouteIcon, name: 'Google Places / Routes', powers: 'Places · routing (alt)', reqs: '0', est: '$0.00', inv: '—', status: 'not_configured', note: 'No key — disabled', color: '#94A3B8' },
  { icon: Mail, name: 'Email / Push', powers: 'Announcements · delivery', reqs: '0', est: '$0.00', inv: '—', status: 'not_configured', note: 'Provider not connected', color: '#94A3B8' },
];

const STATUS = {
  active: 'text-[#12B76A] bg-[#E8F7EE]',
  configured: 'text-[#0065FE] bg-[#EAF2FF]',
  'self-hosted': 'text-[#7C3AED] bg-[#F3EEFE]',
  fallback: 'text-[#64748B] bg-[#F1F5F9]',
  not_configured: 'text-[#64748B] bg-[#F1F5F9]',
};

const UNIT = [
  { label: 'Cost / active user', now: '$0.007', proj: '$0.04', note: 'infra ÷ 26.5k MAU' },
  { label: 'Cost / itinerary', now: '$0.00', proj: '$0.012', note: 'mock now; ~$0.012 on OpenAI' },
  { label: 'Cost / route', now: '$0.0004', proj: '$0.005', note: 'self-hosted; Google ~$0.005' },
  { label: 'Cost / AI generation', now: '$0.00', proj: '$0.012', note: 'per successful generation' },
];

const MARGINS = [
  { plan: 'Free', rev: '$0.00', cost: '$0.01', margin: null, color: '#64748B', note: 'subsidized (acquisition)' },
  { plan: 'Pro (Monthly)', rev: '$9.99', cost: '$0.02', margin: 99, color: '#12B76A' },
  { plan: 'Pro (Yearly)', rev: '$8.25', cost: '$0.02', margin: 99, color: '#12B76A', note: 'per month equiv.' },
];

const HEAVY = [
  { user: 'luka.p', ai: '1,240', routes: '410', flag: null },
  { user: 'power_traveller', ai: '3,980', routes: '1,120', flag: 'spike' },
  { user: 'maja.k', ai: '890', routes: '220', flag: null },
  { user: 'api_tester_02', ai: '6,420', routes: '40', flag: 'anomaly' },
];

const GUARDRAILS = [
  { label: 'Per-user AI quota', value: 'Free 5/mo · Pro unlimited', on: true },
  { label: 'Concurrency limit', value: '4 AI jobs / user', on: true },
  { label: 'Daily budget cap', value: '$25 / day (AI)', on: true },
  { label: 'Backoff on 429', value: 'Exponential, max 3', on: true },
  { label: 'Fallback: Stadia → Photon', value: 'Auto on failure', on: true },
  { label: 'Fallback: AI provider → Mock', value: 'Auto on timeout', on: true },
];

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function ApiCosts() {
  const [sel, setSel] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">API Costs &amp; Unit Economics</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Provider spend, margins &amp; guardrails · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Reality banner */}
      <div className="flex items-start gap-2.5 bg-[#EAF7EF] border border-[#BEE7CE] rounded-xl px-4 py-3 mb-4">
        <Info className="w-[18px] h-[18px] text-[#12875A] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#196B47] leading-snug">
          <span className="font-semibold">Current variable spend is ~$0.</span> AI runs on the mock provider, routing is self-hosted (Valhalla), and geocoding/POIs use Stadia's free tier plus keyless OSM/Photon. The only recurring cost today is fixed infrastructure. Figures switch to real billing when paid providers (OpenAI, Google) are enabled.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-white border border-[#E6EAF1] rounded-xl p-4">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${k.color}18`, color: k.color }}><k.icon className="w-[18px] h-[18px]" /></span>
            <p className="text-[22px] font-bold text-[#0F172A] mt-2.5">{k.value}</p>
            <p className="text-[12px] text-[#64748B]">{k.label}</p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Providers table */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden mb-4">
        <div className="px-4 py-3 border-b border-[#EEF2F7] flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#0F172A]">Cost by provider &amp; feature</h3>
          <span className="text-[11px] text-[#94A3B8]">estimates vs confirmed invoice</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Provider</th><th className="px-4 py-2.5 hidden md:table-cell">Requests 30d</th><th className="px-4 py-2.5">Est. bill</th><th className="px-4 py-2.5 hidden sm:table-cell">Invoice</th><th className="px-4 py-2.5">Status</th>
            </tr></thead>
            <tbody>
              {PROVIDERS.map((p) => (
                <tr key={p.name} onClick={() => setSel(p)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                  <td className="px-4 py-3"><span className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${p.color}18`, color: p.color }}><p.icon className="w-[17px] h-[17px]" /></span><span><span className="block font-semibold text-[#334155] text-[13px]">{p.name}</span><span className="block text-[11px] text-[#94A3B8]">{p.powers}</span></span></span></td>
                  <td className="px-4 py-3 text-[13px] text-[#334155] hidden md:table-cell">{p.reqs}</td>
                  <td className="px-4 py-3 text-[13px] font-semibold text-[#334155]">{p.est}</td>
                  <td className="px-4 py-3 text-[13px] text-[#64748B] hidden sm:table-cell">{p.inv}</td>
                  <td className="px-4 py-3"><Badge cls={STATUS[p.status]}>{p.status.replace('_', ' ')}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Unit economics */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1"><Gauge className="w-[18px] h-[18px] text-[#7C3AED]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Unit economics</h3></div>
          <p className="text-[11.5px] text-[#94A3B8] mb-3">Now (mock/self-hosted) vs projected on paid providers.</p>
          <div className="space-y-2">
            {UNIT.map((u) => (
              <div key={u.label} className="flex items-center justify-between border-b border-[#F4F6FA] last:border-0 py-2">
                <div><p className="text-[13px] text-[#334155] font-medium">{u.label}</p><p className="text-[11px] text-[#94A3B8]">{u.note}</p></div>
                <div className="text-right"><p className="text-[14px] font-bold text-[#12B76A]">{u.now}</p><p className="text-[11px] text-[#94A3B8]">proj. {u.proj}</p></div>
              </div>
            ))}
          </div>
        </div>

        {/* Margins by plan */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-[18px] h-[18px] text-[#12B76A]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Contribution margin by plan</h3></div>
          <p className="text-[11.5px] text-[#94A3B8] mb-3">Revenue minus allocated provider + infra cost.</p>
          <div className="space-y-3">
            {MARGINS.map((m) => (
              <div key={m.plan}>
                <div className="flex items-center justify-between text-[12.5px] mb-1">
                  <span className="font-semibold text-[#334155]">{m.plan} <span className="text-[#94A3B8] font-normal">· {m.rev} − {m.cost}{m.note ? ` · ${m.note}` : ''}</span></span>
                  <span className="font-bold" style={{ color: m.color }}>{m.margin != null ? `${m.margin}%` : '—'}</span>
                </div>
                <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${m.margin ?? 4}%`, background: m.color }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Heavy users / spikes */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><AlertTriangle className="w-[18px] h-[18px] text-[#B7791F]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Heavy users &amp; spikes</h3></div>
          <div className="space-y-2">
            {HEAVY.map((h) => (
              <div key={h.user} className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-2.5">
                <div><p className="text-[13px] font-semibold text-[#334155]">@{h.user}</p><p className="text-[11px] text-[#94A3B8]">{h.ai} AI · {h.routes} routes</p></div>
                {h.flag === 'spike' && <Badge cls="text-[#B7791F] bg-[#FDF3E2]"><Zap className="w-3 h-3 inline mr-0.5" />spike</Badge>}
                {h.flag === 'anomaly' && <Badge cls="text-[#EE562F] bg-[#FDECEC]"><AlertTriangle className="w-3 h-3 inline mr-0.5" />anomaly</Badge>}
                {!h.flag && <span className="text-[11px] text-[#94A3B8]">normal</span>}
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Budget threshold alerts fire at 80% and 100% of daily caps.</p>
        </div>

        {/* Guardrails */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Cost guardrails</h3></div>
          <div className="space-y-2">
            {GUARDRAILS.map((g) => (
              <div key={g.label} className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-2.5">
                <div><p className="text-[12.5px] font-semibold text-[#334155]">{g.label}</p><p className="text-[11px] text-[#94A3B8]">{g.value}</p></div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#12B76A]"><span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" />on</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ProviderDrawer p={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function ProviderDrawer({ p, onClose }) {
  if (!p) return null;
  const configured = p.status !== 'not_configured';
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[440px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${p.color}18`, color: p.color }}><p.icon className="w-6 h-6" /></span>
            <div><h3 className="text-[16px] font-bold text-[#0F172A]">{p.name}</h3><p className="text-[12.5px] text-[#64748B]">{p.powers}</p></div>
          </div>
        </div>
        <div className="p-5 space-y-5">
          {!configured && (
            <div className="flex items-start gap-2 bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-xl px-3 py-2.5"><CircleSlash className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" /><p className="text-[12px] text-[#64748B] leading-snug">Not configured — no API key. No requests and no cost until enabled.</p></div>
          )}
          <div className="grid grid-cols-3 gap-2">
            {[['Requests 30d', p.reqs], ['Est. bill', p.est], ['Invoice', p.inv]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-[#F6F8FC] p-2.5 text-center"><p className="text-[14px] font-bold text-[#0F172A]">{v}</p><p className="text-[10.5px] text-[#94A3B8]">{l}</p></div>
            ))}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Attribution</p>
            <p className="text-[12.5px] text-[#475569] leading-snug">{p.note}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">Estimate vs actual</p>
            <p className="text-[12.5px] text-[#475569] leading-snug">Estimated bill is computed from request volume × published rates. The confirmed invoice value is entered once the provider's statement arrives, so estimates and actuals never blur together.</p>
          </div>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}
