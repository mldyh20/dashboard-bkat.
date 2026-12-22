// ======================================================================
// AKUN PERCOBAAN: hanya untuk pengembangan.
// Kata sandi di sini terlihat oleh siapa pun yang membuka kode website,
// jadi JANGAN dipakai untuk sistem sungguhan. Nanti fungsi cekLogin()
// diganti dengan pengecekan ke server (Apps Script).
// ======================================================================

export const TAMPIL_AKUN_UJI = true; // false = sembunyikan kotak "Akun percobaan"

export const AKUN_UJI = [
  { username: "admin", password: "admin123", nama: "Admin BKAT", peran: "admin" },
  { username: "katim", password: "katim123", nama: "Ketua Tim", peran: "katim" },
  { username: "pic", password: "pic123", nama: "PIC Layanan", peran: "pic" },
];

// Mengembalikan data akun (tanpa password) kalau cocok, atau null kalau salah
export function cekLogin(username, password) {
  const u = String(username).trim().toLowerCase();
  const a = AKUN_UJI.find((x) => x.username === u && x.password === password);
  if (!a) return null;
  return { username: a.username, nama: a.nama, peran: a.peran };
}