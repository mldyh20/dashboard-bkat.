import React, { useState } from "react";
import { usePermintaan, ubahPermintaan } from "../penyimpananLokal.js";
import "./NotifikasiPic.css";

/* ======================================================================
   ISIAN PIC PER JENIS LAYANAN
   nama     = nama kolom di sheet
   pilihan  = dropdown, manual = ada opsi "Tulis manual"
   tipe     = text (bawaan) | textarea | url,  opsional = boleh kosong
   ====================================================================== */
const TEMA = [
  "Kuantitas Air Tanah",
  "Kualitas Air Tanah",
  "Penurunan Tanah",
  "Sosial Ekonomi",
  "Pemodelan Geologi",
  "Pemodelan Air Tanah",
];

const FORM_LAYANAN = {
  "Permintaan Data": [
    { nama: "Judul Penelitian" },
    {
      nama: "Tujuan Permintaan Data",
      pilihan: ["Tesis", "Skripsi", "Disertasi", "Kebijakan Daerah", "Penelitian dan Kajian Umum"],
    },
    { nama: "Tema", pilihan: TEMA },
    {
      nama: "Data yang Diminta",
      manual: true,
      pilihan: [
        "MAT",
        "Parameter Fisika Air Tanah",
        "Parameter Kimia Air Tanah",
        "Well Logging",
        "SHO Batas CAT",
        "SHP Zona Konat",
        "Data Sumur Perizinan Air Tanah",
        "Data Sumur Pantau BKAT",
        "Data Cutting dan Core",
        "GPS Geodetik",
        "Hidrostratigrafi",
      ],
    },
    {
      nama: "Lokasi Permintaan Data",
      manual: true,
      pilihan: ["DKI Jakarta", "CAT Jakarta", "Kota dan Kabupaten Cirebon", "Kota Cimahi"],
    },
    { nama: "Informasi Tambahan", tipe: "textarea", opsional: true },
    { nama: "Link Dokumen", tipe: "url", opsional: true },
  ],
  "Bimbingan Tugas Akhir": [
    { nama: "Tema", pilihan: TEMA },
    { nama: "Judul Tugas Akhir" },
    { nama: "Jenis Tugas Akhir" },
    { nama: "Link Data", tipe: "url", opsional: true },
    { nama: "Link Upload Tugas Akhir", tipe: "url", opsional: true },
  ],
  Narasumber: [
    { nama: "Tema", pilihan: TEMA },
    { nama: "Catatan Diskusi", tipe: "textarea" },
    { nama: "Dokumen Pendukung", tipe: "url", opsional: true },
  ],
  "Kerja Praktek/Magang": [
    { nama: "Tema", pilihan: TEMA },
    { nama: "Deskripsi Magang", tipe: "textarea" },
    { nama: "Dokumen Pendukung", tipe: "url", opsional: true },
  ],
};

const DAFTAR_LAYANAN = Object.keys(FORM_LAYANAN);
const MANUAL = "__manual__";

// Mencocokkan teks jenis pelayanan dari data dengan kunci di atas
function kunciLayanan(teks = "") {
  const t = String(teks).toLowerCase();
  if (t.includes("permintaan")) return "Permintaan Data";
  if (t.includes("magang") || t.includes("kerja praktek") || t.includes("kerja praktik")) return "Kerja Praktek/Magang";
  if (t.includes("narasumber")) return "Narasumber";
  if (t.includes("bimbingan") || t.includes("tugas akhir")) return "Bimbingan Tugas Akhir";
  return "";
}

const samaNama = (a, b) =>
  String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

/* ======================================================================
   SATU ISIAN FORM
   ====================================================================== */
