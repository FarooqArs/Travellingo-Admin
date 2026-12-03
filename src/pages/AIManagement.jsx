import { useState } from 'react';
import {
  Sparkles,
  Cpu,
  Timer,
  RefreshCcw,
  CheckCircle2,
  Wand2,
  Map as MapIcon,
  Lightbulb,
  Route as RouteIcon,
  GitBranch,
  FilePenLine,
  Upload,
  RotateCcw,
  FlaskConical,
  ShieldAlert,
  Eye,
  AlertTriangle,
  Info,
  CircleSlash,
} from 'lucide-react';

/*
 * AI Management, Prompt Versions & Quality (§14) — FULL UI, sample data only.
 * Provider/model selection, prompt editing with versions (draft/publish/rollback,
 * changelog, staged rollout, test suite), AI requests by feature (Full Planner,
 * Quick AI Plan, Recommendations, Route suggestions), token/cost/p95, quality
 * metrics, fallback + circuit-breaker + budget ceilings, privacy redaction and a
 * low-quality review queue. Reflects the real AI service: provider-agnostic on the
 * MOCK provider (OpenAI/Anthropic/Google planned, no key); /itinerary +
 * /route-suggestions endpoints; route-suggestions driven by admin suggestion tags.
 */

const Card = ({ className = '', children }) => <div className={`bg-white border border-[#E6EAF1] rounded-2xl ${className}`}>{children}</div>;
const Title = ({ icon: Icon, children, right }) => (
  <div className="flex items-center justify-between mb-3.5">
    <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#0F172A]">{Icon && <Icon className="w-4 h-4 text-[#0065FE]" />} {children}</h3>
    {right}
  </div>
);
const Tag = ({ cls, children }) => <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

const FEATURES = [
  { icon: Wand2, feature: 'Full planner', req: '41,820', success: '99.1%', tokens: '—', cost: '$0.00', p95: '820 ms' },
  { icon: Sparkles, feature: 'Quick AI Plan', req: '12,340', success: '99.4%', tokens: '—', cost: '$0.00', p95: '540 ms' },
  { icon: Lightbulb, feature: 'Recommendations', req: '8,910', success: '98.8%', tokens: '—', cost: '$0.00', p95: '410 ms' },
  { icon: RouteIcon, feature: 'Route suggestions', req: '23,540', success: '99.6%', tokens: '—', cost: '$0.00', p95: '120 ms' },
];

const QUALITY = [
  ['Generation success', 99.1, '#12B76A'],
  ['Valid itinerary rate', 97.3, '#12B76A'],
  ['User acceptance', 84, '#0065FE'],
  ['Regeneration rate', 11, '#B7791F'],
  ['Manual edits', 38, '#B7791F'],
  ['Reported errors', 0.4, '#EE562F'],
];

const PROMPTS = [
  { name: 'Trip Planner', endpoint: '/itinerary', published: 'v4', draft: 'v5', rollout: 100, updated: '2026-11-18', note: 'Tighten day pacing; respect arrival time.' },
  { name: 'Route Suggestions', endpoint: '/route-suggestions', published: 'v2', draft: null, rollout: 100, updated: '2026-10-30', note: 'Only use admin-enabled suggestion tags.' },
  { name: 'Recommendations', endpoint: '/itinerary', published: 'v1', draft: null, rollout: 100, updated: '2026-09-12', note: 'Rank by rating + interests.' },
];

const REVIEW = [
  { text: 'Planner skipped all lunch stops on 3-day trips', signal: 'automated', when: '2d ago' },
  { text: 'User reported wrong opening hours in generated plan', signal: 'confirmed', when: '1d ago' },
  { text: 'Low valid-itinerary rate on “packed” pace', signal: 'automated', when: '4d ago' },
];

