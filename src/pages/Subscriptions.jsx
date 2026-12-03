import { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users2,
  Repeat,
  AlertTriangle,
  Receipt,
  CreditCard,
  Webhook,
  RotateCcw,
  CalendarPlus,
  XCircle,
  ShieldAlert,
  Info,
  Download,
  X,
  Check,
  Apple,
  Play,
  Tag,
} from 'lucide-react';

/*
 * Subscriptions, Pricing & Earnings (§12) — FULL UI, sample data only (no backend).
 * Mirrors §12: plans (create/retire, monthly/yearly, trials, promo codes,
 * entitlements), subscriber list with cancel/refund/extend, MRR/ARR/ARPU/churn,
 * failed payments, export; gross-vs-net with platform/payment fees + taxes;
 * webhook status, reconciliation errors, refunds/chargebacks, state transitions;
 * versioned pricing / grandfathered plans; provider-agnostic (mock + App Store /
 * Google Play aware). Refunds, extensions and price edits require a reason.
 * Plan codes, prices and entitlements match the backend billing seed exactly.
 */

const money = (n) => '$' + n.toLocaleString('en-US');

const KPIS = [
  { icon: DollarSign, label: 'MRR', value: '$23,414', delta: 7.4, color: '#12B76A' },
  { icon: TrendingUp, label: 'ARR', value: '$280,968', delta: 9.1, color: '#0065FE' },
  { icon: Users2, label: 'ARPU (paying)', value: '$9.56', delta: 1.2, color: '#7C3AED' },
  { icon: Repeat, label: 'Churn (30d)', value: '3.2%', delta: -0.4, color: '#EE562F', invert: true },
  { icon: Users2, label: 'Paying subs', value: '2,450', delta: 6.0, color: '#0EA5E9' },
  { icon: AlertTriangle, label: 'Failed payments', value: '14', delta: -11, color: '#B7791F', invert: true },
];

const PLANS = [
  { code: 'free', name: 'Free', price: 0, interval: null, trial: 0, subs: 24100, status: 'active', version: 'v1', ent: { max_trips: '3', ai_itineraries_per_month: '5', offline_maps: 'No', collaborators_per_trip: '1' } },
  { code: 'pro_monthly', name: 'Pro (Monthly)', price: 999, interval: 'month', trial: 7, subs: 1840, status: 'active', version: 'v3', ent: { max_trips: 'Unlimited', ai_itineraries_per_month: 'Unlimited', offline_maps: 'Yes', collaborators_per_trip: '10' } },
  { code: 'pro_yearly', name: 'Pro (Yearly)', price: 9900, interval: 'year', trial: 7, subs: 610, status: 'active', version: 'v3', ent: { max_trips: 'Unlimited', ai_itineraries_per_month: 'Unlimited', offline_maps: 'Yes', collaborators_per_trip: '10' } },
  { code: 'pro_monthly_legacy', name: 'Pro (Legacy $7.99)', price: 799, interval: 'month', trial: 0, subs: 320, status: 'grandfathered', version: 'v1', ent: { max_trips: 'Unlimited', ai_itineraries_per_month: 'Unlimited', offline_maps: 'Yes', collaborators_per_trip: '5' } },
];

const GROSS = 23414;
const NET_LINES = [
  { label: 'Gross revenue', value: 23414, color: '#0F172A', strong: true },
  { label: 'Payment processing fees', value: -702, color: '#EE562F' },
  { label: 'App Store / Play fees', value: -1870, color: '#EE562F' },
  { label: 'Taxes (VAT/GST)', value: -1200, color: '#B7791F' },
  { label: 'Net receipts', value: 19642, color: '#12B76A', strong: true },
];

const SUBS = [
  { id: 'SUB-9f21', user: 'maja.k', plan: 'Pro (Monthly)', status: 'active', provider: 'mock', started: 'Aug 14', renews: 'Dec 14', amt: '$9.99' },
  { id: 'SUB-7c08', user: 'luka.p', plan: 'Pro (Yearly)', status: 'active', provider: 'app_store', started: 'Jan 03', renews: 'Jan 03 ’27', amt: '$99.00' },
  { id: 'SUB-6b55', user: 'ivana.d', plan: 'Pro (Monthly)', status: 'trialing', provider: 'mock', started: 'Nov 29', renews: 'Dec 06', amt: '$0.00' },
  { id: 'SUB-5a40', user: 'stefan.r', plan: 'Pro (Monthly)', status: 'past_due', provider: 'play', started: 'Jul 22', renews: 'Dec 01', amt: '$9.99' },
  { id: 'SUB-4312', user: 'nina.v', plan: 'Pro (Yearly)', status: 'canceled', provider: 'mock', started: 'Mar 11', renews: '—', amt: '$99.00' },
  { id: 'SUB-3188', user: 'marko.t', plan: 'Pro (Legacy $7.99)', status: 'active', provider: 'mock', started: '2025', renews: 'Dec 20', amt: '$7.99' },
];

