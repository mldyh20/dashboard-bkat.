// AKUN SEMENTARA untuk uji coba. Nanti diganti login dari backend (PostgreSQL).
// Ganti PIC di bawah dengan 6 PIC yang asli (nama dan email masing-masing).
export const AKUN = [
  { email: "superadmin@bkat.local", sandi: "super123", nama: "Super Admin", peran: "super_admin" },
  { email: "admin@bkat.local", sandi: "admin123", nama: "Admin", peran: "admin" },
  { email: "katim@bkat.local", sandi: "katim123", nama: "Katim", peran: "katim" },
  { email: "aul@bkat.local", sandi: "pic123", nama: "Aul", peran: "pic" },
  { email: "pic2@bkat.local", sandi: "pic123", nama: "PIC 2", peran: "pic" },
];

export const DAFTAR_PIC = AKUN.filter((a) => a.peran === "pic");

export const NAMA_PERAN = {
  super_admin: "Super Admin",
  admin: "Admin",
  katim: "Katim",
  pic: "PIC",
};

// Halaman pertama setelah login
export const HALAMAN_AWAL = {
  super_admin: "dashboard",
  admin: "admin",
  katim: "katim",
  pic: "pic",
};