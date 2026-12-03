import { useState } from 'react';
import {
  X,
  RefreshCw,
  Settings,
  Database,
  Globe,
  MapPin,
  Search,
  Layers,
  Route as RouteIcon,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  CircleSlash,
  Clock,
  Info,
  PlugZap,
} from 'lucide-react';

/*
 * Provider Sync — FULL UI, sample data only (no backend wired).
 * The data providers that feed the catalog & geocoding, matching the real stack:
 * Stadia Maps (search / tiles / nearby venues), OpenStreetMap via Overpass (map
 * POI filters), Photon (keyless geocoder fallback) and Google Places (planned,
 * not configured). Covers §10's provider/source metadata + sync status, and the
 * spec's licensing/attribution/retention requirements. No sync dashboard exists
 * yet in the app, so this is net-new.
 */

const STATUS = {
  connected: { label: 'Connected', cls: 'text-[#12B76A] bg-[#E8F7EE]', icon: CheckCircle2 },
  fallback: { label: 'Fallback', cls: 'text-[#0065FE] bg-[#EAF2FF]', icon: PlugZap },
  degraded: { label: 'Degraded', cls: 'text-[#B7791F] bg-[#FEF6E7]', icon: AlertTriangle },
  not_configured: { label: 'Not configured', cls: 'text-[#475569] bg-[#F1F5F9]', icon: CircleSlash },
};

const PROVIDERS = [
  {
    id: 'stadia', name: 'Stadia Maps', status: 'connected', icon: Layers, color: '#7C3AED',
    endpoint: 'api.stadiamaps.com', keyed: true, powers: ['Place & city search', 'Nearby venues', 'Map tiles'],
    lastSync: '4m ago', cached: '48,230', quota: 62, attribution: '© Stadia Maps © OpenMapTiles © OpenStreetMap',
    retention: 'Search results cached per Stadia terms', modes: ['geocoding', 'tiles'],
  },
  {
    id: 'osm', name: 'OpenStreetMap (Overpass)', status: 'connected', icon: Globe, color: '#12B76A',
    endpoint: 'overpass-api.de (+ 2 mirrors)', keyed: false, powers: ['Map POI filters (Hotels, Food, Cafés…)'],
    lastSync: '12m ago', cached: '15,120', quota: 18, attribution: '© OpenStreetMap contributors (ODbL)',
    retention: 'Derived data cached ~15 min', modes: ['pois'],
  },
  {
    id: 'photon', name: 'Photon (Komoot)', status: 'fallback', icon: Search, color: '#0EA5E9',
    endpoint: 'photon.komoot.io', keyed: false, powers: ['Geocoding fallback when no Stadia key'],
    lastSync: '—', cached: '0', quota: 0, attribution: '© Komoot / OpenStreetMap',
    retention: 'Not cached (live fallback only)', modes: ['geocoding'],
  },
  {
    id: 'google', name: 'Google Places', status: 'not_configured', icon: MapPin, color: '#EE562F',
    endpoint: 'places.googleapis.com', keyed: false, powers: ['Rich place cards (photos, hours) — planned'],
    lastSync: '—', cached: '—', quota: 0, attribution: 'Google',
    retention: 'Do not store indefinitely — per Google terms', modes: ['places'], note: 'Needs an API key.',
  },
];

const JOBS = [
  { provider: 'Stadia Maps', job: 'Geocoding cache refresh', started: '4m ago', dur: '1.2s', records: 320, status: 'success' },
  { provider: 'OpenStreetMap', job: 'Nearby POIs · Belgrade', started: '12m ago', dur: '2.4s', records: 48, status: 'success' },
  { provider: 'OpenStreetMap', job: 'Nearby POIs · Rome', started: '1h ago', dur: '20.0s', records: 0, status: 'warn' },
  { provider: 'Stadia Maps', job: 'Tile health probe', started: '2h ago', dur: '0.3s', records: 0, status: 'success' },
  { provider: 'Google Places', job: '—', started: '—', dur: '—', records: 0, status: 'skipped' },
];
const jobCls = { success: 'text-[#12B76A] bg-[#E8F7EE]', warn: 'text-[#B7791F] bg-[#FEF6E7]', skipped: 'text-[#475569] bg-[#F1F5F9]' };