export default function AIManagement() {
  const [provider, setProvider] = useState('mock');
  const [fallback, setFallback] = useState('none');
  const [breaker, setBreaker] = useState(false);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">AI Management</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Providers, prompts &amp; quality · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        {[
          [Sparkles, 'AI requests (30d)', '86.6k', '#DB2777'],
          [CheckCircle2, 'Success rate', '99.2%', '#12B76A'],
          [Timer, 'p95 latency', '610 ms', '#7C3AED'],
          [RefreshCcw, 'Regeneration', '11%', '#B7791F'],
          [Cpu, 'Est. cost (30d)', '$0.00', '#0065FE'],
        ].map(([Icon, l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <div className="flex items-center gap-1.5"><Icon className="w-3.5 h-3.5" style={{ color: c }} /><p className="text-[11.5px] text-[#64748B]">{l}</p></div>
            <p className="text-[19px] font-bold mt-0.5" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Provider config + Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card className="p-4">
          <Title icon={Cpu} right={<Tag cls="text-[#B7791F] bg-[#FEF6E7]"><AlertTriangle className="w-3 h-3" />Mock provider</Tag>}>Provider &amp; model</Title>
          <div className="flex items-start gap-2 rounded-xl bg-[#FEF6E7] border border-[#F6E3B5] px-3 py-2.5 text-[12.5px] text-[#B7791F] mb-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> Running on the deterministic mock. Connect a real provider key to enable live generation, token costs and budgets.
          </div>
          <div className="space-y-2.5">
            <Field label="Active provider">
              <select value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-2 outline-none cursor-pointer">
                <option value="mock">Mock (no key)</option>
                <option value="openai">OpenAI — needs key</option>
                <option value="anthropic">Anthropic — needs key</option>
                <option value="google">Google — needs key</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Model"><input defaultValue="mock-v1" className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-2 text-[12.5px] outline-none focus:border-[#0065FE]" /></Field>
              <Field label="Fallback provider">
                <select value={fallback} onChange={(e) => setFallback(e.target.value)} className="w-full appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-2 outline-none cursor-pointer">
                  <option value="none">None</option>
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                </select>
              </Field>
              <Field label="Timeout (s)"><input defaultValue="30" className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-2 text-[12.5px] outline-none focus:border-[#0065FE]" /></Field>
              <Field label="Max retries"><input defaultValue="2" className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-2 text-[12.5px] outline-none focus:border-[#0065FE]" /></Field>
              <Field label="Daily budget ceiling"><input defaultValue="$0" className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-2 text-[12.5px] outline-none focus:border-[#0065FE]" /></Field>
              <Field label="Temperature"><input defaultValue="0.7" className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-2 text-[12.5px] outline-none focus:border-[#0065FE]" /></Field>
            </div>
            <label className="flex items-center justify-between rounded-xl border border-[#E6EAF1] px-3 py-2.5 cursor-pointer">
              <span className="text-[13px] text-[#334155] flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-[#B7791F]" /> Circuit breaker on repeated failures</span>
              <button type="button" onClick={() => setBreaker((b) => !b)} className={`relative w-10 h-5 rounded-full transition ${breaker ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${breaker ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </label>
          </div>
        </Card>

        <Card className="p-4">
          <Title icon={FlaskConical}>Quality metrics</Title>
          <div className="space-y-2.5">
            {QUALITY.map(([l, v, c]) => (
              <div key={l} className="flex items-center gap-3">
                <span className="w-[130px] text-[12.5px] text-[#475569] shrink-0">{l}</span>
                <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} /></div>
                <span className="w-12 text-right text-[12px] font-semibold text-[#334155]">{v}%</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Prompts &amp; outputs are redacted before diagnostic logging; raw personal itinerary text is not stored by default.</p>
        </Card>
      </div>

      {/* Requests by feature */}
      <Card className="overflow-hidden mb-4">
        <div className="px-4 py-3 border-b border-[#EEF2F7]"><h3 className="text-[14px] font-bold text-[#0F172A]">AI requests by feature</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11.5px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Feature</th><th className="px-4 py-2.5">Requests</th><th className="px-4 py-2.5">Success</th><th className="px-4 py-2.5 hidden md:table-cell">Tokens</th><th className="px-4 py-2.5 hidden md:table-cell">Cost</th><th className="px-4 py-2.5">p95</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f) => (
                <tr key={f.feature} className="border-b border-[#F4F6FA] last:border-0 text-[12.5px]">
                  <td className="px-4 py-2.5"><span className="flex items-center gap-2 font-semibold text-[#334155]"><f.icon className="w-4 h-4 text-[#0065FE]" />{f.feature}</span></td>
                  <td className="px-4 py-2.5 text-[#334155]">{f.req}</td>
                  <td className="px-4 py-2.5"><span className="text-[11px] font-semibold text-[#12B76A] bg-[#E8F7EE] px-2 py-0.5 rounded-md">{f.success}</span></td>
                  <td className="px-4 py-2.5 text-[#64748B] hidden md:table-cell">{f.tokens}</td>
                  <td className="px-4 py-2.5 text-[#64748B] hidden md:table-cell">{f.cost}</td>
                  <td className="px-4 py-2.5 text-[#334155]">{f.p95}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Prompt versions + review queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <Title icon={GitBranch} right={<button className="text-[12px] font-semibold text-[#0065FE] cursor-pointer">+ New version</button>}>Prompt templates</Title>
          <div className="space-y-2.5">
            {PROMPTS.map((p) => (
              <div key={p.name} className="rounded-xl border border-[#E6EAF1] p-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[13.5px] font-bold text-[#0F172A]">{p.name}</p>
                  <span className="text-[11px] text-[#94A3B8]">{p.endpoint}</span>
                  <Tag cls="text-[#12B76A] bg-[#E8F7EE]">Published {p.published}</Tag>
                  {p.draft && <Tag cls="text-[#B7791F] bg-[#FEF6E7]">Draft {p.draft}</Tag>}
                </div>
                <p className="text-[12px] text-[#64748B] mt-1">{p.note}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] text-[#94A3B8]">Rollout {p.rollout}% · updated {p.updated}</span>
                  <div className="flex items-center gap-1.5">
                    <IconBtn icon={FilePenLine}>Edit</IconBtn>
                    {p.draft && <IconBtn icon={Upload} primary>Publish</IconBtn>}
                    <IconBtn icon={RotateCcw}>Rollback</IconBtn>
                    <IconBtn icon={FlaskConical}>Test</IconBtn>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <Title icon={Eye} right={<Tag cls="text-[#EE562F] bg-[#FDECEC]">{REVIEW.length} to review</Tag>}>Low-quality output review</Title>
          <div className="space-y-2">
            {REVIEW.map((r, i) => (
              <div key={i} className="flex items-start gap-2.5 rounded-xl border border-[#EEF2F7] px-3 py-2.5">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${r.signal === 'confirmed' ? 'text-[#B42318] bg-[#FEECEC]' : 'text-[#B7791F] bg-[#FEF6E7]'}`}>
                  {r.signal === 'confirmed' ? <ShieldAlert className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-[#334155]">{r.text}</p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    <span className={r.signal === 'confirmed' ? 'text-[#B42318] font-semibold' : 'text-[#B7791F] font-semibold'}>{r.signal === 'confirmed' ? 'Confirmed failure' : 'Automated signal'}</span> · {r.when}
                  </p>
                </div>
                <button className="text-[12px] font-semibold text-[#0065FE] shrink-0 cursor-pointer">Review</button>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Automated signals are distinguished from confirmed quality failures.</p>
        </Card>
      </div>
    </div>
  );
}

const Field = ({ label, children }) => (
  <div><p className="text-[11px] font-semibold text-[#64748B] mb-1">{label}</p>{children}</div>
);
const IconBtn = ({ icon: Icon, children, primary }) => (
  <button className={`flex items-center gap-1 text-[11.5px] font-semibold rounded-md px-2 py-1 transition cursor-pointer ${primary ? 'text-white bg-[#0065FE] hover:bg-[#0052cc]' : 'text-[#475569] hover:bg-[#F4F6FA]'}`}>
    <Icon className="w-3.5 h-3.5" /> {children}
  </button>
);
