import { useMemo, useState } from 'react';
import {
  Search,
  X,
  Copy,
  MapPinOff,
  DoorClosed,
  ImageOff,
  Tags as TagsIcon,
  Clock,
  Flag,
  CheckCircle2,
  GitMerge,
  Pencil,
  BellOff,
  MapPin,
  Star,
  AlertTriangle,
  Info,
  ChevronRight,
  Wand2,
} from 'lucide-react';

/*
 * POI Data Quality — FULL UI, sample data only (no backend wired).
 * Mirrors §10's data-quality queue: duplicate coordinates, invalid coordinates,
 * permanently closed places, stale data / opening hours, missing photos,
 * incorrect category and user-reported errors. Each issue references a real-style
 * Place (fields mirror the backend catalog struct). No data-quality feature
 * exists yet in the app, so this is net-new.
 */

const TYPES = {
  duplicate: { label: 'Duplicate coordinates', icon: Copy, color: '#7C3AED' },
  invalid: { label: 'Invalid coordinates', icon: MapPinOff, color: '#B42318' },
  closed: { label: 'Permanently closed', icon: DoorClosed, color: '#EE562F' },
  photo: { label: 'Missing photo', icon: ImageOff, color: '#0EA5E9' },
  category: { label: 'Incorrect category', icon: TagsIcon, color: '#B7791F' },
  stale: { label: 'Stale / unverified', icon: Clock, color: '#64748B' },
  reported: { label: 'User-reported error', icon: Flag, color: '#DB2777' },
};
const SEV = {
  high: { label: 'High', cls: 'text-[#B42318] bg-[#FEECEC]' },
  medium: { label: 'Medium', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  low: { label: 'Low', cls: 'text-[#475569] bg-[#F1F5F9]' },
};

const ISSUES = [
  { id: 'q1', type: 'duplicate', severity: 'high', place: 'Skadarlija', city: 'Belgrade', detected: '2026-11-28', source: 'Auto-detected', note: 'Two POIs share coordinates 44.8186, 20.4647.', dupe: 'Skadarlija (Bohemian Quarter)', lat: 44.8186, lng: 20.4647 },
  { id: 'q2', type: 'invalid', severity: 'high', place: 'Gardoš Tower (Zemun)', city: 'Belgrade', detected: '2026-11-25', source: 'Auto-detected', note: 'Longitude 0.0000 is outside the destination bounds.', lat: 44.8440, lng: 0 },
  { id: 'q3', type: 'closed', severity: 'medium', place: 'Old Kafana', city: 'Belgrade', detected: '2026-11-20', source: 'OSM sync', note: 'Marked “disused” in OpenStreetMap — likely permanently closed.', lat: 44.8150, lng: 20.4600 },
  { id: 'q4', type: 'photo', severity: 'low', place: 'Nikola Tesla Museum', city: 'Belgrade', detected: '2026-11-18', source: 'Auto-detected', note: 'No photo attached — appears in public results without an image.', lat: 44.8030, lng: 20.4740 },
  { id: 'q5', type: 'category', severity: 'medium', place: 'Ada Ciganlija', city: 'Belgrade', detected: '2026-11-15', source: 'User-suggested', note: 'Categorized as “landmark”; 6 users suggest “park”.', suggested: 'park', current: 'landmark', lat: 44.7889, lng: 20.4036 },
  { id: 'q6', type: 'stale', severity: 'low', place: 'Knez Mihailova Street', city: 'Belgrade', detected: '2026-11-10', source: 'Auto-detected', note: 'Not verified in over 6 months; confidence dropped to 71%.', lat: 44.8176, lng: 20.4569 },
  { id: 'q7', type: 'reported', severity: 'high', place: 'Temple of Saint Sava', city: 'Belgrade', detected: '2026-11-08', source: 'User report', note: '“Opening hours are wrong — closed on the day I visited.”', lat: 44.7983, lng: 20.4692 },
  { id: 'q8', type: 'duplicate', severity: 'medium', place: 'Trevi Fountain', city: 'Rome', detected: '2026-11-05', source: 'Auto-detected', note: 'Near-duplicate within 15m of another POI.', dupe: 'Fontana di Trevi', lat: 41.9009, lng: 12.4833 },
  { id: 'q9', type: 'reported', severity: 'medium', place: 'Colosseum', city: 'Rome', detected: '2026-11-02', source: 'User report', note: '“Ticket price is out of date.”', lat: 41.8902, lng: 12.4922 },
];

export default function DataQuality() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [selected, setSelected] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ISSUES.filter(
      (i) => (type === 'all' || i.type === type) && (!q || i.place.toLowerCase().includes(q) || i.city.toLowerCase().includes(q))
    );
  }, [query, type]);

  const counts = Object.keys(TYPES).reduce((acc, t) => ({ ...acc, [t]: ISSUES.filter((i) => i.type === t).length }), {});
  const stats = {
    open: ISSUES.length,
    high: ISSUES.filter((i) => i.severity === 'high').length,
    auto: Math.round((ISSUES.filter((i) => i.source.includes('Auto')).length / ISSUES.length) * 100),
    resolved: 14,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">POI Data Quality</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Catch and fix catalog issues · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[['Open issues', stats.open, '#B42318'], ['High severity', stats.high, '#EE562F'], ['Auto-detected', `${stats.auto}%`, '#0065FE'], ['Resolved (7d)', stats.resolved, '#12B76A']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Type filter chips */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button onClick={() => setType('all')} className={`text-[12.5px] font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${type === 'all' ? 'bg-[#0065FE] border-[#0065FE] text-white' : 'bg-white border-[#E6EAF1] text-[#475569] hover:bg-[#F4F6FA]'}`}>
          All <span className="opacity-70">{ISSUES.length}</span>
        </button>
        {Object.entries(TYPES).map(([k, t]) => {
          const active = type === k;
          return (
            <button key={k} onClick={() => setType(k)} className={`flex items-center gap-1.5 text-[12.5px] font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${active ? 'text-white' : 'bg-white border-[#E6EAF1] text-[#475569] hover:bg-[#F4F6FA]'}`} style={active ? { background: t.color, borderColor: t.color } : {}}>
              <t.icon className="w-3.5 h-3.5" style={{ color: active ? '#fff' : t.color }} /> {t.label} <span className="opacity-70">{counts[k]}</span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-white border border-[#E6EAF1] rounded-xl px-3 py-2 mb-3 max-w-[360px] focus-within:border-[#0065FE] transition">
        <Search className="w-4 h-4 text-[#94A3B8]" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search place or city…" className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]" />
      </div>

      {/* Queue */}
      <div className="space-y-2.5">
        {list.map((i) => {
          const T = TYPES[i.type];
          return (
            <button key={i.id} onClick={() => setSelected(i)} className="w-full text-left bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:shadow-[0_12px_28px_-16px_rgba(2,17,51,0.25)] hover:-translate-y-0.5 transition cursor-pointer">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${T.color}18`, color: T.color }}><T.icon className="w-5 h-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[14px] font-bold text-[#0F172A] truncate">{i.place}</p>
                    <span className="text-[12px] text-[#94A3B8] flex items-center gap-0.5"><MapPin className="w-3 h-3" />{i.city}</span>
                  </div>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5 line-clamp-1">{i.note}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap text-[11.5px] text-[#94A3B8]">
                    <Badge cls={`text-white`} style={{ background: T.color }}>{T.label}</Badge>
                    <Badge cls={SEV[i.severity].cls}>{SEV[i.severity].label}</Badge>
                    <span>· {i.source}</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#94A3B8] shrink-0">{i.detected}</p>
              </div>
            </button>
          );
        })}
        {list.length === 0 && <div className="bg-white border border-[#E6EAF1] rounded-2xl p-10 text-center text-[13px] text-[#94A3B8]">No issues of this type. 🎉</div>}
      </div>

      <IssueDrawer issue={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// ---- components -------------------------------------------------------------
const Badge = ({ cls, style, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`} style={style}>{children}</span>;

function IssueDrawer({ issue, onClose }) {
  if (!issue) return null;
  const T = TYPES[issue.type];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${T.color}18`, color: T.color }}><T.icon className="w-4 h-4" /></span>
            <Badge cls="text-white" style={{ background: T.color }}>{T.label}</Badge>
            <Badge cls={SEV[issue.severity].cls}>{SEV[issue.severity].label}</Badge>
          </div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{issue.place}</h3>
          <p className="text-[12px] text-[#64748B] flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{issue.city} · {issue.lat?.toFixed(4)}, {issue.lng?.toFixed(4)}</p>
        </div>

        <div className="p-5 space-y-5">
          <div className="rounded-xl border border-[#EEF2F7] bg-[#F8FAFF] p-3">
            <p className="text-[13px] text-[#334155] leading-relaxed">{issue.note}</p>
            <p className="text-[11px] text-[#94A3B8] mt-1.5">Detected {issue.detected} · {issue.source}</p>
          </div>

          {/* type-specific context */}
          {issue.type === 'duplicate' && (
            <Section title="Possible duplicate">
              <div className="flex items-center gap-2 rounded-xl border border-[#E6EAF1] p-3">
                <Copy className="w-4 h-4 text-[#7C3AED]" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#0F172A] truncate">{issue.dupe}</p>
                  <p className="text-[11.5px] text-[#94A3B8]">same coordinates · merge keeps itinerary refs</p>
                </div>
              </div>
            </Section>
          )}
          {issue.type === 'category' && (
            <Section title="Suggested recategorization">
              <div className="flex items-center gap-2 text-[13px]">
                <Badge cls="text-[#475569] bg-[#F1F5F9]">{issue.current}</Badge>
                <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                <Badge cls="text-[#12B76A] bg-[#E8F7EE]">{issue.suggested}</Badge>
              </div>
            </Section>
          )}
          {issue.type === 'invalid' && (
            <Section title="Fix coordinates">
              <div className="grid grid-cols-2 gap-2">
                <input defaultValue={issue.lat} className="rounded-lg border border-[#E6EAF1] px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[#0065FE]" />
                <input defaultValue={issue.lng} className="rounded-lg border border-[#E6EAF1] px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[#0065FE]" />
              </div>
            </Section>
          )}

          <Section title="Resolve">
            <div className="grid grid-cols-2 gap-2">
              {issue.type === 'duplicate' && <ActionBtn icon={GitMerge} tone="primary">Merge places</ActionBtn>}
              {issue.type === 'category' && <ActionBtn icon={TagsIcon} tone="primary">Apply “{issue.suggested}”</ActionBtn>}
              {issue.type === 'invalid' && <ActionBtn icon={MapPin} tone="primary">Save coordinates</ActionBtn>}
              {issue.type === 'closed' && <ActionBtn icon={DoorClosed} tone="warn">Mark closed</ActionBtn>}
              {issue.type === 'photo' && <ActionBtn icon={ImageOff} tone="primary">Add photo</ActionBtn>}
              {(issue.type === 'stale' || issue.type === 'reported') && <ActionBtn icon={Pencil} tone="primary">Edit &amp; verify</ActionBtn>}
              <ActionBtn icon={CheckCircle2} tone="neutral">Mark resolved</ActionBtn>
              <ActionBtn icon={Wand2} tone="neutral">Open in catalog</ActionBtn>
              <ActionBtn icon={BellOff} tone="neutral">Dismiss / ignore</ActionBtn>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Fixes are versioned; merges preserve itinerary references &amp; source IDs. Actions are logged.</p>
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
const ActionBtn = ({ icon: Icon, tone, children }) => {
  const tones = {
    primary: 'text-white bg-[#0065FE] border-[#0065FE] hover:bg-[#0052cc]',
    warn: 'text-[#B7791F] border-[#F6E3B5] hover:bg-[#FEF6E7]',
    neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]',
  };
  return (
    <button className={`flex items-center justify-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]}`}>
      <Icon className="w-4 h-4" /> {children}
    </button>
  );
};
