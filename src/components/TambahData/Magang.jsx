import React from "react";
import FormDasar, { STATUS } from "./FormDasar.jsx";
import "./Magang.css";

const KOLOM = [
  { nama: "Tanggal Surat Masuk", tipe: "date" },
  { nama: "Nama Pemohon" },
  { nama: "Instansi 1" },
  { nama: "Jurusan Kuliah" },
  { nama: "Waktu Mulai Magang", tipe: "date" },
  { nama: "Waktu Selesai Magang", tipe: "date" },
  {
    nama: "Durasi",
    otomatis: (n) => {
      const hari = (new Date(n["Waktu Selesai Magang"]) - new Date(n["Waktu Mulai Magang"])) / 86400000 + 1;
      return hari > 0 ? `${hari} hari` : "";
    },
  },
  { nama: "Tema" },
  { nama: "Status", pilihan: STATUS },
];

export default function Magang() {
  return (
    <FormDasar
      judul="Kerja Praktek/Magang"
      className="form-magang"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Kerja Praktek/Magang" }}
    />
  );
}