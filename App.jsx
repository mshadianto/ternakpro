import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ─── Constants ───
const APP_VERSION = typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";
const DEVELOPER = "MS Hadianto";
const STORAGE_KEY = "poultry-farm-data";
const TODAY = new Date().toISOString().split("T")[0];
const YESTERDAY = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().split("T")[0]; })();
const getLast7Days = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
};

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
  userProfile: {
    nama: "Admin",
    peternakan: "TernakPro Farm",
    email: "",
    telepon: "",
    alamat: "",
    foto: "",
  },
};

// ─── Formatters ───
const rupiah = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
const persen = (n) => `${n.toFixed(1)}%`;
const formatTanggal = (d) => new Date(d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const formatTanggalFull = (d) => new Date(d + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// ─── CSS ───
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

:root {
  --bg-deep: #1A1410;
  --bg-panel: #231D16;
  --bg-card: #2C241B;
  --bg-card-hover: #352C22;
  --bg-surface: #3A3028;
  --bg-warm: #44392E;
  --gold-100: #FFF3D6;
  --gold-200: #FFE4A0;
  --gold-300: #FFD06B;
  --gold-400: #E8B84D;
  --gold-500: #D4A24E;
  --gold-600: #B8862D;
  --green-400: #8FBF7A;
  --green-500: #6EA55A;
  --green-600: #4D8A3A;
  --red-400: #E87C6C;
  --red-500: #D45A4A;
  --blue-400: #7CB5D4;
  --blue-500: #5A9BBF;
  --orange-400: #E8A06C;
  --text-primary: #F5EDE0;
  --text-secondary: #BCA98A;
  --text-muted: #8A7A64;
  --border: #3D3228;
  --border-light: #4A3E32;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  background: var(--bg-deep);
  color: var(--text-primary);
  overflow-x: hidden;
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--bg-warm); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--gold-600); }

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideInRight {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes toastIn {
  from { opacity: 0; transform: translateX(100%) scale(0.8); }
  to { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes toastOut {
  from { opacity: 1; transform: translateX(0) scale(1); }
  to { opacity: 0; transform: translateX(100%) scale(0.8); }
}
@keyframes countUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-in { animation: fadeInUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }
.animate-in-delay-1 { animation-delay: 0.06s; }
.animate-in-delay-2 { animation-delay: 0.12s; }
.animate-in-delay-3 { animation-delay: 0.18s; }
.animate-in-delay-4 { animation-delay: 0.24s; }

.app-layout { display: flex; min-height: 100vh; }

.sidebar {
  width: 260px;
  background: var(--bg-panel);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0; left: 0;
  height: 100vh;
  z-index: 100;
  transition: transform 0.35s cubic-bezier(0.22,1,0.36,1);
}
.sidebar-overlay {
  display: none;
  position: fixed; inset: 0;
  background: rgba(10,8,5,0.7);
  backdrop-filter: blur(6px);
  z-index: 90;
  animation: fadeIn 0.25s ease;
}
.sidebar-brand {
  padding: 28px 24px 20px;
  border-bottom: 1px solid var(--border);
}
.sidebar-brand h1 {
  font-family: 'DM Serif Display', serif;
  font-size: 24px;
  color: var(--gold-400);
  letter-spacing: -0.5px;
}
.sidebar-brand p {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  font-weight: 600;
}
.sidebar nav { padding: 16px 12px; flex: 1; overflow-y: auto; }
.nav-btn {
  display: flex; align-items: center; gap: 14px;
  width: 100%; padding: 13px 16px; border-radius: 12px;
  border: none; cursor: pointer;
  background: transparent; color: var(--text-muted);
  font-size: 13.5px; font-weight: 500; font-family: inherit;
  transition: all 0.2s ease;
  margin-bottom: 2px; text-align: left;
  position: relative; overflow: hidden;
}
.nav-btn:hover { background: var(--bg-card); color: var(--text-secondary); }
.nav-btn.active {
  background: linear-gradient(135deg, rgba(212,162,78,0.15), rgba(212,162,78,0.05));
  color: var(--gold-400); font-weight: 700;
}
.nav-btn.active::before {
  content: '';
  position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 20px;
  background: var(--gold-500);
  border-radius: 0 3px 3px 0;
}
.sidebar-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--border);
  font-size: 10px; color: var(--text-muted);
  letter-spacing: 0.5px;
  line-height: 1.7;
}
.sidebar-footer .dev-name {
  color: var(--gold-500);
  font-weight: 700;
}
.sidebar-footer .ver {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 6px;
  background: rgba(212,162,78,0.1);
  color: var(--gold-400);
  font-weight: 700;
  font-size: 9px;
  letter-spacing: 0.5px;
  margin-left: 2px;
}

.main-content { flex: 1; margin-left: 260px; min-height: 100vh; }
.top-bar {
  position: sticky; top: 0; z-index: 50;
  background: rgba(26,20,16,0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  padding: 14px 28px;
  display: flex; align-items: center; gap: 16px;
}
.menu-btn {
  display: none;
  background: none; border: 1px solid var(--border);
  border-radius: 10px; padding: 8px; cursor: pointer;
  color: var(--text-secondary); transition: all 0.2s;
}
.menu-btn:hover { background: var(--bg-card); color: var(--gold-400); }
.top-bar-title h2 {
  font-family: 'DM Serif Display', serif;
  font-size: 20px; color: var(--text-primary); font-weight: 400;
}
.top-bar-title span { font-size: 11px; color: var(--text-muted); }
.alert-badge {
  position: relative; width: 38px; height: 38px; border-radius: 12px;
  background: rgba(212,90,74,0.12); border: 1px solid rgba(212,90,74,0.2);
  display: flex; align-items: center; justify-content: center;
  color: var(--red-400); cursor: pointer; transition: all 0.2s;
}
.alert-badge:hover { background: rgba(212,90,74,0.2); }
.alert-badge-count {
  position: absolute; top: -4px; right: -4px;
  width: 18px; height: 18px; border-radius: 50%;
  background: var(--red-500); color: #fff;
  font-size: 10px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
}
.page-content { padding: 24px 28px; max-width: 1100px; margin: 0 auto; }

.stat-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 18px; padding: 22px 20px;
  position: relative; overflow: hidden;
  transition: all 0.3s cubic-bezier(0.22,1,0.36,1);
}
.stat-card:hover { background: var(--bg-card-hover); border-color: var(--border-light); transform: translateY(-2px); }
.stat-card-glow {
  position: absolute; top: -30px; right: -30px;
  width: 100px; height: 100px; border-radius: 50%;
  opacity: 0.08; pointer-events: none;
}
.stat-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.stat-card-icon {
  width: 42px; height: 42px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.stat-card-label {
  font-size: 11px; color: var(--text-muted);
  font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px;
}
.stat-card-value {
  font-family: 'DM Serif Display', serif;
  font-size: 28px; color: var(--text-primary); margin-bottom: 6px;
  animation: countUp 0.6s cubic-bezier(0.22,1,0.36,1) both;
}
.stat-card-sub { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-muted); }
.trend-badge { font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 20px; }
.trend-up { background: rgba(110,165,90,0.15); color: var(--green-400); }
.trend-down { background: rgba(212,90,74,0.15); color: var(--red-400); }

.grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }

.section-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 18px; padding: 22px; margin-bottom: 20px;
}
.section-title {
  font-family: 'DM Serif Display', serif;
  font-size: 16px; color: var(--text-primary);
  margin-bottom: 18px; display: flex; align-items: center; gap: 10px;
}

.data-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
.data-table thead th {
  padding: 11px 14px; text-align: left;
  color: var(--text-muted); font-weight: 700;
  font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.8px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-panel); position: sticky; top: 0;
}
.data-table tbody td {
  padding: 12px 14px; border-bottom: 1px solid var(--border);
  color: var(--text-secondary); transition: background 0.15s;
}
.data-table tbody tr:hover td { background: var(--bg-card-hover); }
.data-table tbody tr:last-child td { border-bottom: none; }

.btn-primary {
  padding: 12px 24px; border-radius: 12px;
  background: linear-gradient(135deg, var(--gold-500), var(--gold-600));
  color: var(--bg-deep); border: none;
  font-weight: 700; font-size: 13.5px; font-family: inherit;
  cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
  transition: all 0.25s cubic-bezier(0.22,1,0.36,1);
  box-shadow: 0 4px 20px rgba(212,162,78,0.25);
}
.btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 30px rgba(212,162,78,0.35); }
.btn-primary:active { transform: translateY(0); }
.btn-outline {
  padding: 10px 18px; border-radius: 12px;
  background: transparent; border: 1.5px solid var(--border-light);
  color: var(--text-secondary); font-weight: 600; font-size: 13px;
  font-family: inherit; cursor: pointer;
  display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s;
}
.btn-outline:hover { border-color: var(--gold-500); color: var(--gold-400); background: rgba(212,162,78,0.05); }
.btn-ghost {
  padding: 8px 14px; border-radius: 10px;
  background: transparent; border: none;
  color: var(--text-muted); font-size: 12px; font-family: inherit;
  cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;
}
.btn-ghost:hover { color: var(--red-400); background: rgba(212,90,74,0.08); }
.btn-action {
  padding: 14px 16px; border-radius: 14px;
  border: 1.5px solid var(--border);
  background: var(--bg-card); cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 10px;
  font-weight: 700; font-size: 13px; font-family: inherit;
  transition: all 0.25s cubic-bezier(0.22,1,0.36,1);
}
.btn-action:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.2); }

.modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(10,8,5,0.75); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  padding: 16px; animation: fadeIn 0.2s ease;
}
.modal-box {
  background: var(--bg-panel); border: 1px solid var(--border-light);
  border-radius: 22px; width: 100%; max-width: 480px;
  max-height: 85vh; overflow: auto;
  animation: scaleIn 0.3s cubic-bezier(0.22,1,0.36,1);
  box-shadow: 0 24px 80px rgba(0,0,0,0.5);
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20px 24px; border-bottom: 1px solid var(--border);
}
.modal-header h3 {
  font-family: 'DM Serif Display', serif;
  font-size: 18px; color: var(--text-primary); font-weight: 400;
}
.modal-close {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 10px; width: 34px; height: 34px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--text-muted); transition: all 0.2s;
}
.modal-close:hover { background: var(--bg-warm); color: var(--text-primary); }
.modal-body { padding: 24px; }

.form-group { margin-bottom: 16px; }
.form-label {
  display: block; font-size: 11px; font-weight: 700;
  color: var(--text-muted); margin-bottom: 7px;
  text-transform: uppercase; letter-spacing: 0.6px;
}
.form-input {
  width: 100%; padding: 11px 16px; border-radius: 12px;
  border: 1.5px solid var(--border-light); background: var(--bg-card);
  font-size: 14px; color: var(--text-primary); font-family: inherit;
  outline: none; transition: border-color 0.2s, box-shadow 0.2s;
}
.form-input:focus { border-color: var(--gold-500); box-shadow: 0 0 0 3px rgba(212,162,78,0.12); }
.form-input::placeholder { color: var(--text-muted); }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.toast-container {
  position: fixed; top: 20px; right: 20px; z-index: 2000;
  display: flex; flex-direction: column; gap: 8px;
}
.toast {
  padding: 14px 20px; border-radius: 14px;
  font-size: 13px; font-weight: 600; font-family: inherit;
  display: flex; align-items: center; gap: 10px;
  animation: toastIn 0.4s cubic-bezier(0.22,1,0.36,1);
  box-shadow: 0 12px 40px rgba(0,0,0,0.4); min-width: 280px;
}
.toast.exit { animation: toastOut 0.3s ease forwards; }
.toast-success { background: var(--bg-card); border: 1px solid var(--green-600); color: var(--green-400); }
.toast-error { background: var(--bg-card); border: 1px solid var(--red-500); color: var(--red-400); }
.toast-info { background: var(--bg-card); border: 1px solid var(--gold-600); color: var(--gold-400); }

.alert-row {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 18px; border-radius: 14px;
  font-size: 13px; font-weight: 500; margin-bottom: 8px;
  animation: slideInRight 0.4s cubic-bezier(0.22,1,0.36,1) both;
}
.alert-danger { background: rgba(212,90,74,0.08); border: 1px solid rgba(212,90,74,0.2); color: var(--red-400); }
.alert-warning { background: rgba(232,176,77,0.08); border: 1px solid rgba(232,176,77,0.2); color: var(--gold-300); }

.bar-chart { display: flex; align-items: flex-end; gap: 6px; padding: 0 4px; }
.bar-col { display: flex; flex-direction: column; align-items: center; flex: 1; }
.bar-val { font-size: 10px; color: var(--text-muted); margin-bottom: 6px; font-weight: 700; }
.bar-fill {
  width: 100%; max-width: 36px;
  border-radius: 6px 6px 2px 2px;
  transition: height 0.6s cubic-bezier(0.22,1,0.36,1);
  min-height: 3px; position: relative;
}
.bar-fill::after {
  content: ''; position: absolute; inset: 0; border-radius: inherit;
  background: linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 60%);
}
.bar-label { font-size: 9px; color: var(--text-muted); margin-top: 6px; }

.hdp-badge { padding: 3px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; display: inline-block; }
.hdp-good { background: rgba(110,165,90,0.15); color: var(--green-400); }
.hdp-mid { background: rgba(232,176,77,0.15); color: var(--gold-300); }
.hdp-bad { background: rgba(212,90,74,0.15); color: var(--red-400); }

.kandang-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 18px; padding: 22px;
  transition: all 0.3s ease; position: relative; overflow: hidden;
}
.kandang-card:hover { border-color: var(--border-light); }

.occ-bar { height: 6px; background: var(--bg-warm); border-radius: 3px; overflow: hidden; margin-top: 14px; }
.occ-fill { height: 100%; border-radius: 3px; transition: width 0.6s cubic-bezier(0.22,1,0.36,1); }

.health-record {
  display: flex; gap: 16px; padding: 16px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 14px; margin-bottom: 10px;
  transition: all 0.2s; position: relative;
}
.health-record:hover { border-color: var(--border-light); }
.health-record::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0;
  width: 3px; border-radius: 3px 0 0 3px;
}
.health-record.vaksinasi::before { background: var(--green-500); }
.health-record.pengobatan::before { background: var(--orange-400); }
.health-record.vitamin::before { background: var(--blue-400); }

.tx-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 18px; background: var(--bg-card);
  border: 1px solid var(--border); border-radius: 14px;
  margin-bottom: 8px; transition: all 0.2s;
}
.tx-row:hover { border-color: var(--border-light); background: var(--bg-card-hover); }

.mort-row {
  padding: 12px 16px;
  background: rgba(212,90,74,0.06); border: 1px solid rgba(212,90,74,0.12);
  border-radius: 12px; font-size: 13px;
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px;
}

.stok-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 16px; padding: 18px;
  transition: all 0.3s ease; position: relative; overflow: hidden;
}
.stok-card:hover { transform: translateY(-2px); border-color: var(--border-light); }

.tips-box {
  background: linear-gradient(135deg, rgba(232,176,77,0.08), rgba(212,162,78,0.03));
  border: 1px solid rgba(232,176,77,0.2); border-radius: 18px; padding: 22px;
}
.tips-box h4 {
  font-family: 'DM Serif Display', serif;
  color: var(--gold-300); font-size: 15px; font-weight: 400; margin-bottom: 14px;
}
.tips-box p { font-size: 13px; color: var(--text-secondary); line-height: 1.8; margin-bottom: 6px; }

.page-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
}
.page-header h3 {
  font-family: 'DM Serif Display', serif;
  font-size: 22px; color: var(--text-primary); font-weight: 400;
}

.search-box { position: relative; }
.search-box input {
  padding: 10px 14px 10px 38px; border-radius: 12px;
  border: 1.5px solid var(--border); background: var(--bg-card);
  color: var(--text-primary); font-size: 13px; font-family: inherit;
  outline: none; width: 220px; transition: all 0.2s;
}
.search-box input:focus { border-color: var(--gold-500); width: 280px; }
.search-box svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }

.confirm-overlay {
  position: fixed; inset: 0; z-index: 1100;
  background: rgba(10,8,5,0.8); backdrop-filter: blur(6px);
  display: flex; align-items: center; justify-content: center;
  animation: fadeIn 0.15s ease;
}
.confirm-box {
  background: var(--bg-panel); border: 1px solid var(--border-light);
  border-radius: 18px; padding: 28px; max-width: 380px; width: 100%;
  text-align: center; animation: scaleIn 0.25s cubic-bezier(0.22,1,0.36,1);
}
.confirm-box h4 {
  font-family: 'DM Serif Display', serif;
  font-size: 18px; color: var(--text-primary); margin-bottom: 8px;
}
.confirm-box p { font-size: 13px; color: var(--text-muted); margin-bottom: 22px; }
.confirm-actions { display: flex; gap: 10px; }
.confirm-actions button {
  flex: 1; padding: 12px; border-radius: 12px;
  font-weight: 700; font-size: 13px; cursor: pointer;
  font-family: inherit; transition: all 0.2s;
}
.btn-confirm-cancel { background: var(--bg-card); border: 1px solid var(--border); color: var(--text-secondary); }
.btn-confirm-cancel:hover { background: var(--bg-warm); }
.btn-confirm-delete { background: rgba(212,90,74,0.15); border: 1px solid rgba(212,90,74,0.3); color: var(--red-400); }
.btn-confirm-delete:hover { background: rgba(212,90,74,0.25); }