function Isian({ kolom, nilai, onUbah }) {
  const { nama, pilihan, manual, tipe, opsional } = kolom;
  const wajib = !opsional;

  // isian manual aktif kalau nilai tersimpan bukan salah satu pilihan
  const [modeManual, setModeManual] = useState(
    Boolean(manual && nilai && !pilihan?.includes(nilai))
  );

  let kontrol;

  if (pilihan) {
    const nilaiSelect = modeManual ? MANUAL : nilai || "";
    kontrol = (
      <>
        <select
          value={nilaiSelect}
          required={wajib}
          onChange={(e) => {
            if (e.target.value === MANUAL) {
              setModeManual(true);
              onUbah(nama, "");
            } else {
              setModeManual(false);
              onUbah(nama, e.target.value);
            }
          }}
        >
          <option value="">-- Pilih --</option>
          {pilihan.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
          {manual && <option value={MANUAL}>✎ Tulis manual...</option>}
        </select>
        {modeManual && (
          <input
            type="text"
            value={nilai || ""}
            required={wajib}
            placeholder={`Ketik ${nama.toLowerCase()}`}
            onChange={(e) => onUbah(nama, e.target.value)}
            autoFocus
          />
        )}
      </>
    );
  } else if (tipe === "textarea") {
    kontrol = (
      <textarea rows="3" value={nilai || ""} required={wajib} onChange={(e) => onUbah(nama, e.target.value)} />
    );
  } else {
    kontrol = (
      <input
        type={tipe === "url" ? "url" : "text"}
        value={nilai || ""}
        required={wajib}
        placeholder={tipe === "url" ? "https://" : ""}
        onChange={(e) => onUbah(nama, e.target.value)}
      />
    );
  }

  return (
    <div className={"np-field" + (tipe === "textarea" ? " penuh" : "")}>
      <label>
        {nama} {wajib && <span className="np-req">*</span>}
      </label>
      {kontrol}
    </div>
  );
}

/* ======================================================================
   FORM PENGERJAAN SATU PENUGASAN
   ====================================================================== */
function FormPenugasan({ item, onTutup }) {
  const [layanan, setLayanan] = useState(kunciLayanan(item.jenisPelayanan) || DAFTAR_LAYANAN[0]);
  const [nilai, setNilai] = useState(item.detailPic || {});
  const [pesan, setPesan] = useState("");

  const kolom = FORM_LAYANAN[layanan];
  const ubah = (nama, isi) => setNilai((n) => ({ ...n, [nama]: isi }));

  function simpanDraf() {
    ubahPermintaan(item.id, { detailPic: nilai, jenisPelayanan: layanan });
    setPesan("Isian disimpan. Kamu bisa melanjutkannya nanti.");
  }

  function ajukanSelesai(e) {
    e.preventDefault();
    ubahPermintaan(item.id, {
      detailPic: nilai,
      jenisPelayanan: layanan,
      status: "Menunggu Review",
      diajukanPada: new Date().toISOString(),
    });
    onTutup();
  }

  return (
    <form className="np-kartu np-form" onSubmit={ajukanSelesai}>
      <div className="np-form-kepala">
        <div>
          <h3>Isi Form Pelayanan</h3>
          <p>
            {item.nama || "-"} · {item.instansi || "-"} · Surat {item.noSurat || "-"}
          </p>
        </div>
        <button type="button" className="np-btn garis" onClick={onTutup}>Tutup</button>
      </div>

      {item.status === "Perlu Perbaikan" && item.catatanReview && (
        <div className="np-catatan" style={{ background: "#fdeaea", color: "#9b2323" }}>
          <b>Revisi dari Katim:</b> {item.catatanReview}
        </div>
      )}

      {item.catatan && (
        <div className="np-catatan"><b>Catatan Katim:</b> {item.catatan}</div>
      )}

      {/* Kalau jenis layanan belum terisi dari Admin, PIC memilihnya di sini */}
      {!kunciLayanan(item.jenisPelayanan) && (
        <div className="np-field">
          <label>Jenis Pelayanan <span className="np-req">*</span></label>
          <select value={layanan} onChange={(e) => { setLayanan(e.target.value); setNilai({}); }}>
            {DAFTAR_LAYANAN.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      )}

      <div className="np-grid">
        {kolom.map((k) => (
          <Isian key={layanan + k.nama} kolom={k} nilai={nilai[k.nama]} onUbah={ubah} />
        ))}
      </div>

      <div className="np-aksi">
        <span role="status">{pesan}</span>
        <button type="button" className="np-btn garis" onClick={simpanDraf}>Simpan Draf</button>
        <button type="submit" className="np-btn utama">Ajukan Selesai</button>
      </div>
    </form>
  );
}

/* ======================================================================
   HALAMAN NOTIFIKASI PIC
   ====================================================================== */
export default function NotifikasiPic({ akun }) {
  const semua = usePermintaan();
  const [dipilihId, setDipilihId] = useState(null);

  const milikku = semua.filter((p) => samaNama(p.pic, akun?.nama));
  const tugas = milikku.filter((p) => p.status === "Ditugaskan" || p.status === "Perlu Perbaikan");
  const diajukan = milikku.filter((p) => p.status === "Menunggu Review");

  // data diambil ulang dari daftar, supaya selalu yang terbaru
  const dipilih = tugas.find((p) => p.id === dipilihId);

  return (
    <div className="np-halaman">
      <h1>Notifikasi</h1>
      <p className="np-sub">
        {tugas.length > 0
          ? `${tugas.length} penugasan dari Katim menunggu pengerjaanmu.`
          : "Belum ada penugasan baru dari Katim."}
      </p>

      {dipilih && <FormPenugasan key={dipilih.id} item={dipilih} onTutup={() => setDipilihId(null)} />}

      <section className="np-kartu">
        <h3>Penugasan dari Katim</h3>
        <div className="np-tabel-wrap">
          <table className="np-tabel">
            <thead>
              <tr>
                <th>No. Surat</th>
                <th>Pemohon</th>
                <th>Layanan</th>
                <th>Catatan Katim</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tugas.map((p) => (
                <tr key={p.id} className={p.id === dipilihId ? "dipilih" : ""}>
                  <td>{p.noSurat || "-"}</td>
                  <td>
                    <strong>{p.nama || "-"}</strong>
                    <small>{p.instansi || ""}</small>
                  </td>
                  <td>{p.jenisPelayanan || "-"}</td>
                  <td>{p.status === "Perlu Perbaikan" ? `Revisi: ${p.catatanReview || "-"}` : p.catatan || "-"}</td>
                  <td>
                    <button type="button" className="np-btn utama" onClick={() => setDipilihId(p.id)}>
                      {p.status === "Perlu Perbaikan" ? "Perbaiki" : p.detailPic ? "Lanjutkan Isi Form" : "Isi Form"}
                    </button>
                  </td>
                </tr>
              ))}
              {tugas.length === 0 && (
                <tr><td colSpan="5" className="np-kosong">Tidak ada penugasan baru.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {diajukan.length > 0 && (
        <section className="np-kartu">
          <h3>Sudah diajukan, menunggu review Katim</h3>
          <ul className="np-daftar">
            {diajukan.map((p) => (
              <li key={p.id}>
                <strong>{p.nama || "-"}</strong> · Surat {p.noSurat || "-"} · {p.jenisPelayanan || "-"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}