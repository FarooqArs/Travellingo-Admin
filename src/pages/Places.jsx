import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  X,
  Landmark,
  Church,
  Building2,
  Trees,
  Utensils,
  ShoppingBag,
  MapPin,
  Star,
  Clock,
  Users,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  History,
  GitMerge,
  EyeOff,
  Save,
  Globe,
  Database,
  Pencil,
  BadgeCheck,
  ChevronRight,
} from 'lucide-react';

/*
 * Places & Destinations / POI Catalog — FULL UI, sample data only (no backend).
 * Mirrors §10 of the Admin v2 spec: POI CRUD, categories, price / visit-duration
 * / map fields; provider & source metadata (provider, external ID, attribution,
 * fetched-at, last-verified, confidence, sync status); manually-curated vs
 * provider-synced fields; version history + rollback; merge duplicates.
 * Place/Destination fields mirror the backend catalog structs. Belgrade places
 * are the real seed data.
 */

const CAT = {
  landmark: { label: 'Landmark', icon: Landmark, color: '#F5AB00' },
  church: { label: 'Church', icon: Church, color: '#7C3AED' },
  museum: { label: 'Museum', icon: Building2, color: '#0EA5E9' },
  monument: { label: 'Monument', icon: Landmark, color: '#EE562F' },
  park: { label: 'Park', icon: Trees, color: '#12B76A' },
  food: { label: 'Food', icon: Utensils, color: '#EE562F' },
  shopping: { label: 'Shopping', icon: ShoppingBag, color: '#DB2777' },
};
const STATUS = {
  live: { label: 'Live', cls: 'text-[#12B76A] bg-[#E8F7EE]' },
  draft: { label: 'Draft', cls: 'text-[#475569] bg-[#F1F5F9]' },
  closed: { label: 'Closed', cls: 'text-[#B42318] bg-[#FEECEC]' },
  review: { label: 'Needs review', cls: 'text-[#B7791F] bg-[#FEF6E7]' },
};
const SOURCE = {
  manual: { label: 'Curated', cls: 'text-[#0065FE] bg-[#EAF2FF]', icon: Pencil },
  osm: { label: 'OpenStreetMap', cls: 'text-[#12B76A] bg-[#E8F7EE]', icon: Globe },
  stadia: { label: 'Stadia', cls: 'text-[#7C3AED] bg-[#F3EEFF]', icon: Database },
};

const heroImg = (id) => `https://images.unsplash.com/photo-${id}?q=80&w=800&auto=format&fit=crop`;

const PLACES = [
  { id: 'p1', name: 'Belgrade Fortress (Kalemegdan)', city: 'Belgrade', category: 'landmark', price: 'Free', visit: 90, best: 'Sunset', crowd: 'High', rating: 4.7, reviews: 1320, status: 'live', source: 'manual', externalId: 'osm:way/123', confidence: 98, verified: '2026-10-02', lat: 44.8225, lng: 20.4514 },
  { id: 'p2', name: 'Temple of Saint Sava', city: 'Belgrade', category: 'church', price: 'Free', visit: 60, best: 'Morning', crowd: 'Medium', rating: 4.8, reviews: 1105, status: 'live', source: 'manual', externalId: 'osm:way/456', confidence: 97, verified: '2026-09-20', lat: 44.7983, lng: 20.4692 },
  { id: 'p3', name: 'Knez Mihailova Street', city: 'Belgrade', category: 'landmark', price: 'Free', visit: 45, best: 'Afternoon', crowd: 'High', rating: 4.6, reviews: 870, status: 'live', source: 'osm', externalId: 'osm:way/789', confidence: 91, verified: '2026-08-11', lat: 44.8176, lng: 20.4569 },
  { id: 'p4', name: 'Nikola Tesla Museum', city: 'Belgrade', category: 'museum', price: 'RSD 800', visit: 60, best: 'Morning', crowd: 'Medium', rating: 4.6, reviews: 940, status: 'live', source: 'stadia', externalId: 'stadia:venue/55', confidence: 88, verified: '2026-07-30', lat: 44.8030, lng: 20.4740 },
  { id: 'p5', name: 'Skadarlija', city: 'Belgrade', category: 'landmark', price: 'RSD 2000', visit: 90, best: 'Evening', crowd: 'Medium', rating: 4.5, reviews: 760, status: 'review', source: 'osm', externalId: 'osm:way/321', confidence: 72, verified: '2026-03-04', lat: 44.8186, lng: 20.4647 },
  { id: 'p6', name: 'Ada Ciganlija', city: 'Belgrade', category: 'park', price: 'Free', visit: 120, best: 'Afternoon', crowd: 'Medium', rating: 4.5, reviews: 1010, status: 'live', source: 'manual', externalId: '—', confidence: 95, verified: '2026-10-10', lat: 44.7889, lng: 20.4036 },
  { id: 'p7', name: 'Colosseum', city: 'Rome', category: 'landmark', price: 'EUR 16-22', visit: 120, best: 'Morning', crowd: 'Very High', rating: 4.8, reviews: 2154, status: 'live', source: 'manual', externalId: 'osm:way/900', confidence: 99, verified: '2026-09-01', lat: 41.8902, lng: 12.4922 },
  { id: 'p8', name: 'Trevi Fountain', city: 'Rome', category: 'monument', price: 'Free', visit: 30, best: 'Early morning', crowd: 'Very High', rating: 4.7, reviews: 1890, status: 'live', source: 'osm', externalId: 'osm:node/77', confidence: 94, verified: '2026-08-22', lat: 41.9009, lng: 12.4833 },
  { id: 'p9', name: 'Gardoš Tower (Zemun)', city: 'Belgrade', category: 'monument', price: 'RSD 200', visit: 45, best: 'Sunset', crowd: 'Low', rating: 4.4, reviews: 320, status: 'draft', source: 'osm', externalId: 'osm:way/654', confidence: 64, verified: '—', lat: 44.8440, lng: 20.4057 },
  { id: 'p10', name: 'Old Kafana (closed)', city: 'Belgrade', category: 'food', price: 'RSD 1500', visit: 60, best: 'Evening', crowd: 'Low', rating: 3.9, reviews: 44, status: 'closed', source: 'osm', externalId: 'osm:node/88', confidence: 40, verified: '2025-12-01', lat: 44.8150, lng: 20.4600 },
];

