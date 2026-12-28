import React, { useState } from "react";
import "./NotifikasiAdmin.css"; // gaya dasar (nf-)
import "./NotifikasiKatim.css";

// Data contoh: kiriman Nadyne yang sudah dilengkapi Admin.
// Nanti diganti dengan data asli dari sheet / backend.
const CONTOH = [
  {
    id: 1, tanggalSurat: "2026-12-21", noSurat: "123/BKAT/2026", jenisPelayanan: "Permintaan Data",
    namaPemohon: "Univ. Indonesia", jenisPemohon: "Universitas", perihal: "Permintaan data sumur pantau",
    suratPerintah: "SP-001", instansi: "Universitas Indonesia", subInstansi: "Fakultas Teknik",
    telp: "081234567890", email: "ui@example.ac.id",
  },
  {
    id: 2, tanggalSurat: "2026-12-21", noSurat: "124/BKAT/2026", jenisPelayanan: "Kerja Praktek/Magang",
    namaPemohon: "Budi", jenisPemohon: "Perorangan", perihal: "Permohonan magang", suratPerintah: "SP-002",
    instansi: "Politeknik Negeri Bandung", subInstansi: "", telp: "081200001111", email: "budi@example.com",
    mulai: "2027-01-05", selesai: "2027-03-05",
  },
];

const DAFTAR_PIC = ["PIC 1", "PIC 2", "PIC 3", "PIC 4", "PIC 5", "PIC 6"];

// Satu baris "label : nilai" (hanya tampil kalau nilainya ada)
function Baris({ label, nilai }) {
  if (!nilai) return null;
  return (
    <div className="nk-baris">
      <dt>{label}</dt>
      <dd>{nilai}</dd>
    </div>
  );
}

// Halaman notifikasi Katim: terusan Nadyne yang sudah diisi Admin
export default function NotifikasiKatim({
  data = CONTOH,
  daftarPic = DAFTAR_PIC,
  onKirim = (d) => console.log("Penugasan:", d),
}) {
  const [daftar, setDaftar] = useState(data);
  const [terpilih, setTerpilih] = useState(null);
  const [pic, setPic] = useState("");
  const [catatan, setCatatan] = useState("");
  const [pesan, setPesan] = useState("");

  const buka = (d) => {
    setTerpilih(d);
    setPic("");
    setCatatan("");
    setPesan("");
  };

  const kirim = async (e) => {
    e.preventDefault();
    try {
      await onKirim({ id: terpilih.id, noSurat: terpilih.noSurat, pic, catatan });
      setDaftar(daftar.filter((d) => d.id !== terpilih.id));
      setPesan(`Surat ${terpilih.noSurat} ditugaskan ke ${pic}.`);
      setTerpilih(null);
    } catch {
      setPesan("Gagal mengirim penugasan. Coba lagi.");
    }
  };

  return (
    <div className="nf">
      <h1>Notifikasi</h1>
      {pesan && <p className="nf-pesan">{pesan}</p>}

      {!terpilih ? (
        <div className="nf-daftar">
          {daftar.length === 0 && <p>Tidak ada notifikasi baru.</p>}
          {daftar.map((d) => (
            <button key={d.id} type="button" className="nf-item" onClick={() => buka(d)}>
              <strong>Menunggu penugasan PIC</strong>
              <span>
                {d.noSurat} · {d.namaPemohon} · {d.jenisPelayanan}
              </span>
              <span>Diteruskan dari Nadyne, sudah dilengkapi Admin</span>
            </button>
          ))}
        </div>
      ) : (
        <form className="nf-form" onSubmit={kirim}>
          <h3>Data dari Nadyne</h3>
          <dl className="nk-data">
            <Baris label="Tanggal Surat" nilai={terpilih.tanggalSurat} />
            <Baris label="No Surat" nilai={terpilih.noSurat} />
            <Baris label="Jenis Pelayanan" nilai={terpilih.jenisPelayanan} />
            <Baris label="Nama Pemohon" nilai={terpilih.namaPemohon} />
            <Baris label="Jenis Pemohon" nilai={terpilih.jenisPemohon} />
            <Baris label="Surat Perintah" nilai={terpilih.suratPerintah} />
            <Baris label="Perihal" nilai={terpilih.perihal} />
          </dl>

          <h3>Dilengkapi Admin</h3>
          <dl className="nk-data">
            <Baris label="Instansi" nilai={terpilih.instansi} />
            <Baris label="Sub Instansi" nilai={terpilih.subInstansi} />
            <Baris label="No Telp" nilai={terpilih.telp} />
            <Baris label="Email" nilai={terpilih.email} />
            <Baris label="Waktu Mulai Magang" nilai={terpilih.mulai} />
            <Baris label="Waktu Selesai Magang" nilai={terpilih.selesai} />
          </dl>

          <h3>Tentukan PIC</h3>
          <div className="nf-grid">
            <label>
              Pilih PIC *
              <select value={pic} onChange={(e) => setPic(e.target.value)} required>
                <option value="">Pilih...</option>
                {daftarPic.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              Catatan (opsional)
              <input
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Tambahkan catatan penugasan..."
              />
            </label>
          </div>

          <div className="nf-aksi">
            <button type="button" onClick={() => setTerpilih(null)}>
              Kembali
            </button>
            <button type="submit" className="utama">
              Kirim Penugasan
            </button>
          </div>
        </form>
      )}
    </div>
  );
}