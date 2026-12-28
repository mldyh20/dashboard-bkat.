import React, { useRef, useState } from "react";
import "./KatimPage.css";
import { usePermintaan, ubahPermintaan } from "../penyimpananLokal.js";

/* ======================================================================
   IKON DAN ILUSTRASI
   ====================================================================== */
/* Ikon SVG sederhana (tanpa library tambahan). Pakai: <Ikon nama="bell" size={20} /> */
const GARIS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const BENTUK = {
  clipboard: (
    <>
      <rect x="4" y="4" width="16" height="18" rx="2" fill="currentColor" />
      <rect x="8" y="2" width="8" height="5" rx="1.5" fill="currentColor" stroke="#fff" />
      <path d="M8 11h8M8 14.5h8M8 18h5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  users: (
    <g fill="currentColor">
      <circle cx="12" cy="7" r="3.5" />
      <circle cx="4.5" cy="9.5" r="2.5" />
      <circle cx="19.5" cy="9.5" r="2.5" />
      <path d="M6 20v-3c0-6 12-6 12 0v3ZM0 19v-2c0-3 3-4.5 5.5-3.5Q4 15.5 4 19ZM24 19v-2c0-3-3-4.5-5.5-3.5Q20 15.5 20 19Z" />
    </g>
  ),
  shield: (
    <>
      <path d="M12 2 3 5v7c0 5 4 8.5 9 10 5-1.5 9-5 9-10V5Z" fill="currentColor" />
      <path d="m8 12 3 3 5-6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  user: (
    <g fill="currentColor">
      <circle cx="12" cy="7" r="5" />
      <path d="M2 22c0-12 20-12 20 0Z" />
    </g>
  ),
  bell: <path {...GARIS} d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4l2-2ZM10 21h4" />,
};

function Ikon({ nama, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {BENTUK[nama]}
    </svg>
  );
}

/* Ilustrasi gedung untuk banner. Bisa diganti foto asli lewat prop `fotoGedung`. */
const KOLOM_JENDELA = [145, 163, 181, 199, 217, 239, 257, 275];
const BARIS_JENDELA = [46, 62, 78];
const POHON = [120, 135, 290, 305, 318];

function Gedung() {
  return (
    <svg className="kt-banner-gambar" viewBox="0 0 320 100" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <path d="M0 100 70 45l35 25 55-50 50 40 40-30 70 55v15Z" fill="#b9d3ee" opacity=".7" />
      <path d="M135 34 232 14l62 24v62H135Z" fill="#f4f8fd" />
      <path d="M131 34 232 11l66 26-2 6-64-23-99 21Z" fill="#6d86a8" />
      {BARIS_JENDELA.map((y) =>
        KOLOM_JENDELA.map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="9" fill="#5f86b5" />
        ))
      )}
      {POHON.map((x) => (
        <circle key={x} cx={x} cy="94" r="12" fill="#5f9a74" />
      ))}
    </svg>
  );
}

/* ======================================================================
   PENGATURAN
   Nama PIC harus sama persis dengan kolom "nama" akun PIC di akunUji.js,
   supaya tugas yang dikirim sampai ke akun PIC yang benar.
   ====================================================================== */
const DAFTAR_PIC = ["PIC 1", "PIC 2", "PIC 3", "PIC 4", "PIC 5", "PIC 6"];

const STATUS = {
  menunggu: "Menunggu Disposisi",
  ditugaskan: "Ditugaskan",
  review: "Menunggu Review",
};

// Aksi bawaan tombol "Kirim Penugasan"
function kirimBawaan({ id, pic, catatan }) {
  ubahPermintaan(id, { status: STATUS.ditugaskan, pic, catatan });
}

/* ======================================================================
   DATA: membaca kiriman Admin dari penyimpanan lokal
   ====================================================================== */
function useDataKatim() {
  const semua = usePermintaan();
  const hitung = (status) => semua.filter((p) => p.status === status).length;
  const menunggu = semua.filter((p) => p.status === STATUS.menunggu);

  const permintaan = menunggu.map((p) => ({
    id: p.id,
    noSurat: p.noSurat || "-",
    pemohon: p.instansi || p.nama || "-",
    keperluan: p.keperluan || "-",
    tanggal: p.tanggal || "-",
  }));

  const statistik = [
    { label: "Menunggu Disposisi", nilai: menunggu.length, ikon: "clipboard", warna: "oranye" },
    { label: "Penugasan Aktif", nilai: hitung(STATUS.ditugaskan), ikon: "users", warna: "biru" },
    { label: "Menunggu Review", nilai: hitung(STATUS.review), ikon: "shield", warna: "ungu" },
  ];

  return { permintaan, statistik };
}

/* ======================================================================
   BAGIAN-BAGIAN TAMPILAN
   ====================================================================== */
function Banner({ fotoGedung }) {
  return (
    <section className="kt-banner">
      {fotoGedung ? <img className="kt-banner-gambar" src={fotoGedung} alt="" /> : <Gedung />}
      <div className="kt-banner-teks">
        <h3>Selamat datang, Katim 👋</h3>
        <p>Tentukan PIC dan validasi hasil pekerjaan.</p>
      </div>
    </section>
  );
}

