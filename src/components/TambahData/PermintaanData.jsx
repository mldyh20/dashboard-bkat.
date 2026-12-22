import React from "react";
import FormDasar from "../FormDasar.jsx";
import { KOLOM_NADYNE, KOLOM_ADMIN, KOLOM_KATIM, KOLOM_STATUS, bagian } from "./kolomUmum.js";
import "./PermintaanData.css";

// Dipakai juga oleh Laboratorium.jsx (isi form sama)
export const KOLOM_PERMINTAAN = [
  ...KOLOM_NADYNE,
  ...KOLOM_ADMIN,
  ...KOLOM_KATIM,
  ...bagian("pic", [
    { nama: "Judul Penelitian" },
    {
      nama: "Tujuan Permintaan Data",
      pilihan: ["Tesis", "Skripsi", "Disertasi", "Kebijakan Daerah", "Penelitian dan Kajian Umum"],
    },
    {
      nama: "Tema",
      pilihan: [
        "Kuantitas Air Tanah",
        "Kualitas Air Tanah",
        "Penurunan Tanah",
        "Sosial Ekonomi",
        "Pemodelan Geologi",
        "Pemodelan Air Tanah",
      ],
    },
    {
      nama: "Data yang Diminta",
      manual: true,
      pilihan: [
        "MAT",
        "Parameter Fisika Air Tanah",
        "Parameter Kimia Air Tanah",
        "Well Logging",
        "SHO Batas CAT",
        "SHP Zona Konat",
        "Data Sumur Perizinan Air Tanah",
        "Data Sumur Pantau BKAT",
        "Data Cutting dan Core",
        "GPS Geodetik",
        "Hidrostratigrafi",
      ],
    },
    {
      nama: "Lokasi Permintaan Data",
      manual: true,
      pilihan: ["DKI Jakarta", "CAT Jakarta", "Kota dan Kabupaten Cirebon", "Kota Cimahi"],
    },
    { nama: "Informasi Tambahan", tipe: "textarea", opsional: true },
    { nama: "Link Dokumen", tipe: "url", opsional: true },
  ]),
  ...KOLOM_STATUS,
];

export default function PermintaanData() {
  return (
    <FormDasar
      judul="Permintaan Data"
      className="form-permintaan"
      kolom={KOLOM_PERMINTAAN}
      awal={{ "Jenis Pelayanan": "Permintaan Data" }}
    />
  );
}