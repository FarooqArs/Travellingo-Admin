import { useState } from 'react';
import {
  Users,
  UserPlus,
  CreditCard,
  DollarSign,
  Map,
  Sparkles,
  Star,
  Flag,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Info,
  Activity,
  Timer,
  ServerCrash,
  Gauge,
  Route as RouteIcon,
  ListChecks,
  ArrowRight,
  Globe,
} from 'lucide-react';

/*
 * Dashboard · Overview — FULL UI, placeholder data only (no backend wired).
 * Every number here is static sample data to design the layout; real metrics
 * come from /admin/metrics, /operations and /costs when we wire them up.
 */

const RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'custom', label: 'Custom' },
];

// ---- tiny presentational helpers -------------------------------------------
const Delta = ({ value }) => {
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11.5px] font-semibold ${
        up ? 'text-[#12B76A]' : 'text-[#EE562F]'
      }`}
    >
      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {up ? '+' : ''}
      {value}%
    </span>
  );
};

// Tiny sparkline from an array of numbers.
const Spark = ({ data, color = '#0065FE' }) => {
  const w = 72;
  const h = 26;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / span) * h}`)
    .join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Hint = ({ text }) => (
  <span className="group relative inline-flex">
    <Info className="w-3.5 h-3.5 text-[#CBD5E1] hover:text-[#94A3B8] cursor-help" />
    <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 w-[190px] rounded-lg bg-[#0F172A] text-white text-[11px] leading-snug px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition z-20 text-center">
      {text}
    </span>
  </span>
);

const Card = ({ className = '', children }) => (
  <div className={`bg-white border border-[#E6EAF1] rounded-2xl ${className}`}>{children}</div>
);

const SectionTitle = ({ children, right }) => (
  <div className="flex items-center justify-between mb-3.5">
    <h3 className="text-[15px] font-bold text-[#0F172A]">{children}</h3>
    {right}
  </div>
);

const PlaceholderTag = () => (
  <span className="text-[10px] font-bold uppercase tracking-wide text-[#94A3B8] bg-[#F1F5F9] rounded px-1.5 py-0.5">
    Sample data
  </span>
);

// ---- mock data --------------------------------------------------------------
const KPIS = [
  { icon: Users, label: 'Total Users', value: '48,230', delta: 4.2, hint: 'All registered accounts.', spark: [30, 32, 33, 36, 38, 41, 44, 48], color: '#0065FE' },
  { icon: UserPlus, label: 'New Users (30d)', value: '3,910', delta: 8.1, hint: 'Accounts created in the last 30 days.', spark: [20, 24, 22, 28, 30, 34, 33, 39], color: '#7C3AED' },
  { icon: CreditCard, label: 'Active Subscriptions', value: '2,145', delta: 2.7, hint: 'Trialing + active + past-due.', spark: [18, 19, 19, 20, 20, 21, 21, 21], color: '#12B76A' },
  { icon: DollarSign, label: 'MRR', value: '$18.4k', delta: 5.9, hint: 'Monthly recurring revenue.', spark: [12, 13, 14, 15, 15, 16, 17, 18], color: '#F5AB00' },
  { icon: Map, label: 'Trips Created', value: '96,540', delta: 3.3, hint: 'Total trips (12% public).', spark: [60, 64, 68, 72, 78, 84, 90, 96], color: '#0EA5E9' },
  { icon: Sparkles, label: 'AI Requests (30d)', value: '41,820', delta: 11.4, hint: 'Itinerary generations via the AI service.', spark: [22, 26, 28, 30, 33, 36, 39, 42], color: '#DB2777' },
  { icon: Star, label: 'Reviews', value: '12,760', delta: 1.8, hint: 'User reviews across places.', spark: [9, 10, 10, 11, 11, 12, 12, 13], color: '#F59E0B' },
  { icon: Flag, label: 'Open Reports', value: '37', delta: -14.0, hint: 'Unresolved moderation reports.', spark: [52, 48, 46, 44, 41, 40, 39, 37], color: '#EE562F' },
];

const OPS = [
  { icon: Activity, label: 'API availability', value: '99.98%', tone: 'ok' },
  { icon: ServerCrash, label: '5xx error rate', value: '0.04%', tone: 'ok' },
  { icon: Timer, label: 'p95 latency', value: '182 ms', tone: 'ok' },
  { icon: Sparkles, label: 'AI success rate', value: '99.1%', tone: 'ok' },
  { icon: RouteIcon, label: 'Routing success', value: '98.7%', tone: 'warn' },
  { icon: ListChecks, label: 'Queue backlog', value: '12', tone: 'ok' },
];
const toneClass = {
  ok: 'text-[#12B76A] bg-[#E8F7EE]',
  warn: 'text-[#B7791F] bg-[#FEF6E7]',
  bad: 'text-[#B42318] bg-[#FEECEC]',
};

const COST = {
  total: '$1,284',
  perUser: '$0.11',
  margin: '82%',
  components: [
    { label: 'AI spend', value: 420, color: '#DB2777' },
    { label: 'Maps & search', value: 320, color: '#0065FE' },
    { label: 'Place cards', value: 190, color: '#0EA5E9' },
    { label: 'Routing', value: 254, color: '#12B76A' },
    { label: 'Integrations', value: 100, color: '#F5AB00' },
  ],
};

const FUNNEL = [
  { label: 'Itinerary started', value: 100 },
  { label: 'AI plan generated', value: 72 },
  { label: 'Itinerary saved', value: 54 },
  { label: 'Trip started', value: 38 },
  { label: 'Completed', value: 21 },
];

const GEO = [
  { country: 'United States', pct: 28 },
  { country: 'Serbia', pct: 17 },
  { country: 'Pakistan', pct: 12 },
  { country: 'India', pct: 9 },
  { country: 'United Kingdom', pct: 7 },
  { country: 'Germany', pct: 6 },
];

const ATTENTION = [
  { label: 'Reported content awaiting review', count: 37, tone: 'bad', to: 'Moderation' },
  { label: 'Flagged reviews', count: 9, tone: 'warn', to: 'Moderation' },
  { label: 'Failed AI jobs (24h)', count: 4, tone: 'warn', to: 'AI Management' },
  { label: 'Provider sync errors', count: 1, tone: 'bad', to: 'Provider Sync' },
];

const GROWTH = [12, 14, 13, 16, 18, 17, 20, 22, 21, 24, 26, 25, 28, 30, 29, 33, 35, 34, 38, 41, 44, 43, 47, 49, 48, 52, 55, 54, 58, 62];
const DMW = [
  { label: 'DAU', value: '6,420' },
  { label: 'WAU', value: '19,880' },
  { label: 'MAU', value: '34,110' },
];

// ---- chart components -------------------------------------------------------
function AreaChart({ data, color = '#0065FE' }) {
  const w = 520;
  const h = 150;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => [i * step, h - ((v - min) / span) * (h - 16) - 8]);
  const line = pts.map((p) => p.join(',')).join(' ');
  const area = `0,${h} ${line} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[150px]">
      <defs>
        <linearGradient id="ov-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#ov-area)" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Donut({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 140 140" className="w-[140px] h-[140px]">
      <g transform="translate(70,70) rotate(-90)">
        <circle r={r} fill="none" stroke="#EEF2F7" strokeWidth="16" />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = `${frac * c} ${c - frac * c}`;
          const el = (
            <circle
              key={i}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={dash}
              strokeDashoffset={-offset * c}
            />
          );
          offset += frac;
          return el;
        })}
      </g>
      <text x="70" y="66" textAnchor="middle" className="fill-[#0F172A]" style={{ fontSize: 18, fontWeight: 700 }}>
        {COST.total}
      </text>
      <text x="70" y="84" textAnchor="middle" className="fill-[#94A3B8]" style={{ fontSize: 10 }}>
        est. / mo
      </text>
    </svg>
  );
}

// ---- page -------------------------------------------------------------------
export default function Overview() {
  const [range, setRange] = useState('30d');

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      {/* Header: date range + freshness */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Overview</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Business &amp; system health at a glance ·{' '}
            <span className="text-[#94A3B8]">Last updated 2 min ago</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-[#E6EAF1] rounded-xl p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`text-[12.5px] font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  range === r.key ? 'bg-[#EAF2FF] text-[#0065FE]' : 'text-[#64748B] hover:bg-[#F4F6FA]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-[#E6EAF1] text-[#475569] hover:bg-[#F4F6FA] transition cursor-pointer">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Headline KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        {KPIS.map((k) => (
          <button
            key={k.label}
            className="text-left bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:shadow-[0_12px_28px_-14px_rgba(2,17,51,0.25)] hover:-translate-y-0.5 transition cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${k.color}15`, color: k.color }}
              >
                <k.icon className="w-[18px] h-[18px]" />
              </span>
              <Spark data={k.spark} color={k.color} />
            </div>
            <div className="flex items-center gap-1 mt-3 text-[12.5px] text-[#64748B]">
              {k.label} <Hint text={k.hint} />
            </div>
            <div className="flex items-end justify-between mt-0.5">
              <span className="text-[24px] font-bold text-[#0F172A] leading-none">{k.value}</span>
              <Delta value={k.delta} />
            </div>
          </button>
        ))}
      </div>

      {/* Operations strip */}
      <Card className="mt-5 p-4">
        <SectionTitle right={<span className="text-[11.5px] text-[#94A3B8]">Live · last 15 min</span>}>
          <span className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#0065FE]" /> Operations
          </span>
        </SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {OPS.map((o) => (
            <div key={o.label} className="rounded-xl border border-[#EEF2F7] p-3">
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${toneClass[o.tone]}`}>
                <o.icon className="w-4 h-4" />
              </span>
              <p className="text-[12px] text-[#64748B] mt-2">{o.label}</p>
              <p className="text-[17px] font-bold text-[#0F172A]">{o.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Growth + Cost */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-5">
        <Card className="lg:col-span-2 p-4">
          <SectionTitle right={<PlaceholderTag />}>Registrations · last 30 days</SectionTitle>
          <AreaChart data={GROWTH} />
          <div className="grid grid-cols-3 gap-3 mt-3">
            {DMW.map((d) => (
              <div key={d.label} className="rounded-xl bg-[#F6F8FC] p-3 text-center">
                <p className="text-[11.5px] text-[#64748B]">{d.label}</p>
                <p className="text-[18px] font-bold text-[#0F172A]">{d.value}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <SectionTitle right={<PlaceholderTag />}>Cost (modeled)</SectionTitle>
          <div className="flex items-center gap-3">
            <Donut segments={COST.components} />
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#64748B]">Per active user</span>
                <span className="font-bold text-[#0F172A]">{COST.perUser}</span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#64748B]">Est. margin</span>
                <span className="font-bold text-[#12B76A]">{COST.margin}</span>
              </div>
              <div className="border-t border-[#F0F2F6] my-1.5" />
              {COST.components.map((c) => (
                <div key={c.label} className="flex items-center gap-2 text-[11.5px]">
                  <span className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-[#64748B] flex-1">{c.label}</span>
                  <span className="font-semibold text-[#334155]">${c.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Funnel + Needs attention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card className="p-4">
          <SectionTitle right={<PlaceholderTag />}>Planning funnel</SectionTitle>
          <div className="space-y-2.5">
            {FUNNEL.map((f, i) => (
              <div key={f.label} className="flex items-center gap-3">
                <span className="w-[130px] text-[12.5px] text-[#475569] shrink-0">{f.label}</span>
                <div className="flex-1 h-7 rounded-lg bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-lg flex items-center px-2 text-[11px] font-bold text-white"
                    style={{
                      width: `${f.value}%`,
                      background: `linear-gradient(90deg,#0065FE,#3C8CFF)`,
                      opacity: 1 - i * 0.12,
                    }}
                  >
                    {f.value}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <SectionTitle
            right={<span className="text-[11.5px] font-semibold text-[#EE562F] bg-[#FDECEC] rounded-full px-2 py-0.5">4 items</span>}
          >
            Needs attention
          </SectionTitle>
          <div className="space-y-2">
            {ATTENTION.map((a) => (
              <button
                key={a.label}
                className="w-full flex items-center gap-3 rounded-xl border border-[#EEF2F7] px-3 py-2.5 hover:bg-[#F4F6FA] transition cursor-pointer text-left"
              >
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[14px] ${toneClass[a.tone]}`}>
                  {a.count}
                </span>
                <span className="flex-1 text-[13px] text-[#334155]">{a.label}</span>
                <span className="flex items-center gap-1 text-[12px] font-semibold text-[#0065FE]">
                  {a.to} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Geographic breakdown */}
      <Card className="p-4 mt-4">
        <SectionTitle right={<PlaceholderTag />}>
          <span className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#0065FE]" /> Users by country
          </span>
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
          {GEO.map((g) => (
            <div key={g.country} className="flex items-center gap-3">
              <span className="w-[130px] text-[12.5px] text-[#475569] shrink-0 truncate">{g.country}</span>
              <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full rounded-full bg-[#0065FE]" style={{ width: `${g.pct * 3}%` }} />
              </div>
              <span className="w-9 text-right text-[12px] font-semibold text-[#334155]">{g.pct}%</span>
            </div>
          ))}
        </div>
      </Card>

      <p className="text-center text-[11.5px] text-[#94A3B8] mt-5">
        Figures on this page are sample data for layout — live metrics are wired separately.
      </p>
    </div>
  );
}