.user-menu-wrapper { position: relative; }
.user-avatar-btn {
  display: flex; align-items: center; gap: 10px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 14px; padding: 6px 14px 6px 6px;
  cursor: pointer; transition: all 0.2s;
  color: var(--text-primary); font-family: inherit;
}
.user-avatar-btn:hover { border-color: var(--gold-600); background: var(--bg-card-hover); }
.user-avatar {
  width: 32px; height: 32px; border-radius: 10px;
  background: linear-gradient(135deg, var(--gold-500), var(--gold-600));
  display: flex; align-items: center; justify-content: center;
  color: var(--bg-deep); font-weight: 800; font-size: 13px;
  overflow: hidden;
}
.user-avatar img { width: 100%; height: 100%; object-fit: cover; }
.user-avatar-btn .user-name {
  font-size: 13px; font-weight: 600; color: var(--text-primary);
  max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.user-avatar-btn .user-role {
  font-size: 10px; color: var(--text-muted); line-height: 1;
}
.user-avatar-btn .chevron-down {
  color: var(--text-muted); transition: transform 0.2s;
  margin-left: 2px;
}
.user-avatar-btn.open .chevron-down { transform: rotate(180deg); }

.user-dropdown {
  position: absolute; top: calc(100% + 8px); right: 0;
  background: var(--bg-panel); border: 1px solid var(--border-light);
  border-radius: 16px; min-width: 260px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.5);
  animation: scaleIn 0.2s cubic-bezier(0.22,1,0.36,1);
  z-index: 200; overflow: hidden;
}
.user-dropdown-header {
  padding: 18px 18px 14px;
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; gap: 12px;
}
.user-dropdown-header .avatar-lg {
  width: 44px; height: 44px; border-radius: 12px;
  background: linear-gradient(135deg, var(--gold-500), var(--gold-600));
  display: flex; align-items: center; justify-content: center;
  color: var(--bg-deep); font-weight: 800; font-size: 17px;
  flex-shrink: 0; overflow: hidden;
}
.user-dropdown-header .avatar-lg img { width: 100%; height: 100%; object-fit: cover; }
.user-dropdown-header .info h4 {
  font-size: 14px; font-weight: 700; color: var(--text-primary);
  margin-bottom: 2px;
}
.user-dropdown-header .info p {
  font-size: 11px; color: var(--text-muted);
}
.user-dropdown-items { padding: 8px; }
.user-dropdown-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 10px;
  background: none; border: none; width: 100%;
  color: var(--text-secondary); font-size: 13px;
  font-family: inherit; cursor: pointer;
  transition: all 0.15s;
}
.user-dropdown-item:hover {
  background: var(--bg-card); color: var(--text-primary);
}
.user-dropdown-item svg { flex-shrink: 0; }
.user-dropdown-sep { height: 1px; background: var(--border); margin: 4px 8px; }
.user-dropdown-item.danger { color: var(--red-400); }
.user-dropdown-item.danger:hover { background: rgba(212,90,74,0.1); }

.user-dropdown-overlay {
  position: fixed; inset: 0; z-index: 199;
}

