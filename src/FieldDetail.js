import { cocokJenis } from "./JenisLayanan.js";

// Daftar field yang ditampilkan di popup Kerja Praktik / Magang.
// "keys" = kemungkinan nama header di Google Sheet (huruf kecil, spasi -> "_").
// Kalau nama kolom di sheet kamu berbeda, tambahkan saja ke daftar keys.
export const FIELD_MAGANG = [
  { label: "Tanggal Surat Masuk", keys: ["tanggal_surat_masuk"] },
  { label: "Instansi", keys: ["instansi_1"] },
  { label: "Jurusan Kuliah", keys: ["jurusan", "jurusan_kuliah", "program_studi", "prodi", "jurusan_prodi"] },
  {
    label: "Waktu Mulai Magang",
    key: "mulai",
    keys: ["waktu_mulai", "waktu_mulai_magang", "tanggal_mulai", "tanggal_mulai_magang", "mulai", "mulai_magang"],
  },
  {
    label: "Waktu Selesai Magang",
    key: "selesai",
    keys: ["waktu_selesai", "waktu_selesai_magang", "tanggal_selesai", "tanggal_selesai_magang", "selesai", "selesai_magang"],
  },
  { label: "Durasi", key: "durasi", keys: ["durasi", "lama_magang", "durasi_magang"] },
  { label: "Tema", keys: ["tema", "tema_magang", "tema_kerja_praktik", "judul_penelitian"] },
];

// Pilih daftar field sesuai jenis pelayanan. undefined = tampilkan semua kolom.
export function fieldUntuk(jenis) {
  return cocokJenis(jenis, "Kerja Praktik / Magang") ? FIELD_MAGANG : undefined;
}
