import React, { useRef, useState } from "react";
import "./KatimPage.css";

/* ---------- Data contoh (ganti dengan data asli) ---------- */
const PERMINTAAN_CONTOH = [
  { noSurat: "123/BKAT/2025", pemohon: "Univ. Indonesia", keperluan: "Data Sumur Pantau", tanggal: "21/04/2025" },
  { noSurat: "124/BKAT/2025", pemohon: "Pemkot Depok", keperluan: "Informasi Cekungan Air Tanah", tanggal: "21/04/2025" },
];

const DAFTAR_PIC = ["Ahmad Pratama", "Aul", "PIC 3", "PIC 4", "PIC 5", "PIC 6"];

const STATISTIK_CONTOH = [
  { label: "Menunggu Disposisi", nilai: 5, selisih: 1, ikon: "clipboard", warna: "oranye" },
  { label: "Penugasan Aktif", nilai: 7, selisih: 1, ikon: "users", warna: "biru" },
  { label: "Menunggu Review", nilai: 2, selisih: 1, ikon: "shield", warna: "ungu" },
];

const MENU = [
  { label: "Dashboard", ikon: "home" },
  { label: "Disposisi", ikon: "arrow" },
  { label: "Monitoring", ikon: "chart" },
  { label: "Notifikasi", ikon: "bell", badge: true },
  { label: "Riwayat Aktivitas", ikon: "history" },
];

/* ---------- Ikon SVG (tanpa library tambahan) ---------- */
function Ikon({ nama, size = 20 }) {
  const garis = {
    fill: "none", stroke: "currentColor", strokeWidth: 2,
    strokeLinecap: "round", strokeLinejoin: "round",
  };
  const isi = {
    home: <path {...garis} d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" />,
    arrow: (
      <>
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path d="M7 12h10M13 8l4 4-4 4" fill="none" stroke="#0b63c9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    chart: <path {...garis} d="M4 4v16h17M7 15l4-5 3 3 5-7" />,
    bell: <path {...garis} d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4l2-2ZM10 21h4" />,
    history: <path {...garis} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v6M12 17h.01" />,
    menu: <path {...garis} d="M4 6h16M4 12h16M4 18h16" />,
    chevron: <path {...garis} d="m6 9 6 6 6-6" />,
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
        <path d="M6 20v-3c0-6 12-6 12 0v3ZM0 19v-2c0-3 3-4.500 5.500-3.500Q4 15.500 4 19ZM24 19v-2c0-3-3-4.500-5.500-3.500Q20 15.500 20 19Z" />
      </g>
    ),
    shield: (
      <>
        <path d="M12 2 3 5v7c0 5 4 8.500 9 10 5-1.500 9-5 9-10V5Z" fill="currentColor" />
        <path d="m8 12 3 3 5-6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    user: (
      <g fill="currentColor">
        <circle cx="12" cy="7" r="5" />
        <path d="M2 22c0-12 20-12 20 0Z" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {isi[nama]}
    </svg>
  );
}

/* Ilustrasi gedung. Bisa diganti foto asli lewat prop `fotoGedung`. */
function Gedung() {
  return (
    <svg className="kt-banner-gambar" viewBox="0 0 320 100" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <path d="M0 100 70 45l35 25 55-50 50 40 40-30 70 55v15Z" fill="#b9d3ee" opacity=".7" />
      <path d="M135 34 232 14l62 24v62H135Z" fill="#f4f8fd" />
      <path d="M131 34 232 11l66 26-2 6-64-23-99 21Z" fill="#6d86a8" />
      {[46, 62, 78].map((y) =>
        [145, 163, 181, 199, 217, 239, 257, 275].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="9" fill="#5f86b5" />
        ))
      )}
      {[120, 135, 290, 305, 318].map((x) => (
        <circle key={x} cx={x} cy="94" r="12" fill="#5f9a74" />
      ))}
    </svg>
  );
}

