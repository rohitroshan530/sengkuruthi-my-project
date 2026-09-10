import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Download,
  Droplets,
  ExternalLink,
  Filter,
  HeartPulse,
  MapPin,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { hospitals } from "@/data";
import { FIELD_LABELS, Hospital, isNotVerified, isVerifiedYes } from "@/types";

const serviceFilters = [
  { key: "24×7", label: "24×7 service" },
  { key: "donation", label: "Donation" },
  { key: "request", label: "Blood requests" },
] as const;
type ServiceFilter = (typeof serviceFilters)[number]["key"];

function sourceLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function hasService(hospital: Hospital, key: ServiceFilter) {
  if (key === "24×7") return isVerifiedYes(hospital.twentyFourSeven);
  if (key === "donation") return isVerifiedYes(hospital.donation);
  return isVerifiedYes(hospital.request);
}

function verifiedTone(value: string | string[]) {
  if (isNotVerified(value)) return "unknown";
  if (isVerifiedYes(value)) return "positive";
  return "neutral";
}

function valueLines(value: string) {
  return value.split(/; |;\n|\. (?=[A-Z])/g).filter(Boolean);
}

function Stat({ value, label, icon: Icon, accent }: { value: number; label: string; icon: typeof Activity; accent: string }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ color: accent, backgroundColor: `${accent}14` }}><Icon size={18} strokeWidth={2.2} /></div>
      <div><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
}

function Tag({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "positive" | "unknown" | "neutral" }) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}

function HospitalCard({ hospital, onOpen }: { hospital: Hospital; onOpen: () => void }) {
  const quickTags = [
    isVerifiedYes(hospital.twentyFourSeven) ? "24×7" : null,
    isVerifiedYes(hospital.donation) ? "Donation" : null,
    isVerifiedYes(hospital.request) ? "Requests" : null,
  ].filter(Boolean) as string[];
  return (
    <article className="hospital-card" onClick={onOpen} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onOpen()}>
      <div className="card-topline"><span className={`category-mark ${hospital.category === "Government" ? "gov" : "private"}`}>{hospital.category === "Government" ? "GOV" : "PVT"}</span><span className="verified"><BadgeCheck size={14} /> Verified 10 Sep 2026</span></div>
      <h3>{hospital.name}</h3>
      <div className="card-location"><MapPin size={15} /><span>{hospital.area} <b>·</b> {hospital.pincode}</span></div>
      <p className="bank-name"><Droplets size={15} /> {hospital.bloodBankName}</p>
      <div className="card-tags"><Tag tone="positive">In hospital</Tag>{quickTags.map((tag) => <Tag key={tag} tone="neutral">{tag}</Tag>)}</div>
      <div className="card-footer"><span>{hospital.type}</span><button className="text-button" onClick={(event) => { event.stopPropagation(); onOpen(); }}>View details <ArrowUpRight size={15} /></button></div>
    </article>
  );
}