export default function ProviderSync() {
  const [selected, setSelected] = useState(null);

  const stats = {
    active: PROVIDERS.filter((p) => p.status === 'connected').length,
    lastSync: '4m ago',
    cached: '63.4k',
    errors24: 1,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Provider Sync</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Data &amp; geocoding providers · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <button className="flex items-center gap-2 text-[13px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-xl px-3.5 py-2 hover:bg-[#F4F6FA] transition cursor-pointer">
          <RefreshCw className="w-4 h-4" /> Sync all
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[['Active providers', stats.active, '#12B76A'], ['Last sync', stats.lastSync, '#0065FE'], ['Cached records', stats.cached, '#7C3AED'], ['Errors (24h)', stats.errors24, '#B7791F']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Provider cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {PROVIDERS.map((p) => {
          const S = STATUS[p.status];
          return (
            <button key={p.id} onClick={() => setSelected(p)} className="text-left bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:shadow-[0_12px_28px_-16px_rgba(2,17,51,0.25)] transition cursor-pointer">
              <div className="flex items-start gap-3">
                <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${p.color}18`, color: p.color }}><p.icon className="w-6 h-6" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[15px] font-bold text-[#0F172A]">{p.name}</p>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${S.cls}`}><S.icon className="w-3 h-3" />{S.label}</span>
                    {p.keyed && <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded px-1.5 py-0.5"><KeyRound className="w-3 h-3" />Keyed</span>}
                  </div>
                  <p className="text-[12px] text-[#94A3B8] mt-0.5">{p.endpoint}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.powers.map((w) => (<span key={w} className="text-[11px] text-[#475569] bg-[#F1F5F9] rounded px-1.5 py-0.5">{w}</span>))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3.5 border-t border-[#F0F2F6] text-center">
                <div><p className="text-[11px] text-[#94A3B8]">Last sync</p><p className="text-[13px] font-semibold text-[#334155]">{p.lastSync}</p></div>
                <div><p className="text-[11px] text-[#94A3B8]">Cached</p><p className="text-[13px] font-semibold text-[#334155]">{p.cached}</p></div>
                <div>
                  <p className="text-[11px] text-[#94A3B8]">Quota</p>
                  <div className="h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden mt-1.5">
                    <div className="h-full rounded-full" style={{ width: `${p.quota}%`, background: p.quota > 80 ? '#B7791F' : '#12B76A' }} />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sync history */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EEF2F7]"><h3 className="text-[14px] font-bold text-[#0F172A]">Recent sync jobs</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11.5px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Provider</th><th className="px-4 py-2.5">Job</th><th className="px-4 py-2.5 hidden md:table-cell">Started</th><th className="px-4 py-2.5 hidden md:table-cell">Duration</th><th className="px-4 py-2.5">Records</th><th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {JOBS.map((j, i) => (
                <tr key={i} className="border-b border-[#F4F6FA] last:border-0 text-[12.5px]">
                  <td className="px-4 py-2.5 font-semibold text-[#334155]">{j.provider}</td>
                  <td className="px-4 py-2.5 text-[#64748B]">{j.job}</td>
                  <td className="px-4 py-2.5 text-[#64748B] hidden md:table-cell">{j.started}</td>
                  <td className="px-4 py-2.5 text-[#64748B] hidden md:table-cell">{j.dur}</td>
                  <td className="px-4 py-2.5 text-[#334155]">{j.records || '—'}</td>
                  <td className="px-4 py-2.5"><span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${jobCls[j.status]}`}>{j.status === 'warn' ? 'Rate-limited' : j.status === 'skipped' ? 'Skipped' : 'Success'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ProviderDrawer provider={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function ProviderDrawer({ provider, onClose }) {
  const [enabled, setEnabled] = useState(true);
  if (!provider) return null;
  const S = STATUS[provider.status];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${provider.color}18`, color: provider.color }}><provider.icon className="w-6 h-6" /></span>
            <div>
              <h3 className="text-[16px] font-bold text-[#0F172A]">{provider.name}</h3>
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${S.cls}`}><S.icon className="w-3 h-3" />{S.label}</span>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {provider.note && (
            <div className="flex items-start gap-2 rounded-xl bg-[#FEF6E7] border border-[#F6E3B5] px-3 py-2.5 text-[12.5px] text-[#B7791F]">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> {provider.note}
            </div>
          )}

          <Section title="Connection">
            <Row k="Endpoint" v={provider.endpoint} />
            <Row k="Authentication" v={provider.keyed ? <span className="inline-flex items-center gap-1"><KeyRound className="w-3.5 h-3.5 text-[#0065FE]" /> API key ••••••</span> : 'Keyless'} />
            <Row k="Last sync" v={provider.lastSync} />
            <Row k="Cached records" v={provider.cached} />
          </Section>

          <Section title="Powers">
            <div className="flex flex-wrap gap-1.5">
              {provider.powers.map((w) => (<span key={w} className="text-[12px] text-[#475569] bg-[#F1F5F9] rounded-md px-2 py-1">{w}</span>))}
            </div>
          </Section>

          <Section title="Licensing & retention">
            <Row k="Attribution" v={provider.attribution} />
            <Row k="Retention" v={provider.retention} />
            <Row k="Quota used" v={`${provider.quota}%`} />
          </Section>

          <Section title="Configuration">
            <label className="flex items-center justify-between rounded-xl border border-[#E6EAF1] px-3 py-2.5 cursor-pointer">
              <span className="text-[13px] text-[#334155]">Provider enabled</span>
              <button type="button" onClick={() => setEnabled((e) => !e)} className={`relative w-10 h-5 rounded-full transition ${enabled ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </label>
          </Section>

          <Section title="Actions">
            <div className="grid grid-cols-2 gap-2">
              <ActionBtn icon={RefreshCw} tone="primary">Sync now</ActionBtn>
              <ActionBtn icon={ShieldCheck} tone="neutral">Test connection</ActionBtn>
              <ActionBtn icon={KeyRound} tone="neutral">{provider.keyed ? 'Rotate key' : 'Add key'}</ActionBtn>
              <ActionBtn icon={Settings} tone="neutral">Advanced</ActionBtn>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Keys are owner-only, masked and audited. Caching follows each provider’s terms.</p>
          </Section>
        </div>
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div><p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">{title}</p><div className="space-y-2">{children}</div></div>
);
const Row = ({ k, v }) => (
  <div className="flex items-start justify-between gap-3 text-[12.5px]"><span className="text-[#64748B] shrink-0">{k}</span><span className="font-semibold text-[#334155] text-right">{v}</span></div>
);
const ActionBtn = ({ icon: Icon, tone, children }) => {
  const tones = { primary: 'text-white bg-[#0065FE] border-[#0065FE] hover:bg-[#0052cc]', neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]' };
  return (<button className={`flex items-center justify-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]}`}><Icon className="w-4 h-4" /> {children}</button>);
};
