import React, { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import Tambahdata from "./components/TambahData/TambahData.jsx";
import DataPelayanan from "./components/DataPelayanan.jsx";
import Laporan from "./components/Laporan.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Katim from "./halaman/KatimPage.jsx";
import NotifikasiAdmin from "./halaman/NotifikasiAdmin.jsx";
import NotifikasiKatim from "./halaman/NotifikasiKatim.jsx";
import NotifikasiPic from "./halaman/NotifikasiPic.jsx";
import SimulasiNadyne from "./halaman/SimulasiNadyne.jsx";
import Riwayat from "./halaman/Riwayat.jsx";
import Arsip from "./halaman/Arsip.jsx";
import Masuk from "./Login.jsx";
import { PeranContext } from "./PeranContext.js";
import { usePermintaan } from "./penyimpananLokal.js";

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
  history: "Histori",
  arsip: "Arsip Dokumen",
};

const samaNama = (a, b) =>
  String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [jenis, setJenis] = useState("Semua");

  // Data alur Nadyne -> Admin -> Katim -> PIC (hook harus dipanggil sebelum return)
  const permintaan = usePermintaan();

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

  // ===== Angka merah di sidebar, dihitung dari data alur =====
  const hitung = (...status) => permintaan.filter((p) => status.includes(p.status)).length;
  const tugasPic = permintaan.filter(
    (p) => samaNama(p.pic, akun.nama) && (p.status === "Ditugaskan" || p.status === "Perlu Perbaikan")
  ).length;

  const BADGE = {
    admin: { notifikasi: hitung("Permintaan Masuk") },
    super_admin: { notifikasi: hitung("Permintaan Masuk") },
    katim: {
      penugasan: hitung("Menunggu Disposisi"),
      notifikasi: hitung("Menunggu Disposisi", "Menunggu Review"),
    },
    pic: { penugasan: tugasPic, notifikasi: tugasPic },
  };
  const badge = BADGE[peran] || {};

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
  } else if ((page === "notifikasi" || page === "penugasan") && peran === "pic") {
    isi = dalamLayout(<NotifikasiPic akun={akun} />);
  } else if (page === "notifikasi" && adaAdmin) {
    isi = dalamLayout(<NotifikasiAdmin onNavigate={navigate} />);
  } else if (page === "notifikasi" && peran === "katim") {
    isi = dalamLayout(<NotifikasiKatim onNavigate={navigate} />);
  } else if (page === "nadyne" && adaAdmin) {
    isi = dalamLayout(<SimulasiNadyne />);
  } else if (page === "riwayat" || page === "history") {
    isi = dalamLayout(<Riwayat akun={akun} />);
  } else if (page === "arsip") {
    isi = dalamLayout(<Arsip akun={akun} />);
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