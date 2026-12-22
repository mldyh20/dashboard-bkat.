import React, { useContext, useMemo, useState } from "react";
import useSheetData from "../useSheetData.js";
import DetailPemohon from "../DetailPemohon.jsx";
import { fieldUntuk } from "../FieldDetail.js";
import { PeranContext } from "../PeranContext.js";
import "./Admin.css";

const BATAS_TABEL = 5; // jumlah permintaan terbaru yang ditampilkan

// Status Alur yang dihitung sebagai "Dalam Proses"
const STATUS_PROSES = ["Ditugaskan", "Sedang Diproses", "Menunggu Review", "Perlu Perbaikan"];

// Warna lencana status
const WARNA = {
  "Permintaan Masuk": "biru",
  "Diperiksa Admin": "biru",
  "Menunggu Disposisi": "oranye",
  Ditugaskan: "ungu",
  "Sedang Diproses": "hijau",
  "Menunggu Review": "biru",
  "Perlu Perbaikan": "merah",
  Selesai: "hijau",
};

// Baris lama yang belum punya kolom Status Alur dibaca dari kolom Status
function statusAlurDari(item) {
  if (item.statusAlur) return item.statusAlur;
  return item.status === "Selesai" ? "Selesai" : "Sedang Diproses";
}

function IkonMata() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function Admin({ onNavigate }) {
  const { data, loading, error } = useSheetData();
  const { akun } = useContext(PeranContext);
  const [dipilih, setDipilih] = useState(null);

  const baris = useMemo(
    () => data.map((d) => ({ ...d, alur: statusAlurDari(d) })),
    [data]
  );

  const masuk = baris.length;
  const menungguDisposisi = baris.filter((d) => d.alur === "Menunggu Disposisi").length;
  const dalamProses = baris.filter((d) => STATUS_PROSES.includes(d.alur)).length;

  // data terbaru ada di bagian bawah sheet, jadi dibalik
  const terbaru = useMemo(() => [...baris].reverse().slice(0, BATAS_TABEL), [baris]);

  const pergi = (halaman) => onNavigate && onNavigate(halaman);

  return (
    <div className="adm">
      <div className="adm-judul">
        <h1>Dashboard Pelayanan Informasi Air Tanah</h1>
        <p>Balai Konservasi Air Tanah</p>
      </div>

      {/* SAMBUTAN */}
      <section className="adm-banner">
        <h2>Selamat datang, {akun?.nama || "Admin"} <span aria-hidden="true">👋</span></h2>
        <p>Kelola permintaan dan pantau progres pekerjaan.</p>
      </section>

      {loading && <p className="adm-info">Memuat data dari spreadsheet...</p>}
      {error && <p className="adm-info">Gagal memuat data: {error}</p>}

      {/* KARTU RINGKASAN */}
      <section className="adm-stats">
        <div className="adm-stat">
          <span className="adm-ikon biru">▤</span>
          <div>
            <small>Permintaan Masuk</small>
            <strong>{masuk}</strong>
          </div>
        </div>

        <div className="adm-stat">
          <span className="adm-ikon oranye">◷</span>
          <div>
            <small>Menunggu Disposisi</small>
            <strong>{menungguDisposisi}</strong>
          </div>
        </div>

        <div className="adm-stat">
          <span className="adm-ikon hijau">✓</span>
          <div>
            <small>Dalam Proses</small>
            <strong>{dalamProses}</strong>
          </div>
        </div>
      </section>

      {/* PERMINTAAN TERBARU */}
      <section className="adm-panel">
        <div className="adm-panel-kepala">
          <h3>Permintaan Terbaru</h3>
          <div className="adm-aksi-kepala">
            <button type="button" className="adm-link" onClick={() => pergi("layanan")}>
              Lihat Semua →
            </button>
            <button type="button" className="adm-tombol" onClick={() => pergi("tambah")}>
              + Tambah Permintaan
            </button>
          </div>
        </div>

        <div className="adm-tabel-bungkus">
          <table className="adm-tabel">
            <thead>
              <tr>
                <th>No. Surat</th>
                <th>Pemohon</th>
                <th>Keperluan</th>
                <th>Tanggal Masuk</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {terbaru.length === 0 && (
                <tr>
                  <td colSpan="6" className="adm-kosong">Belum ada permintaan.</td>
                </tr>
              )}

              {terbaru.map((item, i) => (
                <tr key={(item.idInternal || item.noSurat || item.nama) + i}>
                  <td>{item.noSurat || "-"}</td>
                  <td>
                    <strong>{item.nama}</strong>
                    {item.instansi && <small>{item.instansi}</small>}
                  </td>
                  <td>{item.perihal || item.tujuan || item.judul || "-"}</td>
                  <td>{item.tanggal || "-"}</td>
                  <td>
                    <span className={"adm-status " + (WARNA[item.alur] || "biru")}>
                      {item.alur}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="adm-mata"
                      title="Lihat detail"
                      onClick={() => setDipilih(item)}
                    >
                      <IkonMata />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {dipilih && (
        <DetailPemohon
          data={dipilih}
          fields={fieldUntuk(dipilih.jenis)}
          onClose={() => setDipilih(null)}
        />
      )}
    </div>
  );
}