import React from "react";
import FormDasar, { JENIS_INSTANSI, VIA, STATUS } from "./FormDasar.jsx";
import "./PermintaanData.css";

const KOLOM = [
  { nama: "Tanggal Surat Masuk", tipe: "date" },
  { nama: "Nama Pemohon" },
  { nama: "Instansi 1" },
  { nama: "Jenis Instansi", pilihan: JENIS_INSTANSI },
  { nama: "Menghubungi via", pilihan: VIA },
  { nama: "No. Telp/Email" },
  { nama: "Keperluan", tipe: "textarea" },
  { nama: "Jenis Pelayanan" },
  { nama: "Status", pilihan: STATUS },
];

export default function PermintaanData() {
  return (
    <FormDasar
      judul="Permintaan Data"
      className="form-permintaan"
      kolom={KOLOM}
      awal={{ "Jenis Pelayanan": "Permintaan Data" }}
    />
  );
}
