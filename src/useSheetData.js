// VERSI PERCOBAAN: membaca data dari localStorage, bukan dari spreadsheet
import { useEffect, useState } from "react";
import { KUNCI, bacaData } from "./components/TambahData/simpanData.js";

const SHEET_ID = "18j-Z8fC-kJ0XQm7Alb_oZ1MkwJVioITvrbBOcdzNUwA";
export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=0`;

const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const POLA = /^(\d{4})-(\d{2})-(\d{2})$/; // format input tanggal di form

// "2026-01-05" -> "05 Jan 2026"
const rapikanTanggal = (teks) => {
  const m = teks.match(POLA);
  return m ? `${m[3]} ${BULAN[Number(m[2]) - 1]} ${m[1]}` : teks;
};

function ubah(row, i) {
  const v = (kolom) => String(row[kolom] ?? "").trim();

  return {
    detail: Object.entries(row)
      .filter(([k, val]) => k !== "files" && String(val ?? "").trim() !== "")
      .map(([k, val]) => [k, String(val).trim().replace(POLA, "$3/$2/$1")]),
    no: String(i + 1),
        files: row.files || [],
    tanggal: rapikanTanggal(v("Tanggal Surat Masuk")),
    penanggungJawab: v("Penanggung Jawab"),
    nama: v("Nama Pemohon") || "(Tanpa nama)",
    instansi: v("Instansi 1"),
    instansi2: v("Instansi 2"),
    jenisInstansi: v("Jenis Instansi"),
    jenis: v("Jenis Pelayanan"),
    status: v("Status").toLowerCase() === "done" ? "Selesai" : "Proses",
    judul: "",
    tujuan: v("Keperluan"),
    tema: v("Tema"),
    dataDiminta: "",
    lokasi: "",
    tahun: "",
    tindakLanjut: "",
    keterangan: "",
  };
}

const ambil = () => bacaData().map(ubah);

export default function useSheetData() {
  const [data, setData] = useState(ambil);

  useEffect(() => {
    const segarkan = (e) => e.key === KUNCI && setData(ambil());
    window.addEventListener("storage", segarkan);
    return () => window.removeEventListener("storage", segarkan);
  }, []);

  return { data, loading: false, error: "" };
}