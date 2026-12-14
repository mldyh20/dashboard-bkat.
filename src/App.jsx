import React, { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import Tambahdata from "./components/TambahData/TambahData.jsx";
import DataPelayanan from "./components/DataPelayanan.jsx";
import Laporan from "./components/Laporan.jsx";

// Login admin dinonaktifkan sementara.
// Untuk mengaktifkan lagi, pakai versi App.jsx yang memuat <Login />.

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [jenis, setJenis] = useState("Semua");

  function navigate(halaman, jenisBaru = "Semua") {
    setPage(halaman);
    setJenis(jenisBaru);
  }

  if (page === "layanan") {
    return <DataPelayanan onNavigate={navigate} jenis={jenis} />;
  }

  if (page === "laporan") {
    return <Laporan onNavigate={navigate} />;
  }

  if (page === "tambah") {
    return <Tambahdata onNavigate={navigate} />;
  }

  return <Dashboard onNavigate={navigate} />;
}