const STATUS = {
  trialing: 'text-[#0065FE] bg-[#EAF2FF]',
  active: 'text-[#12B76A] bg-[#E8F7EE]',
  past_due: 'text-[#B7791F] bg-[#FDF3E2]',
  canceled: 'text-[#64748B] bg-[#F1F5F9]',
  expired: 'text-[#EE562F] bg-[#FDECEC]',
  grandfathered: 'text-[#7C3AED] bg-[#F3EEFE]',
};
const PROVIDER = { mock: 'Mock', app_store: 'App Store', play: 'Google Play' };

const PAY_HEALTH = [
  { icon: Webhook, label: 'Webhook status', value: 'Healthy', ok: true, sub: 'last event 2m ago' },
  { icon: Receipt, label: 'Reconciliation errors', value: '0', ok: true, sub: 'last 24h' },
  { icon: RotateCcw, label: 'Refunds / chargebacks', value: '3 / 1', ok: false, sub: 'this month' },
  { icon: CreditCard, label: 'Dunning (past due)', value: '6', ok: false, sub: 'retrying' },
];

const Delta = ({ v, invert }) => {
  const good = invert ? v < 0 : v >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11.5px] font-semibold ${good ? 'text-[#12B76A]' : 'text-[#EE562F]'}`}>
      {v >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{v >= 0 ? '+' : ''}{v}%
    </span>
  );
};

const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Subscriptions() {
  const [tab, setTab] = useState('subscribers');
  const [fStatus, setFStatus] = useState('all');
  const [plan, setPlan] = useState(null);
  const [sub, setSub] = useState(null);

  const rows = SUBS.filter((s) => fStatus === 'all' || s.status === fStatus);

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Subscriptions &amp; Earnings</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Plans, subscribers &amp; revenue · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <button className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg px-3 py-2 hover:bg-[#F8FAFF] transition cursor-pointer"><Download className="w-4 h-4" /> Export</button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        {KPIS.map((k) => (
          <div key={k.label} className="bg-white border border-[#E6EAF1] rounded-xl p-3.5">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${k.color}18`, color: k.color }}><k.icon className="w-[16px] h-[16px]" /></span>
            <p className="text-[19px] font-bold text-[#0F172A] mt-2">{k.value}</p>
            <div className="flex items-center justify-between"><p className="text-[11.5px] text-[#64748B]">{k.label}</p><Delta v={k.delta} invert={k.invert} /></div>
          </div>
        ))}
      </div>

      {/* Revenue breakdown gross -> net */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-1"><Receipt className="w-[18px] h-[18px] text-[#0065FE]" /><h3 className="text-[14px] font-bold text-[#0F172A]">Gross → net receipts (this month)</h3></div>
        <p className="text-[11.5px] text-[#94A3B8] mb-3.5">Platform, payment fees and taxes tracked separately from gross revenue.</p>
        <div className="space-y-1.5">
          {NET_LINES.map((l) => (
            <div key={l.label} className={`flex items-center justify-between px-3 py-2 rounded-lg ${l.strong ? 'bg-[#F6F8FC]' : ''}`}>
              <span className={`text-[13px] ${l.strong ? 'font-bold text-[#0F172A]' : 'text-[#475569]'}`}>{l.label}</span>
              <span className={`text-[13.5px] font-semibold tabular-nums`} style={{ color: l.color }}>{l.value < 0 ? '−' + money(-l.value) : money(l.value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-3 bg-[#F1F5F9] p-1 rounded-xl w-fit">
        {[['subscribers', 'Subscribers'], ['plans', 'Plans & Pricing'], ['payments', 'Payment Health']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`text-[13px] font-semibold px-4 py-1.5 rounded-lg transition cursor-pointer ${tab === v ? 'bg-white text-[#0065FE] shadow-sm' : 'text-[#64748B] hover:text-[#334155]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'subscribers' && (
        <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EEF2F7] flex items-center gap-2">
            <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} className="appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-1.5 outline-none cursor-pointer">
              <option value="all">All statuses</option><option value="active">Active</option><option value="trialing">Trialing</option><option value="past_due">Past due</option><option value="canceled">Canceled</option>
            </select>
            <span className="text-[12px] text-[#94A3B8]">{rows.length} subscribers</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-2.5">Subscription</th><th className="px-4 py-2.5 hidden sm:table-cell">Plan</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5 hidden md:table-cell">Provider</th><th className="px-4 py-2.5 hidden lg:table-cell">Renews</th><th className="px-4 py-2.5">Amount</th>
              </tr></thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} onClick={() => setSub(s)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                    <td className="px-4 py-3"><p className="font-semibold text-[#334155] text-[13px]">{s.id}</p><p className="text-[11px] text-[#94A3B8]">@{s.user}</p></td>
                    <td className="px-4 py-3 text-[13px] text-[#334155] hidden sm:table-cell">{s.plan}</td>
                    <td className="px-4 py-3"><Badge cls={STATUS[s.status]}>{s.status.replace('_', ' ')}</Badge></td>
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden md:table-cell">{PROVIDER[s.provider]}</td>
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden lg:table-cell">{s.renews}</td>
                    <td className="px-4 py-3 text-[13px] font-semibold text-[#334155]">{s.amt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {PLANS.map((p) => (
            <div key={p.code} onClick={() => setPlan(p)} className="bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:border-[#0065FE] hover:shadow-[0_8px_24px_-12px_rgba(0,101,254,0.3)] cursor-pointer transition">
              <div className="flex items-center justify-between">
                <Badge cls={STATUS[p.status]}>{p.status === 'grandfathered' ? 'grandfathered' : 'active'}</Badge>
                <span className="text-[10.5px] font-semibold text-[#94A3B8]">{p.version}</span>
              </div>
              <p className="text-[15px] font-bold text-[#0F172A] mt-2.5">{p.name}</p>
              <p className="text-[22px] font-bold text-[#0065FE] mt-1">{p.price === 0 ? 'Free' : money(p.price / 100)}<span className="text-[12px] font-medium text-[#94A3B8]">{p.interval ? `/${p.interval}` : ''}</span></p>
              <p className="text-[11.5px] text-[#64748B] mt-1 font-mono">{p.code}</p>
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-[#F1F5F9] text-[12px]">
                <span className="text-[#334155] font-semibold">{p.subs.toLocaleString()}</span><span className="text-[#94A3B8]">subscribers</span>
                {p.trial > 0 && <span className="ml-auto text-[#7C3AED] font-semibold">{p.trial}-day trial</span>}
              </div>
            </div>
          ))}
          <div className="bg-[#F8FAFF] border border-dashed border-[#C9DBFF] rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#F0F6FF] transition">
            <Tag className="w-6 h-6 text-[#0065FE]" /><p className="text-[13px] font-semibold text-[#0065FE] mt-2">New plan / promo code</p><p className="text-[11px] text-[#94A3B8] mt-0.5">Versioned, won't alter grandfathered plans</p>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PAY_HEALTH.map((h) => (
            <div key={h.label} className="bg-white border border-[#E6EAF1] rounded-2xl p-4">
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${h.ok ? 'bg-[#E8F7EE] text-[#12B76A]' : 'bg-[#FDF3E2] text-[#B7791F]'}`}><h.icon className="w-[18px] h-[18px]" /></span>
              <p className="text-[20px] font-bold text-[#0F172A] mt-2.5">{h.value}</p>
              <p className="text-[12.5px] text-[#334155] font-medium">{h.label}</p>
              <p className="text-[11px] text-[#94A3B8] mt-0.5">{h.sub}</p>
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-4 bg-white border border-[#E6EAF1] rounded-2xl p-4">
            <h3 className="text-[13.5px] font-bold text-[#0F172A] mb-2.5">Billing providers</h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#334155] bg-[#F1F5F9] rounded-lg px-3 py-1.5"><CreditCard className="w-4 h-4 text-[#0065FE]" /> Mock (active)</span>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#64748B] bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-lg px-3 py-1.5"><Apple className="w-4 h-4" /> App Store — ready</span>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#64748B] bg-[#F8FAFC] border border-dashed border-[#E6EAF1] rounded-lg px-3 py-1.5"><Play className="w-4 h-4" /> Google Play — ready</span>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> Provider-agnostic: payments aren't assumed to be Stripe. Mobile store billing supported when enabled.</p>
          </div>
        </div>
      )}

      <PlanDrawer plan={plan} onClose={() => setPlan(null)} />
      <SubDrawer sub={sub} onClose={() => setSub(null)} />
    </div>
  );
}

function PlanDrawer({ plan, onClose }) {
  if (!plan) return null;
  const labels = { max_trips: 'Max trips', ai_itineraries_per_month: 'AI itineraries / month', offline_maps: 'Offline maps', collaborators_per_trip: 'Collaborators / trip' };
  return (
    <Drawer onClose={onClose} title={plan.name} subtitle={<span className="font-mono text-[12px]">{plan.code} · {plan.version}</span>}>
      <div className="p-5 space-y-5">
        <div className="rounded-xl bg-[#F6F8FC] p-4 flex items-end justify-between">
          <div><p className="text-[11px] text-[#94A3B8]">Price</p><p className="text-[22px] font-bold text-[#0065FE]">{plan.price === 0 ? 'Free' : money(plan.price / 100)}<span className="text-[12px] text-[#94A3B8]">{plan.interval ? `/${plan.interval}` : ''}</span></p></div>
          <div className="text-right"><p className="text-[11px] text-[#94A3B8]">Subscribers</p><p className="text-[18px] font-bold text-[#0F172A]">{plan.subs.toLocaleString()}</p></div>
        </div>
        <Section title="Entitlements">
          {Object.entries(plan.ent).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between text-[13px] py-1.5 border-b border-[#F4F6FA] last:border-0"><span className="text-[#475569]">{labels[k]}</span><span className="font-semibold text-[#334155]">{v}</span></div>
          ))}
        </Section>
        <Section title="Pricing versioning">
          <p className="text-[12.5px] text-[#64748B] leading-snug">Edits create a new price version. Existing subscribers stay on their current version — grandfathered plans are never altered retroactively.</p>
        </Section>
        <div className="flex gap-2">
          <ActionBtn primary><Tag className="w-4 h-4" /> Edit price (new version)</ActionBtn>
          <ActionBtn><XCircle className="w-4 h-4" /> Retire plan</ActionBtn>
        </div>
        <ReasonNote text="Price edits and retirement require a reason, role check and are audited." />
      </div>
    </Drawer>
  );
}

function SubDrawer({ sub, onClose }) {
  const [reason, setReason] = useState('');
  if (!sub) return null;
  const TIMELINE = [
    { d: sub.started, e: 'Subscription created', c: '#0065FE' },
    { d: 'trial', e: '7-day trial started', c: '#7C3AED', show: sub.status === 'trialing' },
    { d: 'renewal', e: 'Renewed successfully', c: '#12B76A', show: sub.status === 'active' },
    { d: 'retry', e: 'Payment failed — dunning retry', c: '#B7791F', show: sub.status === 'past_due' },
    { d: sub.renews, e: 'Canceled by user', c: '#64748B', show: sub.status === 'canceled' },
  ].filter((x) => x.show !== false);
  return (
    <Drawer onClose={onClose} title={sub.id} subtitle={<>@{sub.user} · {sub.plan}</>}>
      <div className="p-5 space-y-5">
        <div className="grid grid-cols-3 gap-2">
          {[['Status', sub.status.replace('_', ' ')], ['Provider', PROVIDER[sub.provider]], ['Amount', sub.amt]].map(([l, v]) => (
            <div key={l} className="rounded-xl bg-[#F6F8FC] p-2.5 text-center"><p className="text-[13.5px] font-bold text-[#0F172A] capitalize">{v}</p><p className="text-[10.5px] text-[#94A3B8]">{l}</p></div>
          ))}
        </div>
        <Section title="State transitions">
          <div className="space-y-2.5">
            {TIMELINE.map((t, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: t.c }} />
                <div><p className="text-[12.5px] text-[#334155]">{t.e}</p><p className="text-[11px] text-[#94A3B8]">{t.d}</p></div>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Actions (reason required)">
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for this action…" className="w-full border border-[#E6EAF1] rounded-lg text-[12.5px] px-3 py-2 outline-none focus:border-[#0065FE]" />
          <div className="grid grid-cols-2 gap-2">
            <ActionBtn disabled={!reason}><RotateCcw className="w-4 h-4" /> Refund</ActionBtn>
            <ActionBtn disabled={!reason}><CalendarPlus className="w-4 h-4" /> Extend</ActionBtn>
            <ActionBtn disabled={!reason}><XCircle className="w-4 h-4" /> Cancel</ActionBtn>
            <ActionBtn disabled={!reason} primary><Check className="w-4 h-4" /> Reactivate</ActionBtn>
          </div>
        </Section>
        <ReasonNote text="Refunds, extensions and price edits require re-authentication and are written to the audit log." />
      </div>
    </Drawer>
  );
}

function Drawer({ title, subtitle, children, onClose }) {
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{title}</h3>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{subtitle}</p>
        </div>
        {children}
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div><p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">{title}</p><div>{children}</div></div>
);
const ActionBtn = ({ children, primary, disabled }) => (
  <button disabled={disabled} className={`inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold px-3 py-2 rounded-lg transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${primary ? 'bg-[#0065FE] text-white hover:bg-[#0052cc]' : 'bg-white border border-[#E6EAF1] text-[#334155] hover:bg-[#F8FAFF]'}`}>{children}</button>
);
const ReasonNote = ({ text }) => (
  <p className="flex items-start gap-1.5 text-[11px] text-[#94A3B8] leading-snug"><ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px" /> {text}</p>
);
