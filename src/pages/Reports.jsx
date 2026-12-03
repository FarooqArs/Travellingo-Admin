import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  X,
  Flag,
  User,
  Map as MapIcon,
  Star,
  ShieldAlert,
  Ban,
  EyeOff,
  Check,
  ArrowUpRight,
  UserCheck,
  Clock,
  Layers,
  AlertTriangle,
  Info,
  ChevronRight,
} from 'lucide-react';

/*
 * Reports & Moderation — FULL UI, sample data only (no backend wired).
 * Mirrors §6 of the Admin v2 spec: reported users / itineraries / reviews,
 * reason + status filters, queue workflow (new → triaged → assigned → actioned →
 * closed), priority/SLA/assignee, duplicate grouping, evidence + content preview,
 * moderation history and repeat-offender indicators. All data is static.
 */

const TYPE = {
  user: { label: 'User', icon: User, cls: 'text-[#7C3AED] bg-[#F3EEFF]' },
  itinerary: { label: 'Itinerary', icon: MapIcon, cls: 'text-[#0065FE] bg-[#EAF2FF]' },
  review: { label: 'Review', icon: Star, cls: 'text-[#F5AB00] bg-[#FEF6E7]' },
};
const STATUS = {
  new: { label: 'New', cls: 'text-[#B42318] bg-[#FEECEC]' },
  triaged: { label: 'Triaged', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  assigned: { label: 'Assigned', cls: 'text-[#0065FE] bg-[#EAF2FF]' },
  actioned: { label: 'Actioned', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  closed: { label: 'Closed', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const PRIORITY = {
  high: { label: 'High', cls: 'text-[#B42318] bg-[#FEECEC]' },
  medium: { label: 'Medium', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  low: { label: 'Low', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const REASONS = ['Spam', 'Harassment', 'Hate speech', 'Sexual content', 'Misinformation', 'Off-topic', 'Other'];
const WORKFLOW = ['new', 'triaged', 'assigned', 'actioned', 'closed'];

const REPORTS = [
  { id: 'r1', type: 'review', target: 'Review on “Belgrade Fortress”', reason: 'Spam', status: 'new', priority: 'high', reporter: 'Amelia N.', reportedUser: 'promo_deals_99', when: '8m ago', sla: 'Due in 3h', dupes: 3, repeat: true, preview: 'BEST DEALS!!! Visit cheaptravel-xyz.biz for 90% OFF hotels — limited time!!! Click now 🔥🔥', rating: 1 },
  { id: 'r2', type: 'itinerary', target: '“7 Days in Paradise” (public)', reason: 'Misinformation', status: 'triaged', priority: 'medium', reporter: 'Marcus R.', reportedUser: 'wanderlust_max', when: '1h ago', sla: 'Due in 9h', dupes: 1, repeat: false, preview: 'Day 3: cross the border without any documents — nobody checks. Skip travel insurance, it’s a scam.' },
  { id: 'r3', type: 'user', target: 'User “night_owl_22”', reason: 'Harassment', status: 'assigned', priority: 'high', reporter: 'Priya N.', reportedUser: 'night_owl_22', when: '3h ago', sla: 'Overdue 1h', dupes: 5, repeat: true, preview: 'Repeated abusive comments on other travellers’ public itineraries and reviews.' },
  { id: 'r4', type: 'review', target: 'Review on “Temple of Saint Sava”', reason: 'Hate speech', status: 'new', priority: 'high', reporter: 'Tomislav K.', reportedUser: 'anon_4821', when: '20m ago', sla: 'Due in 2h', dupes: 2, repeat: false, preview: '[redacted — flagged for hate speech, preview requires reviewer confirmation]', rating: 1 },
  { id: 'r5', type: 'itinerary', target: '“Hidden Gems of Niš”', reason: 'Off-topic', status: 'actioned', priority: 'low', reporter: 'Sofia R.', reportedUser: 'trip_poster', when: '1d ago', sla: '—', dupes: 1, repeat: false, preview: 'Mostly unrelated product links and affiliate codes rather than travel content.' },
  { id: 'r6', type: 'review', target: 'Review on “Ada Ciganlija”', reason: 'Spam', status: 'closed', priority: 'low', reporter: 'Elena P.', reportedUser: 'promo_deals_99', when: '2d ago', sla: '—', dupes: 3, repeat: true, preview: 'Duplicate promotional review — closed as resolved (content hidden).', rating: 2 },
];

const HISTORY = [
  { t: 'now', text: 'Report received', tone: 'info' },
  { t: '—', text: 'Auto-grouped with 2 similar reports', tone: 'info' },
];

export default function Reports() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REPORTS.filter(
      (r) =>
        (type === 'all' || r.type === type) &&
        (status === 'all' || r.status === status) &&
        (priority === 'all' || r.priority === priority) &&
        (!q || r.target.toLowerCase().includes(q) || r.reportedUser.toLowerCase().includes(q))
    );
  }, [query, type, status, priority]);

  const stats = {
    open: REPORTS.filter((r) => ['new', 'triaged', 'assigned'].includes(r.status)).length,
    high: REPORTS.filter((r) => r.priority === 'high' && r.status !== 'closed').length,
    overdue: REPORTS.filter((r) => r.sla.toLowerCase().includes('overdue')).length,
    closed: REPORTS.filter((r) => r.status === 'closed' || r.status === 'actioned').length,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Reports &amp; Moderation</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">
          Triage and action reported content · <span className="text-[#94A3B8]">sample data</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          ['Open queue', stats.open, '#B42318'],
          ['High priority', stats.high, '#EE562F'],
          ['SLA overdue', stats.overdue, '#B7791F'],
          ['Resolved', stats.closed, '#12B76A'],
        ].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E6EAF1] rounded-xl px-3 py-2 flex-1 min-w-[220px] focus-within:border-[#0065FE] transition">
          <Search className="w-4 h-4 text-[#94A3B8]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search target or user…"
            className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]"
          />
        </div>
        <Select value={type} onChange={setType} icon={Filter} options={[['all', 'All types'], ['user', 'Users'], ['itinerary', 'Itineraries'], ['review', 'Reviews']]} />
        <Select value={status} onChange={setStatus} options={[['all', 'All status'], ...WORKFLOW.map((s) => [s, STATUS[s].label])]} />
        <Select value={priority} onChange={setPriority} options={[['all', 'All priority'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]} />
      </div>

      {/* Queue */}
      <div className="space-y-2.5">
        {filtered.map((r) => {
          const T = TYPE[r.type];
          const overdue = r.sla.toLowerCase().includes('overdue');
          return (
            <button
              key={r.id}
              onClick={() => setSelected(r)}
              className="w-full text-left bg-white border border-[#E6EAF1] rounded-2xl p-4 hover:shadow-[0_12px_28px_-16px_rgba(2,17,51,0.25)] hover:-translate-y-0.5 transition cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${T.cls}`}>
                  <T.icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[14px] font-bold text-[#0F172A] truncate">{r.target}</p>
                    {r.repeat && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#B42318] bg-[#FEECEC] rounded px-1.5 py-0.5">
                        <AlertTriangle className="w-3 h-3" /> Repeat offender
                      </span>
                    )}
                  </div>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5 line-clamp-1">{r.preview}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap text-[11.5px] text-[#94A3B8]">
                    <Badge cls={STATUS[r.status].cls}>{STATUS[r.status].label}</Badge>
                    <Badge cls={PRIORITY[r.priority].cls}>{PRIORITY[r.priority].label}</Badge>
                    <span className="text-[#475569]">Reason: <b className="font-semibold">{r.reason}</b></span>
                    <span>· by {r.reporter}</span>
                    {r.dupes > 1 && (
                      <span className="inline-flex items-center gap-0.5"><Layers className="w-3 h-3" /> {r.dupes} similar</span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-[12px] font-semibold flex items-center gap-1 justify-end ${overdue ? 'text-[#B42318]' : 'text-[#64748B]'}`}>
                    <Clock className="w-3.5 h-3.5" /> {r.sla}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">{r.when}</p>
                </div>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white border border-[#E6EAF1] rounded-2xl p-10 text-center text-[13px] text-[#94A3B8]">
            No reports match your filters.
          </div>
        )}
      </div>

      <ReportDrawer report={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// ---- components -------------------------------------------------------------
const Badge = ({ cls, children }) => (
  <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>
);

function Select({ value, onChange, options, icon: Icon }) {
  return (
    <div className="relative flex items-center bg-white border border-[#E6EAF1] rounded-xl">
      {Icon && <Icon className="w-4 h-4 text-[#94A3B8] ml-3" />}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-transparent outline-none text-[13px] font-medium text-[#334155] pl-2 pr-8 py-2 cursor-pointer"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <ChevronRight className="w-4 h-4 text-[#94A3B8] absolute right-2 rotate-90 pointer-events-none" />
    </div>
  );
}

function ReportDrawer({ report, onClose }) {
  const [reason, setReason] = useState(REASONS[0]);
  if (!report) return null;
  const T = TYPE[report.type];
  const stepIdx = WORKFLOW.indexOf(report.status);

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[480px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        {/* header */}
        <div className="shrink-0 p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${T.cls}`}>
              <T.icon className="w-4 h-4" />
            </span>
            <Badge cls={T.cls}>{T.label}</Badge>
            <Badge cls={PRIORITY[report.priority].cls}>{PRIORITY[report.priority].label} priority</Badge>
          </div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{report.target}</h3>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Reported by {report.reporter} · {report.when} · <b>{report.reason}</b>
          </p>
        </div>

        <div className="p-5 space-y-5">
          {/* workflow stepper */}
          <div className="flex items-center justify-between">
            {WORKFLOW.map((s, i) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${i <= stepIdx ? 'bg-[#0065FE] text-white' : 'bg-[#F1F5F9] text-[#94A3B8]'}`}>
                    {i < stepIdx ? <Check className="w-3.5 h-3.5" /> : i + 1}
                  </span>
                  <span className={`text-[9.5px] mt-1 ${i <= stepIdx ? 'text-[#0065FE] font-semibold' : 'text-[#94A3B8]'}`}>
                    {STATUS[s].label}
                  </span>
                </div>
                {i < WORKFLOW.length - 1 && (
                  <span className={`flex-1 h-px mx-1 ${i < stepIdx ? 'bg-[#0065FE]' : 'bg-[#E6EAF1]'}`} />
                )}
              </div>
            ))}
          </div>

          {/* content preview / evidence */}
          <Section title="Reported content (evidence)">
            <div className="rounded-xl border border-[#EEF2F7] bg-[#F8FAFF] p-3">
              {report.type === 'review' && (
                <div className="flex items-center gap-1 mb-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < (report.rating || 0) ? 'text-[#F5AB00] fill-[#F5AB00]' : 'text-[#E2E8F0]'}`} />
                  ))}
                </div>
              )}
              <p className="text-[13px] text-[#334155] leading-relaxed italic">“{report.preview}”</p>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-1.5">
              <Info className="w-3.5 h-3.5" /> Contextual preview only — full private content needs an approved workflow.
            </p>
          </Section>

          {/* meta */}
          <Section title="Details">
            <Row k="Reported user" v={<span className="inline-flex items-center gap-1">{report.reportedUser}{report.repeat && <AlertTriangle className="w-3.5 h-3.5 text-[#B42318]" />}</span>} />
            <Row k="SLA" v={report.sla} />
            <Row k="Duplicate reports" v={`${report.dupes} grouped`} />
            <Row k="Assignee" v="Unassigned" />
          </Section>

          {/* history */}
          <Section title="Moderation history">
            {HISTORY.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-[12.5px] text-[#334155]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0065FE]" /> {h.text}
                <span className="ml-auto text-[11px] text-[#94A3B8]">{h.t}</span>
              </div>
            ))}
          </Section>

          {/* decision */}
          <Section title="Decision (reason required)">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[12px] text-[#64748B]">Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="flex-1 appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer"
              >
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <ActionBtn icon={EyeOff} tone="warn">Hide content</ActionBtn>
              <ActionBtn icon={Check} tone="neutral">Dismiss</ActionBtn>
              <ActionBtn icon={ShieldAlert} tone="warn">Warn user</ActionBtn>
              <ActionBtn icon={Ban} tone="danger">Suspend user</ActionBtn>
              <ActionBtn icon={UserCheck} tone="neutral">Assign to me</ActionBtn>
              <ActionBtn icon={ArrowUpRight} tone="neutral">Escalate</ActionBtn>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2">
              <Info className="w-3.5 h-3.5" /> Every decision records a reason and is written to the audit log.
            </p>
          </Section>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideIn { from { transform: translateX(24px); opacity: .6 } to { transform: none; opacity: 1 } }
      `}</style>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div>
    <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">{title}</p>
    <div className="space-y-1.5">{children}</div>
  </div>
);
const Row = ({ k, v }) => (
  <div className="flex items-center justify-between text-[12.5px]">
    <span className="text-[#64748B]">{k}</span>
    <span className="font-semibold text-[#334155]">{v}</span>
  </div>
);
const ActionBtn = ({ icon: Icon, tone, children }) => {
  const tones = {
    warn: 'text-[#B7791F] border-[#F6E3B5] hover:bg-[#FEF6E7]',
    danger: 'text-[#B42318] border-[#FADCDC] hover:bg-[#FEECEC]',
    neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]',
  };
  return (
    <button className={`flex items-center justify-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]}`}>
      <Icon className="w-4 h-4" /> {children}
    </button>
  );
};
