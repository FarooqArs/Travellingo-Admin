import { useMemo, useState } from 'react';
import {
  GitBranch,
  FileText,
  Clock,
  CheckCircle2,
  Upload,
  RotateCcw,
  Save,
  Copy,
  FlaskConical,
  Play,
  Cpu,
  Plus,
  Minus,
  Info,
  History,
} from 'lucide-react';

/*
 * Prompt & Model Versions (§14) — FULL UI, sample data only (no backend wired).
 * Per-template version timeline with draft / publish / rollback, changelog, a
 * diff of what changed, staged rollout control, and a test suite of anonymized
 * scenarios with pass/fail. Plus model versions per provider. Built against the
 * real AI endpoints (/itinerary, /route-suggestions). No versioning feature exists
 * in the app yet, so this is net-new.
 */

const VSTATUS = {
  published: { label: 'Published', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  draft: { label: 'Draft', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  archived: { label: 'Archived', cls: 'text-[#475569] bg-[#F1F5F9]' },
};

const TEMPLATES = [
  {
    id: 'planner', name: 'Trip Planner', endpoint: '/itinerary',
    versions: [
      { v: 'v5', status: 'draft', date: '2026-11-18', author: 'You', note: 'Respect arrival time on day 1; cap stops by pace.',
        changes: ['+ Honor the user’s arrival time as day-1 start', '+ Cap stops/day by pace (relaxed 3 / balanced 4 / packed 6)', '- Removed fixed 09:00 start assumption'],
        body: `You are Travellingo's trip planner.
Inputs: {destination}, {days}, {pace}, {interests}, {arrival_time}.
Rules:
- Start day 1 around {arrival_time}.
- Keep <= stops_for(pace) stops per day.
- Group nearby places; add travel between stops.
Output strict JSON matching the itinerary schema.` },
      { v: 'v4', status: 'published', date: '2026-10-02', author: 'Priya', note: 'Rank by rating; balance categories.', changes: [], body: `You are Travellingo's trip planner.
Inputs: {destination}, {days}, {pace}, {interests}.
Start each day at 09:00. Rank places by rating and interests.
Output strict JSON.` },
      { v: 'v3', status: 'archived', date: '2026-08-14', author: 'Marco', note: 'Added interests weighting.', changes: [], body: '' },
      { v: 'v2', status: 'archived', date: '2026-07-01', author: 'Marco', note: 'JSON output.', changes: [], body: '' },
    ],
  },
  {
    id: 'suggest', name: 'Route Suggestions', endpoint: '/route-suggestions',
    versions: [
      { v: 'v2', status: 'published', date: '2026-10-30', author: 'You', note: 'Only use admin-enabled suggestion tags.',
        changes: ['+ Restrict output to enabled tags from the admin catalog', '+ Anchor each suggestion to a point along the route'],
        body: `Given route points and the enabled suggestion tags, return suggestions
anchored to points ALONG the route. Use ONLY the provided tags. Output JSON.` },
      { v: 'v1', status: 'archived', date: '2026-09-10', author: 'Priya', note: 'Initial version.', changes: [], body: '' },
    ],
  },
  {
    id: 'recs', name: 'Recommendations', endpoint: '/itinerary',
    versions: [
      { v: 'v1', status: 'published', date: '2026-09-12', author: 'Marco', note: 'Rank by rating + interests.', changes: [], body: `Recommend places near {location} ranked by rating and {interests}. Output JSON list.` },
    ],
  },
];

const SCENARIOS = [
  { name: 'Weekend city break · 3 days', pass: true, valid: 99 },
  { name: 'Packed pace · 7 days', pass: true, valid: 96 },
  { name: 'Walking-only · 1 day', pass: true, valid: 100 },
  { name: 'Family with kids · 4 days', pass: false, valid: 88 },
  { name: 'Late arrival (22:00) · 2 days', pass: true, valid: 97 },
];

const MODELS = [
  { provider: 'Mock', model: 'mock-v1', status: 'published', active: true },
  { provider: 'OpenAI', model: '—', status: 'archived', active: false },
  { provider: 'Anthropic', model: '—', status: 'archived', active: false },
];

export default function PromptVersions() {
  const [tplId, setTplId] = useState('planner');
  const tpl = TEMPLATES.find((t) => t.id === tplId);
  const [verIdx, setVerIdx] = useState(0);
  const ver = tpl.versions[verIdx] || tpl.versions[0];
  const prev = tpl.versions[verIdx + 1];
  const [rollout, setRollout] = useState(ver.status === 'published' ? 100 : 25);

  // Reset selected version when template changes.
  const selectTpl = (id) => { setTplId(id); setVerIdx(0); setRollout(25); };

  const passRate = useMemo(() => Math.round((SCENARIOS.filter((s) => s.pass).length / SCENARIOS.length) * 100), []);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Prompt &amp; Model Versions</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Version, test and roll out prompts safely · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-4">
        {/* Left: template list + models */}
        <div className="space-y-4">
          <Card className="p-2">
            <p className="px-2 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wide text-[#94A3B8]">Prompt templates</p>
            {TEMPLATES.map((t) => {
              const pub = t.versions.find((v) => v.status === 'published');
              const active = t.id === tplId;
              return (
                <button key={t.id} onClick={() => selectTpl(t.id)} className={`w-full text-left rounded-lg px-2.5 py-2 transition cursor-pointer ${active ? 'bg-[#EAF2FF]' : 'hover:bg-[#F4F6FA]'}`}>
                  <p className={`text-[13.5px] font-semibold ${active ? 'text-[#0065FE]' : 'text-[#334155]'}`}>{t.name}</p>
                  <p className="text-[11px] text-[#94A3B8] flex items-center justify-between">{t.endpoint} <span>{pub ? pub.v : '—'}</span></p>
                </button>
              );
            })}
          </Card>

          <Card className="p-3">
            <Title icon={Cpu}>Models</Title>
            <div className="space-y-1.5">
              {MODELS.map((m) => (
                <div key={m.provider} className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[#334155] font-medium">{m.provider} <span className="text-[#94A3B8] font-normal">{m.model}</span></span>
                  {m.active ? <Tag cls="text-[#12B76A] bg-[#E8F7EE]">Active</Tag> : <Tag cls="text-[#475569] bg-[#F1F5F9]">Off</Tag>}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: selected template */}
        <div className="space-y-4 min-w-0">
          <Card className="p-4">
            <Title icon={GitBranch} right={<button className="flex items-center gap-1 text-[12px] font-semibold text-[#0065FE] cursor-pointer"><Plus className="w-3.5 h-3.5" /> New version</button>}>
              {tpl.name} <span className="text-[12px] font-normal text-[#94A3B8]">{tpl.endpoint}</span>
            </Title>
            {/* version timeline */}
            <div className="flex flex-wrap gap-2">
              {tpl.versions.map((v, i) => (
                <button key={v.v} onClick={() => setVerIdx(i)} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${i === verIdx ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#475569] hover:bg-[#F4F6FA]'}`}>
                  {v.v} <span className={`text-[9.5px] font-bold uppercase rounded px-1 py-0.5 ${VSTATUS[v.status].cls}`}>{VSTATUS[v.status].label}</span>
                </button>
              ))}
            </div>
            <p className="text-[12px] text-[#64748B] mt-2 flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {ver.v} · {ver.date} · by {ver.author} — {ver.note}</p>
          </Card>

          {/* diff / changelog */}
          <Card className="p-4">
            <Title icon={History} right={prev && <span className="text-[11.5px] text-[#94A3B8]">compared to {prev.v}</span>}>What changed</Title>
            {ver.changes.length ? (
              <div className="space-y-1.5 mb-3">
                {ver.changes.map((c, i) => {
                  const add = c.startsWith('+');
                  return (
                    <div key={i} className={`flex items-start gap-2 text-[12.5px] rounded-md px-2.5 py-1.5 ${add ? 'bg-[#E8F7EE] text-[#12B76A]' : 'bg-[#FEECEC] text-[#B42318]'}`}>
                      {add ? <Plus className="w-3.5 h-3.5 mt-0.5" /> : <Minus className="w-3.5 h-3.5 mt-0.5" />}
                      <span>{c.replace(/^[+-]\s*/, '')}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[12.5px] text-[#94A3B8] mb-3">No change summary recorded for this version.</p>
            )}
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-1.5">Prompt body {ver.status === 'draft' && '(editable draft)'}</p>
            <textarea
              readOnly={ver.status !== 'draft'}
              defaultValue={ver.body || '— archived; body not loaded —'}
              rows={8}
              className={`w-full rounded-xl border border-[#E6EAF1] px-3 py-2.5 text-[12px] font-mono leading-relaxed outline-none focus:border-[#0065FE] ${ver.status !== 'draft' ? 'bg-[#F8FAFC] text-[#475569]' : 'text-[#0F172A]'}`}
            />
          </Card>

          {/* rollout + actions */}
          <Card className="p-4">
            <Title>Staged rollout</Title>
            <div className="flex items-center gap-3">
              <input type="range" min="0" max="100" value={rollout} onChange={(e) => setRollout(Number(e.target.value))} className="flex-1 accent-[#0065FE] cursor-pointer" />
              <span className="w-12 text-right text-[14px] font-bold text-[#0065FE]">{rollout}%</span>
            </div>
            <p className="text-[11px] text-[#94A3B8] mt-1">Share of traffic served this version. Ramp gradually and watch quality metrics.</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn icon={Save} tone="neutral">Save draft</Btn>
              <Btn icon={Upload} tone="primary">Publish</Btn>
              <Btn icon={RotateCcw} tone="neutral">Rollback</Btn>
              <Btn icon={Copy} tone="neutral">Duplicate</Btn>
            </div>
          </Card>

          {/* test suite */}
          <Card className="p-4">
            <Title icon={FlaskConical} right={<button className="flex items-center gap-1 text-[12px] font-semibold text-white bg-[#0065FE] hover:bg-[#0052cc] rounded-lg px-2.5 py-1.5 cursor-pointer"><Play className="w-3.5 h-3.5" /> Run tests</button>}>
              Test suite <span className="text-[12px] font-normal text-[#12B76A]">{passRate}% pass</span>
            </Title>
            <div className="space-y-1.5">
              {SCENARIOS.map((s) => (
                <div key={s.name} className="flex items-center gap-3 rounded-lg border border-[#EEF2F7] px-3 py-2">
                  <span className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${s.pass ? 'text-[#12B76A] bg-[#E8F7EE]' : 'text-[#B42318] bg-[#FEECEC]'}`}>
                    {s.pass ? <CheckCircle2 className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                  </span>
                  <span className="flex-1 text-[12.5px] text-[#334155]">{s.name}</span>
                  <span className="text-[11.5px] text-[#64748B]">valid {s.valid}%</span>
                  <span className={`text-[11px] font-semibold ${s.pass ? 'text-[#12B76A]' : 'text-[#B42318]'}`}>{s.pass ? 'Pass' : 'Fail'}</span>
                </div>
              ))}
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2.5"><Info className="w-3.5 h-3.5" /> Scenarios are representative &amp; anonymized — no real personal itinerary text.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

const Card = ({ className = '', children }) => <div className={`bg-white border border-[#E6EAF1] rounded-2xl ${className}`}>{children}</div>;
const Title = ({ icon: Icon, children, right }) => (
  <div className="flex items-center justify-between mb-3">
    <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[#0F172A]">{Icon && <Icon className="w-4 h-4 text-[#0065FE]" />} {children}</h3>
    {right}
  </div>
);
const Tag = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;
const Btn = ({ icon: Icon, tone, children }) => {
  const tones = { primary: 'text-white bg-[#0065FE] border-[#0065FE] hover:bg-[#0052cc]', neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]' };
  return (<button className={`flex items-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]}`}><Icon className="w-4 h-4" /> {children}</button>);
};
