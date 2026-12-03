import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Timer,
  Sparkles,
  Route as RouteIcon,
  ListChecks,
  RefreshCw,
  Coins,
  TrendingUp,
  TrendingDown,
  Info,
  Wand2,
  Bookmark,
  PlayCircle,
  Flag,
  Eye,
  Repeat,
} from 'lucide-react';

/*
 * Business & System KPIs (§4 strips + funnels) — FULL UI, sample data only.
 * Mirrors §4: an Operations strip (API availability, 5xx rate, p95 latency, AI
 * success rate, routing success rate, queue backlog, last data refresh), a Cost
 * strip (AI spend, maps/places/routing spend, weather/integration spend, cost
 * per active user, estimated contribution margin), two conversion funnels
 * (planning + community) and period-over-period business KPIs with metric
 * definitions and data-freshness timestamps. System figures mirror the backend
 * metrics snapshot; cost figures the modeled cost basis (Stadia/Valhalla, AI $0).
 */

const RANGES = ['Today', '7 days', '30 days', '90 days'];

const OPS = [
  { icon: Activity, label: 'API availability', value: '99.98%', def: 'Successful (non-5xx) requests ÷ total, over the window.', color: '#12B76A' },
  { icon: AlertOctagon, label: '5xx error rate', value: '0.04%', def: 'Share of requests returning a 5xx status.', color: '#EE562F' },
  { icon: Timer, label: 'p95 latency', value: '142 ms', def: '95th percentile server response time.', color: '#0065FE' },
  { icon: Sparkles, label: 'AI success rate', value: '99.3%', def: 'AI generations completing without error (mock provider).', color: '#DB2777' },
  { icon: RouteIcon, label: 'Routing success', value: '99.9%', def: 'Valhalla route requests returning a valid route.', color: '#7C3AED' },
  { icon: ListChecks, label: 'Queue backlog', value: '0', def: 'Jobs waiting in the processing queue.', color: '#0EA5E9' },
];

const COSTS = [
  { label: 'AI spend', value: '$0', def: 'Mock provider — no paid AI connected.' },
  { label: 'Maps / search (Stadia)', value: '$80/mo', def: 'Stadia Standard plan (modeled).' },
  { label: 'Routing (Valhalla)', value: '$120/mo', def: 'Self-hosted server (fixed infra).' },
  { label: 'Places (Google)', value: '$0', def: 'Not configured — within free tier when enabled.' },
  { label: 'Weather / integrations', value: '$0', def: 'Not connected.' },
  { label: 'Cost / active user', value: '$0.007', def: 'Total modeled cost ÷ 30-day active users.' },
];

const PLANNING_FUNNEL = [
  { icon: Wand2, label: 'Itinerary started', value: 41820, pct: 100 },
  { icon: Sparkles, label: 'AI plan generated', value: 29100, pct: 70 },
  { icon: Bookmark, label: 'Itinerary saved', value: 21400, pct: 51 },
  { icon: PlayCircle, label: 'Trip started', value: 9600, pct: 23 },
  { icon: Flag, label: 'Trip completed', value: 6240, pct: 15 },
];
const COMMUNITY_FUNNEL = [
  { icon: Eye, label: 'Public preview', value: 98000, pct: 100 },
  { icon: Bookmark, label: 'Saved', value: 34300, pct: 35 },
  { icon: Repeat, label: 'Used as own itinerary', value: 12700, pct: 13 },
];

const POP = [
  { label: 'MRR', now: '$23,414', prev: '$21,800', delta: 7.4 },
  { label: 'New users', now: '4,120', prev: '3,760', delta: 9.6 },
  { label: 'Free → Pro conversion', now: '3.1%', prev: '2.8%', delta: 10.7 },
  { label: 'Churn', now: '3.2%', prev: '3.6%', delta: -11.1, invert: true },
  { label: 'AI requests', now: '48.2k', prev: '44.0k', delta: 9.5 },
  { label: 'Trips completed', now: '6,240', prev: '5,900', delta: 5.8 },
];

