import { useState } from 'react';
import {
  ToggleRight,
  Globe,
  Map as MapIcon,
  SlidersHorizontal,
  FileText,
  Wrench,
  Layers,
  ShieldAlert,
  Info,
  Check,
  History,
  RotateCcw,
  Lock,
  Wand2,
  Route as RouteIcon,
  Compass,
  Star,
  MessagesSquare,
  Users2,
} from 'lucide-react';

/*
 * Feature Flags & Settings (§17, settings half) — FULL UI, sample data only.
 * Mirrors §17: feature switches, languages, currency, units, map provider,
 * content limits, legal pages (versions, publish history, consent linkage),
 * maintenance mode (planned window + banner), and config environments
 * (staging/production, version history, change approvals, rollback) — with
 * secrets stored OUTSIDE the admin UI and re-authentication required for
 * production feature toggles (per §3 security). Flags map to the real website
 * features; localization, currency and providers match the real stack
 * (EN/SR, USD, Stadia tiles, Valhalla routing, Photon fallback).
 */

const FLAGS = [
  { icon: Wand2, name: 'Full Planner', desc: 'AI trip planner', prod: true, stag: true, rollout: 100 },
  { icon: Wand2, name: 'Quick AI Plan', desc: 'One-tap AI itinerary', prod: true, stag: true, rollout: 100 },
  { icon: RouteIcon, name: 'Optimise Route', desc: 'Valhalla day optimiser', prod: true, stag: true, rollout: 100 },
  { icon: Compass, name: 'Explore / Nearby POIs', desc: 'Map POI discovery', prod: true, stag: true, rollout: 100 },
  { icon: Star, name: 'Reviews', desc: 'Place reviews & ratings', prod: true, stag: true, rollout: 100 },
  { icon: Users2, name: 'Community Itineraries', desc: 'Public itinerary feed', prod: true, stag: true, rollout: 100 },
  { icon: MessagesSquare, name: 'Group Chat', desc: 'Realtime trip chat (beta)', prod: false, stag: true, rollout: 25 },
];

const LANGS = [{ code: 'EN', name: 'English', def: true }, { code: 'SR', name: 'Serbian', def: false }];
const LEGAL = [
  { name: 'Terms of Service', version: 'v4', published: 'Oct 12, 2026', consent: '26.2k accepted' },
  { name: 'Privacy Policy', version: 'v5', published: 'Nov 03, 2026', consent: '26.2k accepted' },
  { name: 'Cookie Policy', version: 'v2', published: 'Jun 20, 2026', consent: 'banner active' },
];
const ENV_HISTORY = [
  { v: 'prod-142', when: 'Dec 01', who: 'owner', change: 'Group Chat rollout 10% → 25% (staging)', approved: true },
  { v: 'prod-141', when: 'Nov 24', who: 'admin', change: 'Valhalla tiles rebuilt (2026-11-24)', approved: true },
  { v: 'prod-140', when: 'Nov 18', who: 'owner', change: 'Content limit: upload size 5MB → 8MB', approved: true },
];

const TABS = [
  ['flags', 'Feature Flags', ToggleRight],
  ['general', 'General', Globe],
  ['providers', 'Providers & Limits', MapIcon],
  ['legal', 'Legal & Maintenance', FileText],
  ['env', 'Environments', Layers],
];