function DetailDrawer({ hospital, onClose }: { hospital: Hospital; onClose: () => void }) {
  return <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <aside className="detail-drawer" role="dialog" aria-modal="true" aria-label={`${hospital.name} details`}>
      <div className="drawer-header"><div><span className={`category-mark ${hospital.category === "Government" ? "gov" : "private"}`}>{hospital.category === "Government" ? "GOVERNMENT" : "PRIVATE / TRUST"}</span><h2>{hospital.name}</h2><p><MapPin size={15} /> {hospital.area}, Chennai · {hospital.pincode}</p></div><button className="icon-button" onClick={onClose} aria-label="Close details"><X size={20} /></button></div>
      <div className="drawer-actions"><a className="action-button primary" href={hospital.maps !== "Not verified" ? hospital.maps : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + ", Chennai")}`} target="_blank" rel="noreferrer"><MapPin size={16} /> Open Maps</a>{hospital.website !== "Not verified" && <a className="action-button" href={hospital.website} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Official website</a>}</div>
      <div className="drawer-scroll">
        <div className="drawer-highlight"><Droplets size={19} /><div><span>In-hospital blood bank / centre</span><strong>{hospital.bloodBankName}</strong><small>{hospital.inHospital}</small></div></div>
        <section className="detail-section"><div className="section-kicker">Operational snapshot</div><div className="detail-grid">{([["twentyFourSeven", "24×7 availability"], ["donation", "Donation facility"], ["request", "Blood request facility"], ["bloodBankPhone", "Blood-bank phone"], ["emergencyPhone", "Emergency phone"]] as Array<[keyof Hospital, string]>).map(([key, label]) => <div className="detail-item" key={key}><span>{label}</span><p className={`value-${verifiedTone(hospital[key])}`}>{hospital[key]}</p></div>)}</div></section>
        <section className="detail-section"><div className="section-kicker">Blood inventory information</div><div className="inventory-block"><span>Blood groups</span><p className={isNotVerified(hospital.bloodGroups) ? "muted-value" : ""}>{hospital.bloodGroups}</p></div><div className="inventory-block"><span>Components available</span><p className={isNotVerified(hospital.components) ? "muted-value" : ""}>{hospital.components}</p></div></section>
        <section className="detail-section"><div className="section-kicker">Hospital information</div><div className="detail-grid">{FIELD_LABELS.slice(0, 4).map(([key, label]) => <div className="detail-item wide" key={key}><span>{label}</span><p>{hospital[key]}</p></div>)}</div></section>
        <section className="detail-section"><div className="section-kicker">Evidence trail</div><p className="evidence-note"><ShieldCheck size={16} /> This record was last verified on <b>{hospital.lastVerified}</b>. “Not verified” means the reviewed sources did not support that field; it does not confirm that the service is unavailable.</p><div className="source-list">{hospital.sources.length ? hospital.sources.map((url, index) => <a key={url} href={url} target="_blank" rel="noreferrer"><span>{String(index + 1).padStart(2, "0")}</span>{sourceLabel(url)}<ExternalLink size={13} /></a>) : <span className="muted-value">Not verified</span>}</div></section>
      </div>
    </aside>
  </div>;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | "Government" | "Private / Trust">("All");
  const [area, setArea] = useState("All localities");
  const [service, setService] = useState<ServiceFilter | "All">("All");
  const [selected, setSelected] = useState<Hospital | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const localities = useMemo(() => Array.from(new Set(hospitals.map((hospital) => hospital.area))).sort(), []);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return hospitals.filter((hospital) => {
      const text = [hospital.name, hospital.area, hospital.pincode, hospital.type, hospital.bloodBankName, hospital.address].join(" ").toLowerCase();
      return (!needle || text.includes(needle)) && (category === "All" || hospital.category === category) && (area === "All localities" || hospital.area === area) && (service === "All" || hasService(hospital, service));
    });
  }, [query, category, area, service]);

  const stats = useMemo(() => ({
    total: hospitals.length,
    government: hospitals.filter((hospital) => hospital.category === "Government").length,
    private: hospitals.filter((hospital) => hospital.category !== "Government").length,
    aroundClock: hospitals.filter((hospital) => isVerifiedYes(hospital.twentyFourSeven)).length,
    donations: hospitals.filter((hospital) => isVerifiedYes(hospital.donation)).length,
    requests: hospitals.filter((hospital) => isVerifiedYes(hospital.request)).length,
  }), []);

  function exportCsv() {
    const headers = ["Hospital Name", "Full Address", "Area", "Pincode", "Type", "Category", "Blood Bank / Centre", "In-Hospital", "Blood Groups", "Components", "Blood Bank Phone", "Emergency Phone", "24x7", "Donation", "Request", "Website", "Maps", "Last Verified"];
    const keys: Array<keyof Hospital> = ["name", "address", "area", "pincode", "type", "category", "bloodBankName", "inHospital", "bloodGroups", "components", "bloodBankPhone", "emergencyPhone", "twentyFourSeven", "donation", "request", "website", "maps", "lastVerified"];
    const csv = [headers, ...filtered.map((hospital) => keys.map((key) => hospital[key]))].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "sengkuruthi-chennai-blood-directory.csv"; link.click(); URL.revokeObjectURL(url);
  }

  const visibleHospitals = showAll ? filtered : filtered.slice(0, 12);
  return <div className="site-shell">
    <header className="site-header"><a className="brand" href="#top"><span className="brand-mark"><Droplets size={21} fill="currentColor" /></span><span><b>SENGKURUTHI</b><small>Chennai blood directory</small></span></a><nav><a href="#directory">Directory</a><a href="#method">How it works</a><button className="header-button" onClick={exportCsv}><Download size={15} /> Export CSV</button></nav><button className="mobile-menu icon-button" onClick={() => setShowFilters((value) => !value)} aria-label="Toggle menu"><Menu size={21} /></button></header>
    <main id="top">
      <section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="pulse-dot" /> Built for emergency blood access</div><h1>Find a verified<br /><em>blood bank</em> in Chennai.</h1><p>A focused directory of hospitals with blood banks, blood centres, or blood-storage units inside their premises—assembled for the Sengkuruthi project.</p><div className="hero-actions"><a href="#directory" className="hero-button">Explore the directory <ArrowUpRight size={17} /></a><button className="quiet-button" onClick={exportCsv}><Download size={16} /> Download data</button></div></div><div className="hero-card"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-card-inner"><span className="hero-card-label">Verified records</span><strong>{stats.total}</strong><span className="hero-card-note">hospitals across Chennai</span><div className="hero-mini-row"><span><b>{stats.aroundClock}</b> 24×7</span><span><b>{stats.donations}</b> donation</span><span><b>{stats.requests}</b> requests</span></div></div><div className="hero-stamp"><ShieldCheck size={17} /><span>Source-led<br />research</span></div></div></div></section>
      <section className="stats-strip"><div className="stats-inner"><Stat value={stats.total} label="verified hospitals" icon={Building2} accent="#a7263a" /><Stat value={stats.government} label="government" icon={ShieldCheck} accent="#235b57" /><Stat value={stats.private} label="private / trust" icon={HeartPulse} accent="#c46c31" /><Stat value={stats.aroundClock} label="24×7 service" icon={Clock3} accent="#7d4d96" /></div></section>
      <section id="directory" className="directory-section"><div className="section-heading"><div><div className="eyebrow dark"><span>01</span> The directory</div><h2>Every record has a trail.</h2><p>Search by hospital, locality, blood centre, or pincode. Open a record to see the source links and verification notes behind it.</p></div><div className="heading-note"><Sparkles size={17} /><span>Last compiled<br /><b>10 Sep 2026</b></span></div></div>
        <div className="controls"><div className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search hospitals, areas, blood banks..." aria-label="Search hospitals" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}</div><div className={`filter-row ${showFilters ? "visible" : ""}`}><div className="segmented" role="group" aria-label="Hospital type"><button className={category === "All" ? "active" : ""} onClick={() => setCategory("All")}>All <span>{stats.total}</span></button><button className={category === "Government" ? "active" : ""} onClick={() => setCategory("Government")}>Government <span>{stats.government}</span></button><button className={category === "Private / Trust" ? "active" : ""} onClick={() => setCategory("Private / Trust")}>Private / Trust <span>{stats.private}</span></button></div><div className="select-wrap"><MapPin size={15} /><select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Filter by locality"><option>All localities</option>{localities.map((locality) => <option key={locality}>{locality}</option>)}</select><ChevronDown size={15} /></div><div className="service-pills"><Filter size={15} />{serviceFilters.map((item) => <button key={item.key} className={service === item.key ? "active" : ""} onClick={() => setService(service === item.key ? "All" : item.key)}>{item.label}</button>)}</div><button className="export-button" onClick={exportCsv}><Download size={15} /> Export {filtered.length}</button></div></div>
        <div className="results-bar"><span><b>{filtered.length}</b> records matching your filters</span>{(query || category !== "All" || area !== "All localities" || service !== "All") && <button className="clear-filters" onClick={() => { setQuery(""); setCategory("All"); setArea("All localities"); setService("All"); }}>Clear filters <X size={13} /></button>}</div>
        {filtered.length ? <div className="hospital-grid">{visibleHospitals.map((hospital, index) => <div className="card-entrance" style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }} key={hospital.id}><HospitalCard hospital={hospital} onOpen={() => setSelected(hospital)} /></div>)}</div> : <div className="empty-state"><CircleAlert size={24} /><h3>No records found</h3><p>Try another hospital name, locality, or service filter.</p></div>}
        {filtered.length > 12 && <button className="load-more" onClick={() => setShowAll((value) => !value)}>{showAll ? "Show fewer records" : `Show all ${filtered.length} records`} <ChevronDown size={16} className={showAll ? "rotate" : ""} /></button>}
      </section>
      <section id="method" className="method-section"><div className="method-number">02</div><div><div className="eyebrow dark"><span>Methodology</span></div><h2>Useful in an emergency.<br /><em>Honest about uncertainty.</em></h2></div><div className="method-copy"><p>Only hospitals physically located in Chennai with a source-supported in-premises blood bank, blood centre, or hospital blood-storage unit are included.</p><p>Fields that could not be verified from the reviewed sources are labelled <b>Not verified</b>. Blood inventory changes continuously; always call the hospital before acting on a record.</p><div className="method-signature"><ShieldCheck size={17} /><span>Every record includes an evidence trail<br /><b>Government, hospital, and licensed records prioritized</b></span></div></div></section>
      <footer><div className="footer-brand"><span className="brand-mark"><Droplets size={18} fill="currentColor" /></span><b>SENGKURUTHI</b></div><span>First-year engineering project · Emergency blood availability</span><a href="#top">Back to top ↑</a></footer>
    </main>{selected && <DetailDrawer hospital={selected} onClose={() => setSelected(null)} />}
  </div>;
}