export default function KatimPage({
  permintaan = PERMINTAAN_CONTOH,
  daftarPic = DAFTAR_PIC,
  statistik = STATISTIK_CONTOH,
  jumlahNotifikasi = 2,
  fotoGedung,
  denganLayout = false, // true = pakai sidebar & topbar bawaan halaman ini
  onKirim = (data) => console.log("Penugasan:", data),
}) {
  const [menuAktif, setMenuAktif] = useState("Disposisi");
  const [sidebarBuka, setSidebarBuka] = useState(true);
  const [terpilih, setTerpilih] = useState(null);
  const [pic, setPic] = useState(daftarPic[0]);
  const [catatan, setCatatan] = useState("");
  const [pesan, setPesan] = useState("");
  const selectRef = useRef(null);

  const pilihPermintaan = (item) => {
    setTerpilih(item);
    setPesan("");
    selectRef.current?.focus();
  };

  const batal = () => {
    setTerpilih(null);
    setPic(daftarPic[0]);
    setCatatan("");
    setPesan("");
  };

  const kirim = async (e) => {
    e.preventDefault();
    if (!terpilih) {
      setPesan("Klik “Tentukan PIC” pada salah satu permintaan dulu.");
      return;
    }
    try {
      await onKirim({ noSurat: terpilih.noSurat, pic, catatan });
      batal();
      setPesan(`Permintaan ${terpilih.noSurat} ditugaskan ke ${pic}.`);
    } catch {
      setPesan("Penugasan gagal dikirim. Coba lagi.");
    }
  };

  return (
    <div className="kt-app">
      {denganLayout && sidebarBuka && (
        <aside className="kt-sidebar">
          <div className="kt-logo">
            <svg width="54" height="66" viewBox="0 0 54 66" aria-hidden="true">
              <path d="M27 2C18 18 5 30 5 43a22 22 0 0 0 44 0C49 30 36 18 27 2Z" fill="#2f9bf0" />
              <path d="M11 44c8-8 18 8 32-4-1 26-31 27-32 4Z" fill="#fff" />
            </svg>
            <h2>BKAT</h2>
            <p>Balai Konservasi<br />Air Tanah</p>
          </div>

          <nav>
            {MENU.map((m) => (
              <button
                key={m.label}
                type="button"
                className={`kt-menu ${menuAktif === m.label ? "aktif" : ""}`}
                onClick={() => setMenuAktif(m.label)}
              >
                <Ikon nama={m.ikon} />
                <span>{m.label}</span>
                {m.badge && jumlahNotifikasi > 0 && <em className="kt-badge">{jumlahNotifikasi}</em>}
              </button>
            ))}
          </nav>

          <svg className="kt-gelombang" viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 40C50 0 90 80 200 30v80H0Z" fill="#1a6fd0" opacity=".45" />
            <path d="M0 70C60 30 120 100 200 60v50H0Z" fill="#2b86e0" opacity=".35" />
          </svg>
          <footer>Sistem Informasi<br />Pelayanan Air Tanah</footer>
        </aside>
      )}

      <div className="kt-main">
        {denganLayout && (
        <header className="kt-topbar">
          <button type="button" className="kt-ikon-btn" onClick={() => setSidebarBuka(!sidebarBuka)} aria-label="Buka/tutup menu">
            <Ikon nama="menu" size={26} />
          </button>
          <div className="kt-topbar-kanan">
            <button type="button" className="kt-ikon-btn kt-lonceng" aria-label="Notifikasi">
              <Ikon nama="bell" size={26} />
              {jumlahNotifikasi > 0 && <em className="kt-badge">{jumlahNotifikasi}</em>}
            </button>
            <span className="kt-avatar">K</span>
            <Ikon nama="chevron" size={18} />
          </div>
        </header>
        )}

        <main className="kt-konten">
          <h1>Dashboard Pelayanan Informasi Air Tanah</h1>
          <p className="kt-subjudul">Balai Konservasi Air Tanah</p>

          <section className="kt-banner">
            {fotoGedung ? <img className="kt-banner-gambar" src={fotoGedung} alt="" /> : <Gedung />}
            <div className="kt-banner-teks">
              <h3>Selamat datang, Katim 👋</h3>
              <p>Tentukan PIC dan validasi hasil pekerjaan.</p>
            </div>
          </section>

          <section className="kt-stats">
            {statistik.map((s) => (
              <article key={s.label} className="kt-card kt-stat">
                <span className={`kt-stat-ikon ${s.warna}`}>
                  <Ikon nama={s.ikon} size={24} />
                </span>
                <p>{s.label}</p>
                <strong>{s.nilai}</strong>
                <small><b>↑ {s.selisih}</b> dari kemarin</small>
              </article>
            ))}
          </section>

          <section className="kt-card kt-panel">
            <div className="kt-panel-head">
              <h3>Permintaan Menunggu Disposisi</h3>
              <a href="#semua">Lihat Semua →</a>
            </div>
            <div className="kt-tabel-wrap">
              <table className="kt-tabel">
                <thead>
                  <tr>
                    <th>No. Surat</th><th>Pemohon</th><th>Keperluan</th><th>Tanggal Masuk</th><th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {permintaan.map((p) => (
                    <tr key={p.noSurat} className={terpilih?.noSurat === p.noSurat ? "dipilih" : ""}>
                      <td>{p.noSurat}</td>
                      <td>{p.pemohon}</td>
                      <td><span className="kt-potong" title={p.keperluan}>{p.keperluan}</span></td>
                      <td>{p.tanggal}</td>
                      <td>
                        <button type="button" className="kt-btn utama" onClick={() => pilihPermintaan(p)}>
                          Tentukan<br />PIC
                        </button>
                      </td>
                    </tr>
                  ))}
                  {permintaan.length === 0 && (
                    <tr><td colSpan="5">Tidak ada permintaan yang menunggu.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <form className="kt-card kt-panel kt-form" onSubmit={kirim}>
            <h3><span className="kt-form-ikon"><Ikon nama="user" size={18} /></span>Form Penugasan PIC</h3>

            <label htmlFor="kt-pic">Pilih PIC</label>
            <select id="kt-pic" ref={selectRef} value={pic} onChange={(e) => setPic(e.target.value)}>
              {daftarPic.map((nama) => <option key={nama}>{nama}</option>)}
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
              <button type="button" className="kt-btn garis" onClick={batal}>Batal</button>
              <button type="submit" className="kt-btn utama">Kirim Penugasan</button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}