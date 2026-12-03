import { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Smartphone,
  Clock,
  Monitor,
  Check,
  X,
  ShieldAlert,
  Info,
  Ban,
  Trash2,
  Crown,
  Shield,
  Flag,
} from 'lucide-react';

/*
 * Staff Roles & Permissions (§1) — FULL UI, sample data only (no backend).
 * Mirrors §1: Owner / Admin / Moderator roles with EXPLICIT granular permissions
 * (deny by default), a permission matrix, staff invitations, role changes,
 * suspension / removal, last login, active sessions and MFA status. High-risk
 * operations require re-authentication and are audited. Passwords are never
 * shown or reset from here. The permission catalog and role defaults match the
 * backend rbac package exactly.
 */

// Exact catalog + labels from rbac.go (stable permission strings).
const PERMS = [
  ['dashboard.view', 'View dashboard'],
  ['users.view', 'View users'],
  ['user.suspend', 'Suspend users'],
  ['user.role', 'Change user roles'],
  ['content.moderate', 'Moderate content'],
  ['reports.handle', 'Handle reports'],
  ['catalog.edit', 'Edit POI catalog'],
  ['billing.view', 'View billing'],
  ['billing.refund', 'Issue refunds'],
  ['ai.configure', 'Configure AI'],
  ['routing.configure', 'Configure routing'],
  ['staff.manage', 'Manage staff'],
  ['audit.read', 'Read audit log'],
  ['privacy.export', 'Export privacy data'],
];

const MODERATOR = ['dashboard.view', 'users.view', 'content.moderate', 'reports.handle'];
const ADMIN = [...MODERATOR, 'user.suspend', 'user.role', 'catalog.edit', 'billing.view', 'audit.read'];
const OWNER = PERMS.map((p) => p[0]);

const ROLE_DEFAULTS = { owner: OWNER, admin: ADMIN, moderator: MODERATOR };
const ROLE_META = {
  owner: { label: 'Owner', icon: Crown, cls: 'text-[#B7791F] bg-[#FDF3E2]', c: '#B7791F' },
  admin: { label: 'Admin', icon: Shield, cls: 'text-[#0065FE] bg-[#EAF2FF]', c: '#0065FE' },
  moderator: { label: 'Moderator', icon: Flag, cls: 'text-[#7C3AED] bg-[#F3EEFE]', c: '#7C3AED' },
};

const STAFF = [
  { id: 'ST-1', name: 'Ivan Urošević', email: 'owner@travellingo.com', role: 'owner', mfa: true, last: '2 min ago', sessions: 2, status: 'active' },
  { id: 'ST-2', name: 'Ana Jovanović', email: 'ana@travellingo.com', role: 'admin', mfa: true, last: '1h ago', sessions: 1, status: 'active' },
  { id: 'ST-3', name: 'Marko Petrović', email: 'marko@travellingo.com', role: 'moderator', mfa: false, last: 'yesterday', sessions: 1, status: 'active' },
  { id: 'ST-4', name: 'Jelena Nikolić', email: 'jelena@travellingo.com', role: 'moderator', mfa: true, last: '3 days ago', sessions: 0, status: 'active' },
  { id: 'ST-5', name: 'Nikola Ilić', email: 'nikola@travellingo.com', role: 'admin', mfa: false, last: '2 weeks ago', sessions: 0, status: 'suspended' },
];

const Badge = ({ cls, children }) => <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

