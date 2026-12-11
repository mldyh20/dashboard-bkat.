// Alamat server penyimpanan file lokal (jalankan dengan: npm run server)
export const FILE_SERVER_URL = "http://localhost:3001";

// Ubah path yang tersimpan di sheet ("uploads/Jenis/nama.pdf")
// menjadi link yang bisa dibuka di browser.
export function urlFile(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path; // sudah berupa link lengkap
  const bagian = String(path).split("/").map(encodeURIComponent).join("/");
  return `${FILE_SERVER_URL}/${bagian}`;
}