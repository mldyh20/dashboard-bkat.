import { createContext } from "react";

// akun : { email, nama, peran }
// peran: "super_admin" | "admin" | "katim" | "pic"
// badge: jumlah permintaan baru per menu, contoh { disposisi: 5, notifikasi: 3 }
// keluar: fungsi untuk logout
export const PeranContext = createContext({
  akun: null,
  peran: "super_admin",
  badge: {},
  keluar: null,
});
