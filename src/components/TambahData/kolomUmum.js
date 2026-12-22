import { STATUS } from "../FormDasar.jsx";

export const JENIS_PEMOHON = [
  "Akademisi",
  "Kementerian/Lembaga",
  "Swasta",
  "Pemerintahan Daerah",
  "Organisasi Keprofesian",
];

export const TEMA = [
  "Kuantitas Air Tanah",
  "Kualitas Air Tanah",
  "Penurunan Tanah",
  "Sosial Ekonomi",
  "Geologi",
];

// Menandai kolom milik bagian mana: "nadyne" | "admin" | "katim" | "pic"
export const bagian = (nama, daftar) => daftar.map((k) => ({ ...k, bagian: nama }));

// Dikirim dari Nadyne
export const KOLOM_NADYNE = bagian("nadyne", [
  { nama: "Tanggal Surat Masuk", label: "Tanggal Surat", tipe: "date" },
  { nama: "No Surat" },
  { nama: "Jenis Pelayanan" }, // terkunci dari form masing-masing
  { nama: "Nama Pemohon" },
  { nama: "Jenis Pemohon", pilihan: JENIS_PEMOHON, manual: true },
  { nama: "Perihal", tipe: "textarea" },
  { nama: "Surat Perintah", tipe: "url" },
]);

// Dilengkapi Admin
export const KOLOM_ADMIN = bagian("admin", [
  { nama: "Instansi 1", label: "Instansi" },
  { nama: "Instansi 2", label: "Sub Instansi", opsional: true },
  { nama: "No Telp", tipe: "tel" },
  { nama: "Email", tipe: "email" },
]);

// Ditentukan Katim
export const KOLOM_KATIM = bagian("katim", [
  { nama: "Penanggung Jawab", opsional: true },
]);

// Diisi PIC
export const KOLOM_STATUS = bagian("pic", [
  { nama: "Status", pilihan: STATUS },
]);