import React from "react";
import FormDasar from "../FormDasar.jsx";
import { TEMA, bagian, KOLOM_NADYNE, KOLOM_ADMIN, KOLOM_KATIM, KOLOM_STATUS } from "./kolomUmum.js";
import "./Narasumber.css";

// Isian PIC (hanya tampil di halaman PIC)
export const KOLOM_PIC_NARASUMBER = bagian("pic", [
  { nama: "Tema", pilihan: TEMA, manual: true },
  { nama: "Catatan Diskusi", tipe: "textarea" },
  { nama: "Teks Pendukung", tipe: "textarea", opsional: true },
]);

const KOLOM = [
  ...KOLOM_NADYNE,
  ...KOLOM_ADMIN,
  ...KOLOM_KATIM,
  ...KOLOM_PIC_NARASUMBER,
  ...KOLOM_STATUS,
];

export default function Narasumber() {
  return (
    <FormDasar
      judul="Narasumber"
      className="form-narasumber"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Narasumber" }}
      labelFile="Dokumen Pendukung (opsional, total maks. 5 MB)"
    />
  );
}