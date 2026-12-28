import React, { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import NotifikasiAdmin from "./NotifikasiAdmin.jsx";
import Tambahdata from "./components/TambahData/TambahData.jsx";
import DataPelayanan from "./components/DataPelayanan.jsx";
import Laporan from "./components/Laporan.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Katim from "./halaman/KatimPage.jsx";
import Pic from "./halaman/Pic.jsx";
import Masuk from "./Login.jsx";
import NotifikasiKatim from "./NotifikasiKatim.jsx";
import { PeranContext } from "./PeranContext.js";


const BADGE_CONTOH = {
  admin: { notifikasi: 2 },
  super_admin: { notifikasi: 2 },
  katim: { penugasan: 5, notifikasi: 2 },
  pic: { penugasan: 3, notifikasi: 1 },
};

// Halaman yang belum dibuat
function Segera({ judul }) {
  return (
    <section className="welcome">
      <div>
        <p className="eyebrow">SEGERA HADIR</p>
        <h1>{judul}</h1>
        <p className="muted">Halaman ini belum dibuat.</p>
      </div>
    </section>
  );
}

const JUDUL = {
  monitoring: "Monitoring",
  notifikasi: "Notifikasi",
  riwayat: "Riwayat Aktivitas",
  penugasan: "Penugasan",
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [jenis, setJenis] = useState("Semua");

  // Akun yang sedang login (null = belum login)
  const [akun, setAkun] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("akun"));
    } catch {
      return null;
    }
  });

  function masuk(data) {
    const { sandi, ...aman } = data; // kata sandi tidak ikut disimpan
    sessionStorage.setItem("akun", JSON.stringify(aman));
    setAkun(aman);
    setPage("dashboard");
  }

  function keluar() {
    sessionStorage.removeItem("akun");
    setAkun(null);
  }

  // Belum login: tampilkan halaman masuk
  if (!akun) return <Masuk onMasuk={masuk} />;

  const peran = akun.peran;
  const adaAdmin = peran === "admin" || peran === "super_admin";
  const badge = BADGE_CONTOH[peran] || {};

  function navigate(halaman, jenisBaru = "Semua") {
    setPage(halaman);
    setJenis(jenisBaru);
  }

  // Layout untuk halaman yang belum punya sidebar sendiri
  function dalamLayout(isi) {
    return (
      <div className="app-layout">
        <Sidebar activePage={page} onNavigate={navigate} />
        <main className="main-content">{isi}</main>
      </div>
    );
  }

    let isi;

  if (page === "dashboard") {
    // Dashboard sama untuk semua akun 
    isi = <Dashboard onNavigate={navigate} />;
  } else if (page === "penugasan" && peran === "katim") {
    isi = dalamLayout(<Katim onNavigate={navigate} />);
  } else if (page === "notifikasi" && peran === "pic") {
    isi = dalamLayout(<Pic akun={akun} onNavigate={navigate} />);
  } else if (page === "notifikasi" && adaAdmin) {
    isi = dalamLayout(<NotifikasiAdmin onNavigate={navigate} />);
  } else if (page === "notifikasi" && peran === "katim") {
    isi = dalamLayout(<NotifikasiKatim />);
  } else if (page === "tambah") {
    isi = <Tambahdata onNavigate={navigate} />;
  } else if (page === "layanan") {
    isi = <DataPelayanan onNavigate={navigate} jenis={jenis} />;
  } else if (page === "laporan") {
    isi = <Laporan onNavigate={navigate} />;
  } else {
    isi = dalamLayout(<Segera judul={JUDUL[page] || "Halaman"} />);
  }

  return (
    <PeranContext.Provider value={{ akun, peran, badge, keluar }}>
      {isi}
    </PeranContext.Provider>
  );
}