function KartuStatistik({ data }) {
  return (
    <article className="kt-card kt-stat">
      <span className={`kt-stat-ikon ${data.warna}`}>
        <Ikon nama={data.ikon} size={24} />
      </span>
      <p>{data.label}</p>
      <strong>{data.nilai}</strong>
      {data.selisih != null && (
        <small><b>↑ {data.selisih}</b> dari kemarin</small>
      )}
    </article>
  );
}

function TabelPermintaan({ daftar, terpilih, onPilih }) {
  return (
    <section className="kt-card kt-panel">
      <div className="kt-panel-head">
        <h3>Permintaan Menunggu Disposisi</h3>
        <a href="#semua">Lihat Semua →</a>
      </div>

      <div className="kt-tabel-wrap">
        <table className="kt-tabel">
          <thead>
            <tr>
              <th>No. Surat</th>
              <th>Pemohon</th>
              <th>Keperluan</th>
              <th>Tanggal Masuk</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((p) => (
              <tr key={p.id || p.noSurat} className={terpilih?.id === p.id ? "dipilih" : ""}>
                <td>{p.noSurat}</td>
                <td>{p.pemohon}</td>
                <td>
                  <span className="kt-potong" title={p.keperluan}>{p.keperluan}</span>
                </td>
                <td>{p.tanggal}</td>
                <td>
                  <button type="button" className="kt-btn utama" onClick={() => onPilih(p)}>
                    Tentukan<br />PIC
                  </button>
                </td>
              </tr>
            ))}

            {daftar.length === 0 && (
              <tr>
                <td colSpan="5">Tidak ada permintaan yang menunggu.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FormPenugasan({
  daftarPic, pic, setPic, catatan, setCatatan,
  terpilih, pesan, selectRef, onBatal, onKirim,
}) {
  return (
    <form className="kt-card kt-panel kt-form" onSubmit={onKirim}>
      <h3>
        <span className="kt-form-ikon"><Ikon nama="user" size={18} /></span>
        Form Penugasan PIC
      </h3>

      <label htmlFor="kt-pic">Pilih PIC</label>
      <select id="kt-pic" ref={selectRef} value={pic} onChange={(e) => setPic(e.target.value)}>
        {daftarPic.map((nama) => (
          <option key={nama}>{nama}</option>
        ))}
      </select>

      <label htmlFor="kt-catatan">Catatan (opsional)</label>
      <textarea
        id="kt-catatan"
        rows="1"
        placeholder="Tambahkan catatan penugasan..."
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
      />

      <div className="kt-form-aksi">
        <span role="status">{pesan || (terpilih && `Surat: ${terpilih.noSurat}`)}</span>
        <button type="button" className="kt-btn garis" onClick={onBatal}>Batal</button>
        <button type="submit" className="kt-btn utama">Kirim Penugasan</button>
      </div>
    </form>
  );
}

/* ======================================================================
   HALAMAN KATIM
   Prop `permintaan` dan `statistik` opsional: kalau tidak diisi,
   datanya dibaca dari penyimpanan lokal.
   ====================================================================== */
export default function KatimPage({
  permintaan: permintaanProp,
  statistik: statistikProp,
  daftarPic = DAFTAR_PIC,
  fotoGedung,
  onKirim = kirimBawaan,
}) {
  const data = useDataKatim();
  const permintaan = permintaanProp || data.permintaan;
  const statistik = statistikProp || data.statistik;

  const [terpilih, setTerpilih] = useState(null);
  const [pic, setPic] = useState(daftarPic[0]);
  const [catatan, setCatatan] = useState("");
  const [pesan, setPesan] = useState("");
  const selectRef = useRef(null);

  function pilihPermintaan(item) {
    setTerpilih(item);
    setPesan("");
    selectRef.current?.focus();
  }

  function batal() {
    setTerpilih(null);
    setPic(daftarPic[0]);
    setCatatan("");
    setPesan("");
  }

  async function kirim(e) {
    e.preventDefault();

    if (!terpilih) {
      setPesan("Klik “Tentukan PIC” pada salah satu permintaan dulu.");
      return;
    }

    const { id, noSurat } = terpilih;
    try {
      await onKirim({ id, noSurat, pic, catatan });
      batal();
      setPesan(`Permintaan ${noSurat} ditugaskan ke ${pic}.`);
    } catch {
      setPesan("Penugasan gagal dikirim. Coba lagi.");
    }
  }

  return (
    <div className="kt-app">
      <div className="kt-main">
        <main className="kt-konten">
          <h1>Dashboard Pelayanan Informasi Air Tanah</h1>
          <p className="kt-subjudul">Balai Konservasi Air Tanah</p>

          <Banner fotoGedung={fotoGedung} />

          <section className="kt-stats">
            {statistik.map((s) => (
              <KartuStatistik key={s.label} data={s} />
            ))}
          </section>

          <TabelPermintaan daftar={permintaan} terpilih={terpilih} onPilih={pilihPermintaan} />

          <FormPenugasan
            daftarPic={daftarPic}
            pic={pic}
            setPic={setPic}
            catatan={catatan}
            setCatatan={setCatatan}
            terpilih={terpilih}
            pesan={pesan}
            selectRef={selectRef}
            onBatal={batal}
            onKirim={kirim}
          />
        </main>
      </div>
    </div>
  );
}