import { useState, useEffect } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import Logo from '../assets/logo.png';

// Desktop-first admin: below this width we block the UI entirely and show a
// "not ready on mobile" screen instead of letting the layout break.
const BREAKPOINT = 1024;

export function useIsMobile() {
  const [mobile, setMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < BREAKPOINT : false
  );
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return mobile;
}

export default function MobileBlock() {
  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center px-7 text-center">
      <img src={Logo} alt="Travellingo" className="h-7 mb-10" />

      <div className="relative mb-6">
        <span className="w-20 h-20 rounded-3xl bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center">
          <Monitor className="w-10 h-10" />
        </span>
        <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-white border border-[#E6EAF1] flex items-center justify-center text-[#94A3B8]">
          <Smartphone className="w-4 h-4" />
        </span>
      </div>

      <h1 className="text-[20px] font-bold text-[#0F172A]">Mobile version isn’t ready yet</h1>
      <p className="text-[13.5px] text-[#64748B] mt-2 max-w-[320px] leading-relaxed">
        The Travellingo admin panel is built for desktop. Please open it on a
        laptop or computer for the full experience — a mobile layout is coming soon.
      </p>

      <span className="inline-flex items-center gap-1.5 mt-7 text-[12.5px] font-semibold text-[#0065FE] bg-[#EAF2FF] rounded-full px-3.5 py-1.5">
        <Monitor className="w-3.5 h-3.5" /> Best viewed on desktop
      </span>
    </div>
  );
}
