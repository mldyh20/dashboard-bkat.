// Menyimpan data ke Google Sheet lewat Google Apps Script (lihat Code.gs)
import { URL_SCRIPT, KUNCI } from "../sheetConfig.js";
import { KEJADIAN_BERUBAH } from "../useSheetData.js";

const MAKS_FILE = 5 * 1024 * 1024; // total lampiran, dalam byte

const bacaFile = (file) =>
  new Promise((ok, gagal) => {
    const r = new FileReader();
    r.onload = () => ok({ nama: file.name, tipe: file.type, isi: r.result.split(",")[1] });
    r.onerror = () => gagal(new Error("File tidak bisa dibaca"));
    r.readAsDataURL(file);
  });

// Kirim satu perintah ke Apps Script
async function kirim(aksi, muatan) {
  if (!URL_SCRIPT) throw new Error("URL_SCRIPT belum diisi di sheetConfig.js");

  const res = await fetch(URL_SCRIPT, {
    method: "POST",
    body: JSON.stringify({ kunci: KUNCI, aksi, ...muatan }),
  });
  const hasil = await res.json();
  if (!hasil.ok) throw new Error(hasil.error || "Server menolak data");

  window.dispatchEvent(new Event(KEJADIAN_BERUBAH)); // tabel dibaca ulang
}

async function siapkanFile(files) {
  if (files.reduce((t, f) => t + f.size, 0) > MAKS_FILE) {
    throw new Error("Total file maksimal 5 MB");
  }
  return Promise.all(files.map(bacaFile));
}

// Tambah data baru
export default async function simpanData(data, files) {
  await kirim("tambah", { data, files: await siapkanFile(files) });
}

// Ubah data. fileLama = lampiran lama yang masih dipertahankan: [{ nama, url }]
export async function ubahData(id, data, fileBaru, fileLama) {
  const isi = { ...data, File: fileLama.map((f) => f.url).join("\n") };
  await kirim("ubah", { id, data: isi, files: await siapkanFile(fileBaru) });
}

export async function hapusData(id) {
  await kirim("hapus", { id });
}
