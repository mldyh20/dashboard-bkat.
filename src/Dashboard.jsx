import React, { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import StatCard from "./components/StatCard.jsx";
import ServiceChart from "./components/ServiceChart.jsx";
import { JENIS_LAYANAN, cocokJenis } from "./JenisLayanan.js";
import useSheetData from "./useSheetData.js";

import "./Dashboard.css";

const BATAS_INSTANSI = 5; // tampilkan 5 instansi terbanyak

const OPSI_JENIS_INSTANSI = [
  "Akademisi",
  "Kementerian/Lembaga",
  "Swasta",
  "Pemerintahan Daerah",
  "Organisasi Keprofesian",
];

export default function Dashboard({ onNavigate }) {
  const { data, loading, error } = useSheetData();

  const [cariInstansi, setCariInstansi] = useState("");
  const [semuaInstansi, setSemuaInstansi] = useState(false);
  const [jenisInstansi, setJenisInstansi] = useState("Semua");
  const [kolomInstansi, setKolomInstansi] = useState("gabungan"); // "gabungan" = Instansi 1 & 2, "instansi" = hanya Instansi 1, "instansi2" = hanya Instansi 2

  // STATISTIK
  const total = data.length;
  const selesai = data.filter((d) => d.status === "Selesai").length;
  const proses = data.filter((d) => d.status === "Proses").length;
  const totalJenis = JENIS_LAYANAN.reduce(
    (jumlah, j) =>
      jumlah + data.filter((d) => cocokJenis(d.jenis, j.label)).length,
    0
  );

  // REKAP PER INSTANSI (otomatis mengikuti sheet)
  const rekapInstansi = useMemo(() => {
    const peta = new Map();

    // filter dropdown jenis instansi (Akademisi, Swasta, dst.)
    const dataFilter =
      jenisInstansi === "Semua"
        ? data
        : data.filter(
            (d) =>
              (d.jenisInstansi || "").trim().toLowerCase() ===
              jenisInstansi.toLowerCase()
          );

    dataFilter.forEach((item) => {
      const i1 = (item.instansi || "").trim();
      const i2 = (item.instansi2 || "").trim();

      // daftar nama instansi yang dihitung untuk baris ini
      let daftar;
      if (kolomInstansi === "instansi") daftar = [i1 || "Tidak diisi"];
      else if (kolomInstansi === "instansi2") daftar = i2 ? [i2] : [];
      else daftar = [i1, i2].filter(Boolean); // gabungan Instansi 1 & 2

      if (kolomInstansi === "gabungan" && daftar.length === 0) daftar = ["Tidak diisi"];

      // kalau Instansi 1 dan 2 sama di satu baris, hitung sekali saja
      const sudah = new Set();
      daftar.forEach((nama) => {
        const kunci = nama.toLowerCase();
        if (sudah.has(kunci)) return;
        sudah.add(kunci);

        const lama = peta.get(kunci);
        peta.set(kunci, {
          nama: lama ? lama.nama : nama,
          jumlah: (lama ? lama.jumlah : 0) + 1,
        });
      });
    });

    return [...peta.values()].sort((a, b) => b.jumlah - a.jumlah);
  }, [data, jenisInstansi, kolomInstansi]);

  // REKAP PER KELOMPOK (Akademisi, Swasta, dst.)
  const rekapKelompok = useMemo(() => {
    const peta = new Map();

    data.forEach((item) => {
      const nama = (item.jenisInstansi || "").trim() || "Lainnya";
      peta.set(nama, (peta.get(nama) || 0) + 1);
    });

    return [...peta.entries()]
      .map(([nama, jumlah]) => ({ nama, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [data]);

  const terbanyak = rekapInstansi.length ? rekapInstansi[0].jumlah : 1;

  const instansiDicari = rekapInstansi.filter((item) =>
    item.nama.toLowerCase().includes(cariInstansi.toLowerCase())
  );

  // Default: 5 terbanyak. Saat mencari / klik "Tampilkan semua", tampilkan semuanya
  const instansiTampil =
    semuaInstansi || cariInstansi
      ? instansiDicari
      : instansiDicari.slice(0, BATAS_INSTANSI);

  return (
    <div className="app-layout">
      <Sidebar activePage="dashboard" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        <section className="welcome">
          <div>
            <p className="eyebrow">RINGKASAN PELAYANAN</p>
            <h1>Dashboard Pelayanan Data dan Informasi Air Tanah</h1>
            <p className="muted">
              Pantau rekapitulasi layanan dan informasi secara terpusat.
            </p>
          </div>
        </section>

        {loading && <p className="muted">Memuat data dari spreadsheet...</p>}
        {error && <p className="muted">Gagal memuat data: {error}</p>}

        {/* KARTU STATISTIK */}
        <section className="stats-grid">
          <StatCard
            label="Total Permohonan"
            value={total}
            note="Permohonan unik"
            icon="▤"
          />
          <StatCard
            label="Jenis Pelayanan"
            value={totalJenis}
            note="Termasuk layanan gabungan"
            icon="▥"
          />
          <StatCard
            label="Permohonan Selesai"
            value={selesai}
            note="Pelayanan telah selesai"
            icon="✓"
          />
          <StatCard
            label="Dalam Proses"
            value={proses}
            note="Pelayanan sedang diproses"
            icon="◷"
          />
        </section>

        {/* GRAFIK */}
        <section className="charts-grid">
          <ServiceChart />
        </section>

        {/* INSTANSI PEMOHON */}
        <section className="panel instansi-panel">
          <div className="panel-heading table-heading">
            <div>
              <h2>Instansi Pemohon</h2>
              <p className="muted">
                {rekapInstansi.length} instansi telah mengajukan permohonan
              </p>
            </div>

            <div className="instansi-filter">
              <select
                className="instansi-select"
                value={kolomInstansi}
                onChange={(e) => setKolomInstansi(e.target.value)}
              >
                <option value="gabungan">Instansi 1 &amp; 2</option>
                <option value="instansi">Hanya Instansi 1</option>
                <option value="instansi2">Hanya Instansi 2</option>
              </select>

              <select
                className="instansi-select"
                value={jenisInstansi}
                onChange={(e) => setJenisInstansi(e.target.value)}
              >
                <option value="Semua">Semua Jenis Instansi</option>
                {OPSI_JENIS_INSTANSI.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>

              <input
                type="text"
                className="instansi-cari"
                value={cariInstansi}
                onChange={(e) => setCariInstansi(e.target.value)}
                placeholder="Cari instansi..."
              />
            </div>
          </div>

          {/* Ringkasan kelompok instansi: hanya yang permintaannya terbanyak */}
          <div
            className="kelompok-grid"
            style={{ gridTemplateColumns: "minmax(130px, 260px)" }}
          >
            {rekapKelompok.slice(0, 1).map((k) => (
              <div className="kelompok-card" key={k.nama}>
                <span>{k.nama}</span>
                <strong>{k.jumlah}</strong>
              </div>
            ))}
          </div>

          {/* Daftar instansi */}
          <div className={`instansi-list ${semuaInstansi ? "panjang" : ""}`}>
            {instansiTampil.length === 0 && (
              <p className="muted">Instansi tidak ditemukan.</p>
            )}

            {instansiTampil.map((item) => (
              <div className="instansi-row" key={item.nama}>
                <span className="instansi-nama" title={item.nama}>
                  {item.nama}
                </span>

                <div className="instansi-bar">
                  <div
                    className="instansi-bar-isi"
                    style={{ width: `${(item.jumlah / terbanyak) * 100}%` }}
                  />
                </div>

                <strong className="instansi-jumlah">{item.jumlah}</strong>
              </div>
            ))}
          </div>

          {!cariInstansi && instansiDicari.length > BATAS_INSTANSI && (
            <button
              type="button"
              className="instansi-toggle"
              onClick={() => setSemuaInstansi(!semuaInstansi)}
            >
              {semuaInstansi
                ? "Tampilkan lebih sedikit"
                : `Tampilkan semua (${instansiDicari.length})`}
            </button>
          )}
        </section>

        <footer>
          Dashboard Pelayanan Data dan Informasi Air Tanah · BKAT
        </footer>
      </main>
    </div>
  );
}