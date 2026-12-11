import React, { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Filter,
  ClipboardList,
  Users,
  CheckCircle,
  Clock,
  Search,
  RotateCcw,
} from "lucide-react";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";
import useSheetData from "../useSheetData.js";

import "./Laporan.css";

// Mengambil nilai dari kolom spreadsheet
const getValue = (row, key) => {
  return row?.[key] ?? "";
};

// Memecah jenis pelayanan yang mungkin berisi lebih dari satu jenis
const getJenisPelayanan = (value) => {
  if (!value) return [];

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

// Membaca tanggal dari sheet. Format "dd/mm/yy" dibaca sebagai hari/bulan/tahun
const parseTanggal = (value) => {
  if (!value) return null;

  const teks = String(value).trim();
  const m = teks.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);

  if (m) {
    const tahun = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    return new Date(tahun, Number(m[2]) - 1, Number(m[1]));
  }

  const date = new Date(teks);
  return Number.isNaN(date.getTime()) ? null : date;
};

// Format tanggal untuk ditampilkan
const formatTanggal = (value) => {
  if (!value) return "-";

  const date = parseTanggal(value);

  if (!date) {
    return String(value);
  }

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function LaporanUnduhan({ onNavigate }) {
  const { data: dataSheet, loading, error } = useSheetData();

  const [tanggalAwal, setTanggalAwal] = useState("");
  const [tanggalAkhir, setTanggalAkhir] = useState("");
  const [jenisPelayanan, setJenisPelayanan] = useState("Semua");
  const [jenisInstansi, setJenisInstansi] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [kataKunci, setKataKunci] = useState("");

  // Mengubah data sheet menjadi baris dengan nama kolom asli
  // (misalnya "Nama Pemohon", "Instansi 1") dari daftar detail
  const dataPelayanan = useMemo(
    () => dataSheet.map((item) => Object.fromEntries(item.detail)),
    [dataSheet]
  );

  // Mengambil pilihan jenis pelayanan dari data
  const daftarJenisPelayanan = useMemo(() => {
    const hasil = dataPelayanan.flatMap((item) =>
      getJenisPelayanan(getValue(item, "Jenis Pelayanan"))
    );

    return [...new Set(hasil)].sort();
  }, [dataPelayanan]);

  // Mengambil pilihan jenis instansi dari data
  const daftarInstansi = useMemo(() => {
    const hasil = dataPelayanan
      .map((item) => getValue(item, "Jenis Instansi"))
      .filter(Boolean);

    return [...new Set(hasil)].sort();
  }, [dataPelayanan]);

  // Mengambil pilihan status dari data
  const daftarStatus = useMemo(() => {
    const hasil = dataPelayanan
      .map((item) => getValue(item, "Status"))
      .filter(Boolean);

    return [...new Set(hasil)].sort();
  }, [dataPelayanan]);

  // Filter data laporan
  const dataTerfilter = useMemo(() => {
    return dataPelayanan.filter((item) => {
      const tanggal = getValue(item, "Tanggal Surat Masuk");
      const jenis = getJenisPelayanan(
        getValue(item, "Jenis Pelayanan")
      );
      const instansi = getValue(item, "Jenis Instansi");
      const statusData = getValue(item, "Status");

      const tanggalObj = parseTanggal(tanggal);

      const cocokTanggalAwal =
        !tanggalAwal ||
        (tanggalObj &&
          !Number.isNaN(tanggalObj.getTime()) &&
          tanggalObj >= new Date(`${tanggalAwal}T00:00:00`));

      const cocokTanggalAkhir =
        !tanggalAkhir ||
        (tanggalObj &&
          !Number.isNaN(tanggalObj.getTime()) &&
          tanggalObj <= new Date(`${tanggalAkhir}T23:59:59`));

      const cocokJenis =
        jenisPelayanan === "Semua" ||
        jenis.includes(jenisPelayanan);

      const cocokInstansi =
        jenisInstansi === "Semua" ||
        instansi === jenisInstansi;

      const cocokStatus =
        status === "Semua" || statusData === status;

      const pencarian = kataKunci.toLowerCase();

      const cocokKataKunci =
        !pencarian ||
        [
          getValue(item, "Nama Pemohon"),
          getValue(item, "Instansi 1"),
          getValue(item, "Instansi 2"),
          getValue(item, "Keperluan"),
          getValue(item, "Penanggung Jawab"),
          getValue(item, "Jenis Pelayanan"),
        ]
          .join(" ")
          .toLowerCase()
          .includes(pencarian);

      return (
        cocokTanggalAwal &&
        cocokTanggalAkhir &&
        cocokJenis &&
        cocokInstansi &&
        cocokStatus &&
        cocokKataKunci
      );
    });
  }, [
    dataPelayanan,
    tanggalAwal,
    tanggalAkhir,
    jenisPelayanan,
    jenisInstansi,
    status,
    kataKunci,
  ]);

  // Menghitung jumlah kategori pelayanan.
  // Satu permohonan dengan dua jenis pelayanan dihitung pada dua kategori.
  const jumlahKategori = dataTerfilter.reduce((total, item) => {
    return (
      total +
      getJenisPelayanan(getValue(item, "Jenis Pelayanan")).length
    );
  }, 0);

  // Sama seperti Dashboard: "Done" = Selesai, selain itu = Proses
  const jumlahSelesai = dataTerfilter.filter((item) => {
    const st = String(getValue(item, "Status")).trim().toLowerCase();
    return st === "done" || st === "selesai";
  }).length;

  const jumlahProses = dataTerfilter.length - jumlahSelesai;

  // Mengembalikan filter ke kondisi awal
  const resetFilter = () => {
    setTanggalAwal("");
    setTanggalAkhir("");
    setJenisPelayanan("Semua");
    setJenisInstansi("Semua");
    setStatus("Semua");
    setKataKunci("");
  };

  // Data yang akan dimasukkan ke file Excel
  const dataExport = dataTerfilter.map((item, index) => ({
    No: index + 1,
    "Tanggal Surat Masuk": formatTanggal(
      getValue(item, "Tanggal Surat Masuk")
    ),
    "Nama Pemohon": getValue(item, "Nama Pemohon"),
    "Instansi 1": getValue(item, "Instansi 1"),
    "Instansi 2": getValue(item, "Instansi 2"),
    "Jenis Instansi": getValue(item, "Jenis Instansi"),
    "Menghubungi via": getValue(item, "Menghubungi via"),
    "Keperluan": getValue(item, "Keperluan"),
    "Jenis Pelayanan": getValue(item, "Jenis Pelayanan"),
    "Penanggung Jawab": getValue(item, "Penanggung Jawab"),
    "Status": getValue(item, "Status"),
    "Tanggal Selesai": formatTanggal(
      getValue(item, "Tanggal Selesai")
    ),
  }));

  // Unduh Excel
  const unduhExcel = () => {
    if (dataExport.length === 0) {
      alert("Tidak ada data yang dapat diunduh.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataExport);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Laporan Pelayanan"
    );

    XLSX.writeFile(
      workbook,
      "Laporan_Pelayanan_BKAT.xlsx"
    );
  };

  // Unduh PDF
  const unduhPDF = () => {
    if (dataTerfilter.length === 0) {
      alert("Tidak ada data yang dapat diunduh.");
      return;
    }

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    doc.setFontSize(15);
    doc.text("LAPORAN PELAYANAN DATA DAN INFORMASI AIR TANAH", 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Periode: ${tanggalAwal || "Semua tanggal"} sampai ${
        tanggalAkhir || "Semua tanggal"
      }`,
      14,
      23
    );

    doc.text(
      `Total permohonan: ${dataTerfilter.length} | Jumlah kategori pelayanan: ${jumlahKategori}`,
      14,
      29
    );

    autoTable(doc, {
      startY: 35,
      head: [
        [
          "No",
          "Tanggal",
          "Nama Pemohon",
          "Instansi",
          "Jenis Pelayanan",
          "Penanggung Jawab",
          "Status",
        ],
      ],
      body: dataTerfilter.map((item, index) => [
        index + 1,
        formatTanggal(getValue(item, "Tanggal Surat Masuk")),
        getValue(item, "Nama Pemohon") || "-",
        [
          getValue(item, "Instansi 1"),
          getValue(item, "Instansi 2"),
        ]
          .filter(Boolean)
          .join(" / ") || "-",
        getValue(item, "Jenis Pelayanan") || "-",
        getValue(item, "Penanggung Jawab") || "-",
        getValue(item, "Status") || "-",
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [35, 75, 130],
      },
      theme: "grid",
    });

    doc.save("Laporan_Pelayanan_BKAT.pdf");
  };

  return (
    <div className="app-layout">
      <Sidebar activePage="laporan" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

        {loading && <p className="muted">Memuat data dari spreadsheet...</p>}
        {error && <p className="muted">Gagal memuat data: {error}</p>}

    <div className="laporan-page">
      {/* Judul halaman */}
      <div className="laporan-heading">
        <div>
          <span className="laporan-eyebrow">PENGELOLAAN DATA</span>
          <h1>Laporan dan Unduhan</h1>
          <p>
            Rekapitulasi dan unduh data pelayanan informasi air tanah.
          </p>
        </div>
      </div>

      {/* Kartu ringkasan */}
      <div className="laporan-stat-grid">
        <div className="laporan-stat-card">
          <div className="laporan-stat-icon biru">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total Permohonan</span>
            <h2>{dataTerfilter.length}</h2>
            <small>Data sesuai filter</small>
          </div>
        </div>

        <div className="laporan-stat-card">
          <div className="laporan-stat-icon ungu">
            <Users size={22} />
          </div>
          <div>
            <span>Kategori Pelayanan</span>
            <h2>{jumlahKategori}</h2>
            <small>Akumulasi kategori pelayanan</small>
          </div>
        </div>

        <div className="laporan-stat-card">
          <div className="laporan-stat-icon hijau">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Pelayanan Selesai</span>
            <h2>{jumlahSelesai}</h2>
            <small>Berdasarkan status data</small>
          </div>
        </div>

        <div className="laporan-stat-card">
          <div className="laporan-stat-icon jingga">
            <Clock size={22} />
          </div>
          <div>
            <span>Dalam Proses</span>
            <h2>{jumlahProses}</h2>
            <small>Berdasarkan status data</small>
          </div>
        </div>
      </div>

      {/* Filter laporan */}
      <section className="laporan-panel">
        <div className="laporan-panel-heading">
          <div className="laporan-panel-title">
            <Filter size={19} />
            <div>
              <h3>Filter Laporan</h3>
              <p>Pilih kriteria data yang ingin ditampilkan.</p>
            </div>
          </div>

          <button
            className="laporan-reset-button"
            onClick={resetFilter}
            type="button"
          >
            <RotateCcw size={15} />
            Reset Filter
          </button>
        </div>

        <div className="laporan-filter-grid">
          <div className="laporan-field">
            <label>Tanggal Awal</label>
            <input
              type="date"
              value={tanggalAwal}
              onChange={(e) => setTanggalAwal(e.target.value)}
            />
          </div>

          <div className="laporan-field">
            <label>Tanggal Akhir</label>
            <input
              type="date"
              value={tanggalAkhir}
              onChange={(e) => setTanggalAkhir(e.target.value)}
            />
          </div>

          <div className="laporan-field">
            <label>Jenis Pelayanan</label>
            <select
              value={jenisPelayanan}
              onChange={(e) => setJenisPelayanan(e.target.value)}
            >
              <option value="Semua">Semua Pelayanan</option>
              {daftarJenisPelayanan.map((jenis) => (
                <option key={jenis} value={jenis}>
                  {jenis}
                </option>
              ))}
            </select>
          </div>

          <div className="laporan-field">
            <label>Jenis Instansi</label>
            <select
              value={jenisInstansi}
              onChange={(e) => setJenisInstansi(e.target.value)}
            >
              <option value="Semua">Semua Instansi</option>
              {daftarInstansi.map((instansi) => (
                <option key={instansi} value={instansi}>
                  {instansi}
                </option>
              ))}
            </select>
          </div>

          <div className="laporan-field">
            <label>Status Pelayanan</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Semua">Semua Status</option>
              {daftarStatus.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="laporan-field laporan-search-field">
            <label>Cari Data</label>
            <div className="laporan-search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Cari nama atau instansi..."
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tombol unduhan */}
      <section className="laporan-download-panel">
        <div>
          <h3>Unduh Laporan</h3>
          <p>
            Unduh {dataTerfilter.length} data sesuai filter yang dipilih.
          </p>
        </div>

        <div className="laporan-download-actions">
          <button
            type="button"
            className="laporan-download-button excel"
            onClick={unduhExcel}
          >
            <FileSpreadsheet size={18} />
            Unduh Excel
            <Download size={16} />
          </button>

          <button
            type="button"
            className="laporan-download-button pdf"
            onClick={unduhPDF}
          >
            <FileText size={18} />
            Unduh PDF
            <Download size={16} />
          </button>
        </div>
      </section>

      {/* Tabel laporan */}
      <section className="laporan-panel">
        <div className="laporan-table-heading">
          <div>
            <h3>Rekapitulasi Data Pelayanan</h3>
            <p>Daftar permohonan berdasarkan hasil filter.</p>
          </div>

          <span className="laporan-total-label">
            {dataTerfilter.length} Data
          </span>
        </div>

        <div className="laporan-table-wrapper">
          <table className="laporan-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Tanggal Masuk</th>
                <th>Nama Pemohon</th>
                <th>Instansi</th>
                <th>Jenis Pelayanan</th>
                <th>Penanggung Jawab</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {dataTerfilter.length > 0 ? (
                dataTerfilter.map((item, index) => (
                  <tr
                    key={
                      getValue(item, "ID_Internal") ||
                      `${getValue(item, "Nama Pemohon")}-${index}`
                    }
                  >
                    <td>{index + 1}</td>
                    <td>
                      {formatTanggal(
                        getValue(item, "Tanggal Surat Masuk")
                      )}
                    </td>
                    <td className="laporan-nama">
                      {getValue(item, "Nama Pemohon") || "-"}
                    </td>
                    <td>
                      {[
                        getValue(item, "Instansi 1"),
                        getValue(item, "Instansi 2"),
                      ]
                        .filter(Boolean)
                        .join(" / ") || "-"}
                    </td>
                    <td>
                      {getValue(item, "Jenis Pelayanan") || "-"}
                    </td>
                    <td>
                      {getValue(item, "Penanggung Jawab") || "-"}
                    </td>
                    <td>
                      <span className="laporan-status">
                        {getValue(item, "Status") || "Belum diisi"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="laporan-empty">
                    Tidak ada data yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>

      </main>
    </div>
  );
}