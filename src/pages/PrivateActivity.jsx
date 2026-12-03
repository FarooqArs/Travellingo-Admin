import { useState } from 'react';
import {
  Lock,
  FileEdit,
  CalendarClock,
  Plane,
  CheckCircle2,
  Bookmark,
  MapPin,
  Search,
  Terminal,
  ShieldAlert,
  Info,
  EyeOff,
  AlertTriangle,
  Clock,
} from 'lucide-react';

/*
 * Private Activity — Privacy-Safe Support (§9) — FULL UI, sample data only.
 * Mirrors §9: aggregate counts & trends for drafts, upcoming/active/completed
 * trips, saved places and popular destinations — NOT raw private content. No
 * default viewing of bookings, confirmations, documents, live locations or
 * companions' data. Support can inspect technical metadata (job IDs, errors,
 * timestamps) without reading trip contents; exceptional access goes through the
 * consent-based support-access workflow (see Privacy Requests). Owner-only.
 * Trip statuses map to the real trips table (draft/upcoming/active/completed).
 */

const AGG = [
  { icon: FileEdit, label: 'Drafts', value: '8,420', trend: '+4%', color: '#64748B' },
  { icon: CalendarClock, label: 'Upcoming trips', value: '3,110', trend: '+9%', color: '#7C3AED' },
  { icon: Plane, label: 'Active trips', value: '312', trend: '+2%', color: '#0065FE' },
  { icon: CheckCircle2, label: 'Completed trips', value: '6,240', trend: '+6%', color: '#12B76A' },
  { icon: Bookmark, label: 'Saved places', value: '54,000', trend: '+3%', color: '#DB2777' },
  { icon: Bookmark, label: 'Saved itineraries', value: '21,400', trend: '+5%', color: '#0EA5E9' },
];

const TREND = [
  { m: 'Jul', v: 58 }, { m: 'Aug', v: 64 }, { m: 'Sep', v: 71 }, { m: 'Oct', v: 77 }, { m: 'Nov', v: 86 }, { m: 'Dec', v: 92 },
];

const POPULAR = [
  { name: 'Belgrade', count: 14200, pct: 100 },
  { name: 'Novi Sad', count: 6100, pct: 43 },
  { name: 'Niš', count: 3400, pct: 24 },
  { name: 'Zlatibor', count: 2900, pct: 20 },
  { name: 'Subotica', count: 2100, pct: 15 },
];

// Sample technical traces — metadata ONLY, never trip content.
const TRACES = {
  'job_8f21a9': { feature: 'Full Planner', status: 'failed', service: 'ai-service (mock)', error: 'upstream_timeout after 8.0s', steps: [['Request received', 'ok', '0ms'], ['Prompt assembled', 'ok', '12ms'], ['Provider call', 'failed', '8002ms'], ['Fallback → mock', 'ok', '40ms']], ts: 'Dec 03 · 10:14 UTC' },
  'job_5a0e13': { feature: 'Optimise Route', status: 'ok', service: 'valhalla', error: '—', steps: [['Request received', 'ok', '0ms'], ['Cache lookup', 'miss', '2ms'], ['Valhalla route', 'ok', '138ms'], ['Cached result', 'ok', '3ms']], ts: 'Dec 03 · 09:50 UTC' },
};

