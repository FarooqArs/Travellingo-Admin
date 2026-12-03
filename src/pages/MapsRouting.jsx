import {
  Route as RouteIcon,
  Timer,
  ServerCrash,
  Zap,
  Cpu,
  MemoryStick,
  HardDrive,
  Activity,
  Footprints,
  Car,
  Bike,
  TrainFront,
  CheckCircle2,
  CircleSlash,
  Download,
  Upload,
  Boxes,
  ShieldCheck,
  RotateCcw,
  Globe,
  MapPin,
  Info,
  AlertTriangle,
} from 'lucide-react';

/*
 * Maps & Routing Operations (§11) — FULL UI, sample data only (no backend wired).
 * Central monitoring/config for Valhalla + OSM data (separate from map tiles):
 * provider inventory & enabled modes, routing KPIs (req/min, p50/p95/p99, error/
 * timeout/cache-hit, volume by mode & country), Valhalla health (process, CPU/RAM/
 * disk, active requests, tile version, coverage, build date), OSM data pipeline
 * (download→import→build→validate→deploy, disk, rollback) and provider fallback
 * policy. Reflects the real stack: self-hosted Valhalla, Serbia tiles (211),
 * modes auto/pedestrian/bicycle/bus, Redis route cache; Google Routes not set up.
 */

