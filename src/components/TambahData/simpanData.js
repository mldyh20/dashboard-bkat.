// Penyimpanan SEMENTARA di localStorage, untuk percobaan sebelum ada database
export const KUNCI = "data_pelayanan";
const MAKS_FILE = 2 * 1024 * 1024; // localStorage hanya muat sekitar 5 MB

export const bacaData = () => {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch {
    return [];
  }
};

const bacaFile = (file) =>
  new Promise((ok, gagal) => {
    const r = new FileReader();
    r.onload = () => ok({ nama: file.name, isi: r.result });
    r.onerror = () => gagal(new Error("File tidak bisa dibaca"));
    r.readAsDataURL(file);
  });

export default async function simpanData(data, files) {
  if (files.reduce((t, f) => t + f.size, 0) > MAKS_FILE)
    throw new Error("Untuk percobaan, total file maksimal 2 MB");

  const baru = { ...data, ID_Internal: String(Date.now()), files: await Promise.all(files.map(bacaFile)) };
  try {
    localStorage.setItem(KUNCI, JSON.stringify([...bacaData(), baru]));
  } catch {
    throw new Error("Penyimpanan browser penuh");
  }
}

const tulis = (semua) => {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(semua));
  } catch {
    throw new Error("Penyimpanan browser penuh");
  }
  // supaya tabel di tab ini langsung diperbarui
  window.dispatchEvent(new StorageEvent("storage", { key: KUNCI }));
};

// nomor = urutan data, dimulai dari 1
export async function ubahData(nomor, data, filesBaru, filesLama) {
  const semua = bacaData();
  const i = Number(nomor) - 1;
  if (!semua[i]) throw new Error("Data tidak ditemukan");

  const ukuran =
    filesBaru.reduce((t, f) => t + f.size, 0) +
    filesLama.reduce((t, f) => t + f.isi.length * 0.75, 0);
  if (ukuran > MAKS_FILE) throw new Error("Untuk percobaan, total file maksimal 2 MB");

  semua[i] = { ...data, files: [...filesLama, ...(await Promise.all(filesBaru.map(bacaFile)))] };
  tulis(semua);
}

export function hapusData(nomor) {
  const semua = bacaData();
  const i = Number(nomor) - 1;
  if (!semua[i]) {
    alert("Data tidak ditemukan. Cek useSheetData.js.");
    return;
  }
  semua.splice(i, 1);
  tulis(semua);
}