export default function Staff() {
  const [sel, setSel] = useState(null);
  const [invite, setInvite] = useState(false);
  const mfaCount = STAFF.filter((s) => s.mfa).length;

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Staff Roles &amp; Permissions</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">Explicit grants · deny by default · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <button onClick={() => setInvite(true)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white bg-[#0065FE] rounded-lg px-4 py-2 hover:bg-[#0052cc] transition cursor-pointer"><UserPlus className="w-4 h-4" /> Invite staff</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[['Total staff', STAFF.length, '#0065FE'], ['Admins', STAFF.filter((s) => s.role === 'admin').length, '#0065FE'], ['MFA enabled', `${mfaCount}/${STAFF.length}`, '#12B76A'], ['Suspended', STAFF.filter((s) => s.status === 'suspended').length, '#EE562F']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Staff list */}
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden mb-5">
        <div className="px-4 py-3 border-b border-[#EEF2F7]"><h3 className="text-[14px] font-bold text-[#0F172A]">Staff members</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Member</th><th className="px-4 py-2.5">Role</th><th className="px-4 py-2.5">MFA</th><th className="px-4 py-2.5 hidden md:table-cell">Last login</th><th className="px-4 py-2.5 hidden lg:table-cell">Sessions</th><th className="px-4 py-2.5">Status</th>
            </tr></thead>
            <tbody>
              {STAFF.map((s) => {
                const rm = ROLE_META[s.role];
                return (
                  <tr key={s.id} onClick={() => setSel(s)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                    <td className="px-4 py-3"><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center text-[12px] font-bold">{s.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><div><p className="font-semibold text-[#334155] text-[13px]">{s.name}</p><p className="text-[11px] text-[#94A3B8]">{s.email}</p></div></div></td>
                    <td className="px-4 py-3"><Badge cls={rm.cls}><rm.icon className="w-3 h-3" />{rm.label}</Badge></td>
                    <td className="px-4 py-3">{s.mfa ? <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#12B76A]"><ShieldCheck className="w-3.5 h-3.5" />On</span> : <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B7791F]"><ShieldAlert className="w-3.5 h-3.5" />Off</span>}</td>
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden md:table-cell">{s.last}</td>
                    <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden lg:table-cell">{s.sessions}</td>
                    <td className="px-4 py-3"><Badge cls={s.status === 'active' ? 'text-[#12B76A] bg-[#E8F7EE]' : 'text-[#EE562F] bg-[#FDECEC]'}>{s.status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permission matrix */}
      <h3 className="text-[14px] font-bold text-[#0F172A] mb-2.5">Role permission matrix</h3>
      <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="text-[11px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
              <th className="px-4 py-2.5">Permission</th>
              {Object.keys(ROLE_META).map((r) => <th key={r} className="px-4 py-2.5 text-center">{ROLE_META[r].label}</th>)}
            </tr></thead>
            <tbody>
              {PERMS.map(([id, label]) => (
                <tr key={id} className="border-b border-[#F4F6FA] last:border-0">
                  <td className="px-4 py-2.5"><p className="text-[13px] font-medium text-[#334155]">{label}</p><p className="text-[10.5px] font-mono text-[#94A3B8]">{id}</p></td>
                  {Object.keys(ROLE_META).map((r) => {
                    const has = ROLE_DEFAULTS[r].includes(id);
                    return <td key={r} className="px-4 py-2.5 text-center">{has ? <Check className="w-4 h-4 text-[#12B76A] inline" /> : <span className="text-[#CBD5E1]">—</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#EEF2F7]"><p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]"><Info className="w-3.5 h-3.5" /> Defaults shown. A member's effective permissions are their role defaults plus per-user overrides. Server-side, deny by default.</p></div>
      </div>

      {sel && <StaffDrawer s={sel} onClose={() => setSel(null)} />}
      {invite && <InviteModal onClose={() => setInvite(false)} />}
    </div>
  );
}

function StaffDrawer({ s, onClose }) {
  const [role, setRole] = useState(s.role);
  const base = ROLE_DEFAULTS[role];
  const rm = ROLE_META[role];
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[460px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        <div className="p-5 border-b border-[#EEF2F7]">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center text-[15px] font-bold">{s.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
            <div><h3 className="text-[16px] font-bold text-[#0F172A]">{s.name}</h3><p className="text-[12.5px] text-[#64748B]">{s.email}</p></div>
          </div>
        </div>
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            <Stat label="MFA" value={s.mfa ? 'On' : 'Off'} good={s.mfa} />
            <Stat label="Sessions" value={s.sessions} />
            <Stat label="Last login" value={s.last} />
          </div>

          <Section title="Role">
            <div className="flex gap-2">
              {Object.keys(ROLE_META).map((r) => (
                <button key={r} onClick={() => setRole(r)} className={`flex-1 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold py-2 rounded-lg border transition cursor-pointer ${role === r ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#64748B]'}`}>{ROLE_META[r].label}</button>
              ))}
            </div>
          </Section>

          <Section title={`Effective permissions (${base.length})`}>
            <div className="grid grid-cols-1 gap-1.5">
              {PERMS.map(([id, label]) => {
                const on = base.includes(id);
                return (
                  <div key={id} className={`flex items-center justify-between rounded-lg px-3 py-1.5 ${on ? 'bg-[#F6FAFF]' : ''}`}>
                    <span className={`text-[12.5px] ${on ? 'text-[#334155]' : 'text-[#94A3B8]'}`}>{label}</span>
                    {on ? <Check className="w-4 h-4 text-[#12B76A]" /> : <span className="text-[#CBD5E1] text-[12px]">—</span>}
                  </div>
                );
              })}
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><Info className="w-3.5 h-3.5" /> {rm.label} defaults. Per-user overrides can add or remove grants.</p>
          </Section>

          <Section title="Active sessions">
            {s.sessions > 0 ? (
              <div className="rounded-xl border border-[#EEF2F7] p-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-[12.5px] text-[#475569]"><Monitor className="w-4 h-4 text-[#0065FE]" /> {s.sessions} active · last {s.last}</span>
                <button className="text-[12px] font-semibold text-[#EE562F] hover:underline cursor-pointer">Revoke all</button>
              </div>
            ) : <p className="text-[12.5px] text-[#94A3B8]">No active sessions.</p>}
          </Section>

          <Section title="Actions">
            <div className="grid grid-cols-2 gap-2">
              <ActionBtn><KeyRound className="w-4 h-4" /> Reset MFA</ActionBtn>
              <ActionBtn><Clock className="w-4 h-4" /> Force sign-out</ActionBtn>
              <ActionBtn danger><Ban className="w-4 h-4" /> {s.status === 'suspended' ? 'Reinstate' : 'Suspend'}</ActionBtn>
              <ActionBtn danger><Trash2 className="w-4 h-4" /> Remove</ActionBtn>
            </div>
          </Section>

          <p className="flex items-start gap-1.5 text-[11px] text-[#94A3B8] leading-snug"><ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-px text-[#B7791F]" /> Role changes, suspension and removal require re-authentication and are written to the audit log. Passwords are never shown or reset from here — only MFA can be reset.</p>
        </div>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}

function InviteModal({ onClose }) {
  const [role, setRole] = useState('moderator');
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0B1220]/50" onClick={onClose} />
      <div className="relative w-full max-w-[420px] bg-white rounded-2xl shadow-xl p-5 animate-[pop_.18s_ease-out]">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
        <div className="w-11 h-11 rounded-xl bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center"><UserPlus className="w-5 h-5" /></div>
        <h3 className="text-[16px] font-bold text-[#0F172A] mt-3">Invite staff member</h3>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">They set their own password and enroll MFA on first sign-in.</p>
        <div className="mt-4 space-y-3">
          <div><p className="text-[11.5px] font-semibold text-[#64748B] mb-1">Email</p><input placeholder="name@travellingo.com" className="w-full border border-[#E6EAF1] rounded-lg text-[13px] px-3 py-2 outline-none focus:border-[#0065FE]" /></div>
          <div><p className="text-[11.5px] font-semibold text-[#64748B] mb-1">Role</p>
            <div className="flex gap-2">
              {Object.keys(ROLE_META).map((r) => (
                <button key={r} onClick={() => setRole(r)} className={`flex-1 text-[12.5px] font-semibold py-2 rounded-lg border transition cursor-pointer ${role === r ? 'border-[#0065FE] bg-[#EAF2FF] text-[#0065FE]' : 'border-[#E6EAF1] text-[#64748B]'}`}>{ROLE_META[r].label}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={onClose} className="flex-1 text-[13px] font-semibold text-[#334155] bg-white border border-[#E6EAF1] rounded-lg py-2.5 hover:bg-[#F8FAFF] cursor-pointer">Cancel</button>
          <button onClick={onClose} className="flex-1 text-[13px] font-semibold text-white bg-[#0065FE] rounded-lg py-2.5 hover:bg-[#0052cc] cursor-pointer">Send invite</button>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-3"><Info className="w-3.5 h-3.5" /> MFA is mandatory for all staff. Invite is audited.</p>
        <style>{`@keyframes pop{from{transform:scale(.96);opacity:0}to{transform:none;opacity:1}}`}</style>
      </div>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div><p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">{title}</p>{children}</div>
);
const Stat = ({ label, value, good }) => (
  <div className="rounded-xl bg-[#F6F8FC] p-2.5 text-center"><p className={`text-[14px] font-bold ${good ? 'text-[#12B76A]' : 'text-[#0F172A]'}`}>{value}</p><p className="text-[10.5px] text-[#94A3B8]">{label}</p></div>
);
const ActionBtn = ({ children, danger }) => (
  <button className={`inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${danger ? 'border-[#F4C7C0] text-[#EE562F] hover:bg-[#FDECEC]' : 'border-[#E6EAF1] text-[#334155] hover:bg-[#F8FAFF]'}`}>{children}</button>
);
