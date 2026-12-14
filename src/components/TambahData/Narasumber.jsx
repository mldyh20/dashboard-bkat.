import React from "react";
import FormDasar, { JENIS_INSTANSI, VIA, STATUS } from "./FormDasar.jsx";
import "./Narasumber.css";

const KOLOM = [
  { nama: "Tanggal Surat Masuk", tipe: "date" },
  { nama: "Nama Pemohon" },
  { nama: "Instansi 1" },
  { nama: "Instansi 2", opsional: true },
  { nama: "Jenis Instansi", pilihan: JENIS_INSTANSI },
  { nama: "Menghubungi via", pilihan: VIA },
  { nama: "Keperluan", tipe: "textarea" },
  { nama: "Jenis Pelayanan" },
  { nama: "Penanggung Jawab" },
  { nama: "Status", pilihan: STATUS },
];

export default function Narasumber() {
  return (
    <FormDasar
      judul="Narasumber"
      className="form-narasumber"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Narasumber" }}
    />
  );
}
