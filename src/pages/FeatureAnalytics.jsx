import { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Route as RouteIcon,
  Compass,
  Bookmark,
  Star,
  Users2,
  MessagesSquare,
  Radio,
  CalendarCheck,
  Plane,
  Shield,
  TrendingUp,
  TrendingDown,
  X,
  Globe,
  Smartphone,
  Layers,
  CircleSlash,
  Info,
  ChevronRight,
} from 'lucide-react';

/*
 * Feature Operations & Analytics (§15) — FULL UI, sample data only (no backend).
 * Per-feature adoption & usage for LIVE features, Quick AI Plan completion /
 * regeneration, group-travel delivery health; feature-level enable/disable,
 * rollout %, geography, plan-tier & app-version targeting; plus the conditional
 * features (Live Mode, Reservation Guardian, Airport Survival, Border Crossing)
 * shown honestly as not-launched. Live features mirror the real website.
 */

const STATUS = {
  live: { label: 'Live', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  beta: { label: 'Beta', cls: 'text-[#0065FE] bg-[#EAF2FF]' },
  planned: { label: 'Not launched', cls: 'text-[#475569] bg-[#F1F5F9]' },
};

const FEATURES = [
  { id: 'planner', icon: Wand2, name: 'Full Planner', status: 'live', users: '28.4k', uses: '41.8k', adoption: 59, completion: 84, delta: 6, color: '#7C3AED' },
  { id: 'quick', icon: Sparkles, name: 'Quick AI Plan', status: 'live', users: '14.2k', uses: '12.3k', adoption: 29, completion: 78, delta: 12, color: '#DB2777' },
  { id: 'optimise', icon: RouteIcon, name: 'Route Optimise', status: 'live', users: '9.8k', uses: '23.5k', adoption: 20, completion: 95, delta: 4, color: '#0065FE' },
  { id: 'explore', icon: Compass, name: 'Explore / Nearby POIs', status: 'live', users: '33.1k', uses: '98.0k', adoption: 69, completion: null, delta: 3, color: '#0EA5E9' },
  { id: 'wishlist', icon: Bookmark, name: 'Save / Wishlist', status: 'live', users: '21.0k', uses: '54.0k', adoption: 44, completion: null, delta: 2, color: '#12B76A' },
  { id: 'reviews', icon: Star, name: 'Reviews', status: 'live', users: '7.6k', uses: '12.8k', adoption: 16, completion: null, delta: 1, color: '#F5AB00' },
  { id: 'community', icon: Users2, name: 'Community Itineraries', status: 'live', users: '18.5k', uses: '61.0k', adoption: 38, completion: null, delta: 5, color: '#EE562F' },
  { id: 'group', icon: MessagesSquare, name: 'Group Chat', status: 'beta', users: '2.3k', uses: '8.9k', adoption: 5, completion: null, delta: 18, color: '#64748B' },
];

const FUTURE = [
  { icon: Radio, name: 'Live Mode', tracks: 'Sessions, duration, route recalcs, sync failures' },
  { icon: CalendarCheck, name: 'Reservation Guardian', tracks: 'Integration health, check failures, alerts' },
  { icon: Plane, name: 'Airport Survival Mode', tracks: 'Source freshness, coverage, alert reliability' },
  { icon: Shield, name: 'Border Crossing Assistant', tracks: 'Source freshness, update failures' },
];

const GEOS = ['Global', 'Serbia', 'EU', 'Americas'];
const PLANS = ['All tiers', 'Free', 'Pro', 'Team'];

const Delta = ({ v }) => (
  <span className={`inline-flex items-center gap-0.5 text-[11.5px] font-semibold ${v >= 0 ? 'text-[#12B76A]' : 'text-[#EE562F]'}`}>
    {v >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{v >= 0 ? '+' : ''}{v}%
  </span>
);

export default function FeatureAnalytics() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Feature Analytics</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Adoption, usage &amp; rollout per feature · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[['Live features', FEATURES.filter((f) => f.status === 'live').length, '#12B76A'], ['Most used', 'Explore', '#0EA5E9'], ['Avg adoption', '35%', '#0065FE'], ['In beta', FEATURES.filter((f) => f.status === 'beta').length, '#7C3AED']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Feature usage table */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden mb-5">
        <div className="px-4 py-3 border-b border-[#EEF2F7]"><h3 className="text-[14px] font-bold text-[#0F172A]">Feature usage &amp; adoption</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11.5px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Feature</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 hidden md:table-cell">Users</th><th className="px-4 py-2.5 hidden md:table-cell">Uses (30d)</th><th className="px-4 py-2.5">Adoption</th><th className="px-4 py-2.5 hidden lg:table-cell">Completion</th><th className="px-4 py-2.5">Trend</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f) => (
                <tr key={f.id} onClick={() => setSelected(f)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                  <td className="px-4 py-3"><span className="flex items-center gap-2.5 font-semibold text-[#334155] text-[13.5px]"><span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${f.color}18`, color: f.color }}><f.icon className="w-[18px] h-[18px]" /></span>{f.name}</span></td>
                  <td className="px-4 py-3"><Badge cls={STATUS[f.status].cls}>{STATUS[f.status].label}</Badge></td>
                  <td className="px-4 py-3 text-[13px] text-[#334155] hidden md:table-cell">{f.users}</td>
                  <td className="px-4 py-3 text-[13px] text-[#334155] hidden md:table-cell">{f.uses}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${f.adoption}%`, background: f.color }} /></div>
                      <span className="text-[12px] font-semibold text-[#334155]">{f.adoption}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#64748B] hidden lg:table-cell">{f.completion != null ? `${f.completion}%` : '—'}</td>
                  <td className="px-4 py-3"><Delta v={f.delta} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Future / conditional features */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">Conditional features (launch when ready)</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {FUTURE.map((f) => (
          <div key={f.name} className="bg-white border border-dashed border-[#E6EAF1] rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center"><f.icon className="w-[18px] h-[18px]" /></span>
              <Badge cls="text-[#475569] bg-[#F1F5F9]"><CircleSlash className="w-3 h-3 inline mr-0.5" />Not launched</Badge>
            </div>
            <p className="text-[13.5px] font-bold text-[#0F172A] mt-2.5">{f.name}</p>
            <p className="text-[11.5px] text-[#94A3B8] mt-0.5 leading-snug">Will track: {f.tracks}</p>
          </div>
        ))}
      </div>

      <FeatureDrawer feature={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

function FeatureDrawer({ feature, onClose }) {
  const [enabled, setEnabled] = useState(true);
  const [rollout, setRollout] = useState(100);
  if (!feature) return null;

  const Bar = ({ label, pct, color = feature.color }) => (
    <div className="flex items-center gap-3">
      <span className="w-[90px] text-[12.5px] text-[#475569] shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>
      <span className="w-10 text-right text-[12px] font-semibold text-[#334155]">{pct}%</span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[470px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `${feature.color}18`, color: feature.color }}><feature.icon className="w-6 h-6" /></span>
            <div>
              <h3 className="text-[16px] font-bold text-[#0F172A]">{feature.name}</h3>
              <div className="flex items-center gap-2 mt-0.5"><Badge cls={STATUS[feature.status].cls}>{STATUS[feature.status].label}</Badge><Delta v={feature.delta} /></div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {[['Users', feature.users], ['Uses (30d)', feature.uses], ['Adoption', `${feature.adoption}%`]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-[#F6F8FC] p-2.5 text-center"><p className="text-[15px] font-bold text-[#0F172A]">{v}</p><p className="text-[10.5px] text-[#94A3B8]">{l}</p></div>
            ))}
          </div>

          {(feature.id === 'planner' || feature.id === 'quick') && (
            <Section title="Generation quality">
              <Bar label="Completion" pct={feature.completion} color="#12B76A" />
              <Bar label="Regeneration" pct={feature.id === 'quick' ? 14 : 11} color="#B7791F" />
              <Bar label="Route feasible" pct={97} color="#0065FE" />
            </Section>
          )}

          <Section title="Usage by region">
            <Bar label="Serbia" pct={64} /><Bar label="Italy" pct={16} /><Bar label="Other" pct={20} />
          </Section>
          <Section title="Usage by plan">
            <Bar label="Free" pct={52} /><Bar label="Pro" pct={34} /><Bar label="Team" pct={14} />
          </Section>
          <Section title="Usage by app version">
            <Bar label="2.3.x" pct={71} /><Bar label="2.2.x" pct={24} /><Bar label="≤ 2.1" pct={5} />
          </Section>

          <Section title="Rollout & targeting">
            <label className="flex items-center justify-between rounded-xl border border-[#E6EAF1] px-3 py-2.5 cursor-pointer">
              <span className="text-[13px] text-[#334155] flex items-center gap-2"><Layers className="w-4 h-4 text-[#0065FE]" /> Feature enabled</span>
              <button type="button" onClick={() => setEnabled((e) => !e)} className={`relative w-10 h-5 rounded-full transition ${enabled ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </label>
            <div className="flex items-center gap-3 px-1">
              <span className="text-[12px] text-[#64748B] shrink-0">Rollout</span>
              <input type="range" min="0" max="100" value={rollout} onChange={(e) => setRollout(Number(e.target.value))} className="flex-1 accent-[#0065FE] cursor-pointer" />
              <span className="w-10 text-right text-[13px] font-bold text-[#0065FE]">{rollout}%</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Target icon={Globe} label="Geography" options={GEOS} />
              <Target icon={Layers} label="Plan tier" options={PLANS} />
            </div>
            <Target icon={Smartphone} label="Min app version" options={['Any', '2.2.0', '2.3.0']} full />
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-1"><Info className="w-3.5 h-3.5" /> Targeting changes are versioned and audited.</p>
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
const Target = ({ icon: Icon, label, options, full }) => (
  <div className={full ? 'col-span-2' : ''}>
    <p className="text-[11px] font-semibold text-[#64748B] mb-1 flex items-center gap-1"><Icon className="w-3.5 h-3.5" />{label}</p>
    <select className="w-full appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
      {options.map((o) => (<option key={o}>{o}</option>))}
    </select>
  </div>
);
