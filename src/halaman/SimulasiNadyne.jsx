import React, { useState } from "react";
import { terimaDariNadyne } from "../penyimpananLokal.js";
import "./AlurForm.css";

// Halaman ini berperan sebagai aplikasi Nadyne selama percobaan:
// mengirim data awal yang nanti muncul di Notifikasi Admin.
const JENIS_PELAYANAN = [
  "Permintaan Data",
  "Kerja Praktek/Magang",
  "Bimbingan Teknis Tugas Akhir",
  "Narasumber",
  "Permintaan Laboratorium",
];
const JENIS_PEMOHON = ["Akademisi", "Kementerian/Lembaga", "Swasta", "Pemerintahan Daerah", "Organisasi Keprofesian"];

const AWAL = {
  tanggal: "",
  noSurat: "",
  jenisPelayanan: JENIS_PELAYANAN[0],
  nama: "",
  instansi: "",
  jenisPemohon: JENIS_PEMOHON[0],
  perihal: "",
  suratPerintah: "",
};

// "2026-12-28" -> "28/12/2026"
function tampilTanggal(iso) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export default function SimulasiNadyne() {
  const [form, setForm] = useState(AWAL);
  const [pesan, setPesan] = useState("");

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function kirim(e) {
    e.preventDefault();
    terimaDariNadyne({
      tanggal: tampilTanggal(form.tanggal),
      noSurat: form.noSurat.trim(),
      jenisPelayanan: form.jenisPelayanan,
      nama: form.nama.trim(),
      instansi: form.instansi.trim(),
      jenisPemohon: form.jenisPemohon,
      perihal: form.perihal.trim(),
      keperluan: form.perihal.trim(), // dipakai tabel Katim
      suratPerintah: form.suratPerintah.trim(),
    });
    setForm(AWAL);
    setPesan("Terkirim ke Admin. Cek menu Notifikasi di akun Admin.");
  }
 
  return (
    <div className="af-halaman">
      <h1>Simulasi Nadyne</h1>
      <p className="af-sub">Mengirim data awal permohonan, seperti yang nanti dikirim aplikasi Nadyne.</p>

      <form className="af-kartu" onSubmit={kirim}>
        <div className="af-grid"> 
          <div className="af-field">
            <label>Tanggal Surat <span className="af-req">*</span></label>
            <input type="date" name="tanggal" value={form.tanggal} onChange={ubah} required />
          </div>
          <div className="af-field">
            <label>No Surat <span className="af-req">*</span></label>
            <input name="noSurat" value={form.noSurat} onChange={ubah} required />
          </div>
          <div className="af-field">
            <label>Jenis Pelayanan <span className="af-req">*</span></label>
            <select name="jenisPelayanan" value={form.jenisPelayanan} onChange={ubah}>
              {JENIS_PELAYANAN.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="af-field">
            <label>Nama Pemohon <span className="af-req">*</span></label>
            <input name="nama" value={form.nama} onChange={ubah} required />
          </div>
          <div className="af-field">
            <label>Instansi <span className="af-req">*</span></label>
            <input
              name="instansi"
              value={form.instansi}
              onChange={ubah}
              placeholder="mis. Universitas Pertamina"
              required
            />
          </div>
          <div className="af-field">
            <label>Jenis Pemohon <span className="af-req">*</span></label>
            <select name="jenisPemohon" value={form.jenisPemohon} onChange={ubah}>
              {JENIS_PEMOHON.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="af-field">
            <label>Surat Perintah <span className="af-req">*</span></label>
            <input name="suratPerintah" value={form.suratPerintah} onChange={ubah} placeholder="mis. SP-002" required />
          </div>
          <div className="af-field penuh">
            <label>Perihal <span className="af-req">*</span></label>
            <textarea name="perihal" rows="3" value={form.perihal} onChange={ubah} required />
          </div>
        </div>

        <div className="af-aksi">
          <span role="status">{pesan}</span>
          <button type="submit" className="af-btn utama">Kirim ke Admin</button>
        </div>
      </form>
    </div>
  );
}