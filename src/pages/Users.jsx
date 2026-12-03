import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Filter,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Map as MapIcon,
  Star,
  Sparkles,
  Bookmark,
  ShieldAlert,
  Ban,
  LogOut,
  Trash2,
  Clock,
  AlertTriangle,
  Mail,
  Info,
} from 'lucide-react';

/*
 * Users (User Management) — FULL UI, sample data only (no backend wired).
 * Mirrors §5 of the Admin v2 spec: searchable list + detail drawer with safe
 * activity, entitlements, moderation + security actions. All data is static.
 */

const STATUS = {
  active: { label: 'Active', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  suspended: { label: 'Suspended', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  banned: { label: 'Banned', cls: 'text-[#B42318] bg-[#FEECEC]' },
  pending: { label: 'Pending', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const PLAN = {
  Free: 'text-[#475569] bg-[#F1F5F9]',
  Pro: 'text-[#0065FE] bg-[#EAF2FF]',
  Team: 'text-[#7C3AED] bg-[#F3EEFF]',
};
const REASONS = ['Spam', 'Abuse / harassment', 'Fraud', 'TOS violation', 'Other'];

const USERS = [
  { id: 'u1', name: 'Amelia Novak', email: 'amelia@novak.io', status: 'active', plan: 'Pro', verified: true, trips: 42, saves: 128, reviews: 17, ai: 164, country: 'Serbia', joined: '2025-11-02', last: '2m ago' },
  { id: 'u2', name: 'Marcus Reed', email: 'm.reed@gmail.com', status: 'active', plan: 'Free', verified: true, trips: 8, saves: 21, reviews: 2, ai: 19, country: 'United States', joined: '2026-01-14', last: '1h ago' },
  { id: 'u3', name: 'Priya Nair', email: 'priya.nair@outlook.com', status: 'suspended', plan: 'Pro', verified: true, trips: 61, saves: 340, reviews: 44, ai: 288, country: 'India', joined: '2025-08-19', last: '3d ago' },
  { id: 'u4', name: 'Tomislav Kovač', email: 'tkovac@proton.me', status: 'active', plan: 'Team', verified: true, trips: 103, saves: 512, reviews: 71, ai: 540, country: 'Serbia', joined: '2025-05-07', last: '12m ago' },
  { id: 'u5', name: 'Hana Suzuki', email: 'hana.s@icloud.com', status: 'active', plan: 'Free', verified: false, trips: 3, saves: 6, reviews: 0, ai: 4, country: 'Japan', joined: '2026-03-21', last: '5h ago' },
  { id: 'u6', name: 'Diego Fernández', email: 'diego.f@gmail.com', status: 'banned', plan: 'Free', verified: false, trips: 1, saves: 0, reviews: 0, ai: 2, country: 'Spain', joined: '2026-02-28', last: '21d ago' },
  { id: 'u7', name: 'Sofia Rossi', email: 'sofia.rossi@gmail.com', status: 'active', plan: 'Pro', verified: true, trips: 29, saves: 88, reviews: 12, ai: 97, country: 'Italy', joined: '2025-12-11', last: '40m ago' },
  { id: 'u8', name: 'Omar Haddad', email: 'omar.haddad@gmail.com', status: 'pending', plan: 'Free', verified: false, trips: 0, saves: 0, reviews: 0, ai: 0, country: 'UAE', joined: '2026-05-30', last: '—' },
  { id: 'u9', name: 'Elena Petrova', email: 'elena.p@yandex.ru', status: 'active', plan: 'Pro', verified: true, trips: 55, saves: 210, reviews: 33, ai: 201, country: 'Germany', joined: '2025-09-02', last: '2h ago' },
  { id: 'u10', name: 'James O’Brien', email: 'jobrien@gmail.com', status: 'active', plan: 'Team', verified: true, trips: 77, saves: 301, reviews: 58, ai: 410, country: 'United Kingdom', joined: '2025-06-18', last: '8h ago' },
  { id: 'u11', name: 'Fatima Zahra', email: 'fatima.z@gmail.com', status: 'suspended', plan: 'Free', verified: true, trips: 14, saves: 40, reviews: 6, ai: 31, country: 'Pakistan', joined: '2026-01-02', last: '6d ago' },
  { id: 'u12', name: 'Lucas Müller', email: 'lucas.m@gmx.de', status: 'active', plan: 'Free', verified: false, trips: 5, saves: 12, reviews: 1, ai: 9, country: 'Germany', joined: '2026-04-09', last: '1d ago' },
];

const TIMELINE = [
  { t: '2m ago', text: 'Signed in from Belgrade, RS' },
  { t: '1d ago', text: 'Created trip “Weekend in Novi Sad”' },
  { t: '3d ago', text: 'Upgraded to Pro' },
  { t: '2w ago', text: 'Left a review on Kalemegdan' },
  { t: '1mo ago', text: 'Account created' },
];
const MOD_HISTORY = [
  { t: '2025-12-04', text: 'Warning issued · reason: Spam', tone: 'warn' },
];

const initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const avatarColor = (s) => {
  const colors = ['#0065FE', '#7C3AED', '#12B76A', '#EE562F', '#0EA5E9', '#DB2777', '#F5AB00'];
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return colors[Math.abs(h) % colors.length];
};

const PAGE_SIZE = 8;

export default function Users() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [plan, setPlan] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return USERS.filter(
      (u) =>
        (status === 'all' || u.status === status) &&
        (plan === 'all' || u.plan === plan) &&
        (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  }, [query, status, plan]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(page, pages);
  const rows = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  const counts = {
    total: USERS.length,
    active: USERS.filter((u) => u.status === 'active').length,
    suspended: USERS.filter((u) => u.status === 'suspended').length,
    banned: USERS.filter((u) => u.status === 'banned').length,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Users</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Search, review and moderate accounts · <span className="text-[#94A3B8]">sample data</span>
          </p>
        </div>
        <button className="group relative flex items-center gap-2 text-[13px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-xl px-3.5 py-2 hover:bg-[#F4F6FA] transition cursor-pointer">
          <Download className="w-4 h-4" /> Export
          <span className="pointer-events-none absolute right-0 top-full mt-1.5 w-[180px] rounded-lg bg-[#0F172A] text-white text-[11px] px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition z-20">
            Permission-gated &amp; logged
          </span>
        </button>
      </div>

      {/* Count strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          ['Total users', counts.total, '#0065FE'],
          ['Active', counts.active, '#12B76A'],
          ['Suspended', counts.suspended, '#B7791F'],
          ['Banned', counts.banned, '#B42318'],
        ].map(([label, val, color]) => (
          <div key={label} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{label}</p>
            <p className="text-[20px] font-bold" style={{ color }}>
              {val}
            </p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E6EAF1] rounded-xl px-3 py-2 flex-1 min-w-[220px] focus-within:border-[#0065FE] transition">
          <Search className="w-4 h-4 text-[#94A3B8]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email…"
            className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]"
          />
        </div>
        <Select value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[['all', 'All status'], ['active', 'Active'], ['suspended', 'Suspended'], ['banned', 'Banned'], ['pending', 'Pending']]} icon={Filter} />
        <Select value={plan} onChange={(v) => { setPlan(v); setPage(1); }} options={[['all', 'All plans'], ['Free', 'Free'], ['Pro', 'Pro'], ['Team', 'Team']]} />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11.5px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Trips</th>
                <th className="px-4 py-3 hidden md:table-cell">Country</th>
                <th className="px-4 py-3 hidden lg:table-cell">Joined</th>
                <th className="px-4 py-3">Last active</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => setSelected(u)}
                  className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-9 h-9 rounded-full text-white text-[12.5px] font-bold flex items-center justify-center shrink-0"
                        style={{ background: avatarColor(u.name) }}
                      >
                        {initials(u.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#0F172A] truncate flex items-center gap-1">
                          {u.name}
                          {u.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0065FE]" />}
                        </p>
                        <p className="text-[12px] text-[#94A3B8] truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge cls={STATUS[u.status].cls}>{STATUS[u.status].label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge cls={PLAN[u.plan]}>{u.plan}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[13px] text-[#334155]">{u.trips}</td>
                  <td className="px-4 py-3 text-[13px] text-[#64748B] hidden md:table-cell">{u.country}</td>
                  <td className="px-4 py-3 text-[13px] text-[#64748B] hidden lg:table-cell">{u.joined}</td>
                  <td className="px-4 py-3 text-[13px] text-[#64748B]">{u.last}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[#94A3B8]">
                    No users match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#EEF2F7]">
          <p className="text-[12.5px] text-[#64748B]">
            Showing {rows.length} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pageSafe <= 1}
              className="w-8 h-8 rounded-lg border border-[#E6EAF1] flex items-center justify-center text-[#475569] disabled:opacity-40 hover:bg-[#F4F6FA] transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[12.5px] text-[#334155] px-2">
              {pageSafe} / {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={pageSafe >= pages}
              className="w-8 h-8 rounded-lg border border-[#E6EAF1] flex items-center justify-center text-[#475569] disabled:opacity-40 hover:bg-[#F4F6FA] transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Detail drawer */}
      <UserDrawer user={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// ---- small components -------------------------------------------------------
function Badge({ cls, children }) {
  return <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;
}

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
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronRight className="w-4 h-4 text-[#94A3B8] absolute right-2 rotate-90 pointer-events-none" />
    </div>
  );
}

function UserDrawer({ user, onClose }) {
  const [reason, setReason] = useState(REASONS[0]);
  if (!user) return null;
  const stat = STATUS[user.status];

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        {/* header */}
        <div className="shrink-0 p-5 border-b border-[#EEF2F7]">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <span
              className="w-14 h-14 rounded-2xl text-white text-[18px] font-bold flex items-center justify-center shrink-0"
              style={{ background: avatarColor(user.name) }}
            >
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <h3 className="text-[17px] font-bold text-[#0F172A] flex items-center gap-1.5">
                {user.name}
                {user.verified && <CheckCircle2 className="w-4 h-4 text-[#0065FE]" />}
              </h3>
              <p className="text-[12.5px] text-[#64748B] flex items-center gap-1 truncate">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge cls={stat.cls}>{stat.label}</Badge>
                <Badge cls={PLAN[user.plan]}>{user.plan}</Badge>
                <span className="text-[11.5px] text-[#94A3B8] flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" /> {user.country}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* quick stats */}
          <div className="grid grid-cols-4 gap-2">
            {[
              [MapIcon, user.trips, 'Trips'],
              [Bookmark, user.saves, 'Saves'],
              [Star, user.reviews, 'Reviews'],
              [Sparkles, user.ai, 'AI'],
            ].map(([Icon, v, l], i) => (
              <div key={i} className="rounded-xl bg-[#F6F8FC] p-2.5 text-center">
                <Icon className="w-4 h-4 text-[#0065FE] mx-auto" />
                <p className="text-[15px] font-bold text-[#0F172A] mt-1">{v}</p>
                <p className="text-[10.5px] text-[#94A3B8]">{l}</p>
              </div>
            ))}
          </div>

          {/* subscription / usage */}
          <Section title="Subscription & usage">
            <Row k="Plan" v={`${user.plan} · ${user.status === 'active' ? 'active' : stat.label.toLowerCase()}`} />
            <Row k="Renews" v="12 Jan 2027" />
            <div className="mt-1">
              <div className="flex justify-between text-[12px] text-[#64748B] mb-1">
                <span>AI usage this month</span>
                <span className="font-semibold text-[#334155]">{user.ai} / 200</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full bg-[#0065FE] rounded-full" style={{ width: `${Math.min(100, (user.ai / 200) * 100)}%` }} />
              </div>
            </div>
          </Section>

          {/* activity timeline */}
          <Section title="Activity (safe)">
            <div className="relative pl-4">
              <span className="absolute left-[5px] top-1 bottom-1 w-px bg-[#E6EAF1]" />
              {TIMELINE.map((e, i) => (
                <div key={i} className="relative pb-3 last:pb-0">
                  <span className="absolute -left-[13px] top-1 w-2 h-2 rounded-full bg-[#0065FE] ring-2 ring-white" />
                  <p className="text-[12.5px] text-[#334155]">{e.text}</p>
                  <p className="text-[11px] text-[#94A3B8] flex items-center gap-1"><Clock className="w-3 h-3" />{e.t}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* moderation history */}
          <Section title="Moderation history">
            {MOD_HISTORY.length ? (
              MOD_HISTORY.map((m, i) => (
                <div key={i} className="flex items-start gap-2 text-[12.5px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#B7791F] mt-0.5 shrink-0" />
                  <span className="text-[#334155]">{m.text}</span>
                  <span className="ml-auto text-[11px] text-[#94A3B8]">{m.t}</span>
                </div>
              ))
            ) : (
              <p className="text-[12.5px] text-[#94A3B8]">No prior actions.</p>
            )}
          </Section>

          {/* actions */}
          <Section title="Actions">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[12px] text-[#64748B]">Reason code</span>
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
              <ActionBtn icon={ShieldAlert} tone="warn">Issue warning</ActionBtn>
              <ActionBtn icon={Ban} tone="warn">Suspend</ActionBtn>
              <ActionBtn icon={LogOut} tone="neutral">Force sign-out</ActionBtn>
              <ActionBtn icon={LogOut} tone="neutral">Revoke sessions</ActionBtn>
            </div>
            <ActionBtn icon={Trash2} tone="danger" full>Delete account (Owner only)</ActionBtn>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2">
              <Info className="w-3.5 h-3.5" /> Passwords are never shown or reset to a known value. Actions are logged.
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
const ActionBtn = ({ icon: Icon, tone, children, full }) => {
  const tones = {
    warn: 'text-[#B7791F] border-[#F6E3B5] hover:bg-[#FEF6E7]',
    danger: 'text-[#B42318] border-[#FADCDC] hover:bg-[#FEECEC]',
    neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]',
  };
  return (
    <button
      className={`flex items-center justify-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]} ${full ? 'w-full mt-2' : ''}`}
    >
      <Icon className="w-4 h-4" /> {children}
    </button>
  );
};
