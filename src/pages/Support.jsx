import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  X,
  Inbox,
  Clock,
  Timer,
  CheckCircle2,
  Smile,
  User,
  Map as MapIcon,
  Bug,
  Send,
  UserCheck,
  Tag,
  Link2,
  Info,
  ChevronRight,
} from 'lucide-react';

/*
 * Feedback, Reviews & Support — FULL UI, sample data only (no backend wired).
 * Mirrors §7 of the Admin v2 spec: feedback/ticket inbox with replies,
 * assignment, status, category filters and trend stats; ticket ID, priority,
 * assignee, response SLA, conversation history and a linked user / itinerary /
 * error ID. No support/ticket feature exists yet in the app, so this is net-new.
 */

const STATUS = {
  new: { label: 'New', cls: 'text-[#B42318] bg-[#FEECEC]' },
  open: { label: 'Open', cls: 'text-[#0065FE] bg-[#EAF2FF]' },
  pending: { label: 'Pending', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  resolved: { label: 'Resolved', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  closed: { label: 'Closed', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const PRIORITY = {
  high: { label: 'High', cls: 'text-[#B42318] bg-[#FEECEC]' },
  medium: { label: 'Medium', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  low: { label: 'Low', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const CATEGORIES = ['Bug', 'Billing', 'Account', 'Content', 'Feature request', 'Other'];
const AGENTS = ['Unassigned', 'You', 'Priya (Support)', 'Marco (Support)'];

const TICKETS = [
  { id: 'TKT-1042', subject: 'AI planner stuck on “generating…”', user: 'Amelia Novak', email: 'amelia@novak.io', category: 'Bug', priority: 'high', status: 'new', assignee: 'Unassigned', sla: 'Due in 2h', updated: '12m ago', link: { type: 'error', label: 'job_8f21ac' }, thread: [
    { from: 'user', name: 'Amelia Novak', when: '12m ago', text: 'Every time I click “Let us plan it” the spinner never stops. Tried twice on Belgrade.' },
  ] },
  { id: 'TKT-1041', subject: 'Charged twice for Pro upgrade', user: 'James O’Brien', email: 'jobrien@gmail.com', category: 'Billing', priority: 'high', status: 'open', assignee: 'Priya (Support)', sla: 'Due in 5h', updated: '40m ago', link: { type: 'user', label: 'james_ob' }, thread: [
    { from: 'user', name: 'James O’Brien', when: '2h ago', text: 'I see two charges for the Team plan this month. Can you refund one?' },
    { from: 'agent', name: 'Priya (Support)', when: '1h ago', text: 'Hi James — checking the billing events now, one moment.' },
  ] },
  { id: 'TKT-1040', subject: 'Report: offensive review not removed', user: 'Tomislav Kovač', email: 'tkovac@proton.me', category: 'Content', priority: 'medium', status: 'pending', assignee: 'Marco (Support)', sla: 'Due in 1d', updated: '3h ago', link: { type: 'itinerary', label: '“Weekend in Belgrade”' }, thread: [
    { from: 'user', name: 'Tomislav Kovač', when: '5h ago', text: 'I reported a review 3 days ago and it’s still up.' },
    { from: 'agent', name: 'Marco (Support)', when: '3h ago', text: 'Escalated to moderation — you’ll get an update shortly.' },
  ] },
  { id: 'TKT-1039', subject: 'Feature: offline maps for trips', user: 'Hana Suzuki', email: 'hana.s@icloud.com', category: 'Feature request', priority: 'low', status: 'open', assignee: 'Unassigned', sla: '—', updated: '1d ago', link: null, thread: [
    { from: 'user', name: 'Hana Suzuki', when: '1d ago', text: 'Would love to download a trip for offline use while travelling.' },
  ] },
  { id: 'TKT-1038', subject: 'Can’t reset my password', user: 'Lucas Müller', email: 'lucas.m@gmx.de', category: 'Account', priority: 'medium', status: 'resolved', assignee: 'Priya (Support)', sla: '—', updated: '2d ago', link: { type: 'user', label: 'lucas_m' }, thread: [
    { from: 'user', name: 'Lucas Müller', when: '2d ago', text: 'The reset email never arrives.' },
    { from: 'agent', name: 'Priya (Support)', when: '2d ago', text: 'Re-sent and confirmed delivery. Let us know if it works!' },
    { from: 'user', name: 'Lucas Müller', when: '2d ago', text: 'Works now, thank you!' },
  ] },
  { id: 'TKT-1037', subject: 'Great app — small typo on Explore', user: 'Sofia Rossi', email: 'sofia.rossi@gmail.com', category: 'Other', priority: 'low', status: 'closed', assignee: 'Marco (Support)', sla: '—', updated: '4d ago', link: null, thread: [
    { from: 'user', name: 'Sofia Rossi', when: '4d ago', text: 'Loving Travellingo! Minor typo: “Attractons”.' },
    { from: 'agent', name: 'Marco (Support)', when: '4d ago', text: 'Thanks Sofia — fix is queued. 🙌' },
  ] },
];

const catIcon = (c) => ({ Bug, Billing: Tag, Account: User, Content: MapIcon, 'Feature request': Smile, Other: Inbox }[c] || Inbox);

export default function Support() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selected, setSelected] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TICKETS.filter(
      (t) =>
        (status === 'all' || t.status === status) &&
        (category === 'all' || t.category === category) &&
        (priority === 'all' || t.priority === priority) &&
        (!q || t.subject.toLowerCase().includes(q) || t.user.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
    );
  }, [query, status, category, priority]);

  const stats = {
    open: TICKETS.filter((t) => ['new', 'open', 'pending'].includes(t.status)).length,
    firstResp: '1h 20m',
    resolved: TICKETS.filter((t) => ['resolved', 'closed'].includes(t.status)).length,
    csat: '96%',
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Feedback &amp; Support</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">
          Ticket inbox, replies and assignment · <span className="text-[#94A3B8]">sample data</span>
        </p>
      </div>

      {/* Trend stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          [Inbox, 'Open tickets', stats.open, '#0065FE'],
          [Timer, 'Avg first response', stats.firstResp, '#B7791F'],
          [CheckCircle2, 'Resolved (7d)', stats.resolved, '#12B76A'],
          [Smile, 'Satisfaction', stats.csat, '#7C3AED'],
        ].map(([Icon, l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4" style={{ color: c }} />
              <p className="text-[12px] text-[#64748B]">{l}</p>
            </div>
            <p className="text-[20px] font-bold mt-0.5" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E6EAF1] rounded-xl px-3 py-2 flex-1 min-w-[220px] focus-within:border-[#0065FE] transition">
          <Search className="w-4 h-4 text-[#94A3B8]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subject, user or ticket ID…" className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]" />
        </div>
        <Select value={status} onChange={setStatus} icon={Filter} options={[['all', 'All status'], ...Object.keys(STATUS).map((s) => [s, STATUS[s].label])]} />
        <Select value={category} onChange={setCategory} options={[['all', 'All categories'], ...CATEGORIES.map((c) => [c, c])]} />
        <Select value={priority} onChange={setPriority} options={[['all', 'All priority'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]} />
      </div>

      {/* Inbox list */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl divide-y divide-[#F4F6FA] overflow-hidden">
        {list.map((t) => {
          const CIcon = catIcon(t.category);
          const overdue = t.sla.toLowerCase().includes('overdue');
          return (
            <button key={t.id} onClick={() => setSelected(t)} className="w-full text-left px-4 py-3 hover:bg-[#F8FAFF] transition cursor-pointer flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                <CIcon className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-[#94A3B8]">{t.id}</span>
                  <p className="text-[13.5px] font-semibold text-[#0F172A] truncate">{t.subject}</p>
                </div>
                <div className="flex items-center gap-2 mt-1 flex-wrap text-[11.5px] text-[#94A3B8]">
                  <Badge cls={STATUS[t.status].cls}>{STATUS[t.status].label}</Badge>
                  <Badge cls={PRIORITY[t.priority].cls}>{PRIORITY[t.priority].label}</Badge>
                  <span className="text-[#475569]">{t.category}</span>
                  <span>· {t.user}</span>
                  <span>· {t.assignee}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-[12px] font-semibold flex items-center gap-1 justify-end ${overdue ? 'text-[#B42318]' : 'text-[#64748B]'}`}>
                  <Clock className="w-3.5 h-3.5" /> {t.sla}
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">{t.updated}</p>
              </div>
            </button>
          );
        })}
        {list.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-[#94A3B8]">No tickets match your filters.</p>}
      </div>

      <TicketDrawer ticket={selected} onClose={() => setSelected(null)} />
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
      <select value={value} onChange={(e) => onChange(e.target.value)} className="appearance-none bg-transparent outline-none text-[13px] font-medium text-[#334155] pl-2 pr-8 py-2 cursor-pointer">
        {options.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
      </select>
      <ChevronRight className="w-4 h-4 text-[#94A3B8] absolute right-2 rotate-90 pointer-events-none" />
    </div>
  );
}

const linkIcon = { user: User, itinerary: MapIcon, error: Bug };
function TicketDrawer({ ticket, onClose }) {
  const [reply, setReply] = useState('');
  if (!ticket) return null;
  const LIcon = ticket.link ? linkIcon[ticket.link.type] : null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[520px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out]">
        {/* header */}
        <div className="shrink-0 p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-[#94A3B8]">{ticket.id}</span>
            <Badge cls={STATUS[ticket.status].cls}>{STATUS[ticket.status].label}</Badge>
            <Badge cls={PRIORITY[ticket.priority].cls}>{PRIORITY[ticket.priority].label}</Badge>
          </div>
          <h3 className="text-[16px] font-bold text-[#0F172A]">{ticket.subject}</h3>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            {ticket.user} · {ticket.email} · <span className="flex items-center gap-1 inline-flex"><Clock className="w-3 h-3" />{ticket.sla}</span>
          </p>
          {ticket.link && (
            <span className="inline-flex items-center gap-1.5 mt-2 text-[12px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded-md px-2 py-1">
              <Link2 className="w-3.5 h-3.5" /> Linked {ticket.link.type}: {LIcon && <LIcon className="w-3.5 h-3.5" />} {ticket.link.label}
            </span>
          )}
        </div>

        {/* conversation */}
        <div className="flex-1 min-h-0 overflow-y-auto blue-scrollbar p-5 space-y-3 bg-[#F8FAFC]">
          {ticket.thread.map((m, i) => {
            const agent = m.from === 'agent';
            return (
              <div key={i} className={`flex ${agent ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 ${agent ? 'bg-[#0065FE] text-white rounded-br-sm' : 'bg-white border border-[#E6EAF1] text-[#334155] rounded-bl-sm'}`}>
                  <p className={`text-[11px] font-semibold mb-0.5 ${agent ? 'text-white/80' : 'text-[#94A3B8]'}`}>{m.name} · {m.when}</p>
                  <p className="text-[13px] leading-relaxed">{m.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* reply + controls */}
        <div className="shrink-0 border-t border-[#EEF2F7] p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <select defaultValue={ticket.assignee} className="flex-1 appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
              {AGENTS.map((a) => (<option key={a}>{a}</option>))}
            </select>
            <select defaultValue={ticket.category} className="appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
              {CATEGORIES.map((c) => (<option key={c}>{c}</option>))}
            </select>
            <select defaultValue={ticket.status} className="appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
              {Object.keys(STATUS).map((s) => (<option key={s} value={s}>{STATUS[s].label}</option>))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={2}
              placeholder="Write a reply…"
              className="flex-1 resize-none rounded-xl border border-[#E6EAF1] px-3 py-2 text-[13px] outline-none focus:border-[#0065FE]"
            />
            <button className="shrink-0 h-10 px-4 rounded-xl bg-[#0065FE] hover:bg-[#0052cc] text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition">
              <Send className="w-4 h-4" /> Reply
            </button>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
            <Info className="w-3.5 h-3.5" /> Replies and status changes are logged. Private-trip access needs an approved support workflow.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideIn { from { transform: translateX(24px); opacity: .6 } to { transform: none; opacity: 1 } }
      `}</style>
    </div>
  );
}
