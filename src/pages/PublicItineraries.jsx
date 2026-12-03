import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  X,
  Star,
  Bookmark,
  PlayCircle,
  Flag,
  Sparkles,
  MapPin,
  CalendarRange,
  EyeOff,
  Eye,
  ExternalLink,
  Layers,
  Info,
  ChevronRight,
  Building2,
  Utensils,
  Landmark,
} from 'lucide-react';

/*
 * Public Itineraries & Community — FULL UI, sample data only (no backend wired).
 * Mirrors §8 of the Admin v2 spec: searchable list with author, destination,
 * days, rating, saves, uses, status and reports; featured slots, editorial
 * collections and promotion windows (start/end); public content kept separate
 * from the owner's private copies. Field names mirror the website's itinerary
 * cards (title / location / days / rating / reviews / placesCount / author).
 */

const STATUS = {
  published: { label: 'Published', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  review: { label: 'Under review', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
  hidden: { label: 'Hidden', cls: 'text-[#B42318] bg-[#FEECEC]' },
  draft: { label: 'Draft', cls: 'text-[#475569] bg-[#F1F5F9]' },
};
const COLLECTIONS = ['None', 'Weekend Escapes', 'City Breaks', 'Hidden Gems', 'Editor’s Picks'];
const SORTS = [['saves', 'Most saved'], ['rating', 'Top rated'], ['uses', 'Most used'], ['new', 'Newest']];

// Deterministic gradient thumbnail (no external images — keeps the demo offline).
const grad = (s) => {
  const sets = [
    ['#0065FE', '#3C8CFF'],
    ['#7C3AED', '#A78BFA'],
    ['#12B76A', '#4ADE80'],
    ['#EE562F', '#FB923C'],
    ['#0EA5E9', '#38BDF8'],
    ['#DB2777', '#F472B6'],
  ];
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  const [a, b] = sets[Math.abs(h) % sets.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
};

const img = (id) => `https://images.unsplash.com/photo-${id}?q=80&w=800&auto=format&fit=crop`;
const ITINS = [
  { id: 'i1', title: 'Weekend in Belgrade', location: 'Belgrade, Serbia', author: 'Tomislav K.', authorCount: 12, days: 3, places: 11, attractions: 5, restaurants: 3, rating: 4.8, reviews: 1320, saves: 2140, uses: 870, reports: 0, status: 'published', featured: true, collection: 'City Breaks', published: '2026-02-11', image: img('1601581875309-fafbf2d3ed3a') },
  { id: 'i2', title: '7 Days in Paradise', location: 'Bali, Indonesia', author: 'wanderlust_max', authorCount: 24, days: 7, places: 28, attractions: 9, restaurants: 11, rating: 4.6, reviews: 980, saves: 3420, uses: 1540, reports: 2, status: 'review', featured: false, collection: 'None', published: '2026-05-02', image: img('1537996194471-e657df975ab4') },
  { id: 'i3', title: 'Romantic Rome', location: 'Rome, Italy', author: 'Marco', authorCount: 38, days: 3, places: 18, attractions: 6, restaurants: 7, rating: 4.9, reviews: 2154, saves: 5120, uses: 2600, reports: 0, status: 'published', featured: true, collection: 'Editor’s Picks', published: '2025-12-19', image: img('1552832230-c0197dd311b5') },
  { id: 'i4', title: 'Hidden Gems of Niš', location: 'Niš, Serbia', author: 'trip_poster', authorCount: 4, days: 2, places: 9, attractions: 4, restaurants: 2, rating: 3.4, reviews: 61, saves: 210, uses: 48, reports: 3, status: 'hidden', featured: false, collection: 'None', published: '2026-04-20', image: img('1513622470522-26c3c8a854bc') },
  { id: 'i5', title: 'Tokyo in Neon', location: 'Tokyo, Japan', author: 'Hana S.', authorCount: 7, days: 5, places: 22, attractions: 8, restaurants: 9, rating: 4.7, reviews: 1480, saves: 2980, uses: 1210, reports: 0, status: 'published', featured: false, collection: 'Hidden Gems', published: '2026-01-07', image: img('1540959733332-eab4deabeeaf') },
  { id: 'i6', title: 'Barcelona by the Sea', location: 'Barcelona, Spain', author: 'Sofia R.', authorCount: 15, days: 4, places: 20, attractions: 7, restaurants: 8, rating: 4.5, reviews: 760, saves: 1640, uses: 720, reports: 1, status: 'published', featured: false, collection: 'Weekend Escapes', published: '2026-03-15', image: img('1583422409516-2895a77efded') },
  { id: 'i7', title: 'Paris in Spring', location: 'Paris, France', author: 'Elena P.', authorCount: 21, days: 4, places: 24, attractions: 10, restaurants: 9, rating: 4.8, reviews: 1890, saves: 4010, uses: 1980, reports: 0, status: 'published', featured: true, collection: 'City Breaks', published: '2025-11-28', image: img('1502602898657-3e91760cbb34') },
  { id: 'i8', title: 'Backpacking the Alps', location: 'Innsbruck, Austria', author: 'james_ob', authorCount: 9, days: 6, places: 16, attractions: 6, restaurants: 4, rating: 4.3, reviews: 410, saves: 980, uses: 320, reports: 0, status: 'draft', featured: false, collection: 'None', published: '—', image: img('1506905925346-21bda4d32df4') },
];

const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`);

export default function PublicItineraries() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('saves');
  const [selected, setSelected] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const arr = ITINS.filter(
      (it) =>
        (status === 'all' ||
          (status === 'featured' ? it.featured : status === 'reported' ? it.reports > 0 : it.status === status)) &&
        (!q || it.title.toLowerCase().includes(q) || it.location.toLowerCase().includes(q) || it.author.toLowerCase().includes(q))
    );
    const key = { saves: 'saves', rating: 'rating', uses: 'uses', new: 'published' }[sort];
    return [...arr].sort((a, b) => (sort === 'new' ? (b.published > a.published ? 1 : -1) : b[key] - a[key]));
  }, [query, status, sort]);

  const stats = {
    published: ITINS.filter((i) => i.status === 'published').length,
    featured: ITINS.filter((i) => i.featured).length,
    reported: ITINS.filter((i) => i.reports > 0).length,
    hidden: ITINS.filter((i) => i.status === 'hidden').length,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Public Itineraries</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">
          Curate, feature and moderate community itineraries · <span className="text-[#94A3B8]">sample data</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          ['Published', stats.published, '#12B76A'],
          ['Featured', stats.featured, '#0065FE'],
          ['Reported', stats.reported, '#B7791F'],
          ['Hidden', stats.hidden, '#B42318'],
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
            placeholder="Search title, destination or author…"
            className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]"
          />
        </div>
        <Select value={status} onChange={setStatus} icon={Filter} options={[['all', 'All'], ['published', 'Published'], ['featured', 'Featured'], ['reported', 'Reported'], ['hidden', 'Hidden'], ['draft', 'Draft']]} />
        <Select value={sort} onChange={setSort} options={SORTS} />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((it) => (
          <button
            key={it.id}
            onClick={() => setSelected(it)}
            className="text-left bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden hover:shadow-[0_14px_32px_-16px_rgba(2,17,51,0.3)] hover:-translate-y-0.5 transition cursor-pointer"
          >
            <div className="relative h-[120px] overflow-hidden" style={{ background: grad(it.title) }}>
              {it.image && (
                <img
                  src={it.image}
                  alt=""
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/15" />
              <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                <Badge cls={`${STATUS[it.status].cls} shadow-sm`}>{STATUS[it.status].label}</Badge>
                {it.featured && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0065FE] bg-white rounded-md px-2 py-0.5 shadow-sm">
                    <Sparkles className="w-3 h-3" /> Featured
                  </span>
                )}
              </div>
              {it.reports > 0 && (
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#EE562F] rounded-md px-2 py-0.5 shadow-sm">
                  <Flag className="w-3 h-3" /> {it.reports}
                </span>
              )}
              <div className="absolute bottom-2.5 left-3 right-3">
                <p className="text-white font-bold text-[16px] leading-tight drop-shadow">{it.title}</p>
                <p className="text-white/85 text-[12px] flex items-center gap-1"><MapPin className="w-3 h-3" />{it.location}</p>
              </div>
            </div>
            <div className="p-3.5">
              <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                <span className="flex items-center gap-1"><CalendarRange className="w-3.5 h-3.5" /> {it.days} days · {it.places} places</span>
                <span className="flex items-center gap-1 text-[#334155] font-semibold"><Star className="w-3.5 h-3.5 text-[#F5AB00] fill-[#F5AB00]" /> {it.rating}</span>
              </div>
              <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-[#F0F2F6] text-[12px] text-[#64748B]">
                <span className="truncate">by <b className="text-[#334155] font-semibold">{it.author}</b></span>
                <span className="flex items-center gap-2.5 shrink-0">
                  <span className="flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" /> {fmt(it.saves)}</span>
                  <span className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> {fmt(it.uses)}</span>
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
      {list.length === 0 && (
        <div className="bg-white border border-[#E6EAF1] rounded-2xl p-10 text-center text-[13px] text-[#94A3B8] mt-4">
          No itineraries match your filters.
        </div>
      )}

      <ItinDrawer itin={selected} onClose={() => setSelected(null)} />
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

function ItinDrawer({ itin, onClose }) {
  const [featured, setFeatured] = useState(false);
  const [collection, setCollection] = useState('None');
  if (!itin) return null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
      <div className="relative w-full max-w-[480px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
        {/* cover */}
        <div className="relative h-[150px] shrink-0 overflow-hidden" style={{ background: grad(itin.title) }}>
          {itin.image && (
            <img
              src={itin.image}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/20" />
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 flex items-center justify-center text-[#334155] hover:bg-white transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-4 right-4">
            <div className="flex gap-1.5 mb-1.5">
              <Badge cls={`${STATUS[itin.status].cls} shadow-sm`}>{STATUS[itin.status].label}</Badge>
              {itin.featured && <Badge cls="text-[#0065FE] bg-white shadow-sm">Featured</Badge>}
            </div>
            <h3 className="text-white font-bold text-[20px] leading-tight drop-shadow">{itin.title}</h3>
            <p className="text-white/90 text-[12.5px] flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{itin.location}</p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* author + stats */}
          <div className="flex items-center justify-between">
            <p className="text-[13px] text-[#64748B]">by <b className="text-[#334155]">{itin.author}</b> · {itin.authorCount} public itineraries</p>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              [Star, itin.rating, 'Rating'],
              [Bookmark, fmt(itin.saves), 'Saves'],
              [PlayCircle, fmt(itin.uses), 'Uses'],
              [Flag, itin.reports, 'Reports'],
            ].map(([Icon, v, l], i) => (
              <div key={i} className="rounded-xl bg-[#F6F8FC] p-2.5 text-center">
                <Icon className="w-4 h-4 text-[#0065FE] mx-auto" />
                <p className="text-[15px] font-bold text-[#0F172A] mt-1">{v}</p>
                <p className="text-[10.5px] text-[#94A3B8]">{l}</p>
              </div>
            ))}
          </div>

          {/* composition */}
          <Section title="Itinerary">
            <div className="flex items-center gap-4 text-[12.5px] text-[#475569]">
              <span className="flex items-center gap-1"><CalendarRange className="w-4 h-4 text-[#94A3B8]" /> {itin.days} days</span>
              <span className="flex items-center gap-1"><Building2 className="w-4 h-4 text-[#94A3B8]" /> {itin.places} places</span>
              <span className="flex items-center gap-1"><Landmark className="w-4 h-4 text-[#94A3B8]" /> {itin.attractions}</span>
              <span className="flex items-center gap-1"><Utensils className="w-4 h-4 text-[#94A3B8]" /> {itin.restaurants}</span>
            </div>
            <Row k="Published" v={itin.published} />
          </Section>

          {/* featured / editorial */}
          <Section title="Featured & editorial">
            <label className="flex items-center justify-between rounded-xl border border-[#E6EAF1] px-3 py-2.5 cursor-pointer">
              <span className="flex items-center gap-2 text-[13px] text-[#334155]"><Sparkles className="w-4 h-4 text-[#0065FE]" /> Feature on homepage</span>
              <button
                type="button"
                onClick={() => setFeatured((f) => !f)}
                className={`relative w-10 h-5 rounded-full transition ${featured ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${featured ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#64748B] flex items-center gap-1 shrink-0"><Layers className="w-3.5 h-3.5" /> Collection</span>
              <select value={collection} onChange={(e) => setCollection(e.target.value)} className="flex-1 appearance-none bg-white border border-[#E6EAF1] rounded-lg text-[12.5px] px-2.5 py-1.5 outline-none cursor-pointer">
                {COLLECTIONS.map((c) => (<option key={c}>{c}</option>))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#64748B]">Promotion start</span>
                <input type="date" className="mt-1 w-full rounded-lg border border-[#E6EAF1] px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[#0065FE]" />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#64748B]">Promotion end</span>
                <input type="date" className="mt-1 w-full rounded-lg border border-[#E6EAF1] px-2.5 py-1.5 text-[12.5px] outline-none focus:border-[#0065FE]" />
              </label>
            </div>
          </Section>

          {/* actions */}
          <Section title="Actions">
            <div className="grid grid-cols-2 gap-2">
              <ActionBtn icon={itin.status === 'hidden' ? Eye : EyeOff} tone="warn">
                {itin.status === 'hidden' ? 'Unhide' : 'Hide / unpublish'}
              </ActionBtn>
              <ActionBtn icon={Flag} tone="neutral">View reports ({itin.reports})</ActionBtn>
              <ActionBtn icon={ExternalLink} tone="neutral">Open on site</ActionBtn>
              <ActionBtn icon={Sparkles} tone="neutral">Save featuring</ActionBtn>
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2">
              <Info className="w-3.5 h-3.5" /> Public content is separate from the owner’s private copies &amp; bookings. Actions are logged.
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
    <div className="space-y-2">{children}</div>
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
