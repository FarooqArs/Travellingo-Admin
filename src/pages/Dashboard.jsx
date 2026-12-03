import { ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Placeholder landing page after login. The real Dashboard (Overview / Needs
// Attention / KPIs) is built next — see ADMIN_PAGES.md.
export default function Dashboard() {
  const { user, logout } = useAuth();
  const name = user?.display_name || user?.username || user?.email || 'there';

  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      <header className="h-14 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[#0065FE] text-white flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="text-[15px] font-bold">
            Travellingo <span className="text-[#0065FE]">Admin</span>
          </span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-lg px-3 py-1.5 hover:bg-gray-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </header>

      <main className="max-w-[900px] mx-auto px-6 py-14">
        <p className="text-[13px] font-semibold text-[#0065FE] uppercase tracking-wide">
          Signed in · {user?.role}
        </p>
        <h1 className="text-[28px] font-bold mt-1">Welcome back, {name}.</h1>
        <p className="text-[14px] text-[#64748B] mt-2 max-w-[520px]">
          The admin shell and the full navigation (Dashboard, Users &amp; Community, Travel
          Data, AI &amp; Features, Business, Communication, System) are built next, page by
          page. See <code className="text-[#0065FE]">ADMIN_PAGES.md</code>.
        </p>
      </main>
    </div>
  );
}
