import { useState, useEffect, useCallback, useMemo } from "react";

// ─── Persistent Storage Helpers ───
const STORAGE_KEY = "poultry-farm-data";

const defaultData = {
  kandang: [
    { id: 1, nama: "Kandang A", kapasitas: 500, populasi: 480, jenis: "Layer", umurMinggu: 24, status: "Aktif" },
    { id: 2, nama: "Kandang B", kapasitas: 300, populasi: 285, jenis: "Layer", umurMinggu: 32, status: "Aktif" },
    { id: 3, nama: "Kandang C", kapasitas: 400, populasi: 0, jenis: "Broiler", umurMinggu: 0, status: "Istirahat" },
  ],
  produksiTelur: [
    { tanggal: "2026-03-18", kandangId: 1, jumlah: 432, pecah: 5, abnormal: 3 },
    { tanggal: "2026-03-18", kandangId: 2, jumlah: 248, pecah: 3, abnormal: 2 },
    { tanggal: "2026-03-19", kandangId: 1, jumlah: 445, pecah: 4, abnormal: 2 },
    { tanggal: "2026-03-19", kandangId: 2, jumlah: 255, pecah: 2, abnormal: 1 },
    { tanggal: "2026-03-20", kandangId: 1, jumlah: 450, pecah: 3, abnormal: 1 },
    { tanggal: "2026-03-20", kandangId: 2, jumlah: 260, pecah: 4, abnormal: 3 },
    { tanggal: "2026-03-21", kandangId: 1, jumlah: 438, pecah: 6, abnormal: 2 },
    { tanggal: "2026-03-21", kandangId: 2, jumlah: 250, pecah: 3, abnormal: 1 },
    { tanggal: "2026-03-22", kandangId: 1, jumlah: 455, pecah: 2, abnormal: 1 },
    { tanggal: "2026-03-22", kandangId: 2, jumlah: 262, pecah: 1, abnormal: 2 },
    { tanggal: "2026-03-23", kandangId: 1, jumlah: 460, pecah: 3, abnormal: 2 },
    { tanggal: "2026-03-23", kandangId: 2, jumlah: 258, pecah: 2, abnormal: 1 },
    { tanggal: "2026-03-24", kandangId: 1, jumlah: 448, pecah: 4, abnormal: 3 },
    { tanggal: "2026-03-24", kandangId: 2, jumlah: 265, pecah: 2, abnormal: 1 },
  ],
  pakan: [
    { tanggal: "2026-03-24", kandangId: 1, jenisPakan: "Layer Mash", jumlahKg: 60, hargaPerKg: 6500 },
    { tanggal: "2026-03-24", kandangId: 2, jenisPakan: "Layer Mash", jumlahKg: 35, hargaPerKg: 6500 },
    { tanggal: "2026-03-23", kandangId: 1, jenisPakan: "Layer Mash", jumlahKg: 58, hargaPerKg: 6500 },
    { tanggal: "2026-03-23", kandangId: 2, jenisPakan: "Layer Mash", jumlahKg: 36, hargaPerKg: 6500 },
  ],
  kesehatan: [
    { id: 1, tanggal: "2026-03-20", kandangId: 1, jenis: "Vaksinasi", keterangan: "ND-IB Booster", jumlahAyam: 480, biaya: 480000 },
    { id: 2, tanggal: "2026-03-15", kandangId: 2, jenis: "Pengobatan", keterangan: "CRD - Tylosin", jumlahAyam: 15, biaya: 225000 },
    { id: 3, tanggal: "2026-03-22", kandangId: 1, jenis: "Vitamin", keterangan: "Vita Stress + Elektrolit", jumlahAyam: 480, biaya: 150000 },
  ],
  keuangan: [
    { id: 1, tanggal: "2026-03-24", jenis: "Pemasukan", kategori: "Penjualan Telur", jumlah: 2850000, keterangan: "190 kg @ Rp 15.000" },
    { id: 2, tanggal: "2026-03-24", jenis: "Pengeluaran", kategori: "Pakan", jumlah: 617500, keterangan: "95 kg Layer Mash" },
    { id: 3, tanggal: "2026-03-23", jenis: "Pemasukan", kategori: "Penjualan Telur", jumlah: 2700000, keterangan: "180 kg @ Rp 15.000" },
    { id: 4, tanggal: "2026-03-23", jenis: "Pengeluaran", kategori: "Pakan", jumlah: 611000, keterangan: "94 kg Layer Mash" },
    { id: 5, tanggal: "2026-03-22", jenis: "Pemasukan", kategori: "Penjualan Telur", jumlah: 2925000, keterangan: "195 kg @ Rp 15.000" },
    { id: 6, tanggal: "2026-03-20", jenis: "Pengeluaran", kategori: "Kesehatan", jumlah: 480000, keterangan: "Vaksinasi ND-IB" },
  ],
  stokPakan: [
    { id: 1, nama: "Layer Mash", stokKg: 850, hargaPerKg: 6500, supplier: "PT Japfa" },
    { id: 2, nama: "Konsentrat", stokKg: 200, hargaPerKg: 8500, supplier: "PT Charoen" },
    { id: 3, nama: "Jagung Giling", stokKg: 500, hargaPerKg: 5000, supplier: "Lokal" },
  ],
  mortalitas: [
    { tanggal: "2026-03-20", kandangId: 1, jumlah: 2, penyebab: "Prolapsus" },
    { tanggal: "2026-03-22", kandangId: 2, jumlah: 1, penyebab: "CRD" },
    { tanggal: "2026-03-18", kandangId: 1, jumlah: 1, penyebab: "Tidak diketahui" },
  ],
};

