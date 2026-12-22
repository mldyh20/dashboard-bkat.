import React from "react";
import Header from "../components/Header.jsx";
import FormDasar from "../components/FormDasar.jsx";
import { KOLOM_NADYNE } from "../components/TambahData/kolomUmum.js";
import "./Halaman.css";

const JENIS = [
  "Permintaan Data",
  "Kerja Praktek/Magang",
  "Bimbingan Teknis Tugas Akhir",
  "Narasumber",
  "Permintaan Laboratorium",
];

// Jenis Pelayanan jadi dropdown, karena di sini belum terkunci ke satu form
const KOLOM = KOLOM_NADYNE.map((k) =>
  k.nama === "Jenis Pelayanan" ? { ...k, pilihan: JENIS } : k
);

export default function SimulasiNadyne() {
  return (
    <div className="hal">
      <Header />
      <p className="hal-info">
        Halaman uji coba untuk meniru kiriman dari Nadyne. Nanti diganti penerimaan otomatis dari Nadyne.
      </p>
      <FormDasar
        judul="Simulasi Kiriman dari Nadyne"
        className=""
        kolom={KOLOM}
        tambahan={{ Tahap: "menunggu_admin" }}
        labelFile="Surat Perintah (file, opsional, total maks. 5 MB)"
      />
    </div>
  );
}