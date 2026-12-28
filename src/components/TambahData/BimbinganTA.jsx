import React from "react";
import FormDasar from "../FormDasar.jsx";
import { TEMA, bagian, KOLOM_NADYNE, KOLOM_ADMIN, KOLOM_KATIM, KOLOM_STATUS } from "./kolomUmum.js";

// Isian PIC (hanya tampil di halaman PIC)
export const KOLOM_PIC_BIMBINGAN = bagian("pic", [
  { nama: "Tema", pilihan: TEMA, manual: true },
  { nama: "Judul Tugas Akhir" },
  { nama: "Jenis Tugas Akhir", pilihan: ["Skripsi", "Disertasi"] },
  { nama: "Link Data", tipe: "url", opsional: true },
  { nama: "Link Upload Tugas Akhir", tipe: "url", opsional: true },
]);

const KOLOM = [
  ...KOLOM_NADYNE,
  ...KOLOM_ADMIN,
  ...KOLOM_KATIM,
  ...KOLOM_PIC_BIMBINGAN,
  ...KOLOM_STATUS,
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