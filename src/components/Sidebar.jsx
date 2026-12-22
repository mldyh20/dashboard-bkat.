import React, { useContext, useState } from "react";
import "./Sidebar.css";
import { JENIS_LAYANAN } from "../JenisLayanan.js";
import { PeranContext } from "../PeranContext.js";
import logo from "../logo.png";
import icDownload from "../assets/icons/download.png";
import iconRiwayat from "../assets/icons/history.png";
import iconPenugasan from "../assets/icons/user.png";
// ===== PENGATURAN TAMPILAN: ubah di sini =====
const WARNA_KELUAR = "#c62828";      // warna tombol Keluar
const UKURAN_IKON = 16;              // ukuran ikon menu (piksel)
const WARNA_IKON = "#d8e4f2";        // warna ikon menu
const WARNA_IKON_AKTIF = "#ffffff";  // warna ikon saat menu aktif

// Memuat semua gambar di src/assets/icons. Menu yang gambarnya belum ada dilewati.
const SEMUA_IKON = import.meta.glob("../assets/icons/*.{png,PNG,svg,SVG,webp,WEBP,jpg,JPG,jpeg,JPEG,gif,GIF,ico,ICO,avif,jfif}", {
  eager: true,
  import: "default",
});

// Daftar nama gambar yang terbaca, buka Console (F12) untuk melihatnya
console.log(
  "IKON TERBACA:",
  Object.keys(SEMUA_IKON).map((k) => k.split("/").pop())
);

// Nama file tanpa ekstensi, huruf kecil
const namaFile = (k) => k.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase();

// Menerima satu nama atau daftar nama alternatif.
// Dicari yang namanya persis sama dulu, lalu yang namanya mengandung kata itu
// (misalnya "download-1" atau "icon download" tetap cocok dengan "download").
const SUDAH_DIPERINGATKAN = new Set();

function ikonDari(nama) {
  const daftar = Array.isArray(nama) ? nama : [nama];
  const kunci = Object.keys(SEMUA_IKON);

  for (const n of daftar) {
    const cocok = kunci.find((k) => namaFile(k) === n);
    if (cocok) return SEMUA_IKON[cocok];
  }
  for (const n of daftar) {
    const cocok = kunci.find((k) => namaFile(k).includes(n));
    if (cocok) return SEMUA_IKON[cocok];
  }
  const label = daftar.join(" / ");
  if (!SUDAH_DIPERINGATKAN.has(label)) {
    SUDAH_DIPERINGATKAN.add(label);
    console.warn("IKON TIDAK DITEMUKAN untuk menu dengan nama:", label);
  }
  return null;
}

// Menu tiap peran. "halaman" dipakai sebagai kunci navigasi di App.jsx
// dan sebagai kunci badge (angka merah). "ikon" = nama file gambar di src/assets/icons.
const MENU_ADMIN = [
  { halaman: "dashboard", label: "Dashboard", ikon: ["dashboard"] },
  { halaman: "tambah", label: "Tambah Data", ikon: ["tambah", "tambah-data"] },
  { halaman: "layanan", label: "Data Pelayanan", ikon: ["layanan", "data", "data-pelayanan"], submenu: true },
  { halaman: "notifikasi", label: "Notifikasi", ikon: ["notifikasi", "notif", "notification"] },
  { halaman: "laporan", label: "Laporan & Unduhan", ikon: ["laporan", "download", "unduh", "arsip", "report"], gambar: icDownload },
];

const MENU_KATIM = [
  { halaman: "dashboard", label: "Dashboard", ikon: ["dashboard"] },
  { halaman: "penugasan", label: "Penugasan", ikon: ["penugasan", "user"] },
  { halaman: "notifikasi", label: "Notifikasi", ikon: ["notifikasi", "notif", "notification"] },
  { halaman: "riwayat", label: "Riwayat Aktivitas", ikon: ["riwayat", "history"] },
];

