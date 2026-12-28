import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Database, GraduationCap, BookOpen, Mic, FlaskConical, ArrowLeft } from "lucide-react";
import Sidebar from "../Sidebar.jsx";
import Header from "../Header.jsx";
import PermintaanData from "./PermintaanData.jsx";
import Magang from "./Magang.jsx";
import BimbinganTA from "./BimbinganTA.jsx";
import Narasumber from "./Narasumber.jsx";
import Laboratorium from "./Laboratorium.jsx";
import "./TambahData.css";

const MENU = [
  { judul: "Permintaan Data", info: "Permohonan data air tanah", Ikon: Database, warna: "#2c62a3", Form: PermintaanData },
  { judul: "Kerja Praktek/Magang", info: "Pendaftaran magang mahasiswa", Ikon: GraduationCap, warna: "#1f8059", Form: Magang },
  { judul: "Bimbingan Teknis Tugas Akhir", info: "Bimbingan untuk tugas akhir", Ikon: BookOpen, warna: "#6347ad", Form: BimbinganTA },
  { judul: "Narasumber", info: "Permintaan narasumber", Ikon: Mic, warna: "#a8660c", Form: Narasumber },
  { judul: "Permintaan Laboratorium", info: "Permohonan layanan laboratorium", Ikon: FlaskConical, warna: "#b0413e", Form: Laboratorium },
];

function GambarGedung() {
  return (
    <svg className="tambah-sapaan-gambar" viewBox="0 0 260 90" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <path d="M0 90 L60 32 L95 62 L135 22 L210 90 Z" fill="#c3d9f5" />
      <rect x="102" y="28" width="142" height="62" fill="#f4f8fd" />
      <path d="M96 28 L173 5 L250 28 L250 33 L173 11 L96 33 Z" fill="#6b85a8" />
      {[36, 52, 68].map((y) =>
        [112, 128, 144, 160, 176, 192, 208, 224].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="9" height="9" fill="#5f86b5" />
        ))
      )}
      <g fill="#5f9e77">
        <circle cx="96" cy="88" r="10" />
        <circle cx="110" cy="89" r="8" />
        <circle cx="238" cy="88" r="9" />
        <circle cx="251" cy="88" r="11" />
      </g>
    </svg>
  );
}

export default function TambahData({ onNavigate }) {
  const [pilihan, setPilihan] = useState(null);
  const Form = pilihan === null ? null : MENU[pilihan].Form;

  return (
    <div className="app-layout">
      <Sidebar activePage="tambah" onNavigate={onNavigate} />
      <main className="main-content">
        <Header />
        <div className="tambah-page">
          <AnimatePresence mode="wait">
            {Form ? (
              <motion.div
                key="halaman-form"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              >
                <motion.button
                  type="button"
                  className="tambah-kembali"
                  onClick={() => setPilihan(null)}
                  whileHover={{ x: -3 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <ArrowLeft size={16} />
                  Kembali ke pilihan
                </motion.button>
                <Form />
              </motion.div>
            ) : (
              <motion.div
                key="halaman-menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: "flex", flexDirection: "column", gap: "20px" }}
              >
                <motion.div
                  className="tambah-sapaan"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="tambah-sapaan-teks">
                    <h2>Selamat datang, Admin 👋</h2>
                    <p>Silakan pilih jenis pelayanan di bawah ini.</p>
                  </div>
                  <GambarGedung />
                </motion.div>

                <div className="tambah-grid">
                  {MENU.map(({ judul, info, Ikon, warna }, i) => (
                    <motion.button
                      type="button"
                      key={judul}
                      className="tambah-kartu"
                      style={{ "--warna": warna }}
                      onClick={() => setPilihan(i)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: i * 0.08, ease: "easeOut" }}
                      whileHover={{ y: -4, boxShadow: "0 10px 22px rgba(28, 55, 90, 0.14)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="tambah-ikon">
                        <Ikon size={24} />
                      </span>
                      <strong>{judul}</strong>
                      <small>{info}</small>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}