const DESTINATIONS = [
  { id: 'd1', name: 'Belgrade', country: 'Serbia', popular: true, places: 6, lat: 44.7866, lng: 20.4489, image: heroImg('1601581875309-fafbf2d3ed3a') },
  { id: 'd2', name: 'Rome', country: 'Italy', popular: true, places: 4, lat: 41.9028, lng: 12.4964, image: heroImg('1552832230-c0197dd311b5') },
  { id: 'd3', name: 'Paris', country: 'France', popular: true, places: 0, lat: 48.8566, lng: 2.3522, image: heroImg('1502602898657-3e91760cbb34') },
  { id: 'd4', name: 'Tokyo', country: 'Japan', popular: true, places: 0, lat: 35.6895, lng: 139.6917, image: heroImg('1540959733332-eab4deabeeaf') },
  { id: 'd5', name: 'Novi Sad', country: 'Serbia', popular: false, places: 0, lat: 45.2671, lng: 19.8335, image: heroImg('1513622470522-26c3c8a854bc') },
  { id: 'd6', name: 'Bali', country: 'Indonesia', popular: true, places: 0, lat: -8.4095, lng: 115.1889, image: heroImg('1537996194471-e657df975ab4') },
];

export default function Places() {
  const [tab, setTab] = useState('places');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('all');
  const [selPlace, setSelPlace] = useState(null);
  const [selDest, setSelDest] = useState(null);

  const places = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter(
      (p) =>
        (cat === 'all' || p.category === cat) &&
        (status === 'all' || (status === 'incomplete' ? p.confidence < 75 : p.status === status)) &&
        (!q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q))
    );
  }, [query, cat, status]);
  const dests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => !q || d.name.toLowerCase().includes(q) || (d.country || '').toLowerCase().includes(q));
  }, [query]);

  const stats = {
    places: PLACES.length,
    dests: DESTINATIONS.length,
    review: PLACES.filter((p) => p.confidence < 75 || p.status === 'review').length,
    synced: PLACES.filter((p) => p.source !== 'manual').length,
  };

  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0F172A]">Places &amp; Destinations</h2>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">POI catalog &amp; destinations · <span className="text-[#94A3B8]">sample data</span></p>
        </div>
        <button className="flex items-center gap-2 text-[13px] font-semibold text-white bg-[#0065FE] hover:bg-[#0052cc] rounded-xl px-3.5 py-2 transition cursor-pointer">
          <Plus className="w-4 h-4" /> Add {tab === 'places' ? 'place' : 'destination'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[['Places (POIs)', stats.places, '#0065FE'], ['Destinations', stats.dests, '#7C3AED'], ['Needs review', stats.review, '#B7791F'], ['Provider-synced', stats.synced, '#12B76A']].map(([l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <p className="text-[12px] text-[#64748B]">{l}</p>
            <p className="text-[20px] font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white border border-[#E6EAF1] rounded-xl p-1 w-fit mb-3">
        {[['places', 'Places'], ['destinations', 'Destinations']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`text-[13px] font-semibold px-4 py-1.5 rounded-lg transition cursor-pointer ${tab === k ? 'bg-[#EAF2FF] text-[#0065FE]' : 'text-[#64748B] hover:bg-[#F4F6FA]'}`}>{l}</button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E6EAF1] rounded-xl px-3 py-2 flex-1 min-w-[220px] focus-within:border-[#0065FE] transition">
          <Search className="w-4 h-4 text-[#94A3B8]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tab === 'places' ? 'Search places…' : 'Search destinations…'} className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] text-[#0F172A] placeholder:text-[#98A2B3]" />
        </div>
        {tab === 'places' && (
          <>
            <Select value={cat} onChange={setCat} icon={Filter} options={[['all', 'All categories'], ...Object.keys(CAT).map((c) => [c, CAT[c].label])]} />
            <Select value={status} onChange={setStatus} options={[['all', 'All status'], ['live', 'Live'], ['draft', 'Draft'], ['review', 'Needs review'], ['closed', 'Closed'], ['incomplete', 'Low confidence']]} />
          </>
        )}
      </div>

      {tab === 'places' ? (
        <div className="bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11.5px] font-semibold uppercase tracking-wide text-[#94A3B8] border-b border-[#EEF2F7]">
                  <th className="px-4 py-3">Place</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 hidden md:table-cell">Price · Visit</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3 hidden lg:table-cell">Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 hidden xl:table-cell">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {places.map((p) => {
                  const C = CAT[p.category];
                  const S = SOURCE[p.source];
                  return (
                    <tr key={p.id} onClick={() => setSelPlace(p)} className="border-b border-[#F4F6FA] last:border-0 hover:bg-[#F8FAFF] cursor-pointer transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${C.color}18`, color: C.color }}><C.icon className="w-[18px] h-[18px]" /></span>
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#0F172A] truncate">{p.name}</p>
                            <p className="text-[12px] text-[#94A3B8] flex items-center gap-0.5"><MapPin className="w-3 h-3" />{p.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><Badge cls="text-[#475569] bg-[#F1F5F9]">{C.label}</Badge></td>
                      <td className="px-4 py-3 text-[12.5px] text-[#64748B] hidden md:table-cell">{p.price} · {p.visit}m</td>
                      <td className="px-4 py-3 text-[13px] text-[#334155] font-semibold flex items-center gap-1"><Star className="w-3.5 h-3.5 text-[#F5AB00] fill-[#F5AB00]" />{p.rating}</td>
                      <td className="px-4 py-3 hidden lg:table-cell"><Badge cls={S.cls}>{S.label}</Badge></td>
                      <td className="px-4 py-3"><Badge cls={STATUS[p.status].cls}>{STATUS[p.status].label}</Badge></td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${p.confidence}%`, background: p.confidence < 75 ? '#B7791F' : '#12B76A' }} />
                          </div>
                          <span className="text-[11.5px] text-[#64748B]">{p.confidence}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {places.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[#94A3B8]">No places match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {dests.map((d) => (
            <button key={d.id} onClick={() => setSelDest(d)} className="text-left bg-white border border-[#E6EAF1] rounded-2xl overflow-hidden hover:shadow-[0_14px_32px_-16px_rgba(2,17,51,0.3)] hover:-translate-y-0.5 transition cursor-pointer">
              <div className="relative h-[110px] overflow-hidden bg-[#EAF2FF]">
                <img src={d.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-black/10" />
                {d.popular && <span className="absolute top-2.5 left-2.5 text-[11px] font-bold text-[#0065FE] bg-white rounded-md px-2 py-0.5 shadow-sm">Popular</span>}
                <div className="absolute bottom-2.5 left-3 right-3">
                  <p className="text-white font-bold text-[16px] drop-shadow">{d.name}</p>
                  <p className="text-white/85 text-[12px]">{d.country}</p>
                </div>
              </div>
              <div className="p-3.5 flex items-center justify-between text-[12.5px] text-[#64748B]">
                <span className="flex items-center gap-1"><Landmark className="w-3.5 h-3.5" /> {d.places} places</span>
                <span className="text-[11.5px] text-[#94A3B8]">{d.lat.toFixed(3)}, {d.lng.toFixed(3)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <PlaceDrawer place={selPlace} onClose={() => setSelPlace(null)} />
      <DestDrawer dest={selDest} onClose={() => setSelDest(null)} />
    </div>
  );
}

// ---- components -------------------------------------------------------------
const Badge = ({ cls, children }) => <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;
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

const Field = ({ label, value, curated }) => (
  <div>
    <div className="flex items-center gap-1.5 mb-1">
      <span className="text-[11px] font-semibold text-[#64748B]">{label}</span>
      {curated != null && (
        <span className={`text-[9px] font-bold uppercase rounded px-1 py-0.5 ${curated ? 'text-[#0065FE] bg-[#EAF2FF]' : 'text-[#12B76A] bg-[#E8F7EE]'}`}>
          {curated ? 'Curated' : 'Synced'}
        </span>
      )}
    </div>
    <input defaultValue={value} className="w-full rounded-lg border border-[#E6EAF1] px-2.5 py-1.5 text-[12.5px] text-[#0F172A] outline-none focus:border-[#0065FE]" />
  </div>
);

function PlaceDrawer({ place, onClose }) {
  if (!place) return null;
  const C = CAT[place.category];
  const S = SOURCE[place.source];
  const low = place.confidence < 75;
  return (
    <Drawer onClose={onClose}>
      <div className="p-5 border-b border-[#EEF2F7]">
        <CloseBtn onClose={onClose} />
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: `${C.color}18`, color: C.color }}><C.icon className="w-6 h-6" /></span>
          <div className="min-w-0">
            <h3 className="text-[16px] font-bold text-[#0F172A] truncate">{place.name}</h3>
            <p className="text-[12px] text-[#64748B] flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{place.city} · {C.label}</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Badge cls={STATUS[place.status].cls}>{STATUS[place.status].label}</Badge>
              <Badge cls={S.cls}>{S.label}</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {low && (
          <div className="flex items-start gap-2 rounded-xl bg-[#FEF6E7] border border-[#F6E3B5] px-3 py-2.5 text-[12.5px] text-[#B7791F]">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> Low confidence ({place.confidence}%) — verify details before featuring.
          </div>
        )}

        <Section title="Core fields">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name" value={place.name} curated />
            <Field label="Category" value={C.label} curated />
            <Field label="Price range" value={place.price} curated={false} />
            <Field label="Visit minutes" value={place.visit} curated={false} />
            <Field label="Best time" value={place.best} curated />
            <Field label="Crowd level" value={place.crowd} curated={false} />
            <Field label="Latitude" value={place.lat} curated={false} />
            <Field label="Longitude" value={place.lng} curated={false} />
          </div>
        </Section>

        <Section title="Ratings">
          <div className="flex items-center gap-4 text-[13px] text-[#334155]">
            <span className="flex items-center gap-1"><Star className="w-4 h-4 text-[#F5AB00] fill-[#F5AB00]" /> {place.rating}</span>
            <span className="text-[#64748B]">{place.reviews} reviews</span>
          </div>
        </Section>

        <Section title="Provider & source metadata">
          <Row k="Provider" v={S.label} />
          <Row k="External ID" v={place.externalId} />
          <Row k="Attribution" v={place.source === 'osm' ? '© OpenStreetMap contributors' : place.source === 'stadia' ? '© Stadia Maps' : 'In-house'} />
          <Row k="Fetched at" v="2026-06-01" />
          <Row k="Last verified" v={place.verified} />
          <Row k="Sync status" v={place.source === 'manual' ? 'Manual (not synced)' : 'Synced'} />
          <Row k="Confidence" v={`${place.confidence}%`} />
        </Section>

        <Section title="Version history">
          <HistoryRow t="2026-10-02" who="You" text="Edited best time → Sunset" />
          <HistoryRow t="2026-06-01" who="System" text="Imported from OpenStreetMap" />
          <button className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0065FE] mt-1 cursor-pointer"><History className="w-3.5 h-3.5" /> Roll back to a previous version</button>
        </Section>

        <Section title="Actions">
          <div className="grid grid-cols-2 gap-2">
            <ActionBtn icon={Save} tone="primary">Save changes</ActionBtn>
            <ActionBtn icon={BadgeCheck} tone="neutral">Mark verified</ActionBtn>
            <ActionBtn icon={GitMerge} tone="neutral">Merge duplicate</ActionBtn>
            <ActionBtn icon={EyeOff} tone="warn">Hide / close</ActionBtn>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2"><AlertTriangle className="w-3.5 h-3.5" /> Merges preserve itinerary references &amp; source IDs. Edits are versioned and audited.</p>
        </Section>
      </div>
    </Drawer>
  );
}

function DestDrawer({ dest, onClose }) {
  const [popular, setPopular] = useState(false);
  if (!dest) return null;
  return (
    <Drawer onClose={onClose}>
      <div className="relative h-[140px] shrink-0 overflow-hidden bg-[#EAF2FF]">
        <img src={dest.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-black/10" />
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 flex items-center justify-center text-[#334155] hover:bg-white transition cursor-pointer"><X className="w-4 h-4" /></button>
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="text-white font-bold text-[20px] drop-shadow">{dest.name}</h3>
          <p className="text-white/90 text-[12.5px]">{dest.country}</p>
        </div>
      </div>
      <div className="p-5 space-y-5">
        <Section title="Destination fields">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name" value={dest.name} />
            <Field label="Country" value={dest.country} />
            <Field label="Latitude" value={dest.lat} />
            <Field label="Longitude" value={dest.lng} />
          </div>
          <Field label="Hero image URL" value={dest.image} />
          <label className="flex items-center justify-between rounded-xl border border-[#E6EAF1] px-3 py-2.5 cursor-pointer mt-1">
            <span className="text-[13px] text-[#334155]">Show as popular destination</span>
            <button type="button" onClick={() => setPopular((p) => !p)} className={`relative w-10 h-5 rounded-full transition ${popular ? 'bg-[#0065FE]' : 'bg-[#CBD5E1]'}`}>
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${popular ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </label>
        </Section>
        <Section title="Catalog">
          <Row k="Places in destination" v={`${dest.places}`} />
        </Section>
        <Section title="Actions">
          <div className="grid grid-cols-2 gap-2">
            <ActionBtn icon={Save} tone="primary">Save changes</ActionBtn>
            <ActionBtn icon={EyeOff} tone="warn">Unpublish</ActionBtn>
          </div>
        </Section>
      </div>
    </Drawer>
  );
}

// ---- shared drawer shell ----------------------------------------------------
const Drawer = ({ children, onClose }) => (
  <div className="fixed inset-0 z-[120] flex justify-end">
    <div className="absolute inset-0 bg-[#0B1220]/40 animate-[fadeIn_.18s_ease-out]" onClick={onClose} />
    <div className="relative w-full max-w-[480px] h-full bg-white shadow-[-20px_0_60px_-20px_rgba(2,17,51,0.4)] flex flex-col animate-[slideIn_.22s_ease-out] overflow-y-auto blue-scrollbar">
      {children}
    </div>
    <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}`}</style>
  </div>
);
const CloseBtn = ({ onClose }) => (
  <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:bg-gray-100 transition cursor-pointer"><X className="w-4 h-4" /></button>
);
const Section = ({ title, children }) => (
  <div>
    <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">{title}</p>
    <div className="space-y-2">{children}</div>
  </div>
);
const Row = ({ k, v }) => (
  <div className="flex items-center justify-between text-[12.5px]"><span className="text-[#64748B]">{k}</span><span className="font-semibold text-[#334155]">{v}</span></div>
);
const HistoryRow = ({ t, who, text }) => (
  <div className="flex items-center gap-2 text-[12.5px]"><span className="w-1.5 h-1.5 rounded-full bg-[#0065FE]" /><span className="text-[#334155]">{text}</span><span className="ml-auto text-[11px] text-[#94A3B8]">{who} · {t}</span></div>
);
const ActionBtn = ({ icon: Icon, tone, children }) => {
  const tones = {
    primary: 'text-white bg-[#0065FE] border-[#0065FE] hover:bg-[#0052cc]',
    warn: 'text-[#B7791F] border-[#F6E3B5] hover:bg-[#FEF6E7]',
    neutral: 'text-[#475569] border-[#E6EAF1] hover:bg-[#F4F6FA]',
  };
  return (
    <button className={`flex items-center justify-center gap-1.5 text-[12.5px] font-semibold rounded-lg border px-3 py-2 transition cursor-pointer ${tones[tone]}`}>
      <Icon className="w-4 h-4" /> {children}
    </button>
  );
};
