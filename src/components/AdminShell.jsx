import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { visibleNav, ALL_ITEMS } from '../nav';
import Logo from '../assets/logo.png';

const ROLE_LABEL = {
  owner: 'Owner',
  admin: 'Admin',
  moderator: 'Moderator',
  support: 'Support',
};

export default function AdminShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const role = user?.role || 'support';
  const groups = visibleNav(role);
  const current = ALL_ITEMS.find((it) => location.pathname.startsWith(it.path));
  const name = user?.display_name || user?.username || user?.email || 'Staff';
  const initials = (name || 'S').trim().slice(0, 1).toUpperCase();

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#F6F8FC] font-sans text-[#0F172A]">
      {/* ---------------- Sidebar ---------------- */}
      <aside
        className={`shrink-0 h-full bg-white border-r border-[#E6EAF1] flex flex-col transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        {/* Brand */}
        <div className="h-16 shrink-0 flex items-center gap-2 px-4 border-b border-[#F0F2F6]">
          <img src={Logo} alt="Travellingo" className="h-[30px]" />
          {!collapsed && (
            <span className="text-[12px] font-bold text-[#0065FE] bg-[#EAF2FF] rounded-full px-2 py-0.5">
              Admin
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 min-h-0 overflow-y-auto blue-scrollbar px-2.5 py-3 space-y-4">
          {groups.map((g) => (
            <div key={g.group}>
              {!collapsed && (
                <p className="px-2.5 mb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  {g.group}
                </p>
              )}
              <div className="space-y-0.5">
                {g.items.map((it) => (
                  <NavLink
                    key={it.path}
                    to={it.path}
                    title={collapsed ? it.label : undefined}
                    className={({ isActive }) =>
                      `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition ${
                        isActive
                          ? 'bg-[#EAF2FF] text-[#0065FE]'
                          : 'text-[#475569] hover:bg-[#F4F6FA] hover:text-[#0F172A]'
                      } ${collapsed ? 'justify-center' : ''}`
                    }
                  >
                    <it.icon className="w-[18px] h-[18px] shrink-0" />
                    {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
                    {!collapsed && it.soon && (
                      <span className="text-[9px] font-bold uppercase text-[#94A3B8] bg-[#F1F5F9] rounded px-1.5 py-0.5">
                        Soon
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="h-11 shrink-0 border-t border-[#F0F2F6] flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#64748B] hover:bg-[#F4F6FA] transition cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <><PanelLeftClose className="w-4 h-4" /> Collapse</>}
        </button>
      </aside>

      {/* ---------------- Main ---------------- */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="h-16 shrink-0 bg-white border-b border-[#E6EAF1] flex items-center justify-between px-6">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-[#94A3B8]">{current?.group || 'Admin'}</p>
            <h1 className="text-[17px] font-bold text-[#0F172A] truncate">
              {current?.label || 'Travellingo Admin'}
            </h1>
          </div>

          {/* Account menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
              className="flex items-center gap-2.5 rounded-xl border border-[#E6EAF1] pl-1.5 pr-2.5 py-1.5 hover:bg-[#F4F6FA] transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-lg bg-[#0065FE] text-white text-[13px] font-bold flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden sm:block text-left leading-tight">
                <span className="block text-[13px] font-semibold text-[#0F172A] max-w-[140px] truncate">
                  {name}
                </span>
                <span className="block text-[11px] text-[#0065FE] font-medium">
                  {ROLE_LABEL[role] || role}
                </span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-[220px] bg-white border border-[#E6EAF1] rounded-xl shadow-[0_18px_44px_-12px_rgba(2,17,51,0.25)] p-1.5 z-50">
                <div className="px-3 py-2">
                  <p className="text-[13px] font-semibold text-[#0F172A] truncate">{name}</p>
                  <p className="text-[12px] text-[#64748B] truncate">{user?.email}</p>
                </div>
                <div className="border-t border-[#F0F2F6] my-1" />
                <button
                  onMouseDown={async () => {
                    await logout();
                    navigate('/login', { replace: true });
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium text-[#EE562F] hover:bg-[#FDECEC] transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-h-0 overflow-y-auto blue-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
