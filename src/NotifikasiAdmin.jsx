import React, { useState } from "react";
import "./NotifikasiAdmin.css";

// Data contoh. Nanti diganti dengan data kiriman dari Nadyne.
const CONTOH = [
  {
    id: 1,
    tanggalSurat: "2026-12-21",
    noSurat: "123/BKAT/2026",
    jenisPelayanan: "Permintaan Data",
    namaPemohon: "Univ. Indonesia",
    jenisPemohon: "Universitas",
    perihal: "Permintaan data sumur pantau",
    suratPerintah: "SP-001",
  },
  {
    id: 2,
    tanggalSurat: "2026-12-21",
    noSurat: "124/BKAT/2026",
    jenisPelayanan: "Kerja Praktek/Magang",
    namaPemohon: "Budi",
    jenisPemohon: "Perorangan",
    perihal: "Permohonan magang",
    suratPerintah: "SP-002",
  },
];

// Pilihan dropdown "Jenis Pemohon"
const JENIS_PEMOHON = ["Universitas", "Instansi Pemerintah", "Swasta", "Perorangan"];

// Satu kolom isian (input atau textarea) beserta labelnya
function Isian({ label, nama, form, ubah, lebar, type = "text", wajib = true, ...lain }) {
  const Tag = type === "textarea" ? "textarea" : "input";
  return (
    <label className={lebar ? "nf-lebar" : ""}>
      {label} {wajib && "*"}
      <Tag
        name={nama}
        value={form[nama] || ""}
        onChange={ubah}
        required={wajib}
        {...(Tag === "input" ? { type } : { rows: 3 })}
        {...lain}
      />
    </label>
  );
}

// Halaman notifikasi Admin: daftar kiriman dan form kelengkapan
export default function NotifikasiAdmin({
  data = CONTOH,
  onSimpan = (d) => console.log("Disimpan:", d),
}) {
  const [daftar, setDaftar] = useState(data);
  const [form, setForm] = useState(null);
  const [pesan, setPesan] = useState("");

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const magang = form?.jenisPelayanan.includes("Magang");

  const simpan = async (e) => {
    e.preventDefault();
    try {
      await onSimpan(form);
      setDaftar(daftar.filter((d) => d.id !== form.id));
      setPesan(`Surat ${form.noSurat} sudah disimpan.`);
      setForm(null);
    } catch {
      setPesan("Gagal menyimpan. Coba lagi.");
    }
  };

  return (
    <div className="nf">
      <h1>Notifikasi</h1>
      {pesan && <p className="nf-pesan">{pesan}</p>}

      {!form ? (
        <div className="nf-daftar">
          {daftar.length === 0 && <p>Tidak ada notifikasi baru.</p>}
          {daftar.map((d) => (
            <button
              key={d.id}
              type="button"
              className="nf-item"
              onClick={() => {
                setForm({ ...d });
                setPesan("");
              }}
            >
              <strong>Permohonan baru dari Nadyne</strong>
              <span>
                {d.noSurat} · {d.namaPemohon} · {d.jenisPelayanan}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <form className="nf-form" onSubmit={simpan}>
          <h3>Data dari Nadyne</h3>
          <div className="nf-grid">
            <Isian
              label="Tanggal Surat"
              nama="tanggalSurat"
              type="date"
              form={form}
              ubah={ubah}
            />
            <Isian label="No Surat" nama="noSurat" form={form} ubah={ubah} />
            <Isian
              label="Jenis Pelayanan"
              nama="jenisPelayanan"
              form={form}
              ubah={ubah}
              readOnly
            />
            <Isian label="Nama Pemohon" nama="namaPemohon" form={form} ubah={ubah} />
            <label>
              Jenis Pemohon *
              <select
                name="jenisPemohon"
                value={form.jenisPemohon || ""}
                onChange={ubah}
                required
              >
                <option value="">Pilih...</option>
                {JENIS_PEMOHON.map((j) => (
                  <option key={j}>{j}</option>
                ))}
              </select>
            </label>
            <Isian
              label="Perihal"
              nama="perihal"
              type="textarea"
              lebar
              form={form}
              ubah={ubah}
            />
            <Isian label="Surat Perintah" nama="suratPerintah" form={form} ubah={ubah} />
          </div>

          <h3>Dilengkapi Admin</h3>
          <div className="nf-grid">
            <Isian label="Instansi" nama="instansi" form={form} ubah={ubah} />
            <Isian
              label="Sub Instansi"
              nama="subInstansi"
              form={form}
              ubah={ubah}
              wajib={false}
            />
            <Isian label="No Telp" nama="telp" type="tel" form={form} ubah={ubah} />
            <Isian label="Email" nama="email" type="email" form={form} ubah={ubah} />
            {magang && (
              <>
                <Isian
                  label="Waktu Mulai Magang"
                  nama="mulai"
                  type="date"
                  form={form}
                  ubah={ubah}
                />
                <Isian
                  label="Waktu Selesai Magang"
                  nama="selesai"
                  type="date"
                  form={form}
                  ubah={ubah}
                  min={form.mulai}
                />
              </>
            )}
          </div>

          <div className="nf-aksi">
            <button type="button" onClick={() => setForm(null)}>
              Kembali
            </button>
            <button type="submit" className="utama">
              Simpan
            </button>
          </div>
        </form>
      )}
    </div>
  );
}