const Card = ({ className = '', children }) => (
  <div className={`bg-white border border-[#E6EAF1] rounded-2xl ${className}`}>{children}</div>
);
const Title = ({ icon: Icon, children, right }) => (
  <div className="flex items-center justify-between mb-3.5">
    <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#0F172A]">
      {Icon && <Icon className="w-4 h-4 text-[#0065FE]" />} {children}
    </h3>
    {right}
  </div>
);
const Tag = ({ cls, children }) => <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${cls}`}>{children}</span>;

function Ring({ pct, label, sub, color = '#0065FE' }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 64 64" className="w-[64px] h-[64px]">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#EEF2F7" strokeWidth="7" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
        <text x="32" y="36" textAnchor="middle" style={{ fontSize: 13, fontWeight: 700 }} className="fill-[#0F172A]">{pct}%</text>
      </svg>
      <p className="text-[12px] font-semibold text-[#334155] mt-1">{label}</p>
      <p className="text-[11px] text-[#94A3B8]">{sub}</p>
    </div>
  );
}
const Bar = ({ label, pct, value, color = '#0065FE' }) => (
  <div className="flex items-center gap-3">
    <span className="w-[72px] text-[12.5px] text-[#475569] shrink-0 truncate">{label}</span>
    <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>
    <span className="w-12 text-right text-[12px] font-semibold text-[#334155]">{value}</span>
  </div>
);

const MODES = [
  { icon: Footprints, label: 'Walking', costing: 'pedestrian', on: true },
  { icon: Car, label: 'Driving', costing: 'auto', on: true },
  { icon: Bike, label: 'Cycling', costing: 'bicycle', on: true },
  { icon: TrainFront, label: 'Transit', costing: '—', on: false },
];
const PIPELINE = [
  { label: 'Download', icon: Download, detail: 'serbia-latest.osm.pbf · 0.42 GB' },
  { label: 'Import', icon: Upload, detail: 'nodes + ways' },
  { label: 'Build tiles', icon: Boxes, detail: '211 tiles' },
  { label: 'Validate', icon: ShieldCheck, detail: 'graph checks passed' },
  { label: 'Deploy', icon: CheckCircle2, detail: 'live' },
];

export default function MapsRouting() {
  return (
    <div className="px-6 py-6 max-w-[1280px] mx-auto">
      <div className="mb-4">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Maps &amp; Routing</h2>
        <p className="text-[12.5px] text-[#64748B] mt-0.5">Valhalla &amp; OSM routing operations · <span className="text-[#94A3B8]">sample data</span></p>
      </div>

      {/* Routing KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        {[
          [RouteIcon, 'Requests / min', '42', '#0065FE'],
          [Timer, 'p95 latency', '182 ms', '#7C3AED'],
          [ServerCrash, 'Error rate', '0.3%', '#12B76A'],
          [Timer, 'Timeout rate', '0.1%', '#12B76A'],
          [Zap, 'Cache hit', '76%', '#F5AB00'],
        ].map(([Icon, l, v, c]) => (
          <div key={l} className="bg-white border border-[#E6EAF1] rounded-xl px-4 py-3">
            <div className="flex items-center gap-1.5"><Icon className="w-3.5 h-3.5" style={{ color: c }} /><p className="text-[11.5px] text-[#64748B]">{l}</p></div>
            <p className="text-[19px] font-bold mt-0.5" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {/* Valhalla health + Provider inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2 p-4">
          <Title icon={Activity} right={<Tag cls="text-[#12B76A] bg-[#E8F7EE]"><CheckCircle2 className="w-3 h-3" />Healthy</Tag>}>Valhalla health</Title>
          <div className="flex items-center justify-around py-1">
            <Ring pct={34} label="CPU" sub="2 vCPU" color="#0065FE" />
            <Ring pct={45} label="RAM" sub="1.8 / 4 GB" color="#7C3AED" />
            <Ring pct={5} label="Disk" sub="0.9 / 20 GB" color="#12B76A" />
            <div className="flex flex-col items-center">
              <span className="w-[64px] h-[64px] rounded-full bg-[#EAF2FF] text-[#0065FE] flex items-center justify-center text-[20px] font-bold">3</span>
              <p className="text-[12px] font-semibold text-[#334155] mt-1">Active</p>
              <p className="text-[11px] text-[#94A3B8]">requests</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-[#F0F2F6] text-center">
            {[['Tile version', '3.4'], ['Build date', '2026-11-24'], ['Coverage', 'Serbia'], ['Update', 'Up to date']].map(([k, v]) => (
              <div key={k}><p className="text-[11px] text-[#94A3B8]">{k}</p><p className="text-[12.5px] font-semibold text-[#334155]">{v}</p></div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <Title icon={Boxes}>Provider inventory</Title>
          <div className="rounded-xl border border-[#E6EAF1] p-3 mb-2">
            <div className="flex items-center justify-between">
              <p className="text-[13.5px] font-bold text-[#0F172A]">Valhalla</p>
              <Tag cls="text-[#12B76A] bg-[#E8F7EE]"><CheckCircle2 className="w-3 h-3" />Self-hosted</Tag>
            </div>
            <p className="text-[11.5px] text-[#94A3B8] mt-0.5">OSM data · no per-request fee</p>
          </div>
          <div className="rounded-xl border border-[#E6EAF1] p-3">
            <div className="flex items-center justify-between">
              <p className="text-[13.5px] font-bold text-[#0F172A]">Google Routes</p>
              <Tag cls="text-[#475569] bg-[#F1F5F9]"><CircleSlash className="w-3 h-3" />Not configured</Tag>
            </div>
            <p className="text-[11.5px] text-[#94A3B8] mt-0.5">Optional paid fallback (transit / live traffic)</p>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mt-4 mb-2">Enabled modes</p>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((m) => (
              <div key={m.label} className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${m.on ? 'border-[#E6EAF1]' : 'border-dashed border-[#E6EAF1] opacity-60'}`}>
                <m.icon className={`w-4 h-4 ${m.on ? 'text-[#0065FE]' : 'text-[#94A3B8]'}`} />
                <span className="text-[12.5px] font-medium text-[#334155]">{m.label}</span>
                {m.on ? <CheckCircle2 className="w-3.5 h-3.5 text-[#12B76A] ml-auto" /> : <span className="text-[10px] text-[#94A3B8] ml-auto">needs provider</span>}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* KPIs breakdown + OSM pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card className="p-4">
          <Title icon={RouteIcon}>Request volume</Title>
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mb-2">By travel mode</p>
          <div className="space-y-2">
            <Bar label="Driving" pct={58} value="58%" color="#0065FE" />
            <Bar label="Walking" pct={31} value="31%" color="#12B76A" />
            <Bar label="Cycling" pct={11} value="11%" color="#F5AB00" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#94A3B8] mt-4 mb-2">By country</p>
          <div className="space-y-2">
            <Bar label="Serbia" pct={72} value="72%" color="#7C3AED" />
            <Bar label="Italy" pct={14} value="14%" color="#0EA5E9" />
            <Bar label="Other" pct={14} value="14%" color="#94A3B8" />
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-[#F0F2F6] text-center">
            {[['p50', '38 ms'], ['p95', '182 ms'], ['p99', '410 ms']].map(([k, v]) => (
              <div key={k}><p className="text-[11px] text-[#94A3B8]">{k} latency</p><p className="text-[14px] font-bold text-[#0F172A]">{v}</p></div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <Title icon={Globe} right={<Tag cls="text-[#12B76A] bg-[#E8F7EE]">Last refresh 24 Nov</Tag>}>OSM data pipeline</Title>
          <div className="flex items-center justify-between mb-3">
            {PIPELINE.map((s, i) => (
              <div key={s.label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <span className="w-8 h-8 rounded-full bg-[#E8F7EE] text-[#12B76A] flex items-center justify-center"><s.icon className="w-4 h-4" /></span>
                  <span className="text-[9.5px] mt-1 text-[#64748B] font-medium">{s.label}</span>
                </div>
                {i < PIPELINE.length - 1 && <span className="flex-1 h-px mx-1 bg-[#12B76A]/40" />}
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <Row k="Source extract" v="serbia-latest.osm.pbf · 0.42 GB" />
            <Row k="Tiles built" v="211" />
            <Row k="Tile storage" v="≈ 0.44 GB" />
            <Row k="Last successful build" v="2026-11-24 · success" />
          </div>
          <div className="flex items-center gap-2 mt-3">
            <button className="flex items-center gap-1.5 text-[12.5px] font-semibold text-white bg-[#0065FE] hover:bg-[#0052cc] rounded-lg px-3 py-2 transition cursor-pointer"><Download className="w-4 h-4" /> Rebuild graph</button>
            <button className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#475569] border border-[#E6EAF1] hover:bg-[#F4F6FA] rounded-lg px-3 py-2 transition cursor-pointer"><RotateCcw className="w-4 h-4" /> Roll back</button>
          </div>
        </Card>
      </div>

      {/* Fallback policy + Google cost */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <Title icon={ShieldCheck}>Provider &amp; fallback policy</Title>
          <div className="space-y-2">
            {[
              ['Walking', 'Valhalla', 'ok'],
              ['Driving', 'Valhalla', 'ok'],
              ['Cycling', 'Valhalla', 'ok'],
              ['Transit', 'No provider — disabled', 'off'],
            ].map(([mode, prov, tone]) => (
              <div key={mode} className="flex items-center justify-between rounded-lg border border-[#EEF2F7] px-3 py-2">
                <span className="text-[13px] font-medium text-[#334155]">{mode}</span>
                <span className={`text-[12.5px] font-semibold ${tone === 'off' ? 'text-[#94A3B8]' : 'text-[#12B76A]'}`}>{prov}</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-2.5"><Info className="w-3.5 h-3.5" /> No silent switching — a mode is disabled rather than fall back to a provider with different capabilities.</p>
        </Card>

        <Card className="p-4">
          <Title icon={MapPin} right={<Tag cls="text-[#475569] bg-[#F1F5F9]"><CircleSlash className="w-3 h-3" />Not configured</Tag>}>Google Routes cost &amp; quota</Title>
          <div className="flex items-start gap-2 rounded-xl bg-[#FEF6E7] border border-[#F6E3B5] px-3 py-2.5 text-[12.5px] text-[#B7791F] mb-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> Paid routing fallback isn’t connected. Add a key to enable budgets, rate limiting and a circuit breaker.
          </div>
          <div className="space-y-1.5 opacity-70">
            <Row k="Daily budget" v="—" />
            <Row k="Spend today" v="—" />
            <Row k="Quota used" v="—" />
            <Row k="Circuit breaker" v="Off" />
          </div>
        </Card>
      </div>
    </div>
  );
}

const Row = ({ k, v }) => (
  <div className="flex items-center justify-between text-[12.5px]"><span className="text-[#64748B]">{k}</span><span className="font-semibold text-[#334155]">{v}</span></div>
);