// ─── Icons (inline SVG) ───
const Icons = {
  Dashboard: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  Egg: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="14" rx="7" ry="9"/><path d="M12 5c-2 0-4.5 2.5-5.5 5"/>
    </svg>
  ),
  Chicken: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="8" r="4"/><path d="M8 12c-3 2-4 5-4 8h16c0-3-1-6-4-8"/><path d="M12 4V2"/><path d="M10 5l-2-2"/><path d="M14 5l2-2"/>
    </svg>
  ),
  Feed: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4h6v4"/>
    </svg>
  ),
  Health: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
  Money: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  Chart: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  Alert: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Plus: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Menu: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
};

// ─── Formatters ───
const rupiah = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
const persen = (n) => `${n.toFixed(1)}%`;
const formatTanggal = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

// ─── Mini Bar Chart ───
function MiniBarChart({ data, color = "#D4A24E", height = 120 }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const barW = Math.min(32, (100 / data.length));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
          <span style={{ fontSize: 10, color: "#8B7355", marginBottom: 4, fontWeight: 600 }}>{d.value}</span>
          <div style={{
            width: "100%", maxWidth: barW,
            height: `${(d.value / max) * (height - 30)}px`,
            background: `linear-gradient(180deg, ${color}, ${color}88)`,
            borderRadius: "4px 4px 0 0",
            transition: "height 0.5s ease",
            minHeight: 2,
          }} />
          <span style={{ fontSize: 9, color: "#A0906B", marginTop: 4 }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Stat Card ───
function StatCard({ icon, label, value, sub, color = "#D4A24E", trend }) {
  return (
    <div style={{
      background: "#FFFDF8",
      border: "1px solid #E8DCC8",
      borderRadius: 16,
      padding: "20px 18px",
      display: "flex",
      flexDirection: "column",
      gap: 8,
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -20, right: -20,
        width: 80, height: 80, borderRadius: "50%",
        background: `${color}12`,
      }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: `${color}20`, color,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>{icon}</div>
        <span style={{ fontSize: 12, color: "#8B7355", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#3D2E1C", letterSpacing: -0.5 }}>{value}</div>
      {sub && (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {trend !== undefined && (
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20,
              background: trend >= 0 ? "#E8F5E9" : "#FBE9E7",
              color: trend >= 0 ? "#2E7D32" : "#C62828",
            }}>{trend >= 0 ? "↑" : "↓"} {Math.abs(trend).toFixed(1)}%</span>
          )}
          <span style={{ fontSize: 12, color: "#A0906B" }}>{sub}</span>
        </div>
      )}
    </div>
  );
}

// ─── Modal ───
function Modal({ show, onClose, title, children }) {
  if (!show) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(30,20,10,0.5)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: "#FFFDF8", borderRadius: 20, width: "100%", maxWidth: 500,
        maxHeight: "85vh", overflow: "auto",
        boxShadow: "0 20px 60px rgba(61,46,28,0.3)",
        border: "1px solid #E8DCC8",
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "18px 22px", borderBottom: "1px solid #E8DCC8",
        }}>
          <h3 style={{ margin: 0, color: "#3D2E1C", fontSize: 18, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer", color: "#8B7355", padding: 4,
          }}><Icons.Close /></button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── Form Input ───
function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6B5C45", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 14px", borderRadius: 10,
  border: "1.5px solid #D5C9B3", background: "#FFF",
  fontSize: 14, color: "#3D2E1C", outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s",
};

const btnPrimary = {
  padding: "12px 24px", borderRadius: 12,
  background: "linear-gradient(135deg, #D4A24E, #B8862D)",
  color: "#FFF", border: "none", fontWeight: 700,
  fontSize: 14, cursor: "pointer", width: "100%",
  boxShadow: "0 4px 12px rgba(212,162,78,0.3)",
};

// ═══════════════════════════════════════
// ─── MAIN APP ───
// ═══════════════════════════════════════
export default function PoultryFarmApp() {
  const [data, setData] = useState(defaultData);
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(null);
  const [formData, setFormData] = useState({});

  // Load from storage
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res?.value) setData(JSON.parse(res.value));
      } catch { /* use default */ }
    })();
  }, []);

  // Save to storage
  const saveData = useCallback(async (newData) => {
    setData(newData);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(newData)); } catch {}
  }, []);

  // ─── Calculations ───
  const stats = useMemo(() => {
    const totalPopulasi = data.kandang.reduce((s, k) => s + k.populasi, 0);
    const totalKapasitas = data.kandang.reduce((s, k) => s + k.kapasitas, 0);
    const today = data.produksiTelur.filter(p => p.tanggal === "2026-03-24");
    const yesterday = data.produksiTelur.filter(p => p.tanggal === "2026-03-23");
    const todayTotal = today.reduce((s, p) => s + p.jumlah, 0);
    const yesterdayTotal = yesterday.reduce((s, p) => s + p.jumlah, 0);
    const hdp = totalPopulasi > 0 ? (todayTotal / totalPopulasi) * 100 : 0;
    const hdpYesterday = totalPopulasi > 0 ? (yesterdayTotal / totalPopulasi) * 100 : 0;
    const trend = hdpYesterday > 0 ? ((hdp - hdpYesterday) / hdpYesterday) * 100 : 0;
    const pecahHariIni = today.reduce((s, p) => s + p.pecah, 0);
    const abnormalHariIni = today.reduce((s, p) => s + p.abnormal, 0);
    const totalPemasukan = data.keuangan.filter(k => k.jenis === "Pemasukan").reduce((s, k) => s + k.jumlah, 0);
    const totalPengeluaran = data.keuangan.filter(k => k.jenis === "Pengeluaran").reduce((s, k) => s + k.jumlah, 0);
    const totalMortalitas = data.mortalitas.reduce((s, m) => s + m.jumlah, 0);
    const fcr = totalPopulasi > 0 ? (data.pakan.reduce((s, p) => s + p.jumlahKg, 0) / (todayTotal * 0.063 || 1)).toFixed(2) : "N/A";

    // 7 day chart data
    const dates7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date("2026-03-24");
      d.setDate(d.getDate() - i);
      dates7.push(d.toISOString().split("T")[0]);
    }
    const chartProduksi = dates7.map(dt => ({
      label: formatTanggal(dt),
      value: data.produksiTelur.filter(p => p.tanggal === dt).reduce((s, p) => s + p.jumlah, 0),
    }));

    return {
      totalPopulasi, totalKapasitas, todayTotal, hdp, trend,
      pecahHariIni, abnormalHariIni, totalPemasukan, totalPengeluaran,
      totalMortalitas, fcr, chartProduksi,
    };
  }, [data]);

  // ─── Alerts ───
  const alerts = useMemo(() => {
    const list = [];
    if (stats.hdp < 80) list.push({ level: "warning", msg: `HDP rendah: ${persen(stats.hdp)} — periksa kesehatan & pakan` });
    data.stokPakan.forEach(s => {
      if (s.stokKg < 100) list.push({ level: "danger", msg: `Stok ${s.nama} tinggal ${s.stokKg} kg — segera pesan!` });
    });
    data.kandang.forEach(k => {
      if (k.populasi > k.kapasitas * 0.95 && k.status === "Aktif") {
        list.push({ level: "warning", msg: `${k.nama} hampir penuh (${k.populasi}/${k.kapasitas})` });
      }
    });
    if (stats.pecahHariIni > 10) list.push({ level: "warning", msg: `Telur pecah tinggi hari ini: ${stats.pecahHariIni} butir` });
    return list;
  }, [stats, data]);

  // ─── Add Produksi ───
  const handleAddProduksi = () => {
    const { kandangId, jumlah, pecah = 0, abnormal = 0 } = formData;
    if (!kandangId || !jumlah) return;
    const newProduksi = [...data.produksiTelur, {
      tanggal: new Date().toISOString().split("T")[0],
      kandangId: Number(kandangId),
      jumlah: Number(jumlah),
      pecah: Number(pecah),
      abnormal: Number(abnormal),
    }];
    saveData({ ...data, produksiTelur: newProduksi });
    setShowModal(null);
    setFormData({});
  };

  // ─── Add Keuangan ───
  const handleAddKeuangan = () => {
    const { jenis, kategori, jumlah, keterangan } = formData;
    if (!jenis || !jumlah) return;
    const newK = [...data.keuangan, {
      id: Date.now(), tanggal: new Date().toISOString().split("T")[0],
      jenis, kategori: kategori || jenis, jumlah: Number(jumlah), keterangan: keterangan || "",
    }];
    saveData({ ...data, keuangan: newK });
    setShowModal(null);
    setFormData({});
  };

  // ─── Add Pakan ───
  const handleAddPakan = () => {
    const { kandangId, jenisPakan, jumlahKg } = formData;
    if (!kandangId || !jumlahKg) return;
    const stok = data.stokPakan.find(s => s.nama === jenisPakan);
    const newPakan = [...data.pakan, {
      tanggal: new Date().toISOString().split("T")[0],
      kandangId: Number(kandangId),
      jenisPakan: jenisPakan || "Layer Mash",
      jumlahKg: Number(jumlahKg),
      hargaPerKg: stok?.hargaPerKg || 6500,
    }];
    // Kurangi stok
    const newStok = data.stokPakan.map(s =>
      s.nama === (jenisPakan || "Layer Mash") ? { ...s, stokKg: Math.max(0, s.stokKg - Number(jumlahKg)) } : s
    );
    saveData({ ...data, pakan: newPakan, stokPakan: newStok });
    setShowModal(null);
    setFormData({});
  };

  // ─── Add Kesehatan ───
  const handleAddKesehatan = () => {
    const { kandangId, jenisKesehatan, keterangan, jumlahAyam, biaya } = formData;
    if (!kandangId || !jenisKesehatan) return;
    const newK = [...data.kesehatan, {
      id: Date.now(), tanggal: new Date().toISOString().split("T")[0],
      kandangId: Number(kandangId), jenis: jenisKesehatan,
      keterangan: keterangan || "", jumlahAyam: Number(jumlahAyam || 0),
      biaya: Number(biaya || 0),
    }];
    saveData({ ...data, kesehatan: newK });
    setShowModal(null);
    setFormData({});
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <Icons.Dashboard /> },
    { id: "produksi", label: "Produksi Telur", icon: <Icons.Egg /> },
    { id: "kandang", label: "Kandang", icon: <Icons.Chicken /> },
    { id: "pakan", label: "Pakan & Stok", icon: <Icons.Feed /> },
    { id: "kesehatan", label: "Kesehatan", icon: <Icons.Health /> },
    { id: "keuangan", label: "Keuangan", icon: <Icons.Money /> },
    { id: "analisis", label: "Analisis", icon: <Icons.Chart /> },
  ];

  // ═══════════════════════════════════
  // ─── PAGES ───
  // ═══════════════════════════════════

  const renderDashboard = () => (
    <div>
      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 8 }}>
          {alerts.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "12px 16px", borderRadius: 12,
              background: a.level === "danger" ? "#FBE9E7" : "#FFF8E1",
              border: `1px solid ${a.level === "danger" ? "#FFAB91" : "#FFE082"}`,
              fontSize: 13, color: a.level === "danger" ? "#BF360C" : "#F57F17",
            }}>
              <Icons.Alert />
              <span style={{ fontWeight: 500 }}>{a.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
        <StatCard icon={<Icons.Egg />} label="Produksi Hari Ini" value={`${stats.todayTotal} butir`} sub="vs kemarin" trend={stats.trend} color="#D4A24E" />
        <StatCard icon={<Icons.Chicken />} label="Total Populasi" value={stats.totalPopulasi.toLocaleString("id-ID")} sub={`Kapasitas: ${stats.totalKapasitas}`} color="#7B9E6B" />
        <StatCard icon={<Icons.Chart />} label="HDP" value={persen(stats.hdp)} sub="Hen Day Production" trend={stats.trend} color="#6B8CA9" />
        <StatCard icon={<Icons.Money />} label="Profit" value={rupiah(stats.totalPemasukan - stats.totalPengeluaran)} sub={`Income: ${rupiah(stats.totalPemasukan)}`} color="#D4A24E" />
      </div>

      {/* Chart */}
      <div style={{
        background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 16, padding: 20, marginBottom: 20,
      }}>
        <h3 style={{ margin: "0 0 16px", color: "#3D2E1C", fontSize: 15, fontWeight: 700 }}>
          📊 Produksi 7 Hari Terakhir
        </h3>
        <MiniBarChart data={stats.chartProduksi} height={140} />
      </div>

      {/* Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        {[
          { label: "Catat Produksi", modal: "produksi", color: "#D4A24E" },
          { label: "Catat Pakan", modal: "pakan", color: "#7B9E6B" },
          { label: "Catat Keuangan", modal: "keuangan", color: "#6B8CA9" },
          { label: "Catat Kesehatan", modal: "kesehatan", color: "#C17B5E" },
        ].map(a => (
          <button key={a.modal} onClick={() => { setFormData({}); setShowModal(a.modal); }} style={{
            padding: "14px 12px", borderRadius: 14, border: `1.5px solid ${a.color}40`,
            background: `${a.color}10`, cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center", gap: 8,
            color: a.color, fontWeight: 700, fontSize: 13, transition: "all 0.2s",
          }}>
            <Icons.Plus /> {a.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderProduksi = () => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, color: "#3D2E1C" }}>Produksi Telur</h3>
        <button onClick={() => { setFormData({}); setShowModal("produksi"); }} style={{ ...btnPrimary, width: "auto", padding: "10px 18px", display: "flex", alignItems: "center", gap: 6 }}>
          <Icons.Plus /> Catat
        </button>
      </div>
      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard icon={<Icons.Egg />} label="Total Hari Ini" value={`${stats.todayTotal}`} sub="butir" color="#D4A24E" />
        <StatCard icon={<Icons.Chart />} label="HDP" value={persen(stats.hdp)} sub="target: 85%" color="#6B8CA9" />
        <StatCard icon={<Icons.Alert />} label="Pecah + Abnormal" value={`${stats.pecahHariIni + stats.abnormalHariIni}`} sub="butir hari ini" color="#C17B5E" />
      </div>
      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F5EDE0" }}>
              {["Tanggal", "Kandang", "Jumlah", "Pecah", "Abnormal", "HDP"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#6B5C45", fontWeight: 600, borderBottom: "2px solid #E8DCC8", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...data.produksiTelur].reverse().slice(0, 20).map((p, i) => {
              const k = data.kandang.find(k => k.id === p.kandangId);
              const hdp = k && k.populasi > 0 ? ((p.jumlah / k.populasi) * 100) : 0;
              return (
                <tr key={i} style={{ background: i % 2 === 0 ? "#FFFDF8" : "#FFF9EF" }}>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>{formatTanggal(p.tanggal)}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4", fontWeight: 600 }}>{k?.nama || "-"}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4", fontWeight: 700, color: "#D4A24E" }}>{p.jumlah}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4", color: p.pecah > 5 ? "#C62828" : "#8B7355" }}>{p.pecah}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4", color: p.abnormal > 3 ? "#C62828" : "#8B7355" }}>{p.abnormal}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>
                    <span style={{
                      padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: hdp >= 90 ? "#E8F5E9" : hdp >= 80 ? "#FFF8E1" : "#FBE9E7",
                      color: hdp >= 90 ? "#2E7D32" : hdp >= 80 ? "#F57F17" : "#C62828",
                    }}>{persen(hdp)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderKandang = () => (
    <div>
      <h3 style={{ margin: "0 0 16px", color: "#3D2E1C" }}>Manajemen Kandang</h3>
      <div style={{ display: "grid", gap: 14 }}>
        {data.kandang.map(k => {
          const occupancy = k.kapasitas > 0 ? (k.populasi / k.kapasitas) * 100 : 0;
          const todayProd = data.produksiTelur.filter(p => p.tanggal === "2026-03-24" && p.kandangId === k.id).reduce((s, p) => s + p.jumlah, 0);
          const hdp = k.populasi > 0 ? (todayProd / k.populasi) * 100 : 0;
          return (
            <div key={k.id} style={{
              background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 16, padding: 20,
              borderLeft: `4px solid ${k.status === "Aktif" ? "#7B9E6B" : "#D5C9B3"}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <h4 style={{ margin: 0, color: "#3D2E1C", fontSize: 17 }}>{k.nama}</h4>
                  <span style={{ fontSize: 12, color: "#8B7355" }}>{k.jenis} — Umur: {k.umurMinggu} minggu</span>
                </div>
                <span style={{
                  padding: "4px 14px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                  background: k.status === "Aktif" ? "#E8F5E9" : "#F5F5F5",
                  color: k.status === "Aktif" ? "#2E7D32" : "#999",
                }}>{k.status}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: "#A0906B", marginBottom: 4 }}>Populasi</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#3D2E1C" }}>{k.populasi}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "#A0906B", marginBottom: 4 }}>Okupansi</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: occupancy > 95 ? "#C62828" : "#3D2E1C" }}>{persen(occupancy)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "#A0906B", marginBottom: 4 }}>HDP Hari Ini</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: hdp >= 85 ? "#2E7D32" : hdp >= 75 ? "#F57F17" : "#C62828" }}>{k.status === "Aktif" ? persen(hdp) : "—"}</div>
                </div>
              </div>
              {/* Occupancy bar */}
              <div style={{ marginTop: 12, height: 6, background: "#F0E6D4", borderRadius: 3, overflow: "hidden" }}>
                <div style={{
                  width: `${occupancy}%`, height: "100%",
                  background: occupancy > 95 ? "#EF5350" : occupancy > 80 ? "#FFC107" : "#7B9E6B",
                  borderRadius: 3, transition: "width 0.5s ease",
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderPakan = () => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, color: "#3D2E1C" }}>Pakan & Stok</h3>
        <button onClick={() => { setFormData({}); setShowModal("pakan"); }} style={{ ...btnPrimary, width: "auto", padding: "10px 18px", display: "flex", alignItems: "center", gap: 6 }}>
          <Icons.Plus /> Catat Pakan
        </button>
      </div>
      {/* Stok cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 20 }}>
        {data.stokPakan.map(s => (
          <div key={s.id} style={{
            background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 14, padding: 16,
            borderTop: `3px solid ${s.stokKg < 100 ? "#EF5350" : s.stokKg < 300 ? "#FFC107" : "#7B9E6B"}`,
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#3D2E1C", marginBottom: 4 }}>{s.nama}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.stokKg < 100 ? "#C62828" : "#3D2E1C" }}>{s.stokKg} <span style={{ fontSize: 14, fontWeight: 400, color: "#8B7355" }}>kg</span></div>
            <div style={{ fontSize: 12, color: "#8B7355", marginTop: 4 }}>{rupiah(s.hargaPerKg)}/kg — {s.supplier}</div>
            {s.stokKg < 100 && <div style={{ fontSize: 11, color: "#C62828", fontWeight: 600, marginTop: 6 }}>⚠️ Stok Kritis!</div>}
          </div>
        ))}
      </div>
      {/* Recent feeding log */}
      <h4 style={{ margin: "0 0 10px", color: "#3D2E1C", fontSize: 14 }}>Riwayat Pemberian Pakan</h4>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F5EDE0" }}>
              {["Tanggal", "Kandang", "Jenis Pakan", "Jumlah (kg)", "Biaya"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#6B5C45", fontWeight: 600, borderBottom: "2px solid #E8DCC8", fontSize: 11, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...data.pakan].reverse().map((p, i) => {
              const k = data.kandang.find(k => k.id === p.kandangId);
              return (
                <tr key={i} style={{ background: i % 2 === 0 ? "#FFFDF8" : "#FFF9EF" }}>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>{formatTanggal(p.tanggal)}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>{k?.nama || "-"}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>{p.jenisPakan}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4", fontWeight: 700 }}>{p.jumlahKg}</td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #F0E6D4" }}>{rupiah(p.jumlahKg * p.hargaPerKg)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderKesehatan = () => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, color: "#3D2E1C" }}>Kesehatan & Mortalitas</h3>
        <button onClick={() => { setFormData({}); setShowModal("kesehatan"); }} style={{ ...btnPrimary, width: "auto", padding: "10px 18px", display: "flex", alignItems: "center", gap: 6 }}>
          <Icons.Plus /> Catat
        </button>
      </div>
      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard icon={<Icons.Health />} label="Total Mortalitas" value={stats.totalMortalitas} sub="ekor (periode ini)" color="#C17B5E" />
        <StatCard icon={<Icons.Alert />} label="Mortalitas Rate" value={persen(stats.totalPopulasi > 0 ? (stats.totalMortalitas / (stats.totalPopulasi + stats.totalMortalitas)) * 100 : 0)} sub="target: < 2%" color="#EF5350" />
        <StatCard icon={<Icons.Health />} label="Biaya Kesehatan" value={rupiah(data.kesehatan.reduce((s, k) => s + k.biaya, 0))} sub="periode ini" color="#6B8CA9" />
      </div>
      {/* Health records */}
      <h4 style={{ margin: "0 0 10px", color: "#3D2E1C", fontSize: 14 }}>Riwayat Kesehatan</h4>
      {[...data.kesehatan].reverse().map((h, i) => {
        const k = data.kandang.find(k => k.id === h.kandangId);
        const colorMap = { Vaksinasi: "#7B9E6B", Pengobatan: "#C17B5E", Vitamin: "#6B8CA9" };
        return (
          <div key={i} style={{
            display: "flex", gap: 14, padding: 14, marginBottom: 8,
            background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 12,
            borderLeft: `3px solid ${colorMap[h.jenis] || "#D5C9B3"}`,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{
                  padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                  background: `${colorMap[h.jenis] || "#D5C9B3"}20`,
                  color: colorMap[h.jenis] || "#8B7355",
                }}>{h.jenis}</span>
                <span style={{ fontSize: 12, color: "#8B7355" }}>{formatTanggal(h.tanggal)} — {k?.nama}</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#3D2E1C" }}>{h.keterangan}</div>
              <div style={{ fontSize: 12, color: "#A0906B", marginTop: 4 }}>{h.jumlahAyam} ekor — {rupiah(h.biaya)}</div>
            </div>
          </div>
        );
      })}
      {/* Mortalitas */}
      <h4 style={{ margin: "20px 0 10px", color: "#3D2E1C", fontSize: 14 }}>Catatan Mortalitas</h4>
      {data.mortalitas.map((m, i) => {
        const k = data.kandang.find(k => k.id === m.kandangId);
        return (
          <div key={i} style={{
            padding: "10px 14px", marginBottom: 6,
            background: "#FBE9E7", borderRadius: 10, fontSize: 13,
            display: "flex", justifyContent: "space-between",
          }}>
            <span><strong>{formatTanggal(m.tanggal)}</strong> — {k?.nama} — {m.penyebab}</span>
            <span style={{ fontWeight: 700, color: "#C62828" }}>{m.jumlah} ekor</span>
          </div>
        );
      })}
    </div>
  );

  const renderKeuangan = () => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, color: "#3D2E1C" }}>Keuangan</h3>
        <button onClick={() => { setFormData({}); setShowModal("keuangan"); }} style={{ ...btnPrimary, width: "auto", padding: "10px 18px", display: "flex", alignItems: "center", gap: 6 }}>
          <Icons.Plus /> Catat
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard icon={<Icons.Money />} label="Total Pemasukan" value={rupiah(stats.totalPemasukan)} color="#7B9E6B" />
        <StatCard icon={<Icons.Money />} label="Total Pengeluaran" value={rupiah(stats.totalPengeluaran)} color="#C17B5E" />
        <StatCard icon={<Icons.Chart />} label="Profit" value={rupiah(stats.totalPemasukan - stats.totalPengeluaran)} color="#D4A24E" />
      </div>
      {/* Transaction list */}
      {[...data.keuangan].reverse().map((t, i) => (
        <div key={i} style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 16px", marginBottom: 6,
          background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 12,
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#3D2E1C" }}>{t.kategori}</div>
            <div style={{ fontSize: 11, color: "#A0906B" }}>{formatTanggal(t.tanggal)} — {t.keterangan}</div>
          </div>
          <div style={{
            fontSize: 15, fontWeight: 700,
            color: t.jenis === "Pemasukan" ? "#2E7D32" : "#C62828",
          }}>
            {t.jenis === "Pemasukan" ? "+" : "-"}{rupiah(t.jumlah)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderAnalisis = () => {
    const totalTelur7Hari = data.produksiTelur.reduce((s, p) => s + p.jumlah, 0);
    const avgPerHari = (totalTelur7Hari / 7).toFixed(0);
    const totalPecah = data.produksiTelur.reduce((s, p) => s + p.pecah, 0);
    const totalAbnormal = data.produksiTelur.reduce((s, p) => s + p.abnormal, 0);
    const pctPecah = totalTelur7Hari > 0 ? (totalPecah / totalTelur7Hari) * 100 : 0;
    const pakanPerAyam = stats.totalPopulasi > 0 ? (data.pakan.reduce((s, p) => s + p.jumlahKg, 0) / stats.totalPopulasi * 1000).toFixed(0) : 0;
    const biayaPerTelur = stats.todayTotal > 0 ? stats.totalPengeluaran / stats.todayTotal : 0;

    // Per-kandang analysis
    const kandangAnalisis = data.kandang.filter(k => k.status === "Aktif").map(k => {
      const prod = data.produksiTelur.filter(p => p.kandangId === k.id);
      const totalProd = prod.reduce((s, p) => s + p.jumlah, 0);
      const avgHdp = k.populasi > 0 ? (totalProd / (prod.length || 1) / k.populasi) * 100 : 0;
      return { ...k, totalProd, avgHdp };
    });

    return (
      <div>
        <h3 style={{ margin: "0 0 16px", color: "#3D2E1C" }}>Analisis & KPI</h3>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 24 }}>
          <StatCard icon={<Icons.Egg />} label="Rata-rata/Hari" value={`${avgPerHari} butir`} sub="7 hari terakhir" color="#D4A24E" />
          <StatCard icon={<Icons.Alert />} label="% Telur Pecah" value={persen(pctPecah)} sub={`${totalPecah} dari ${totalTelur7Hari}`} color="#C17B5E" />
          <StatCard icon={<Icons.Feed />} label="Pakan/Ayam" value={`${pakanPerAyam} g`} sub="per hari (rekomendasi: 110-120g)" color="#7B9E6B" />
          <StatCard icon={<Icons.Money />} label="Biaya/Telur" value={rupiah(biayaPerTelur)} sub="termasuk semua biaya" color="#6B8CA9" />
        </div>

        {/* Perbandingan Kandang */}
        <div style={{
          background: "#FFFDF8", border: "1px solid #E8DCC8", borderRadius: 16, padding: 20, marginBottom: 20,
        }}>
          <h4 style={{ margin: "0 0 14px", color: "#3D2E1C", fontSize: 14 }}>Perbandingan Performa Kandang</h4>
          {kandangAnalisis.map(k => (
            <div key={k.id} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: "#3D2E1C", fontSize: 13 }}>{k.nama} ({k.jenis})</span>
                <span style={{ fontWeight: 700, color: k.avgHdp >= 85 ? "#2E7D32" : k.avgHdp >= 75 ? "#F57F17" : "#C62828", fontSize: 13 }}>
                  HDP: {persen(k.avgHdp)}
                </span>
              </div>
              <div style={{ height: 8, background: "#F0E6D4", borderRadius: 4, overflow: "hidden" }}>
                <div style={{
                  width: `${Math.min(k.avgHdp, 100)}%`, height: "100%",
                  background: k.avgHdp >= 85 ? "linear-gradient(90deg, #7B9E6B, #A5D68A)" : k.avgHdp >= 75 ? "linear-gradient(90deg, #FFC107, #FFD54F)" : "linear-gradient(90deg, #EF5350, #FF8A80)",
                  borderRadius: 4, transition: "width 0.5s",
                }} />
              </div>
              <div style={{ fontSize: 11, color: "#A0906B", marginTop: 4 }}>
                Total: {k.totalProd} butir — Populasi: {k.populasi} — Umur: {k.umurMinggu} minggu
              </div>
            </div>
          ))}
        </div>

        {/* Tips Box */}
        <div style={{
          background: "linear-gradient(135deg, #FFF8E1, #FFFDF8)", border: "1px solid #FFE082",
          borderRadius: 16, padding: 20,
        }}>
          <h4 style={{ margin: "0 0 10px", color: "#F57F17", fontSize: 14 }}>💡 Tips & Rekomendasi</h4>
          <div style={{ fontSize: 13, color: "#5D4E37", lineHeight: 1.7 }}>
            {stats.hdp < 80 && <p style={{ margin: "0 0 8px" }}>• HDP di bawah 80%. Periksa kualitas pakan, ketersediaan air, dan program pencahayaan (16-17 jam/hari).</p>}
            {pctPecah > 1.5 && <p style={{ margin: "0 0 8px" }}>• Tingkat pecah &gt; 1.5%. Tambahkan kalsium (grit/cangkang kerang) dan periksa sistem egg tray.</p>}
            {data.stokPakan.some(s => s.stokKg < 200) && <p style={{ margin: "0 0 8px" }}>• Stok pakan menipis. Lakukan pemesanan untuk menghindari kekosongan yang mempengaruhi produksi.</p>}
            <p style={{ margin: "0 0 8px" }}>• Ayam layer umur 24-32 minggu berada di puncak produksi. Pastikan nutrisi optimal (protein 16-18%, kalsium 3.5-4%).</p>
            <p style={{ margin: 0 }}>• FCR ideal layer: 2.0-2.3. Monitor konsumsi pakan per butir telur secara berkala.</p>
          </div>
        </div>
      </div>
    );
  };

  const pages = {
    dashboard: renderDashboard,
    produksi: renderProduksi,
    kandang: renderKandang,
    pakan: renderPakan,
    kesehatan: renderKesehatan,
    keuangan: renderKeuangan,
    analisis: renderAnalisis,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Nunito', 'Segoe UI', sans-serif", background: "#F5EDE0" }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* Sidebar Overlay */}
      {sidebarOpen && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 90 }} onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside style={{
        width: 240, background: "#3D2E1C", color: "#FFF",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: sidebarOpen ? 0 : -240,
        height: "100vh", zIndex: 100,
        transition: "left 0.3s ease",
        boxShadow: sidebarOpen ? "4px 0 20px rgba(0,0,0,0.3)" : "none",
      }}>
        <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid #5A4A35" }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>🐔 TernakPro</div>
          <div style={{ fontSize: 11, color: "#C4AD88", marginTop: 4 }}>Manajemen Peternakan Ayam</div>
        </div>
        <nav style={{ padding: "12px 10px", flex: 1 }}>
          {menuItems.map(m => (
            <button key={m.id} onClick={() => { setActivePage(m.id); setSidebarOpen(false); }} style={{
              display: "flex", alignItems: "center", gap: 12,
              width: "100%", padding: "12px 14px", borderRadius: 10,
              border: "none", cursor: "pointer",
              background: activePage === m.id ? "#D4A24E20" : "transparent",
              color: activePage === m.id ? "#D4A24E" : "#C4AD88",
              fontSize: 14, fontWeight: activePage === m.id ? 700 : 500,
              transition: "all 0.2s", textAlign: "left", marginBottom: 2,
            }}>
              {m.icon}
              {m.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: "1px solid #5A4A35", fontSize: 10, color: "#7A6A52" }}>
          v1.0 — Data tersimpan otomatis
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, minHeight: "100vh" }}>
        {/* Top Bar */}
        <header style={{
          background: "#FFFDF8", borderBottom: "1px solid #E8DCC8",
          padding: "12px 20px", display: "flex", alignItems: "center", gap: 14,
          position: "sticky", top: 0, zIndex: 50,
        }}>
          <button onClick={() => setSidebarOpen(true)} style={{
            background: "none", border: "none", cursor: "pointer", color: "#3D2E1C", padding: 4,
          }}>
            <Icons.Menu />
          </button>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#3D2E1C" }}>
              {menuItems.find(m => m.id === activePage)?.label}
            </h2>
            <span style={{ fontSize: 11, color: "#A0906B" }}>Selasa, 24 Maret 2026</span>
          </div>
          {alerts.length > 0 && (
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "#FBE9E7", color: "#C62828",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, position: "relative",
            }}>
              <Icons.Alert />
              <span style={{
                position: "absolute", top: -4, right: -4,
                width: 16, height: 16, borderRadius: "50%",
                background: "#EF5350", color: "#FFF",
                fontSize: 9, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{alerts.length}</span>
            </div>
          )}
        </header>

        <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
          {pages[activePage]?.()}
        </div>
      </main>

      {/* ═══ MODALS ═══ */}

      {/* Modal: Produksi */}
      <Modal show={showModal === "produksi"} onClose={() => setShowModal(null)} title="Catat Produksi Telur">
        <FormField label="Kandang">
          <select style={inputStyle} value={formData.kandangId || ""} onChange={e => setFormData({ ...formData, kandangId: e.target.value })}>
            <option value="">Pilih Kandang</option>
            {data.kandang.filter(k => k.status === "Aktif").map(k => (
              <option key={k.id} value={k.id}>{k.nama} ({k.populasi} ekor)</option>
            ))}
          </select>
        </FormField>
        <FormField label="Jumlah Telur (butir)">
          <input type="number" style={inputStyle} placeholder="0" value={formData.jumlah || ""} onChange={e => setFormData({ ...formData, jumlah: e.target.value })} />
        </FormField>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <FormField label="Pecah">
            <input type="number" style={inputStyle} placeholder="0" value={formData.pecah || ""} onChange={e => setFormData({ ...formData, pecah: e.target.value })} />
          </FormField>
          <FormField label="Abnormal">
            <input type="number" style={inputStyle} placeholder="0" value={formData.abnormal || ""} onChange={e => setFormData({ ...formData, abnormal: e.target.value })} />
          </FormField>
        </div>
        <button onClick={handleAddProduksi} style={btnPrimary}>Simpan Produksi</button>
      </Modal>

      {/* Modal: Pakan */}
      <Modal show={showModal === "pakan"} onClose={() => setShowModal(null)} title="Catat Pemberian Pakan">
        <FormField label="Kandang">
          <select style={inputStyle} value={formData.kandangId || ""} onChange={e => setFormData({ ...formData, kandangId: e.target.value })}>
            <option value="">Pilih Kandang</option>
            {data.kandang.filter(k => k.status === "Aktif").map(k => (
              <option key={k.id} value={k.id}>{k.nama}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Jenis Pakan">
          <select style={inputStyle} value={formData.jenisPakan || ""} onChange={e => setFormData({ ...formData, jenisPakan: e.target.value })}>
            <option value="">Pilih Jenis</option>
            {data.stokPakan.map(s => (
              <option key={s.id} value={s.nama}>{s.nama} (Stok: {s.stokKg} kg)</option>
            ))}
          </select>
        </FormField>
        <FormField label="Jumlah (kg)">
          <input type="number" style={inputStyle} placeholder="0" value={formData.jumlahKg || ""} onChange={e => setFormData({ ...formData, jumlahKg: e.target.value })} />
        </FormField>
        <button onClick={handleAddPakan} style={btnPrimary}>Simpan Pakan</button>
      </Modal>

      {/* Modal: Keuangan */}
      <Modal show={showModal === "keuangan"} onClose={() => setShowModal(null)} title="Catat Transaksi Keuangan">
        <FormField label="Jenis">
          <select style={inputStyle} value={formData.jenis || ""} onChange={e => setFormData({ ...formData, jenis: e.target.value })}>
            <option value="">Pilih</option>
            <option value="Pemasukan">Pemasukan</option>
            <option value="Pengeluaran">Pengeluaran</option>
          </select>
        </FormField>
        <FormField label="Kategori">
          <select style={inputStyle} value={formData.kategori || ""} onChange={e => setFormData({ ...formData, kategori: e.target.value })}>
            <option value="">Pilih Kategori</option>
            {formData.jenis === "Pemasukan" ? (
              <>
                <option value="Penjualan Telur">Penjualan Telur</option>
                <option value="Penjualan Ayam Afkir">Penjualan Ayam Afkir</option>
                <option value="Penjualan Pupuk">Penjualan Pupuk/Kotoran</option>
                <option value="Lainnya">Lainnya</option>
              </>
            ) : (
              <>
                <option value="Pakan">Pakan</option>
                <option value="Kesehatan">Obat/Vaksin</option>
                <option value="DOC">DOC/Bibit</option>
                <option value="Listrik">Listrik</option>
                <option value="Tenaga Kerja">Tenaga Kerja</option>
                <option value="Peralatan">Peralatan</option>
                <option value="Lainnya">Lainnya</option>
              </>
            )}
          </select>
        </FormField>
        <FormField label="Jumlah (Rp)">
          <input type="number" style={inputStyle} placeholder="0" value={formData.jumlah || ""} onChange={e => setFormData({ ...formData, jumlah: e.target.value })} />
        </FormField>
        <FormField label="Keterangan">
          <input type="text" style={inputStyle} placeholder="Detail transaksi..." value={formData.keterangan || ""} onChange={e => setFormData({ ...formData, keterangan: e.target.value })} />
        </FormField>
        <button onClick={handleAddKeuangan} style={btnPrimary}>Simpan Transaksi</button>
      </Modal>

      {/* Modal: Kesehatan */}
      <Modal show={showModal === "kesehatan"} onClose={() => setShowModal(null)} title="Catat Kesehatan">
        <FormField label="Kandang">
          <select style={inputStyle} value={formData.kandangId || ""} onChange={e => setFormData({ ...formData, kandangId: e.target.value })}>
            <option value="">Pilih Kandang</option>
            {data.kandang.filter(k => k.status === "Aktif").map(k => (
              <option key={k.id} value={k.id}>{k.nama}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Jenis">
          <select style={inputStyle} value={formData.jenisKesehatan || ""} onChange={e => setFormData({ ...formData, jenisKesehatan: e.target.value })}>
            <option value="">Pilih</option>
            <option value="Vaksinasi">Vaksinasi</option>
            <option value="Pengobatan">Pengobatan</option>
            <option value="Vitamin">Vitamin/Suplemen</option>
          </select>
        </FormField>
        <FormField label="Keterangan">
          <input type="text" style={inputStyle} placeholder="Nama vaksin/obat..." value={formData.keterangan || ""} onChange={e => setFormData({ ...formData, keterangan: e.target.value })} />
        </FormField>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <FormField label="Jumlah Ayam">
            <input type="number" style={inputStyle} placeholder="0" value={formData.jumlahAyam || ""} onChange={e => setFormData({ ...formData, jumlahAyam: e.target.value })} />
          </FormField>
          <FormField label="Biaya (Rp)">
            <input type="number" style={inputStyle} placeholder="0" value={formData.biaya || ""} onChange={e => setFormData({ ...formData, biaya: e.target.value })} />
          </FormField>
        </div>
        <button onClick={handleAddKesehatan} style={btnPrimary}>Simpan</button>
      </Modal>
    </div>
  );
}