export default function PrivateActivity() {
  const [q, setQ] = useState('');
  const [trace, setTrace] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const lookup = () => {
    const key = q.trim();
    if (TRACES[key]) { setTrace({ id: key, ...TRACES[key] }); setNotFound(false); }
    else { setTrace(null); setNotFound(!!key); }
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Private Activity</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Aggregate trends &amp; technical metadata · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#B7791F] bg-[#FDF3E2] rounded-full px-3 py-1.5"><Lock className="w-3.5 h-3.5" />Owner only</span>
      </div>

      {/* Privacy banner */}
      <div className="flex items-start gap-2.5 bg-[#FFF8EC] border border-[#F7E2B6] rounded-xl px-4 py-3 mb-4">
        <EyeOff className="w-[18px] h-[18px] text-[#B7791F] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#8A6A1F] leading-snug"><span className="font-semibold">No private trip content is shown here.</span> Bookings, confirmations, documents, live locations and companions' data are never viewable by default. This page shows aggregate trends and technical metadata only — reading a specific trip requires the consent-based <span className="font-semibold">support-access workflow</span>.</p>
      </div>

      {/* Aggregate cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
        {AGG.map((a) => (
          <div key={a.label} className="bg-white border border-[#E6EAF1] rounded-xl p-3.5">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${a.color}18`, color: a.color }}><a.icon className="w-[16px] h-[16px]" /></span>
            <p className="text-[18px] font-bold text-[#0F172A] mt-2">{a.value}</p>
            <p className="text-[11.5px] text-[#64748B]">{a.label} <span className="text-[#12B76A] font-semibold">{a.trend}</span></p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Trend */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Trips created (6 months)</h3>
          <div className="flex items-end gap-2 h-36">
            {TREND.map((t) => (
              <div key={t.m} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="w-full rounded-t-lg bg-[#0065FE]/85" style={{ height: `${t.v}%` }} />
                <span className="text-[11px] text-[#94A3B8]">{t.m}</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> Counts only — no trip details.</p>
        </div>

        {/* Popular destinations */}
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
          <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Popular destinations (planned)</h3>
          <div className="space-y-2.5">
            {POPULAR.map((p) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-[72px] text-[12.5px] text-[#475569] shrink-0 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#DB2777]" />{p.name}</span>
                <div className="flex-1 h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full bg-[#DB2777]" style={{ width: `${p.pct}%` }} /></div>
                <span className="w-14 text-right text-[12px] font-semibold text-[#334155]">{p.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Technical metadata inspector */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1"><Terminal className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Trace by job / request ID</h3></div>
        <p className="text-[11.5px] text-[#94A3B8] mb-3">Inspect job status, service and errors — without reading trip contents. Try <span className="font-mono text-[#64748B]">job_8f21a9</span> or <span className="font-mono text-[#64748B]">job_5a0e13</span>.</p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && lookup()} placeholder="job_… or request ID" className="w-full border border-[#E6EAF1] rounded-lg text-[12.5px] pl-9 pr-3 py-2 outline-none focus:border-[#0065FE] font-mono" />
          </div>
          <button onClick={lookup} className="text-[12.5px] font-semibold text-white bg-[#0065FE] rounded-lg px-4 py-2 hover:bg-[#0052cc] transition cursor-pointer">Trace</button>
        </div>

        {notFound && <p className="flex items-center gap-1.5 text-[12px] text-[#EE562F] mt-3"><AlertTriangle className="w-3.5 h-3.5" /> No job found for that ID.</p>}

        {trace && (
          <div className="mt-4 rounded-xl border border-[#EEF2F7] overflow-hidden">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#EEF2F7] flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-[13px] font-bold text-[#0F172A]">{trace.feature} <span className="font-mono text-[11px] text-[#94A3B8] ml-1">{trace.id}</span></p>
                <p className="text-[11px] text-[#94A3B8]">{trace.service} · {trace.ts}</p>
              </div>
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${trace.status === 'ok' ? 'text-[#12B76A] bg-[#E8F7EE]' : 'text-[#EE562F] bg-[#FDECEC]'}`}>{trace.status === 'ok' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}{trace.status}</span>
            </div>
            <div className="p-4 space-y-2">
              {trace.steps.map(([label, st, ms], i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${st === 'failed' ? 'bg-[#EE562F]' : st === 'miss' ? 'bg-[#B7791F]' : 'bg-[#12B76A]'}`} />
                  <span className="text-[12.5px] text-[#334155] flex-1">{label}</span>
                  <span className={`text-[11px] font-semibold ${st === 'failed' ? 'text-[#EE562F]' : 'text-[#94A3B8]'}`}>{st}</span>
                  <span className="text-[11px] font-mono text-[#94A3B8] w-16 text-right">{ms}</span>
                </div>
              ))}
              {trace.error !== '—' && <div className="mt-2 flex items-start gap-2 bg-[#FDECEC] rounded-lg px-3 py-2"><AlertTriangle className="w-4 h-4 text-[#EE562F] shrink-0 mt-0.5" /><p className="text-[12px] font-mono text-[#B23A20]">{trace.error}</p></div>}
            </div>
          </div>
        )}

        <p className="flex items-start gap-1.5 text-[11px] text-[#94A3B8] mt-3 leading-snug"><ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px text-[#B7791F]" /> Technical metadata only (job IDs, errors, timestamps). Trip contents, booking references and locations are never returned here.</p>
      </div>
    </div>
  );
}
