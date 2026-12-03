import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flag,
  LifeBuoy,
  FileLock2,
  CreditCard,
  Sparkles,
  BadgeCheck,
  Activity,
  Map as MapIcon,
  ChevronRight,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from 'lucide-react';

/*
 * Needs Attention (§4 attention queue) — FULL UI, sample data only (no backend).
 * A cross-cutting triage center that aggregates actionable items from every
 * domain already built — moderation, support SLAs, overdue privacy requests,
 * failed payments, low-quality AI, data-quality, health alerts, public-itinerary
 * reports — each with a severity, an age/SLA and a deep link into its page.
 * Items reference the same sample records those pages show.
 */

const SEV = {
  critical: { label: 'Critical', cls: 'text-[#EE562F] bg-[#FDECEC]', dot: '#EE562F', rank: 0 },
  high: { label: 'High', cls: 'text-[#B7791F] bg-[#FDF3E2]', dot: '#B7791F', rank: 1 },
  medium: { label: 'Medium', cls: 'text-[#0065FE] bg-[#EAF2FF]', dot: '#0065FE', rank: 2 },
};

const ITEMS = [
  { id: 1, icon: FileLock2, cat: 'Privacy', sev: 'critical', title: 'Erasure request overdue', ctx: 'PR-1028 · @old_acct · 2 days past 30-day SLA', age: 'overdue 2d', to: '/privacy' },
  { id: 2, icon: CreditCard, cat: 'Billing', sev: 'critical', title: 'Subscription past due', ctx: 'SUB-5a40 · @stefan.r · dunning retrying', age: '3 days', to: '/subscriptions' },
  { id: 3, icon: Flag, cat: 'Moderation', sev: 'high', title: 'Reported itinerary awaiting review', ctx: '“Danube in a day” · repeat-offender author', age: 'SLA 6h left', to: '/moderation' },
  { id: 4, icon: LifeBuoy, cat: 'Support', sev: 'high', title: 'Ticket breaching response SLA', ctx: 'TK-812 · refund dispute · unassigned', age: 'SLA 1h left', to: '/support' },
  { id: 5, icon: Sparkles, cat: 'AI Quality', sev: 'high', title: 'Low-quality AI outputs to review', ctx: '4 flagged generations · confirm vs automated', age: 'today', to: '/ai' },
  { id: 6, icon: FileLock2, cat: 'Privacy', sev: 'high', title: 'Consent-withdrawal due soon', ctx: 'PR-1031 · @luka.p · 3 days left', age: 'in 3d', to: '/privacy' },
  { id: 7, icon: BadgeCheck, cat: 'Data Quality', sev: 'medium', title: 'POI data-quality items queued', ctx: 'Duplicate coords & invalid coordinates · Belgrade', age: '2 days', to: '/poi-quality' },
  { id: 8, icon: Flag, cat: 'Moderation', sev: 'medium', title: 'Review flagged as spam', ctx: 'review #8821 on Kalemegdan', age: '1 day', to: '/moderation' },
  { id: 9, icon: Activity, cat: 'System', sev: 'medium', title: 'Overpass mirror degraded earlier', ctx: 'Auto-failed over to secondary · 0 user impact', age: 'resolved', to: '/health', resolved: true },
];

const CAT_ICON_BG = {
  Privacy: '#EE562F', Billing: '#12B76A', Moderation: '#7C3AED', Support: '#0065FE',
  'AI Quality': '#DB2777', 'Data Quality': '#0EA5E9', System: '#64748B',
};

export default function Attention() {
  const navigate = useNavigate();
  const [sev, setSev] = useState('all');

  const counts = {
    critical: ITEMS.filter((i) => i.sev === 'critical' && !i.resolved).length,
    high: ITEMS.filter((i) => i.sev === 'high' && !i.resolved).length,
    medium: ITEMS.filter((i) => i.sev === 'medium' && !i.resolved).length,
  };
  const rows = ITEMS
    .filter((i) => sev === 'all' || i.sev === sev)
    .sort((a, b) => SEV[a.sev].rank - SEV[b.sev].rank);

  return (
    <div className="px-6 py-6 max-w-[1100px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Needs Attention</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Everything waiting on staff action · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Severity summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {['critical', 'high', 'medium'].map((s) => (
          <button key={s} onClick={() => setSev(sev === s ? 'all' : s)} className={`text-left bg-white border rounded-2xl p-4 transition cursor-pointer ${sev === s ? 'border-[#0065FE] shadow-[0_8px_24px_-14px_rgba(0,101,254,0.4)]' : 'border-[#E6EAF1] hover:border-[#C9DBFF]'}`}>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: SEV[s].dot }} /><span className="text-[12.5px] font-semibold text-[#64748B]">{SEV[s].label}</span></div>
            <p className="text-[26px] font-bold text-[#0F172A] mt-1">{counts[s]}</p>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-[14px] font-bold text-[#0F172A]">Attention queue {sev !== 'all' && <span className="text-[#94A3B8] font-medium">· {SEV[sev].label}</span>}</h3>
        {sev !== 'all' && <button onClick={() => setSev('all')} className="text-[12px] font-semibold text-[#0065FE] hover:underline cursor-pointer">Show all</button>}
      </div>

      {/* Queue */}
      <div className="space-y-2.5">
        {rows.map((i) => (
          <div key={i.id} onClick={() => navigate(i.to)} className="group bg-white border border-[#E6EAF1] rounded-2xl px-4 py-3.5 flex items-center gap-3.5 hover:border-[#0065FE] hover:shadow-[0_8px_24px_-16px_rgba(0,101,254,0.35)] cursor-pointer transition">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${CAT_ICON_BG[i.cat]}18`, color: CAT_ICON_BG[i.cat] }}><i.icon className="w-5 h-5" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-[13.5px] font-semibold text-[#0F172A]">{i.title}</p>
                {i.resolved
                  ? <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#12B76A] bg-[#E8F7EE] rounded-md px-2 py-0.5"><CheckCircle2 className="w-3 h-3" />resolved</span>
                  : <span className={`inline-flex items-center gap-1 text-[11px] font-semibold rounded-md px-2 py-0.5 ${SEV[i.sev].cls}`}>{i.sev === 'critical' && <AlertTriangle className="w-3 h-3" />}{SEV[i.sev].label}</span>}
                <span className="text-[11px] font-semibold text-[#94A3B8]">{i.cat}</span>
              </div>
              <p className="text-[12px] text-[#64748B] truncate mt-0.5">{i.ctx}</p>
            </div>
            <span className={`inline-flex items-center gap-1 text-[12px] font-semibold shrink-0 ${i.age.startsWith('overdue') || i.age.includes('left') ? 'text-[#EE562F]' : 'text-[#64748B]'}`}><Clock className="w-3.5 h-3.5" />{i.age}</span>
            <ChevronRight className="w-4 h-4 text-[#CBD5E1] group-hover:text-[#0065FE] transition shrink-0" />
          </div>
        ))}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-4"><AlertTriangle className="w-3.5 h-3.5" /> Items are ranked by severity and SLA. Each opens the relevant page to act — queues are never auto-actioned.</p>
    </div>
  );
}
