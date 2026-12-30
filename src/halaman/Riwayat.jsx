import React from "react";
import { usePermintaan } from "../penyimpananLokal.js";
import "./Riwayat.css";

const samaNama = (a, b) =>
  String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

// "2026-12-30T03:00:00.000Z" -> "30/12/2026"
const tanggal = (iso) => (iso ? new Date(iso).toLocaleDateString("id-ID") : "-");

// Isi riwayat tiap peran
const ATURAN = {
  // Admin: permintaan yang sudah diteruskan ke Katim
  admin: {
    keterangan: "Permintaan yang sudah diteruskan ke Katim.",
    saring: (p) => p.status !== "Permintaan Masuk",
  },
  // Katim: permintaan yang sudah ditugaskan ke PIC
  katim: {
    keterangan: "Permintaan yang sudah ditugaskan ke PIC.",
    saring: (p) => Boolean(p.pic),
  },
  // PIC: tugas sendiri yang sudah dikerjakan
  pic: {
    keterangan: "Tugas yang sudah kamu kerjakan.",
    saring: (p, akun) =>
      samaNama(p.pic, akun.nama) && p.status !== "Ditugaskan" && p.status !== "Perlu Perbaikan",
  },
};

export default function Riwayat({ akun }) {
  const permintaan = usePermintaan();
  const aturan = ATURAN[akun.peran] || ATURAN.admin; // super_admin ikut admin
  const daftar = permintaan.filter((p) => aturan.saring(p, akun));
  const adaPic = akun.peran !== "pic";

  return (
    <div className="rw">
      <h1>Riwayat Aktivitas</h1>
      <p className="rw-sub">{aturan.keterangan}</p>

      <div className="rw-kartu">
        <table className="rw-tabel">
          <thead>
            <tr>
              <th>No. Surat</th>
              <th>Pemohon</th>
              <th>Layanan</th>
              {adaPic && <th>PIC</th>}
              <th>Tanggal Masuk</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {daftar.length === 0 && (
              <tr>
                <td colSpan={adaPic ? 6 : 5} className="rw-kosong">Belum ada riwayat.</td>
              </tr>
            )}
            {daftar.map((p) => (
              <tr key={p.id}>
                <td>{p.noSurat || "-"}</td>
                <td>{p.nama || "-"}</td>
                <td>{p.jenisPelayanan || p.jenis || "-"}</td>
                {adaPic && <td>{p.pic || "-"}</td>}
                <td>{tanggal(p.dikirimPada)}</td>
                <td><span className="rw-status">{p.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}