const MENU_PIC = [
  { halaman: "dashboard", label: "Dashboard", ikon: ["dashboard"] },
  { halaman: "penugasan", label: "Penugasan", ikon: ["penugasan"] },
  { halaman: "monitoring", label: "Monitoring", ikon: ["monitoring"] },
  { halaman: "notifikasi", label: "Notifikasi", ikon: ["notifikasi", "notif", "notification"] },
  { halaman: "history", label: "history", ikon: ["history"] },
];

const MENU_PER_PERAN = {
  super_admin: MENU_ADMIN,
  admin: MENU_ADMIN,
  katim: MENU_KATIM,
  pic: MENU_PIC,
};

export default function Sidebar({
  activePage,
  activeJenis = "Semua",
  onNavigate,
  peran: peranProp,
  badge: badgeProp,
}) {
  // Kalau halaman tidak mengirim peran, ambil dari PeranContext (diisi App.jsx)
  const ctx = useContext(PeranContext);
  const peran = peranProp || ctx.peran;
  const badge = badgeProp || ctx.badge || {};

  const menu = MENU_PER_PERAN[peran] || MENU_ADMIN;
  const [bukaLayanan, setBukaLayanan] = useState(activePage === "layanan");

  function pergi(halaman, jenis = "Semua") {
    if (onNavigate) onNavigate(halaman, jenis);
  }

  return (
    <aside className="sidebar">
      {/* BRAND / LOGO */}
      <div className="brand">
        <img src={logo} alt="Logo BKAT" className="brand-logo" />
        <div className="brand-info">
          <strong>BKAT</strong>
          <small>Balai Konservasi Air Tanah</small>
        </div>
      </div>

      <div className="nav-label">MENU UTAMA</div>

      <nav className="sidebar-nav">
        {menu.map((m) => {
          const jumlah = Number(badge[m.halaman]) || 0;
          const gambar = m.gambar || ikonDari(m.ikon);

          return (
            <React.Fragment key={m.halaman}>
              <a
                href={`#${m.halaman}`}
                className={`nav-item ${activePage === m.halaman ? "active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (m.submenu) setBukaLayanan(!bukaLayanan);
                  pergi(m.halaman, "Semua");
                }}
              >
                <span
                  className="nav-icon"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "0 0 20px",
                    width: 20,
                    height: 20,
                    overflow: "hidden",
                  }}
                >
                  {gambar && (
                    <span
                      style={{
                        display: "block",
                        width: UKURAN_IKON,
                        height: UKURAN_IKON,
                        backgroundColor:
                          activePage === m.halaman ? WARNA_IKON_AKTIF : WARNA_IKON,
                        WebkitMaskImage: `url(${gambar})`,
                        maskImage: `url(${gambar})`,
                        WebkitMaskRepeat: "no-repeat",
                        maskRepeat: "no-repeat",
                        WebkitMaskPosition: "center",
                        maskPosition: "center",
                        WebkitMaskSize: "contain",
                        maskSize: "contain",
                      }}
                    />
                  )}
                </span>
                <span>{m.label}</span>

                {jumlah > 0 && <span className="nav-badge">{jumlah}</span>}

                {m.submenu && (
                  <span className={`nav-arrow ${bukaLayanan ? "buka" : ""}`}>▾</span>
                )}
              </a>

              {m.submenu && bukaLayanan && (
                <div className="submenu">
                  {JENIS_LAYANAN.map((j) => (
                    <a
                      key={j.label}
                      href="#layanan"
                      className={`submenu-item ${
                        activePage === "layanan" && activeJenis === j.label
                          ? "active"
                          : ""
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        pergi("layanan", j.label);
                      }}
                    >
                      {j.label}
                    </a>
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* SIDEBAR FOOTER */}
      <div className="sidebar-bottom">
        {/* Tombol logout: fungsi keluar dikirim dari App.jsx */}
        <button
          type="button"
          onClick={ctx.keluar}
          style={{
            display: "block",
            width: "100%",
            marginBottom: 16,
            padding: "10px 16px",
            border: "1px solid rgba(255,255,255,0.35)",
            borderRadius: 10,
            background: WARNA_KELUAR,
            color: "#fff",
            font: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Keluar
        </button>
        <span>Sistem Informasi</span>
        <strong>Pelayanan Air Tanah</strong>
      </div>
    </aside>
  );
}