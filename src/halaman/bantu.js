// Semua kolom satu baris sheet dengan nama kolom aslinya
export const rinci = (item) => Object.fromEntries(item.detail);

export const tahapDari = (item) => rinci(item)["Tahap"] || "";

export const TAHAP = {
  menunggu_admin: "Menunggu Admin",
  menunggu_katim: "Menunggu Katim",
  ditugaskan: "Ditugaskan ke PIC",
  selesai: "Selesai",
};