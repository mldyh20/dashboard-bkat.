import React, { createContext, useContext, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import simpanData, { ubahData } from "./simpanData.js";
import "./FormDasar.css";

/* =========================================
   PILIHAN DROPDOWN
========================================= */
export const JENIS_INSTANSI = ["Perguruan Tinggi", "Pemerintah", "Swasta", "Perorangan", "Lainnya"];

export const VIA = ["Email", "WhatsApp", "Surat", "Datang Langsung"];

export const STATUS = [
  "Penyiapan Data",
  "Proses Balas Naskah",
  "Menunggu Penandatanganan Surat Pernyataan",
  "Done",
  "Sedang Berlangsung",
  "Upcoming",
];

const JUDUL_BAGIAN = {
  nadyne: "Data dari Nadyne",
  admin: "Dilengkapi Admin",
  katim: "Penugasan Katim",
  pic: "Detail Pelayanan (PIC)",
};

// Diisi saat form dipakai untuk mengedit data lama
export const EditContext = createContext(null);

// Tanggal dari sheet ("05/12/2026" atau "05/12/26") menjadi "2026-12-05" untuk kolom tanggal
function keInputTanggal(teks) {
  const m = String(teks || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return String(teks || "");
  const tahun = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${tahun}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

/* =========================================
   ANIMASI (Motion)
========================================= */
const munculForm = {
  sembunyi: { opacity: 0, y: 24 },
  tampil: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, staggerChildren: 0.05 },
  },
};

const munculKolom = {
  sembunyi: { opacity: 0, y: 16 },
  tampil: { opacity: 1, y: 0 },
};

/* =========================================
   SATU KOLOM ISIAN
   kolom: { nama, label, tipe, pilihan, manual, opsional, otomatis }
   manual: true -> ada pilihan "Tambahkan sendiri" di dropdown
========================================= */
function KolomInput({ kolom, nilai, onUbah, terkunci }) {
  const { nama, label, tipe = "text", pilihan, opsional, otomatis, manual } = kolom;
  const [mengetik, setMengetik] = useState(false);

  const isi = otomatis ? otomatis(nilai) : nilai[nama] ?? "";
  const props = {
    value: isi,
    required: !opsional,
    onChange: (e) => onUbah(nama, e.target.value),
  };

  const bisaManual = !!pilihan && (manual || pilihan.includes("Lainnya"));
  const tampilKetik = bisaManual && (mengetik || (isi !== "" && !pilihan.includes(isi)));

  const pilih = (e) => {
    const lainnya = e.target.value === "__lain";
    setMengetik(lainnya);
    onUbah(nama, lainnya ? "" : e.target.value);
  };

  const buatInput = () => {
    // kosongkan lalu klik di luar untuk kembali ke daftar
    if (tampilKetik) {
      return (
        <input
          type="text"
          {...props}
          autoFocus={mengetik}
          placeholder={`Tulis ${label || nama}`}
          onFocus={() => setMengetik(true)}
          onBlur={() => !isi.trim() && setMengetik(false)}
        />
      );
    }

    if (pilihan) {
      return (
        <select {...props} onChange={bisaManual ? pilih : props.onChange}>
          <option value="">Pilih...</option>
          {pilihan
            .filter((p) => p !== "Lainnya")
            .map((p) => (
              <option key={p}>{p}</option>
            ))}
          {bisaManual && <option value="__lain">Tambahkan sendiri...</option>}
        </select>
      );
    }

    if (tipe === "textarea") {
      return <textarea rows="3" {...props} />;
    }

    return (
      <input
        type={tipe}
        {...props}
        readOnly={terkunci || !!otomatis}
        min={nama === "Waktu Selesai Magang" ? nilai["Waktu Mulai Magang"] : undefined}
      />
    );
  };

  return (
    <motion.label variants={munculKolom} className={tipe === "textarea" ? "penuh" : ""}>
      {label || nama}
      {opsional ? " (opsional)" : " *"}
      {buatInput()}
    </motion.label>
  );
}

/* =========================================
   FORM UTAMA
   bagian (opsional): hanya tampilkan kolom bagian tertentu,
   misalnya bagian={["pic"]} untuk halaman PIC
========================================= */
export default function FormDasar({
  judul,
  className,
  kolom,
  awal = {},
  bagian,
  tambahan,
  labelFile = "Tambahkan File (opsional, total maks. 5 MB)",
}) {
  const edit = useContext(EditContext);
  const bagianAktif = bagian || edit?.bagian;
  const tambahanAktif = tambahan || edit?.tambahan;

  const [nilai, setNilai] = useState(() => {
    if (!edit) return awal;
    const isian = {};
    kolom.forEach((k) => {
      const lama = edit.data[k.nama];
      if (lama != null) isian[k.nama] = k.tipe === "date" ? keInputTanggal(lama) : lama;
    });
    return { ...awal, ...isian };
  });
  const [fileLama, setFileLama] = useState(edit?.files || []);
  const [fileBaru, setFileBaru] = useState([]);
  const [pesan, setPesan] = useState("");
  const [kirim, setKirim] = useState(false);
  const [versi, setVersi] = useState(0);

  // saat tambah data baru, bagian Katim dan PIC disembunyikan
  const tampil = bagianAktif
    ? kolom.filter((k) => bagianAktif.includes(k.bagian))
      : kolom.filter((k) => edit || !["nadyne", "katim", "pic"].includes(k.bagian));

  const ubah = (nama, isi) => setNilai((lama) => ({ ...lama, [nama]: isi }));

  const submit = async (e) => {
    e.preventDefault();

    let data = { ...nilai };
    kolom.forEach((k) => {
      if (k.otomatis) data[k.nama] = k.otomatis(nilai);
    });

    // saat mengedit per bagian, hanya kolom bagian itu yang dikirim
    if (edit && bagianAktif) {
      const boleh = new Set(tampil.map((k) => k.nama));
      data = Object.fromEntries(Object.entries(data).filter(([nama]) => boleh.has(nama)));
    }

    // isian ekstra, misalnya perpindahan Tahap
    if (tambahanAktif) {
      Object.assign(data, typeof tambahanAktif === "function" ? tambahanAktif(data) : tambahanAktif);
    }

    setKirim(true);
    setPesan("");

    try {
      if (edit) {
        await ubahData(edit.id, data, fileBaru, fileLama);
        edit.onSelesai();
        return;
      }

      await simpanData(data, fileBaru);
      setNilai(awal);
      setFileBaru([]);
      setVersi((v) => v + 1);
      setPesan("Data tersimpan.");
    } catch (err) {
      setPesan(`Gagal menyimpan: ${err.message}`);
    } finally {
      setKirim(false);
    }
  };

  const buangFile = (nomor) => setFileLama(fileLama.filter((_, i) => i !== nomor));

  let tulisanTombol = edit ? "Simpan Perubahan" : "Simpan Data";
  if (kirim) tulisanTombol = "Menyimpan...";

  return (
    <MotionConfig reducedMotion="user">
      <motion.form
        className={`form-data ${className}`}
        onSubmit={submit}
        variants={munculForm}
        initial="sembunyi"
        animate="tampil"
      >
        <h2>{judul}</h2>

        <div className="form-grid">
          {tampil.map((k, i) => (
            <React.Fragment key={`${k.nama}-${versi}`}>
              {k.bagian && k.bagian !== tampil[i - 1]?.bagian && (
                <h3 className="penuh bagian-judul">{JUDUL_BAGIAN[k.bagian]}</h3>
              )}
              <KolomInput
                kolom={k}
                nilai={nilai}
                onUbah={ubah}
                terkunci={k.nama in awal}
              />
            </React.Fragment>
          ))}

          {fileLama.length > 0 && (
            <div className="penuh">
              {fileLama.map((f, i) => (
                <p key={i}>
                  {f.nama}{" "}
                  <button type="button" onClick={() => buangFile(i)}>
                    Buang
                  </button>
                </p>
              ))}
            </div>
          )}

          <motion.label variants={munculKolom} className="penuh">
            {labelFile}
            <input
              key={versi}
              type="file"
              multiple
              onChange={(e) => setFileBaru([...e.target.files])}
            />
          </motion.label>
        </div>

        <motion.button
          type="submit"
          disabled={kirim}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {tulisanTombol}
        </motion.button>
        {pesan && (
          <motion.p role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            {pesan}
          </motion.p>
        )}
      </motion.form>
    </MotionConfig>
  );
}