.profile-card {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: 20px; padding: 28px; margin-bottom: 20px;
}
.profile-header {
  display: flex; align-items: center; gap: 20px;
  margin-bottom: 24px; flex-wrap: wrap;
}
.profile-avatar-large {
  width: 80px; height: 80px; border-radius: 20px;
  background: linear-gradient(135deg, var(--gold-500), var(--gold-600));
  display: flex; align-items: center; justify-content: center;
  color: var(--bg-deep); font-weight: 800; font-size: 28px;
  flex-shrink: 0; overflow: hidden; position: relative;
}
.profile-avatar-large img { width: 100%; height: 100%; object-fit: cover; }
.profile-avatar-large .avatar-edit-btn {
  position: absolute; bottom: 4px; right: 4px;
  width: 26px; height: 26px; border-radius: 8px;
  background: var(--bg-panel); border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--gold-400); transition: all 0.2s;
}
.profile-avatar-large .avatar-edit-btn:hover { background: var(--bg-card); }
.profile-header .profile-info h3 {
  font-family: 'DM Serif Display', serif;
  font-size: 22px; color: var(--text-primary); font-weight: 400;
}
.profile-header .profile-info p {
  font-size: 13px; color: var(--text-muted); margin-top: 4px;
}
.profile-form { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.profile-form .form-group { display: flex; flex-direction: column; gap: 6px; }
.profile-form .form-group.full { grid-column: 1 / -1; }
.profile-form .form-group label {
  font-size: 12px; font-weight: 600; color: var(--text-muted);
  text-transform: uppercase; letter-spacing: 0.5px;
}
.data-management {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}
.data-btn {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 18px; border-radius: 14px;
  background: var(--bg-card); border: 1px solid var(--border);
  color: var(--text-secondary); font-family: inherit;
  font-size: 13px; font-weight: 600; cursor: pointer;
  transition: all 0.2s;
}
.data-btn:hover { border-color: var(--gold-600); color: var(--text-primary); background: var(--bg-card-hover); }
.data-btn.danger { border-color: rgba(212,90,74,0.2); }
.data-btn.danger:hover { background: rgba(212,90,74,0.08); color: var(--red-400); border-color: rgba(212,90,74,0.4); }
.data-btn .icon-wrap {
  width: 38px; height: 38px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.data-btn .icon-wrap.gold { background: rgba(212,162,78,0.12); color: var(--gold-400); }
.data-btn .icon-wrap.green { background: rgba(110,165,90,0.12); color: var(--green-400); }
.data-btn .icon-wrap.blue { background: rgba(90,155,191,0.12); color: var(--blue-400); }
.data-btn .icon-wrap.red { background: rgba(212,90,74,0.12); color: var(--red-400); }

@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar.open { transform: translateX(0); }
  .sidebar-overlay.show { display: block; }
  .main-content { margin-left: 0; }
  .menu-btn { display: flex; }
  .top-bar { padding: 12px 16px; }
  .page-content { padding: 16px; }
  .grid-4 { grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
  .page-header { flex-wrap: wrap; gap: 12px; }
  .search-box input { width: 100%; }
  .search-box input:focus { width: 100%; }
  .user-avatar-btn .user-name,
  .user-avatar-btn .user-role { display: none; }
  .user-avatar-btn { padding: 4px; border-radius: 10px; }
  .user-dropdown { min-width: 240px; right: -8px; }
  .profile-form { grid-template-columns: 1fr; }
  .data-management { grid-template-columns: 1fr; }
}
@media (min-width: 769px) {
  .sidebar { transform: translateX(0); }
}
`;

// ─── Icons ───
const Icons = {
  Dashboard: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  Egg: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="14" rx="7" ry="9"/><path d="M12 5c-2 0-4.5 2.5-5.5 5"/>
    </svg>
  ),
  Chicken: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="8" r="4"/><path d="M8 12c-3 2-4 5-4 8h16c0-3-1-6-4-8"/><path d="M12 4V2"/><path d="M10 5l-2-2"/><path d="M14 5l2-2"/>
    </svg>
  ),
  Feed: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4h6v4"/>
    </svg>
  ),
  Health: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
  Money: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  Chart: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  Alert: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Close: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Menu: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  Search: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  ),
  Skull: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="10" r="8"/><path d="M8 22v-4"/><path d="M16 22v-4"/><path d="M9 10h0"/><path d="M15 10h0"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/>
    </svg>
  ),
  Check: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  User: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  Logout: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Download: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  Upload: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  Moon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
};

// ═══════════════════════════════════════
// ─── MAIN APP ───
// ═══════════════════════════════════════
export default function App() {
  const [data, setData] = useState(defaultData);
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(null);
  const [formData, setFormData] = useState({});
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageKey, setPageKey] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res?.value) setData(JSON.parse(res.value));
      } catch { /* use default */ }
    })();
  }, []);

  const saveData = useCallback(async (newData) => {
    setData(newData);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(newData)); } catch {}
  }, []);

  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => {
      setToasts(t => t.map(x => x.id === id ? { ...x, exit: true } : x));
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 300);
    }, 3000);
  }, []);

  const showConfirm = useCallback((title, msg, onConfirm) => {
    setConfirmDialog({ title, msg, onConfirm });
  }, []);

  const navigate = useCallback((page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setSearchQuery("");
    setPageKey(k => k + 1);
  }, []);

  // ─── Stats ───
  const stats = useMemo(() => {
    const totalPopulasi = data.kandang.reduce((s, k) => s + k.populasi, 0);
    const totalKapasitas = data.kandang.reduce((s, k) => s + k.kapasitas, 0);
    const todayRecords = data.produksiTelur.filter(p => p.tanggal === TODAY);
    const yesterdayRecords = data.produksiTelur.filter(p => p.tanggal === YESTERDAY);
    const todayTotal = todayRecords.reduce((s, p) => s + p.jumlah, 0);
    const yesterdayTotal = yesterdayRecords.reduce((s, p) => s + p.jumlah, 0);
    const hdp = totalPopulasi > 0 ? (todayTotal / totalPopulasi) * 100 : 0;
    const hdpYesterday = totalPopulasi > 0 ? (yesterdayTotal / totalPopulasi) * 100 : 0;
    const trend = hdpYesterday > 0 ? ((hdp - hdpYesterday) / hdpYesterday) * 100 : 0;
    const pecahHariIni = todayRecords.reduce((s, p) => s + p.pecah, 0);
    const abnormalHariIni = todayRecords.reduce((s, p) => s + p.abnormal, 0);
    const totalPemasukan = data.keuangan.filter(k => k.jenis === "Pemasukan").reduce((s, k) => s + k.jumlah, 0);
    const totalPengeluaran = data.keuangan.filter(k => k.jenis === "Pengeluaran").reduce((s, k) => s + k.jumlah, 0);
    const totalMortalitas = data.mortalitas.reduce((s, m) => s + m.jumlah, 0);
    const fcr = totalPopulasi > 0 ? (data.pakan.reduce((s, p) => s + p.jumlahKg, 0) / (todayTotal * 0.063 || 1)).toFixed(2) : "N/A";
    const dates7 = getLast7Days();
    const chartProduksi = dates7.map(dt => ({
      label: formatTanggal(dt),
      value: data.produksiTelur.filter(p => p.tanggal === dt).reduce((s, p) => s + p.jumlah, 0),
    }));
    return { totalPopulasi, totalKapasitas, todayTotal, hdp, trend, pecahHariIni, abnormalHariIni, totalPemasukan, totalPengeluaran, totalMortalitas, fcr, chartProduksi, yesterdayTotal };
  }, [data]);

  const alerts = useMemo(() => {
    const list = [];
    if (stats.hdp < 80 && stats.totalPopulasi > 0) list.push({ level: "warning", msg: `HDP rendah: ${persen(stats.hdp)} — periksa kesehatan & pakan` });
    data.stokPakan.forEach(s => { if (s.stokKg < 100) list.push({ level: "danger", msg: `Stok ${s.nama} tinggal ${s.stokKg} kg — segera pesan!` }); });
    data.kandang.forEach(k => { if (k.populasi > k.kapasitas * 0.95 && k.status === "Aktif") list.push({ level: "warning", msg: `${k.nama} hampir penuh (${k.populasi}/${k.kapasitas})` }); });
    if (stats.pecahHariIni > 10) list.push({ level: "warning", msg: `Telur pecah tinggi hari ini: ${stats.pecahHariIni} butir` });
    return list;
  }, [stats, data]);

  // ─── Handlers ───
  const handleAddProduksi = () => {
    const { kandangId, jumlah, pecah = 0, abnormal = 0 } = formData;
    if (!kandangId || !jumlah) return addToast("Lengkapi data kandang dan jumlah", "error");
    saveData({ ...data, produksiTelur: [...data.produksiTelur, { tanggal: TODAY, kandangId: Number(kandangId), jumlah: Number(jumlah), pecah: Number(pecah), abnormal: Number(abnormal) }] });
    setShowModal(null); setFormData({});
    addToast(`Produksi ${jumlah} butir berhasil dicatat`);
  };

  const handleAddKeuangan = () => {
    const { jenis, kategori, jumlah, keterangan } = formData;
    if (!jenis || !jumlah) return addToast("Lengkapi jenis dan jumlah", "error");
    saveData({ ...data, keuangan: [...data.keuangan, { id: Date.now(), tanggal: TODAY, jenis, kategori: kategori || jenis, jumlah: Number(jumlah), keterangan: keterangan || "" }] });
    setShowModal(null); setFormData({});
    addToast(`Transaksi ${rupiah(Number(jumlah))} berhasil dicatat`);
  };

  const handleAddPakan = () => {
    const { kandangId, jenisPakan, jumlahKg } = formData;
    if (!kandangId || !jumlahKg) return addToast("Lengkapi data kandang dan jumlah", "error");
    const stok = data.stokPakan.find(s => s.nama === jenisPakan);
    if (stok && Number(jumlahKg) > stok.stokKg) return addToast(`Stok ${jenisPakan} tidak cukup (${stok.stokKg} kg)`, "error");
    const newPakan = [...data.pakan, { tanggal: TODAY, kandangId: Number(kandangId), jenisPakan: jenisPakan || "Layer Mash", jumlahKg: Number(jumlahKg), hargaPerKg: stok?.hargaPerKg || 6500 }];
    const newStok = data.stokPakan.map(s => s.nama === (jenisPakan || "Layer Mash") ? { ...s, stokKg: Math.max(0, s.stokKg - Number(jumlahKg)) } : s);
    saveData({ ...data, pakan: newPakan, stokPakan: newStok });
    setShowModal(null); setFormData({});
    addToast(`Pakan ${jumlahKg} kg berhasil dicatat`);
  };

  const handleAddKesehatan = () => {
    const { kandangId, jenisKesehatan, keterangan, jumlahAyam, biaya } = formData;
    if (!kandangId || !jenisKesehatan) return addToast("Lengkapi data kandang dan jenis", "error");
    saveData({ ...data, kesehatan: [...data.kesehatan, { id: Date.now(), tanggal: TODAY, kandangId: Number(kandangId), jenis: jenisKesehatan, keterangan: keterangan || "", jumlahAyam: Number(jumlahAyam || 0), biaya: Number(biaya || 0) }] });
    setShowModal(null); setFormData({});
    addToast("Catatan kesehatan berhasil disimpan");
  };

  const handleAddMortalitas = () => {
    const { kandangId, jumlahMati, penyebab } = formData;
    if (!kandangId || !jumlahMati) return addToast("Lengkapi data kandang dan jumlah", "error");
    const newMort = [...data.mortalitas, { tanggal: TODAY, kandangId: Number(kandangId), jumlah: Number(jumlahMati), penyebab: penyebab || "Tidak diketahui" }];
    const newKandang = data.kandang.map(k => k.id === Number(kandangId) ? { ...k, populasi: Math.max(0, k.populasi - Number(jumlahMati)) } : k);
    saveData({ ...data, mortalitas: newMort, kandang: newKandang });
    setShowModal(null); setFormData({});
    addToast(`Mortalitas ${jumlahMati} ekor tercatat`, "info");
  };

  const handleAddKandang = () => {
    const { namaKandang, kapasitas, jenis } = formData;
    if (!namaKandang || !kapasitas) return addToast("Lengkapi nama dan kapasitas kandang", "error");
    saveData({ ...data, kandang: [...data.kandang, { id: Date.now(), nama: namaKandang, kapasitas: Number(kapasitas), populasi: 0, jenis: jenis || "Layer", umurMinggu: 0, status: "Istirahat" }] });
    setShowModal(null); setFormData({});
    addToast(`Kandang "${namaKandang}" berhasil ditambahkan`);
  };

  const deleteRecord = useCallback((collection, idOrIndex, label) => {
    showConfirm("Hapus Data", `Yakin ingin menghapus ${label}?`, () => {
      if (collection === "keuangan") saveData({ ...data, keuangan: data.keuangan.filter(k => k.id !== idOrIndex) });
      else if (collection === "kesehatan") saveData({ ...data, kesehatan: data.kesehatan.filter(k => k.id !== idOrIndex) });
      else { const newArr = [...data[collection]]; newArr.splice(idOrIndex, 1); saveData({ ...data, [collection]: newArr }); }
      setConfirmDialog(null);
      addToast(`${label} berhasil dihapus`, "info");
    });
  }, [data, saveData, showConfirm, addToast]);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <Icons.Dashboard /> },
    { id: "produksi", label: "Produksi Telur", icon: <Icons.Egg /> },
    { id: "kandang", label: "Kandang", icon: <Icons.Chicken /> },
    { id: "pakan", label: "Pakan & Stok", icon: <Icons.Feed /> },
    { id: "kesehatan", label: "Kesehatan", icon: <Icons.Health /> },
    { id: "keuangan", label: "Keuangan", icon: <Icons.Money /> },
    { id: "analisis", label: "Analisis", icon: <Icons.Chart /> },
    { id: "pengaturan", label: "Pengaturan", icon: <Icons.Settings /> },
  ];

  // ═══════════════════════════════════
  // ─── PAGES ───
  // ═══════════════════════════════════

  const renderDashboard = () => (
    <div key={pageKey}>
      {alerts.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {alerts.map((a, i) => (
            <div key={i} className={`alert-row ${a.level === "danger" ? "alert-danger" : "alert-warning"}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <Icons.Alert /><span style={{ fontWeight: 600 }}>{a.msg}</span>
            </div>
          ))}
        </div>
      )}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        {[
          { icon: <Icons.Egg />, label: "Produksi Hari Ini", value: `${stats.todayTotal.toLocaleString("id-ID")}`, unit: "butir", sub: `vs kemarin (${stats.yesterdayTotal})`, color: "212,162,78", showTrend: true },
          { icon: <Icons.Chicken />, label: "Total Populasi", value: stats.totalPopulasi.toLocaleString("id-ID"), sub: `Kapasitas: ${stats.totalKapasitas.toLocaleString("id-ID")}`, color: "110,165,90" },
          { icon: <Icons.Chart />, label: "HDP", value: persen(stats.hdp), sub: "Hen Day Production", color: "90,155,191", showTrend: true },
          { icon: <Icons.Money />, label: "Profit", value: rupiah(stats.totalPemasukan - stats.totalPengeluaran), sub: `Pemasukan: ${rupiah(stats.totalPemasukan)}`, color: "212,162,78", smallVal: true },
        ].map((c, i) => (
          <div key={i} className={`stat-card animate-in animate-in-delay-${i}`}>
            <div className="stat-card-glow" style={{ background: `rgb(${c.color})` }} />
            <div className="stat-card-header">
              <div className="stat-card-icon" style={{ background: `rgba(${c.color},0.12)`, color: `rgb(${c.color})` }}>{c.icon}</div>
              <span className="stat-card-label">{c.label}</span>
            </div>
            <div className="stat-card-value" style={c.smallVal ? { fontSize: 22 } : {}}>
              {c.value} {c.unit && <span style={{ fontSize: 14, fontFamily: "inherit", color: "var(--text-muted)" }}>{c.unit}</span>}
            </div>
            <div className="stat-card-sub">
              {c.showTrend && stats.trend !== 0 && <span className={`trend-badge ${stats.trend >= 0 ? "trend-up" : "trend-down"}`}>{stats.trend >= 0 ? "↑" : "↓"} {Math.abs(stats.trend).toFixed(1)}%</span>}
              <span>{c.sub}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="section-card animate-in animate-in-delay-2" style={{ marginBottom: 20 }}>
        <div className="section-title"><Icons.Chart /> Produksi 7 Hari Terakhir</div>
        <div className="bar-chart" style={{ height: 160 }}>
          {(() => { const max = Math.max(...stats.chartProduksi.map(d => d.value), 1); return stats.chartProduksi.map((d, i) => (
            <div key={i} className="bar-col">
              <span className="bar-val">{d.value || ""}</span>
              <div className="bar-fill" style={{ height: `${(d.value / max) * 120}px`, background: "linear-gradient(180deg, var(--gold-400), var(--gold-600))", transitionDelay: `${i * 0.06}s` }} />
              <span className="bar-label">{d.label}</span>
            </div>
          )); })()}
        </div>
      </div>
      <div className="grid-4 animate-in animate-in-delay-3">
        {[
          { label: "Catat Produksi", modal: "produksi", color: "var(--gold-400)", icon: <Icons.Egg /> },
          { label: "Catat Pakan", modal: "pakan", color: "var(--green-400)", icon: <Icons.Feed /> },
          { label: "Catat Keuangan", modal: "keuangan", color: "var(--blue-400)", icon: <Icons.Money /> },
          { label: "Catat Kesehatan", modal: "kesehatan", color: "var(--orange-400)", icon: <Icons.Health /> },
        ].map(a => (
          <button key={a.modal} className="btn-action" onClick={() => { setFormData({}); setShowModal(a.modal); }} style={{ color: a.color, borderColor: `${a.color}30` }}>
            <Icons.Plus /> {a.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderProduksi = () => {
    const filtered = searchQuery ? data.produksiTelur.filter(p => { const k = data.kandang.find(k => k.id === p.kandangId); return k?.nama.toLowerCase().includes(searchQuery.toLowerCase()) || p.tanggal.includes(searchQuery); }) : data.produksiTelur;
    return (
      <div key={pageKey}>
        <div className="page-header">
          <h3>Produksi Telur</h3>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div className="search-box"><Icons.Search /><input placeholder="Cari kandang, tanggal..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
            <button className="btn-primary" onClick={() => { setFormData({}); setShowModal("produksi"); }}><Icons.Plus /> Catat</button>
          </div>
        </div>
        <div className="grid-3 animate-in" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(212,162,78,0.12)", color: "var(--gold-400)" }}><Icons.Egg /></div><span className="stat-card-label">Total Hari Ini</span></div>
            <div className="stat-card-value">{stats.todayTotal}</div><div className="stat-card-sub"><span>butir</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(90,155,191,0.12)", color: "var(--blue-400)" }}><Icons.Chart /></div><span className="stat-card-label">HDP</span></div>
            <div className="stat-card-value">{persen(stats.hdp)}</div><div className="stat-card-sub"><span>target: 85%</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(212,90,74,0.12)", color: "var(--red-400)" }}><Icons.Alert /></div><span className="stat-card-label">Pecah + Abnormal</span></div>
            <div className="stat-card-value">{stats.pecahHariIni + stats.abnormalHariIni}</div><div className="stat-card-sub"><span>butir hari ini</span></div>
          </div>
        </div>
        <div className="section-card animate-in animate-in-delay-1" style={{ overflow: "auto" }}>
          <table className="data-table">
            <thead><tr>{["Tanggal", "Kandang", "Jumlah", "Pecah", "Abnormal", "HDP", ""].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {[...filtered].reverse().slice(0, 30).map((p, i) => {
                const k = data.kandang.find(k => k.id === p.kandangId);
                const hdp = k && k.populasi > 0 ? ((p.jumlah / k.populasi) * 100) : 0;
                const origIdx = data.produksiTelur.indexOf(p);
                return (
                  <tr key={i}>
                    <td>{formatTanggal(p.tanggal)}</td>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{k?.nama || "-"}</td>
                    <td style={{ fontWeight: 700, color: "var(--gold-400)" }}>{p.jumlah}</td>
                    <td style={{ color: p.pecah > 5 ? "var(--red-400)" : "inherit" }}>{p.pecah}</td>
                    <td style={{ color: p.abnormal > 3 ? "var(--red-400)" : "inherit" }}>{p.abnormal}</td>
                    <td><span className={`hdp-badge ${hdp >= 90 ? "hdp-good" : hdp >= 80 ? "hdp-mid" : "hdp-bad"}`}>{persen(hdp)}</span></td>
                    <td><button className="btn-ghost" onClick={() => deleteRecord("produksiTelur", origIdx, `produksi ${p.jumlah} butir`)}><Icons.Trash /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>{searchQuery ? "Tidak ada data yang cocok" : "Belum ada data produksi"}</div>}
        </div>
      </div>
    );
  };

  const renderKandang = () => (
    <div key={pageKey}>
      <div className="page-header">
        <h3>Manajemen Kandang</h3>
        <button className="btn-primary" onClick={() => { setFormData({}); setShowModal("kandang"); }}><Icons.Plus /> Tambah Kandang</button>
      </div>
      <div style={{ display: "grid", gap: 16 }}>
        {data.kandang.map((k, i) => {
          const occ = k.kapasitas > 0 ? (k.populasi / k.kapasitas) * 100 : 0;
          const todayProd = data.produksiTelur.filter(p => p.tanggal === TODAY && p.kandangId === k.id).reduce((s, p) => s + p.jumlah, 0);
          const hdp = k.populasi > 0 ? (todayProd / k.populasi) * 100 : 0;
          return (
            <div key={k.id} className="kandang-card animate-in" style={{ animationDelay: `${i * 0.08}s` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: k.status === "Aktif" ? "var(--green-500)" : "var(--text-muted)", borderRadius: "4px 0 0 4px" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div>
                  <h4 style={{ fontSize: 18, fontFamily: "'DM Serif Display', serif", fontWeight: 400, color: "var(--text-primary)", marginBottom: 4 }}>{k.nama}</h4>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{k.jenis} — Umur: {k.umurMinggu} minggu</span>
                </div>
                <span className={`hdp-badge ${k.status === "Aktif" ? "hdp-good" : ""}`} style={k.status !== "Aktif" ? { background: "var(--bg-warm)", color: "var(--text-muted)" } : {}}>{k.status}</span>
              </div>
              <div className="grid-3">
                {[
                  { label: "Populasi", val: k.populasi },
                  { label: "Okupansi", val: persen(occ), warn: occ > 95 },
                  { label: "HDP Hari Ini", val: k.status === "Aktif" ? persen(hdp) : "—", color: hdp >= 85 ? "var(--green-400)" : hdp >= 75 ? "var(--gold-300)" : "var(--red-400)" },
                ].map((s, j) => (
                  <div key={j}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", fontWeight: 600, letterSpacing: 0.5 }}>{s.label}</div>
                    <div style={{ fontSize: 24, fontFamily: "'DM Serif Display', serif", color: s.warn ? "var(--red-400)" : s.color || "var(--text-primary)" }}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div className="occ-bar"><div className="occ-fill" style={{ width: `${occ}%`, background: occ > 95 ? "var(--red-400)" : occ > 80 ? "var(--gold-400)" : "var(--green-500)" }} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderPakan = () => (
    <div key={pageKey}>
      <div className="page-header">
        <h3>Pakan & Stok</h3>
        <button className="btn-primary" onClick={() => { setFormData({}); setShowModal("pakan"); }}><Icons.Plus /> Catat Pakan</button>
      </div>
      <div className="grid-3 animate-in" style={{ marginBottom: 24 }}>
        {data.stokPakan.map((s, i) => (
          <div key={s.id} className="stok-card" style={{ animationDelay: `${i * 0.06}s` }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: s.stokKg < 100 ? "var(--red-400)" : s.stokKg < 300 ? "var(--gold-400)" : "var(--green-500)", borderRadius: "3px 3px 0 0" }} />
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>{s.nama}</div>
            <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 32, color: s.stokKg < 100 ? "var(--red-400)" : "var(--text-primary)" }}>{s.stokKg} <span style={{ fontSize: 14, fontFamily: "'Plus Jakarta Sans'", fontWeight: 400, color: "var(--text-muted)" }}>kg</span></div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>{rupiah(s.hargaPerKg)}/kg — {s.supplier}</div>
            {s.stokKg < 100 && <div style={{ fontSize: 11, color: "var(--red-400)", fontWeight: 700, marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}><Icons.Alert /> Stok Kritis</div>}
          </div>
        ))}
      </div>
      <div className="section-card animate-in animate-in-delay-1">
        <div className="section-title"><Icons.Feed /> Riwayat Pemberian Pakan</div>
        <table className="data-table">
          <thead><tr>{["Tanggal", "Kandang", "Jenis Pakan", "Jumlah (kg)", "Biaya", ""].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {[...data.pakan].reverse().map((p, i) => {
              const k = data.kandang.find(k => k.id === p.kandangId);
              return (
                <tr key={i}>
                  <td>{formatTanggal(p.tanggal)}</td><td>{k?.nama || "-"}</td><td>{p.jenisPakan}</td>
                  <td style={{ fontWeight: 700, color: "var(--text-primary)" }}>{p.jumlahKg}</td>
                  <td>{rupiah(p.jumlahKg * p.hargaPerKg)}</td>
                  <td><button className="btn-ghost" onClick={() => deleteRecord("pakan", data.pakan.length - 1 - i, `pakan ${p.jumlahKg} kg`)}><Icons.Trash /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderKesehatan = () => (
    <div key={pageKey}>
      <div className="page-header">
        <h3>Kesehatan & Mortalitas</h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-outline" onClick={() => { setFormData({}); setShowModal("mortalitas"); }}><Icons.Skull /> Mortalitas</button>
          <button className="btn-primary" onClick={() => { setFormData({}); setShowModal("kesehatan"); }}><Icons.Plus /> Kesehatan</button>
        </div>
      </div>
      <div className="grid-3 animate-in" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(232,160,108,0.12)", color: "var(--orange-400)" }}><Icons.Skull /></div><span className="stat-card-label">Total Mortalitas</span></div>
          <div className="stat-card-value">{stats.totalMortalitas}</div><div className="stat-card-sub"><span>ekor (periode ini)</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(212,90,74,0.12)", color: "var(--red-400)" }}><Icons.Alert /></div><span className="stat-card-label">Mortalitas Rate</span></div>
          <div className="stat-card-value">{persen(stats.totalPopulasi > 0 ? (stats.totalMortalitas / (stats.totalPopulasi + stats.totalMortalitas)) * 100 : 0)}</div><div className="stat-card-sub"><span>target: &lt; 2%</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(90,155,191,0.12)", color: "var(--blue-400)" }}><Icons.Money /></div><span className="stat-card-label">Biaya Kesehatan</span></div>
          <div className="stat-card-value" style={{ fontSize: 22 }}>{rupiah(data.kesehatan.reduce((s, k) => s + k.biaya, 0))}</div><div className="stat-card-sub"><span>periode ini</span></div>
        </div>
      </div>
      <div className="section-card animate-in animate-in-delay-1" style={{ marginBottom: 20 }}>
        <div className="section-title"><Icons.Health /> Riwayat Kesehatan</div>
        {[...data.kesehatan].reverse().map((h, i) => {
          const k = data.kandang.find(k => k.id === h.kandangId);
          const cm = { Vaksinasi: "var(--green-400)", Pengobatan: "var(--orange-400)", Vitamin: "var(--blue-400)" };
          return (
            <div key={i} className={`health-record ${h.jenis.toLowerCase()}`}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${cm[h.jenis] || "var(--text-muted)"}15`, color: cm[h.jenis] || "var(--text-muted)" }}>{h.jenis}</span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{formatTanggal(h.tanggal)} — {k?.nama}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>{h.keterangan}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{h.jumlahAyam} ekor — {rupiah(h.biaya)}</div>
              </div>
              <button className="btn-ghost" onClick={() => deleteRecord("kesehatan", h.id, `catatan ${h.jenis.toLowerCase()}`)}><Icons.Trash /></button>
            </div>
          );
        })}
        {data.kesehatan.length === 0 && <div style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>Belum ada catatan kesehatan</div>}
      </div>
      <div className="section-card animate-in animate-in-delay-2">
        <div className="section-title"><Icons.Skull /> Catatan Mortalitas</div>
        {data.mortalitas.map((m, i) => {
          const k = data.kandang.find(k => k.id === m.kandangId);
          return (
            <div key={i} className="mort-row">
              <span><strong>{formatTanggal(m.tanggal)}</strong> — {k?.nama} — {m.penyebab}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontWeight: 700, color: "var(--red-400)" }}>{m.jumlah} ekor</span>
                <button className="btn-ghost" onClick={() => deleteRecord("mortalitas", i, `mortalitas ${m.jumlah} ekor`)}><Icons.Trash /></button>
              </div>
            </div>
          );
        })}
        {data.mortalitas.length === 0 && <div style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>Belum ada catatan mortalitas</div>}
      </div>
    </div>
  );

  const renderKeuangan = () => (
    <div key={pageKey}>
      <div className="page-header">
        <h3>Keuangan</h3>
        <button className="btn-primary" onClick={() => { setFormData({}); setShowModal("keuangan"); }}><Icons.Plus /> Catat Transaksi</button>
      </div>
      <div className="grid-3 animate-in" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(110,165,90,0.12)", color: "var(--green-400)" }}><Icons.Money /></div><span className="stat-card-label">Total Pemasukan</span></div>
          <div className="stat-card-value" style={{ fontSize: 22, color: "var(--green-400)" }}>{rupiah(stats.totalPemasukan)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(212,90,74,0.12)", color: "var(--red-400)" }}><Icons.Money /></div><span className="stat-card-label">Total Pengeluaran</span></div>
          <div className="stat-card-value" style={{ fontSize: 22, color: "var(--red-400)" }}>{rupiah(stats.totalPengeluaran)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-header"><div className="stat-card-icon" style={{ background: "rgba(212,162,78,0.12)", color: "var(--gold-400)" }}><Icons.Chart /></div><span className="stat-card-label">Profit</span></div>
          <div className="stat-card-value" style={{ fontSize: 22 }}>{rupiah(stats.totalPemasukan - stats.totalPengeluaran)}</div>
        </div>
      </div>
      <div className="animate-in animate-in-delay-1">
        {[...data.keuangan].reverse().map((t, i) => (
          <div key={i} className="tx-row">
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{t.kategori}</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{formatTanggal(t.tanggal)} — {t.keterangan}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: t.jenis === "Pemasukan" ? "var(--green-400)" : "var(--red-400)" }}>{t.jenis === "Pemasukan" ? "+" : "-"}{rupiah(t.jumlah)}</div>
              <button className="btn-ghost" onClick={() => deleteRecord("keuangan", t.id, `transaksi ${rupiah(t.jumlah)}`)}><Icons.Trash /></button>
            </div>
          </div>
        ))}
        {data.keuangan.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Belum ada transaksi</div>}
      </div>
    </div>
  );

  const renderAnalisis = () => {
    const totalTelur = data.produksiTelur.reduce((s, p) => s + p.jumlah, 0);
    const avgPerHari = (totalTelur / 7).toFixed(0);
    const totalPecah = data.produksiTelur.reduce((s, p) => s + p.pecah, 0);
    const pctPecah = totalTelur > 0 ? (totalPecah / totalTelur) * 100 : 0;
    const pakanPerAyam = stats.totalPopulasi > 0 ? (data.pakan.reduce((s, p) => s + p.jumlahKg, 0) / stats.totalPopulasi * 1000).toFixed(0) : 0;
    const biayaPerTelur = stats.todayTotal > 0 ? stats.totalPengeluaran / stats.todayTotal : 0;
    const kandangAnalisis = data.kandang.filter(k => k.status === "Aktif").map(k => {
      const prod = data.produksiTelur.filter(p => p.kandangId === k.id);
      const totalProd = prod.reduce((s, p) => s + p.jumlah, 0);
      const avgHdp = k.populasi > 0 ? (totalProd / (prod.length || 1) / k.populasi) * 100 : 0;
      return { ...k, totalProd, avgHdp };
    });
    return (
      <div key={pageKey}>
        <div className="page-header"><h3>Analisis & KPI</h3></div>
        <div className="grid-4 animate-in" style={{ marginBottom: 24 }}>
          {[
            { icon: <Icons.Egg />, label: "Rata-rata / Hari", value: avgPerHari, unit: "butir", sub: "7 hari terakhir", color: "212,162,78" },
            { icon: <Icons.Alert />, label: "% Telur Pecah", value: persen(pctPecah), sub: `${totalPecah} dari ${totalTelur}`, color: "212,90,74" },
            { icon: <Icons.Feed />, label: "Pakan / Ayam", value: pakanPerAyam, unit: "g", sub: "rekomendasi: 110-120g", color: "110,165,90" },
            { icon: <Icons.Money />, label: "Biaya / Telur", value: rupiah(biayaPerTelur), sub: "termasuk semua biaya", color: "90,155,191", smallVal: true },
          ].map((c, i) => (
            <div key={i} className="stat-card">
              <div className="stat-card-header"><div className="stat-card-icon" style={{ background: `rgba(${c.color},0.12)`, color: `rgb(${c.color})` }}>{c.icon}</div><span className="stat-card-label">{c.label}</span></div>
              <div className="stat-card-value" style={c.smallVal ? { fontSize: 22 } : {}}>{c.value} {c.unit && <span style={{ fontSize: 14, fontFamily: "inherit", color: "var(--text-muted)" }}>{c.unit}</span>}</div>
              <div className="stat-card-sub"><span>{c.sub}</span></div>
            </div>
          ))}
        </div>
        <div className="section-card animate-in animate-in-delay-1" style={{ marginBottom: 20 }}>
          <div className="section-title"><Icons.Chart /> Perbandingan Performa Kandang</div>
          {kandangAnalisis.map(k => (
            <div key={k.id} style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 13 }}>{k.nama} ({k.jenis})</span>
                <span style={{ fontWeight: 700, color: k.avgHdp >= 85 ? "var(--green-400)" : k.avgHdp >= 75 ? "var(--gold-300)" : "var(--red-400)", fontSize: 13 }}>HDP: {persen(k.avgHdp)}</span>
              </div>
              <div style={{ height: 10, background: "var(--bg-warm)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(k.avgHdp, 100)}%`, height: "100%", background: k.avgHdp >= 85 ? "linear-gradient(90deg, var(--green-600), var(--green-400))" : k.avgHdp >= 75 ? "linear-gradient(90deg, var(--gold-600), var(--gold-300))" : "linear-gradient(90deg, var(--red-500), var(--red-400))", borderRadius: 5, transition: "width 0.6s cubic-bezier(0.22,1,0.36,1)" }} />
              </div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>Total: {k.totalProd} butir — Populasi: {k.populasi} — Umur: {k.umurMinggu} minggu</div>
            </div>
          ))}
          {kandangAnalisis.length === 0 && <div style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>Tidak ada kandang aktif</div>}
        </div>
        <div className="tips-box animate-in animate-in-delay-2">
          <h4>Tips & Rekomendasi</h4>
          {stats.hdp < 80 && stats.totalPopulasi > 0 && <p>• HDP di bawah 80%. Periksa kualitas pakan, ketersediaan air, dan program pencahayaan (16-17 jam/hari).</p>}
          {pctPecah > 1.5 && <p>• Tingkat pecah &gt; 1.5%. Tambahkan kalsium (grit/cangkang kerang) dan periksa sistem egg tray.</p>}
          {data.stokPakan.some(s => s.stokKg < 200) && <p>• Stok pakan menipis. Lakukan pemesanan untuk menghindari kekosongan yang mempengaruhi produksi.</p>}
          <p>• Ayam layer umur 24-32 minggu berada di puncak produksi. Pastikan nutrisi optimal (protein 16-18%, kalsium 3.5-4%).</p>
          <p>• FCR ideal layer: 2.0-2.3. Monitor konsumsi pakan per butir telur secara berkala.</p>
        </div>
      </div>
    );
  };

  // ─── User Profile Handlers ───
  const updateProfile = (field, value) => {
    const newData = { ...data, userProfile: { ...data.userProfile, [field]: value } };
    saveData(newData);
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ternakpro-backup-${TODAY}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("Data berhasil diekspor");
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (imported.kandang && imported.produksiTelur) {
          saveData({ ...defaultData, ...imported });
          addToast("Data berhasil diimpor");
        } else {
          addToast("Format file tidak valid", "error");
        }
      } catch {
        addToast("Gagal membaca file", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetData = () => {
    showConfirm("Reset Semua Data", "Semua data akan dihapus dan dikembalikan ke data awal. Tindakan ini tidak bisa dibatalkan!", () => {
      saveData(defaultData);
      setConfirmDialog(null);
      navigate("dashboard");
      addToast("Data berhasil direset ke awal", "info");
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 500000) {
      addToast("Ukuran foto maksimal 500KB", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => updateProfile("foto", ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const getInitials = (name) => name ? name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() : "U";

  const renderPengaturan = () => {
    const p = data.userProfile || defaultData.userProfile;
    return (
      <div key={pageKey}>
        <div className="profile-card" style={{ animationDelay: "0s", animation: "fadeInUp 0.4s ease both" }}>
          <div className="profile-header">
            <div className="profile-avatar-large">
              {p.foto ? <img src={p.foto} alt="avatar" /> : getInitials(p.nama)}
              <label className="avatar-edit-btn" onClick={() => document.getElementById("avatar-input")?.click()}>
                <Icons.Edit />
              </label>
              <input id="avatar-input" type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange} />
            </div>
            <div className="profile-info">
              <h3>{p.nama || "Pengguna"}</h3>
              <p>{p.peternakan || "Nama Peternakan"}</p>
            </div>
          </div>
          <div className="profile-form">
            <div className="form-group">
              <label>Nama Lengkap</label>
              <input className="form-input" value={p.nama} onChange={e => updateProfile("nama", e.target.value)} placeholder="Masukkan nama" />
            </div>
            <div className="form-group">
              <label>Nama Peternakan</label>
              <input className="form-input" value={p.peternakan} onChange={e => updateProfile("peternakan", e.target.value)} placeholder="Masukkan nama peternakan" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="form-input" type="email" value={p.email} onChange={e => updateProfile("email", e.target.value)} placeholder="email@contoh.com" />
            </div>
            <div className="form-group">
              <label>No. Telepon</label>
              <input className="form-input" value={p.telepon} onChange={e => updateProfile("telepon", e.target.value)} placeholder="08xxxxxxxxxx" />
            </div>
            <div className="form-group full">
              <label>Alamat</label>
              <input className="form-input" value={p.alamat} onChange={e => updateProfile("alamat", e.target.value)} placeholder="Masukkan alamat peternakan" />
            </div>
          </div>
        </div>

        <div className="profile-card" style={{ animationDelay: "0.1s", animation: "fadeInUp 0.4s ease both" }}>
          <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 18, marginBottom: 16, color: "var(--text-primary)" }}>Kelola Data</h3>
          <div className="data-management">
            <button className="data-btn" onClick={handleExportData}>
              <div className="icon-wrap gold"><Icons.Download /></div>
              <div><div style={{ fontWeight: 700 }}>Ekspor Data</div><div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Unduh backup JSON</div></div>
            </button>
            <button className="data-btn" onClick={() => fileInputRef.current?.click()}>
              <div className="icon-wrap green"><Icons.Upload /></div>
              <div><div style={{ fontWeight: 700 }}>Impor Data</div><div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Muat dari file backup</div></div>
            </button>
            <input ref={fileInputRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleImportData} />
            <button className="data-btn danger" onClick={handleResetData} style={{ gridColumn: "1 / -1" }}>
              <div className="icon-wrap red"><Icons.Trash /></div>
              <div><div style={{ fontWeight: 700 }}>Reset Data</div><div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Kembalikan ke data awal</div></div>
            </button>
          </div>
        </div>

        <div className="profile-card" style={{ animationDelay: "0.2s", animation: "fadeInUp 0.4s ease both" }}>
          <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 18, marginBottom: 12, color: "var(--text-primary)" }}>Tentang Aplikasi</h3>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 2 }}>
            <div><strong>TernakPro</strong> v{APP_VERSION}</div>
            <div>Developer: {DEVELOPER}</div>
            <div>Aplikasi manajemen peternakan ayam modern</div>
          </div>
        </div>
      </div>
    );
  };

  const pages = { dashboard: renderDashboard, produksi: renderProduksi, kandang: renderKandang, pakan: renderPakan, kesehatan: renderKesehatan, keuangan: renderKeuangan, analisis: renderAnalisis, pengaturan: renderPengaturan };

  // ─── Modal helper ───
  const renderModal = (id, title, body) => showModal === id && (
    <div className="modal-overlay" onClick={() => setShowModal(null)}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header"><h3>{title}</h3><button className="modal-close" onClick={() => setShowModal(null)}><Icons.Close /></button></div>
        <div className="modal-body">{body}</div>
      </div>
    </div>
  );

  const F = (label, children) => <div className="form-group"><label className="form-label">{label}</label>{children}</div>;
  const sel = (val, onChange, opts) => <select className="form-input" value={val} onChange={onChange}>{opts}</select>;
  const inp = (type, val, onChange, ph = "0") => <input type={type} className="form-input" placeholder={ph} value={val} onChange={onChange} />;
  const kandangOpts = (all) => <>{[<option key="" value="">Pilih Kandang</option>, ...(all ? data.kandang : data.kandang.filter(k => k.status === "Aktif")).map(k => <option key={k.id} value={k.id}>{k.nama} ({k.populasi} ekor)</option>)]}</>;

  return (
    <div className="app-layout">
      <style>{CSS}</style>

      <div className={`sidebar-overlay ${sidebarOpen ? "show" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand"><h1>TernakPro</h1><p>Manajemen Peternakan</p></div>
        <nav>{menuItems.map(m => <button key={m.id} className={`nav-btn ${activePage === m.id ? "active" : ""}`} onClick={() => navigate(m.id)}>{m.icon}{m.label}</button>)}</nav>
        <div className="sidebar-footer">
          <div>TernakPro <span className="ver">v{APP_VERSION}</span></div>
          <div>Developed by <span className="dev-name">{DEVELOPER}</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Icons.Menu /></button>
          <div className="top-bar-title" style={{ flex: 1 }}>
            <h2>{menuItems.find(m => m.id === activePage)?.label}</h2>
            <span>{formatTanggalFull(TODAY)}</span>
          </div>
          {alerts.length > 0 && <div className="alert-badge" onClick={() => navigate("dashboard")}><Icons.Alert /><span className="alert-badge-count">{alerts.length}</span></div>}
          <div className="user-menu-wrapper">
            <button className={`user-avatar-btn ${userMenuOpen ? "open" : ""}`} onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-avatar">
                {data.userProfile?.foto ? <img src={data.userProfile.foto} alt="" /> : getInitials(data.userProfile?.nama || "Admin")}
              </div>
              <div style={{ textAlign: "left" }}>
                <div className="user-name">{data.userProfile?.nama || "Admin"}</div>
                <div className="user-role">{data.userProfile?.peternakan || "Peternakan"}</div>
              </div>
              <svg className="chevron-down" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            {userMenuOpen && <>
              <div className="user-dropdown-overlay" onClick={() => setUserMenuOpen(false)} />
              <div className="user-dropdown">
                <div className="user-dropdown-header">
                  <div className="avatar-lg">
                    {data.userProfile?.foto ? <img src={data.userProfile.foto} alt="" /> : getInitials(data.userProfile?.nama || "Admin")}
                  </div>
                  <div className="info">
                    <h4>{data.userProfile?.nama || "Admin"}</h4>
                    <p>{data.userProfile?.peternakan || "Peternakan"}</p>
                  </div>
                </div>
                <div className="user-dropdown-items">
                  <button className="user-dropdown-item" onClick={() => { setUserMenuOpen(false); navigate("pengaturan"); }}>
                    <Icons.User /> Profil Saya
                  </button>
                  <button className="user-dropdown-item" onClick={() => { setUserMenuOpen(false); navigate("pengaturan"); }}>
                    <Icons.Settings /> Pengaturan
                  </button>
                  <button className="user-dropdown-item" onClick={() => { setUserMenuOpen(false); handleExportData(); }}>
                    <Icons.Download /> Ekspor Data
                  </button>
                  <div className="user-dropdown-sep" />
                  <button className="user-dropdown-item danger" onClick={() => { setUserMenuOpen(false); handleResetData(); }}>
                    <Icons.Trash /> Reset Data
                  </button>
                </div>
              </div>
            </>}
          </div>
        </header>
        <div className="page-content">{pages[activePage]?.()}</div>
      </main>

      {/* ═══ MODALS ═══ */}
      {renderModal("produksi", "Catat Produksi Telur", <>
        {F("Kandang", sel(formData.kandangId || "", e => setFormData({ ...formData, kandangId: e.target.value }), kandangOpts()))}
        {F("Jumlah Telur (butir)", inp("number", formData.jumlah || "", e => setFormData({ ...formData, jumlah: e.target.value })))}
        <div className="form-row">
          {F("Pecah", inp("number", formData.pecah || "", e => setFormData({ ...formData, pecah: e.target.value })))}
          {F("Abnormal", inp("number", formData.abnormal || "", e => setFormData({ ...formData, abnormal: e.target.value })))}
        </div>
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddProduksi}>Simpan Produksi</button>
      </>)}

      {renderModal("pakan", "Catat Pemberian Pakan", <>
        {F("Kandang", sel(formData.kandangId || "", e => setFormData({ ...formData, kandangId: e.target.value }), kandangOpts()))}
        {F("Jenis Pakan", sel(formData.jenisPakan || "", e => setFormData({ ...formData, jenisPakan: e.target.value }), <><option value="">Pilih Jenis</option>{data.stokPakan.map(s => <option key={s.id} value={s.nama}>{s.nama} (Stok: {s.stokKg} kg)</option>)}</>))}
        {F("Jumlah (kg)", inp("number", formData.jumlahKg || "", e => setFormData({ ...formData, jumlahKg: e.target.value })))}
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddPakan}>Simpan Pakan</button>
      </>)}

      {renderModal("keuangan", "Catat Transaksi Keuangan", <>
        {F("Jenis", sel(formData.jenis || "", e => setFormData({ ...formData, jenis: e.target.value, kategori: "" }), <><option value="">Pilih</option><option value="Pemasukan">Pemasukan</option><option value="Pengeluaran">Pengeluaran</option></>))}
        {F("Kategori", sel(formData.kategori || "", e => setFormData({ ...formData, kategori: e.target.value }), <><option value="">Pilih Kategori</option>{formData.jenis === "Pemasukan" ? <><option value="Penjualan Telur">Penjualan Telur</option><option value="Penjualan Ayam Afkir">Penjualan Ayam Afkir</option><option value="Penjualan Pupuk">Penjualan Pupuk/Kotoran</option><option value="Lainnya">Lainnya</option></> : <><option value="Pakan">Pakan</option><option value="Kesehatan">Obat/Vaksin</option><option value="DOC">DOC/Bibit</option><option value="Listrik">Listrik</option><option value="Tenaga Kerja">Tenaga Kerja</option><option value="Peralatan">Peralatan</option><option value="Lainnya">Lainnya</option></>}</>))}
        {F("Jumlah (Rp)", inp("number", formData.jumlah || "", e => setFormData({ ...formData, jumlah: e.target.value })))}
        {F("Keterangan", inp("text", formData.keterangan || "", e => setFormData({ ...formData, keterangan: e.target.value }), "Detail transaksi..."))}
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddKeuangan}>Simpan Transaksi</button>
      </>)}

      {renderModal("kesehatan", "Catat Kesehatan", <>
        {F("Kandang", sel(formData.kandangId || "", e => setFormData({ ...formData, kandangId: e.target.value }), kandangOpts()))}
        {F("Jenis", sel(formData.jenisKesehatan || "", e => setFormData({ ...formData, jenisKesehatan: e.target.value }), <><option value="">Pilih</option><option value="Vaksinasi">Vaksinasi</option><option value="Pengobatan">Pengobatan</option><option value="Vitamin">Vitamin/Suplemen</option></>))}
        {F("Keterangan", inp("text", formData.keterangan || "", e => setFormData({ ...formData, keterangan: e.target.value }), "Nama vaksin/obat..."))}
        <div className="form-row">
          {F("Jumlah Ayam", inp("number", formData.jumlahAyam || "", e => setFormData({ ...formData, jumlahAyam: e.target.value })))}
          {F("Biaya (Rp)", inp("number", formData.biaya || "", e => setFormData({ ...formData, biaya: e.target.value })))}
        </div>
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddKesehatan}>Simpan</button>
      </>)}

      {renderModal("mortalitas", "Catat Mortalitas", <>
        {F("Kandang", sel(formData.kandangId || "", e => setFormData({ ...formData, kandangId: e.target.value }), kandangOpts()))}
        {F("Jumlah Mati (ekor)", inp("number", formData.jumlahMati || "", e => setFormData({ ...formData, jumlahMati: e.target.value })))}
        {F("Penyebab", sel(formData.penyebab || "", e => setFormData({ ...formData, penyebab: e.target.value }), <><option value="">Pilih Penyebab</option><option value="CRD">CRD</option><option value="Newcastle Disease">Newcastle Disease</option><option value="Prolapsus">Prolapsus</option><option value="Coccidiosis">Coccidiosis</option><option value="Heat Stress">Heat Stress</option><option value="Kanibalisme">Kanibalisme</option><option value="Tidak diketahui">Tidak diketahui</option></>))}
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddMortalitas}>Simpan Mortalitas</button>
      </>)}

      {renderModal("kandang", "Tambah Kandang Baru", <>
        {F("Nama Kandang", inp("text", formData.namaKandang || "", e => setFormData({ ...formData, namaKandang: e.target.value }), "Contoh: Kandang D"))}
        <div className="form-row">
          {F("Kapasitas (ekor)", inp("number", formData.kapasitas || "", e => setFormData({ ...formData, kapasitas: e.target.value })))}
          {F("Jenis", sel(formData.jenis || "Layer", e => setFormData({ ...formData, jenis: e.target.value }), <><option value="Layer">Layer</option><option value="Broiler">Broiler</option></>))}
        </div>
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleAddKandang}>Tambah Kandang</button>
      </>)}

      {/* Confirm */}
      {confirmDialog && (
        <div className="confirm-overlay" onClick={() => setConfirmDialog(null)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h4>{confirmDialog.title}</h4><p>{confirmDialog.msg}</p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setConfirmDialog(null)}>Batal</button>
              <button className="btn-confirm-delete" onClick={confirmDialog.onConfirm}>Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type} ${t.exit ? "exit" : ""}`}>
            {t.type === "success" ? <Icons.Check /> : t.type === "error" ? <Icons.Close /> : <Icons.Alert />}
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
