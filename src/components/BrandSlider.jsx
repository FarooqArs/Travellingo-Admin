import { useEffect, useState } from 'react';
import { ShieldCheck, MapPin } from 'lucide-react';
import WhiteLogo from '../assets/whitelogo.png';
import Auth1 from '../assets/login1.webp';
import Auth2 from '../assets/login2.webp';
import Auth3 from '../assets/login3.webp';

// Left-hand hero slider — the same Travellingo auth photos, with admin copy.
const slides = [
  { img: Auth1, place: 'Paris, France' },
  { img: Auth2, place: 'Passu Cones, Pakistan' },
  { img: Auth3, place: 'Krabi, Thailand' },
];

export default function BrandSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0">
      {slides.map((slide, i) => (
        <img
          key={i}
          src={slide.img}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0 }}
        />
      ))}

      {/* Legibility overlay — brand blue tint + dark gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a44]/80 via-[#0b1a44]/15 to-[#0065FE]/25" />

      {/* Top-left brand */}
      <div className="absolute top-8 left-9 z-10">
        <img src={WhiteLogo} className="h-[46px]" alt="Travellingo" />
        <span className="mt-2 inline-flex items-center gap-1.5 text-white text-[11px] font-semibold bg-white/15 border border-white/25 rounded-full px-2.5 py-1 backdrop-blur-sm">
          <ShieldCheck className="w-3.5 h-3.5" /> Admin Console
        </span>
      </div>

      {/* Bottom-left content */}
      <div className="absolute bottom-9 left-9 right-9 z-10">
        <h2 className="text-white text-[40px] leading-[1.08] font-bold drop-shadow mb-3">
          Run Travellingo,
          <br /> end to end.
        </h2>
        <p className="text-white/85 text-[15px] font-normal mb-6 max-w-[380px]">
          Users, content, travel data, AI, subscriptions and platform health — with
          server-enforced permissions and a full audit trail.
        </p>

        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <span
                key={i}
                onClick={() => setCurrent(i)}
                className="h-1.5 rounded-full cursor-pointer transition-all duration-300"
                style={{
                  width: i === current ? '26px' : '14px',
                  background: i === current ? '#fff' : 'rgba(255,255,255,0.45)',
                }}
              />
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-white/85 text-[13px]">
            <MapPin className="w-3.5 h-3.5" />
            <span className="font-semibold text-white">{slides[current].place}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
