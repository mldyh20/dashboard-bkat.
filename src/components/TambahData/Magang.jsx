import React from "react";
import FormDasar from "../FormDasar.jsx";
import { TEMA, bagian, KOLOM_NADYNE, KOLOM_ADMIN, KOLOM_KATIM, KOLOM_STATUS } from "./kolomUmum.js";
import "./Magang.css";

// Isian PIC (hanya tampil di halaman PIC)
export const KOLOM_PIC_MAGANG = bagian("pic", [
  { nama: "Tema", pilihan: TEMA, manual: true },
  { nama: "Deskripsi Magang", tipe: "textarea" },
]);

const KOLOM = [
  ...KOLOM_NADYNE,
  ...KOLOM_ADMIN,
  ...bagian("admin", [
    { nama: "Waktu Mulai Magang", tipe: "date" },
    { nama: "Waktu Selesai Magang", tipe: "date" },
    {
      nama: "Durasi",
      otomatis: (n) => {
        const hari = (new Date(n["Waktu Selesai Magang"]) - new Date(n["Waktu Mulai Magang"])) / 86400000 + 1;
        return hari > 0 ? `${hari} hari` : "";
      },
    },
  ]),
  ...KOLOM_KATIM, 
  ...KOLOM_PIC_MAGANG,
  ...KOLOM_STATUS,
];

export default function Magang() {
  return (
    <FormDasar
      judul="Kerja Praktek/Magang"
      className="form-magang"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Kerja Praktek/Magang" }}
      labelFile="Dokumen Pendukung (opsional, total maks. 5 MB)"
    />
  );
}