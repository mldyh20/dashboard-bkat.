import React, { useEffect } from "react";
import "./DetailPemohon.css";

const norm = (h) =>
  String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

const BULAN = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, agu: 7, agt: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11 };

// Terima "01/01/26", "2026-01-01", "01 Jan 2026" -> Date (atau null)
function parseTanggal(teks) {
  const t = String(teks || "").trim();
  let m = t.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/);
  if (m) return new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]);
  m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (m && BULAN[m[2].slice(0, 3).toLowerCase()] != null)
    return new Date(+m[3], BULAN[m[2].slice(0, 3).toLowerCase()], +m[1]);
  return null;
}

// Hitung durasi dari tanggal mulai - selesai (jika kolom Durasi di sheet kosong)
function hitungDurasi(mulai, selesai) {
  const a = parseTanggal(mulai);
  const b = parseTanggal(selesai);
  if (!a || !b || b < a) return "";
  const hari = Math.round((b - a) / 86400000) + 1;
  const bulan = Math.floor(hari / 30);
  const sisa = hari % 30;
  if (bulan === 0) return `${hari} hari`;
  return sisa ? `${bulan} bulan ${sisa} hari` : `${bulan} bulan`;
}

// Susun baris yang ditampilkan: semua kolom, atau hanya "fields" yang diminta
function susunBaris(data, fields) {
  if (!fields) return data.detail;

  const peta = new Map(data.detail.map(([label, isi]) => [norm(label), isi]));
  const cari = (keys) => {
    for (const k of keys) if (peta.get(k)) return peta.get(k);
    return "";
  };

  const nilai = {};
  return fields.map((f) => {
    let isi = cari(f.keys);
    if (f.key) nilai[f.key] = isi;
    if (f.key === "durasi" && !isi) isi = hitungDurasi(nilai.mulai, nilai.selesai);
    return [f.label, isi || "-"];
  });
}

// Kolom yang tidak ditampilkan di popup
const SEMBUNYI = ["id_internal"];

// Nama kolom yang dianggap berisi file
const KOLOM_FILE = /file|lampiran|berkas|dokumen/;

const cariLink = (isi) => String(isi).match(/https?:\/\/[^\s,;]+/g) || [];
const adaFile = (kolom, isi) => KOLOM_FILE.test(norm(kolom)) || cariLink(isi).length > 0;

// Tampilkan link sebagai tombol, selain itu teks biasa
function Isi({ isi }) {
  const link = cariLink(isi);
  if (link.length === 0) return isi;
  return link.map((url, i) => (
    <a key={url + i} className="dp-file" href={url} target="_blank" rel="noopener noreferrer">
      {link.length > 1 ? `Buka file ${i + 1}` : "Buka file"}
    </a>
  ));
}

// File yang diunggah lewat form (disimpan sebagai data URL) -> Blob, supaya bisa dibuka di tab baru
function bukaFileUnggahan(f) {
  try {
    const [head, base64] = f.isi.split(",");
    const mime = (head.match(/data:([^;]+)/) || [])[1] || "application/octet-stream";
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    alert("File tidak bisa dibuka.");
  }
}

// Popup profil pemohon.
// Pakai: {dipilih && <DetailPemohon data={dipilih} fields={fieldUntuk(dipilih.jenis)} onClose={() => setDipilih(null)} />}
// fields kosong = tampilkan semua kolom yang terisi.
export default function DetailPemohon({ data, fields, onClose }) {
  useEffect(() => {
    const tekan = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onClose]);

  if (!data) return null;
  const semua = susunBaris(data, fields).filter(([kolom]) => !SEMBUNYI.includes(norm(kolom)));
  const file = data.detail.filter(([kolom, isi]) => adaFile(kolom, isi));
  const baris = semua.filter(([kolom, isi]) => !adaFile(kolom, isi));
  const unggahan = Array.isArray(data.files) ? data.files : [];

  return (
    <div className="dp-overlay" onClick={onClose}>
      <div className="dp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dp-head">
          <div>
            <span className="dp-eyebrow">Profil Pemohon</span>
            <h2>{data.nama}</h2>
            <p>
              {data.instansi || "Instansi tidak diisi"}
              {data.jenis ? ` · ${data.jenis}` : ""}
            </p>
          </div>
          <button type="button" className="dp-close" onClick={onClose} aria-label="Tutup">
            ✕
          </button>
        </div>

        <div className="dp-body">
          {baris.length === 0 && <p className="dp-kosong">Tidak ada data.</p>}
          {baris.map(([kolom, isi]) => (
            <div className="dp-row" key={kolom}>
              <span className="dp-label">{kolom}</span>
              <span className="dp-isi">{isi}</span>
            </div>
          ))}

          <h3 className="dp-subjudul">File Lampiran</h3>
          {file.length === 0 && unggahan.length === 0 && (
            <p className="dp-kosong">Belum ada file yang dicantumkan.</p>
          )}
          {unggahan.map((f, i) => (
            <div className="dp-row" key={f.nama + i}>
              <span className="dp-label">Lampiran {i + 1}</span>
              <span className="dp-isi">
                <span>{f.nama}</span>
                <br />
                <button type="button" className="dp-file" onClick={() => bukaFileUnggahan(f)}>
                  Buka file
                </button>
                <a className="dp-file" href={f.isi} download={f.nama}>
                  Unduh
                </a>
              </span>
            </div>
          ))}
          {file.map(([kolom, isi]) => (
            <div className="dp-row" key={kolom}>
              <span className="dp-label">{kolom}</span>
              <span className="dp-isi">
                <Isi isi={isi} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}