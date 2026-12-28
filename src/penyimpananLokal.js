import { useEffect, useState } from "react";

// ======================================================================
// PENYIMPANAN LOKAL UNTUK PERCOBAAN (tanpa backend)
// Data disimpan di localStorage browser. Hanya terlihat di browser dan
// komputer yang sama. Nanti, fungsi di file ini diganti dengan panggilan
// ke Apps Script/sheet, tanpa perlu mengubah halaman yang memakainya.
// ======================================================================

const KUNCI = "bkat-permintaan-lokal";
const KEJADIAN = "bkat-permintaan-berubah";

export function bacaPermintaan() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch {
    return [];
  }
}

function simpan(daftar) {
  localStorage.setItem(KUNCI, JSON.stringify(daftar));
  window.dispatchEvent(new Event(KEJADIAN)); // memberi tahu tab yang sama
}

// Dipanggil saat Nadyne mengirim data awal: masuk ke daftar Admin
export function terimaDariNadyne(data) {
  const baru = {
    id: "LOKAL-" + Date.now(),
    status: "Permintaan Masuk",
    dikirimPada: new Date().toISOString(),
    ...data,
  };
  simpan([baru, ...bacaPermintaan()]);
  return baru;
}

// Dipanggil Admin saat menekan Simpan: permintaan masuk ke daftar Katim
export function kirimKeKatim(data) {
  const baru = {
    id: "LOKAL-" + Date.now(),
    status: "Menunggu Disposisi",
    dikirimPada: new Date().toISOString(),
    ...data,
  };
  simpan([baru, ...bacaPermintaan()]);
  return baru;
}

// Dipakai Katim (menunjuk PIC) dan PIC (mengubah status), misalnya:
// ubahPermintaan(id, { status: "Ditugaskan", pic: "Nama PIC" })
export function ubahPermintaan(id, perubahan) {
  simpan(bacaPermintaan().map((p) => (p.id === id ? { ...p, ...perubahan } : p)));
}

// Untuk mengulang percobaan dari awal
export function hapusSemuaPercobaan() {
  localStorage.removeItem(KUNCI);
  window.dispatchEvent(new Event(KEJADIAN));
}

// Hook: daftar permintaan yang otomatis diperbarui, termasuk saat tab lain mengubahnya
export function usePermintaan() {
  const [daftar, setDaftar] = useState(bacaPermintaan);

  useEffect(() => {
    const segarkan = () => setDaftar(bacaPermintaan());
    window.addEventListener("storage", segarkan); // perubahan dari tab lain
    window.addEventListener(KEJADIAN, segarkan); // perubahan dari tab ini
    return () => {
      window.removeEventListener("storage", segarkan);
      window.removeEventListener(KEJADIAN, segarkan);
    };
  }, []);

  return daftar;
}