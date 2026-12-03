import { Hammer } from 'lucide-react';

// Temporary content for pages not yet built. Each real page replaces this in turn
// (see ADMIN_PAGES.md for the build order).
export default function Placeholder({ title, group, icon: Icon }) {
  return (
    <div className="max-w-[760px] mx-auto px-6 py-16">
      <div className="bg-white border border-[#E6EAF1] rounded-2xl p-10 text-center">
        <span className="mx-auto w-14 h-14 rounded-2xl bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center">
          {Icon ? <Icon className="w-7 h-7" /> : <Hammer className="w-7 h-7" />}
        </span>
        <p className="mt-5 text-[12px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          {group}
        </p>
        <h2 className="text-[22px] font-bold text-[#0F172A] mt-1">{title}</h2>
        <span className="inline-flex items-center gap-1.5 mt-5 text-[12.5px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded-full px-3 py-1.5">
          <Hammer className="w-3.5 h-3.5" /> Coming soon
        </span>
      </div>
    </div>
  );
}
