import React from "react";
import FormDasar, { JENIS_INSTANSI, VIA, STATUS } from "./FormDasar.jsx";
import "./BimbinganTA.css";

const KOLOM = [
  { nama: "Tanggal Surat Masuk", tipe: "date" },
  { nama: "Nama Pemohon" },
  { nama: "Instansi 1" },
  { nama: "Instansi 2", opsional: true },
  { nama: "Jenis Instansi", pilihan: JENIS_INSTANSI },
  { nama: "Menghubungi via", pilihan: VIA },
  { nama: "No. Telp/Email" },
  { nama: "Keperluan", tipe: "textarea" },
  { nama: "Jenis Pelayanan" },
  { nama: "Status", pilihan: STATUS },
];

export default function BimbinganTA() {
  return (
    <FormDasar
      judul="Bimbingan Teknis Tugas Akhir"
      className="form-bimbingan"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Bimbingan Teknis Tugas Akhir" }}
    />
  );
}