const Delta = ({ v, invert }) => {
  const good = invert ? v < 0 : v >= 0;
  return <span className={`inline-flex items-center gap-0.5 text-[11.5px] font-semibold ${good ? 'text-[#12B76A]' : 'text-[#EE562F]'}`}>{v >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{v >= 0 ? '+' : ''}{v}%</span>;
};

export default function Kpis() {
  const [range, setRange] = useState('30 days');

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between mb-4 gap-3 flex-wrap">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Business &amp; System KPIs</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Operations, cost &amp; funnels · <span className="text-[#94A3B8]">sample data · refreshed 2 min ago</span></p>
        </div>
        <div className="flex gap-1 bg-[#F1F5F9] p-1 rounded-xl">
          {RANGES.map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`text-[12.5px] font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${range === r ? 'bg-white text-[#0065FE] shadow-sm' : 'text-[#64748B] hover:text-[#334155]'}`}>{r}</button>
          ))}
        </div>
      </div>

      {/* Operations strip */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">Operations</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        {OPS.map((o) => (
          <div key={o.label} className="group relative bg-white border border-[#E6EAF1] rounded-xl p-3.5">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${o.color}18`, color: o.color }}><o.icon className="w-[16px] h-[16px]" /></span>
            <p className="text-[18px] font-bold text-[#0F172A] mt-2">{o.value}</p>
            <p className="text-[11.5px] text-[#64748B] flex items-center gap-1">{o.label}<Info className="w-3 h-3 text-[#CBD5E1]" /></p>
            <div className="pointer-events-none absolute z-20 left-0 top-full mt-1 w-48 bg-[#0F172A] text-white text-[11px] rounded-lg px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition leading-snug">{o.def}</div>
          </div>
        ))}
      </div>

      {/* Cost strip */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">Cost &amp; margin</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-2">
        {COSTS.map((c) => (
          <div key={c.label} className="group relative bg-white border border-[#E6EAF1] rounded-xl p-3.5">
            <p className="text-[18px] font-bold text-[#0F172A]">{c.value}</p>
            <p className="text-[11.5px] text-[#64748B] flex items-center gap-1 mt-0.5">{c.label}<Info className="w-3 h-3 text-[#CBD5E1]" /></p>
            <div className="pointer-events-none absolute z-20 left-0 top-full mt-1 w-48 bg-[#0F172A] text-white text-[11px] rounded-lg px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition leading-snug">{c.def}</div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between bg-[#E8F7EE] border border-[#BEE7CE] rounded-xl px-4 py-2.5 mb-5">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#196B47]"><Coins className="w-4 h-4" /> Estimated contribution margin (Pro)</span>
        <span className="text-[15px] font-bold text-[#12875A]">~99%</span>
      </div>

      {/* Funnels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        <Funnel title="Planning funnel" rows={PLANNING_FUNNEL} color="#0065FE" />
        <Funnel title="Community funnel" rows={COMMUNITY_FUNNEL} color="#7C3AED" />
      </div>

      {/* Period over period */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#EEF2F7] flex items-center justify-between">
          <h3 className="text-[14px] font-bold text-[#0F172A]">Period over period</h3>
          <span className="text-[11px] text-[#94A3B8]">vs previous {range.toLowerCase()}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Metric</th><th className="px-4 py-2.5">Current</th><th className="px-4 py-2.5 hidden sm:table-cell">Previous</th><th className="px-4 py-2.5">Change</th>
            </tr></thead>
            <tbody>
              {POP.map((p) => (
                <tr key={p.label} className="border-b border-[#F4F6FA] last:border-0">
                  <td className="px-4 py-3 text-[13px] font-medium text-[#334155]">{p.label}</td>
                  <td className="px-4 py-3 text-[13px] font-bold text-[#0F172A]">{p.now}</td>
                  <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden sm:table-cell">{p.prev}</td>
                  <td className="px-4 py-3"><Delta v={p.delta} invert={p.invert} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-4"><Info className="w-3.5 h-3.5" /> Timestamps are stored in UTC and shown in your timezone. Each metric carries a documented definition &amp; counting rule (hover a tile).</p>
    </div>
  );
}

function Funnel({ title, rows, color }) {
  return (
    <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">{title}</h3>
      <div className="space-y-2.5">
        {rows.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-center justify-between text-[12.5px] mb-1">
              <span className="flex items-center gap-1.5 text-[#475569]"><r.icon className="w-3.5 h-3.5" style={{ color }} />{r.label}</span>
              <span className="font-semibold text-[#334155]">{r.value.toLocaleString()} <span className="text-[#94A3B8] font-normal">· {r.pct}%</span></span>
            </div>
            <div className="h-6 rounded-lg bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-lg flex items-center" style={{ width: `${r.pct}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)`, minWidth: '8%' }} /></div>
            {i < rows.length - 1 && <p className="text-[10.5px] text-[#94A3B8] text-right mt-0.5">↓ {Math.round((rows[i + 1].value / r.value) * 100)}% continue</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
