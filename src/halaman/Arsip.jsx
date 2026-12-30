import React, { useEffect, useState } from "react";
import "./Arsip.css";

// Penyimpanan percobaan: hanya di browser dan komputer ini
const KUNCI = "bkat-arsip-lokal";
const JENIS = [
  "Permintaan Data",
  "Kerja Praktek/Magang",
  "Bimbingan Teknis Tugas Akhir",
  "Narasumber",
  "Permintaan Laboratorium",
];
const AWAL = { nama: "", jenis: JENIS[0], link: "" };

function baca() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch {
    return [];
  }
}

export default function Arsip({ akun }) {
  const [daftar, setDaftar] = useState(baca);
  const [form, setForm] = useState(AWAL);
  const [cari, setCari] = useState("");

  // ikut berubah kalau tab lain menambah atau menghapus dokumen
  useEffect(() => {
    const segarkan = () => setDaftar(baca());
    window.addEventListener("storage", segarkan);
    return () => window.removeEventListener("storage", segarkan);
  }, []);

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function simpan(baru) {
    localStorage.setItem(KUNCI, JSON.stringify(baru));
    setDaftar(baru);
  }

  function tambah(e) {
    e.preventDefault();
    simpan([
      {
        ...form,
        nama: form.nama.trim(),
        id: Date.now(),
        oleh: akun.nama,
        tanggal: new Date().toLocaleDateString("id-ID"),
      },
      ...baca(),
    ]);
    setForm(AWAL);
  }

  function hapus(dok) {
    if (window.confirm(`Hapus "${dok.nama}" dari arsip?`)) {
      simpan(baca().filter((d) => d.id !== dok.id));
    }
  }

  const tampil = daftar.filter((d) =>
    `${d.nama} ${d.jenis} ${d.oleh}`.toLowerCase().includes(cari.toLowerCase())
  );

  return (
    <div className="ar">
      <h1>Arsip Dokumen</h1>
      <p className="ar-sub">Simpan dan cari dokumen pelayanan.</p>

      <form className="ar-kartu ar-form" onSubmit={tambah}>
        <input name="nama" value={form.nama} onChange={ubah} placeholder="Nama dokumen" required />
        <select name="jenis" value={form.jenis} onChange={ubah}>
          {JENIS.map((j) => <option key={j}>{j}</option>)}
        </select>
        <input type="url" name="link" value={form.link} onChange={ubah} placeholder="https://drive.google.com/..." pattern="https?://.+" required />
        <button type="submit">+ Tambah</button>
      </form>

      <div className="ar-kartu">
        <input className="ar-cari" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari dokumen..." />
        <table className="ar-tabel">
          <thead>
            <tr>
              <th>Nama Dokumen</th>
              <th>Layanan</th>
              <th>Diunggah Oleh</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {tampil.length === 0 && (
              <tr><td colSpan="5" className="ar-kosong">Belum ada dokumen.</td></tr>
            )}
            {tampil.map((d) => (
              <tr key={d.id}>
                <td>{d.nama}</td>
                <td>{d.jenis}</td>
                <td>{d.oleh || "-"}</td>
                <td>{d.tanggal}</td>
                <td>
                  <a href={d.link} target="_blank" rel="noreferrer">Buka</a>
                  <button type="button" className="ar-hapus" onClick={() => hapus(d)}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}