export default function Settings() {
  const [tab, setTab] = useState('flags');
  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Feature Flags &amp; Settings</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Switches, localization, providers &amp; config · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      <div className="flex flex-wrap gap-1 mb-4 bg-[#F1F5F9] p-1 rounded-xl w-fit">
        {TABS.map(([v, l, Icon]) => (
          <button key={v} onClick={() => setTab(v)} className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3.5 py-1.5 rounded-lg transition cursor-pointer ${tab === v ? 'bg-white text-[#0065FE] shadow-sm' : 'text-[#64748B] hover:text-[#334155]'}`}><Icon className="w-4 h-4" />{l}</button>
        ))}
      </div>

      {tab === 'flags' && <Flags />}
      {tab === 'general' && <General />}
      {tab === 'providers' && <Providers />}
      {tab === 'legal' && <Legal />}
      {tab === 'env' && <Environments />}
    </div>
  );
}

function Toggle({ on, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`relative w-10 h-5 rounded-full transition cursor-pointer ${on ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}>
      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

function Flags() {
  const [flags, setFlags] = useState(FLAGS);
  const set = (i, key) => setFlags((f) => f.map((x, j) => (j === i ? { ...x, [key]: !x[key] } : x)));
  return (
    <>
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Feature</th><th className="px-4 py-2.5 text-center">Staging</th><th className="px-4 py-2.5 text-center">Production</th><th className="px-4 py-2.5 hidden sm:table-cell">Rollout</th>
            </tr></thead>
            <tbody>
              {flags.map((f, i) => (
                <tr key={f.name} className="border-b border-[#F4F6FA] last:border-0">
                  <td className="px-4 py-3"><span className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-lg bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center"><f.icon className="w-[17px] h-[17px]" /></span><span><span className="block font-semibold text-[#334155] text-[13px]">{f.name}</span><span className="block text-[11px] text-[#94A3B8]">{f.desc}</span></span></span></td>
                  <td className="px-4 py-3"><div className="flex justify-center"><Toggle on={f.stag} onClick={() => set(i, 'stag')} /></div></td>
                  <td className="px-4 py-3"><div className="flex justify-center"><Toggle on={f.prod} onClick={() => set(i, 'prod')} /></div></td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex items-center gap-2"><div className="w-20 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full bg-[#0065FE]" style={{ width: `${f.rollout}%` }} /></div><span className="text-[12px] font-semibold text-[#334155]">{f.rollout}%</span></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ReauthNote text="Toggling a production feature requires re-authentication and is written to the audit log." />
    </>
  );
}

function General() {
  const [units, setUnits] = useState('metric');
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card title="Languages" icon={Globe}>
        {LANGS.map((l) => (
          <div key={l.code} className="flex items-center justify-between py-2 border-b border-[#F4F6FA] last:border-0">
            <span className="text-[13px] text-[#334155]"><span className="font-mono text-[11px] bg-[#F1F5F9] rounded px-1.5 py-0.5 mr-2">{l.code}</span>{l.name}</span>
            {l.def ? <span className="text-[11px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded px-2 py-0.5">Default</span> : <span className="text-[11px] text-[#94A3B8]">Enabled</span>}
          </div>
        ))}
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Content & announcements localize to enabled languages.</p>
      </Card>

      <Card title="Formats" icon={SlidersHorizontal}>
        <Field label="Currency"><Select value="USD ($)" options={['USD ($)', 'EUR (€)', 'RSD (дин)']} /></Field>
        <Field label="Units">
          <div className="flex gap-2">
            {[['metric', 'Metric (km)'], ['imperial', 'Imperial (mi)']].map(([v, l]) => (
              <button key={v} onClick={() => setUnits(v)} className={`flex-1 text-[12.5px] font-semibold py-1.5 rounded-lg border transition cursor-pointer ${units === v ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#64748B]'}`}>{l}</button>
            ))}
          </div>
        </Field>
        <Field label="Default timezone"><Select value="Europe/Belgrade" options={['Europe/Belgrade', 'Europe/Rome', 'UTC']} /></Field>
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-1"><Info className="w-3.5 h-3.5" /> All metrics carry documented definitions, time zones &amp; retention.</p>
      </Card>
    </div>
  );
}

function Providers() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card title="Map & routing providers" icon={MapIcon}>
        <Field label="Map tiles"><Select value="Stadia Maps" options={['Stadia Maps', 'OpenStreetMap']} /></Field>
        <Field label="Routing engine"><Select value="Valhalla (self-hosted)" options={['Valhalla (self-hosted)', 'Google Routes (needs key)']} /></Field>
        <Field label="Geocoding"><Select value="Stadia → Photon fallback" options={['Stadia → Photon fallback', 'Photon only']} /></Field>
        <Field label="Nearby POIs"><Select value="OpenStreetMap / Overpass" options={['OpenStreetMap / Overpass', 'Google Places (needs key)']} /></Field>
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-1"><ShieldAlert className="w-3.5 h-3.5" /> Provider keys are stored outside the admin UI.</p>
      </Card>

      <Card title="Content limits" icon={SlidersHorizontal}>
        <LimitRow label="Max trips (Free)" value="3" />
        <LimitRow label="AI itineraries / month (Free)" value="5" />
        <LimitRow label="Collaborators per trip (Pro)" value="10" />
        <LimitRow label="Upload size (image)" value="8 MB" />
        <LimitRow label="Review length" value="2,000 chars" />
        <LimitRow label="POIs per day" value="40" />
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Free-tier limits come from plan entitlements; Pro is unlimited.</p>
      </Card>
    </div>
  );
}

function Legal() {
  const [maint, setMaint] = useState(false);
  return (
    <div className="space-y-4">
      <Card title="Legal pages" icon={FileText}>
        <div className="space-y-2">
          {LEGAL.map((l) => (
            <div key={l.name} className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-2.5">
              <div><p className="text-[13px] font-semibold text-[#334155]">{l.name} <span className="ml-1 text-[11px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded px-1.5 py-0.5">{l.version}</span></p><p className="text-[11px] text-[#94A3B8]">Published {l.published} · {l.consent}</p></div>
              <button className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-2.5 py-1.5 hover:bg-[#F8FAFF] transition cursor-pointer"><History className="w-3.5 h-3.5" /> History</button>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2.5"><Info className="w-3.5 h-3.5" /> Each version links to the consent recorded against it.</p>
      </Card>

      <Card title="Maintenance mode" icon={Wrench}>
        <div className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-3">
          <div><p className="text-[13px] font-semibold text-[#334155]">Maintenance banner</p><p className="text-[11px] text-[#94A3B8]">Shows a planned-window notice to all users</p></div>
          <Toggle on={maint} onClick={() => setMaint((m) => !m)} />
        </div>
        {maint && (
          <div className="mt-3 space-y-2">
            <Field label="Banner message"><input defaultValue="Scheduled maintenance — some features may be briefly unavailable." className="w-full border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-2 outline-none focus:border-[#0065FE]" /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Window start"><input type="datetime-local" className="w-full border border-[#E6EAF1] rounded-lg text-[12px] px-2.5 py-1.5 outline-none" /></Field>
              <Field label="Window end"><input type="datetime-local" className="w-full border border-[#E6EAF1] rounded-lg text-[12px] px-2.5 py-1.5 outline-none" /></Field>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function Environments() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[['Production', 'prod-142', '#12B76A'], ['Staging', 'stag-168', '#7C3AED']].map(([name, ver, c]) => (
          <div key={name} className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
            <div className="flex items-center justify-between"><span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0F172A]"><span className="w-2 h-2 rounded-full" style={{ background: c }} />{name}</span><span className="text-[11px] font-mono text-[#94A3B8]">{ver}</span></div>
            <p className="text-[11.5px] text-[#64748B] mt-2">Current config version. Changes require approval before promotion.</p>
          </div>
        ))}
      </div>

      <Card title="Change history & rollback" icon={History}>
        <div className="space-y-2">
          {ENV_HISTORY.map((h) => (
            <div key={h.v} className="flex items-center justify-between rounded-xl border border-[#EEF2F7] px-3 py-2.5">
              <div><p className="text-[12.5px] font-semibold text-[#334155]">{h.change}</p><p className="text-[11px] text-[#94A3B8]"><span className="font-mono">{h.v}</span> · {h.when} · {h.who} {h.approved && <span className="text-[#12B76A]">· approved</span>}</p></div>
              <button className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-2.5 py-1.5 hover:bg-[#F8FAFF] transition cursor-pointer"><RotateCcw className="w-3.5 h-3.5" /> Rollback</button>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex items-start gap-2.5 bg-[#F6F8FC] border border-[#E6EAF1] rounded-xl px-4 py-3">
        <Lock className="w-[18px] h-[18px] text-[#0065FE] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#475569] leading-snug"><span className="font-semibold">Secrets are stored outside the admin UI.</span> API keys, database credentials and tokens live in the environment / secret manager and are never shown or edited here. Config changes go through staging → approval → production with full rollback.</p>
      </div>
    </div>
  );
}

const Card = ({ title, icon: Icon, children }) => (
  <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
    <div className="flex items-center gap-2 mb-3"><Icon className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">{title}</h3></div>
    {children}
  </div>
);
const Field = ({ label, children }) => (
  <div className="mb-2.5"><p className="text-[11.5px] font-semibold text-[#64748B] mb-1">{label}</p>{children}</div>
);
const Select = ({ value, options }) => (
  <select defaultValue={value} className="w-full appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-2 outline-none cursor-pointer focus:border-[#0065FE]">
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);
const LimitRow = ({ label, value }) => (
  <div className="flex items-center justify-between py-2 border-b border-[#F4F6FA] last:border-0">
    <span className="text-[13px] text-[#475569]">{label}</span>
    <input defaultValue={value} className="w-24 text-right border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1 outline-none focus:border-[#0065FE]" />
  </div>
);
const ReauthNote = ({ text }) => (
  <p className="flex items-start gap-1.5 text-[11px] text-[#94A3B8] mt-3"><ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px text-[#B7791F]" /> {text}</p>
);
