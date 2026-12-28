import React, { useState } from "react";
import { usePermintaan, ubahPermintaan } from "../penyimpananLokal.js";
import "./AlurForm.css";

const ADA_MAGANG = (jenis = "") => /magang|kerja prakt/i.test(jenis);

function FormLengkapi({ item, onSelesai, onTutup }) {
  const [f, setF] = useState({
    instansi: item.instansi || "",
    subInstansi: item.subInstansi || "",
    noTelp: item.noTelp || "",
    email: item.email || "",
    mulaiMagang: item.mulaiMagang || "",
    selesaiMagang: item.selesaiMagang || "",
  });
  const ubah = (e) => setF((x) => ({ ...x, [e.target.name]: e.target.value }));
  const magang = ADA_MAGANG(item.jenisPelayanan);

  function simpan(e) {
    e.preventDefault();
    // memperbarui permintaan dari Nadyne (bukan membuat baru) lalu meneruskannya ke Katim
    ubahPermintaan(item.id, {
      instansi: f.instansi.trim(),
      subInstansi: f.subInstansi.trim(),
      noTelp: f.noTelp.trim(),
      email: f.email.trim(),
      ...(magang ? { mulaiMagang: f.mulaiMagang, selesaiMagang: f.selesaiMagang } : {}),
      status: "Menunggu Disposisi",
    });
    onSelesai(`Permintaan ${item.noSurat || item.nama} dikirim ke Katim.`);
  }

  return (
    <form className="af-kartu" onSubmit={simpan}>
      <h3>Lengkapi Permintaan</h3>

      <div className="af-grid">
        <div className="af-field"><label>Tanggal Surat</label><input value={item.tanggal || ""} readOnly /></div>
        <div className="af-field"><label>No Surat</label><input value={item.noSurat || ""} readOnly /></div>
        <div className="af-field"><label>Jenis Pelayanan</label><input value={item.jenisPelayanan || ""} readOnly /></div>
        <div className="af-field"><label>Nama Pemohon</label><input value={item.nama || ""} readOnly /></div>
        <div className="af-field"><label>Jenis Pemohon</label><input value={item.jenisPemohon || ""} readOnly /></div>
        <div className="af-field"><label>Surat Perintah</label><input value={item.suratPerintah || ""} readOnly /></div>
        <div className="af-field penuh"><label>Perihal</label><input value={item.perihal || item.keperluan || ""} readOnly /></div>
      </div>

      <h4>Dilengkapi Admin</h4>
      <div className="af-grid">
        <div className="af-field">
          <label>Instansi <span className="af-req">*</span></label>
          <input name="instansi" value={f.instansi} onChange={ubah} required />
        </div>
        <div className="af-field">
          <label>Sub Instansi</label>
          <input name="subInstansi" value={f.subInstansi} onChange={ubah} />
        </div>
        <div className="af-field">
          <label>No Telp <span className="af-req">*</span></label>
          <input name="noTelp" value={f.noTelp} onChange={ubah} required />
        </div>
        <div className="af-field">
          <label>Email <span className="af-req">*</span></label>
          <input type="email" name="email" value={f.email} onChange={ubah} required />
        </div>
        {magang && (
          <>
            <div className="af-field">
              <label>Waktu Mulai Magang <span className="af-req">*</span></label>
              <input type="date" name="mulaiMagang" value={f.mulaiMagang} onChange={ubah} required />
            </div>
            <div className="af-field">
              <label>Waktu Selesai Magang <span className="af-req">*</span></label>
              <input type="date" name="selesaiMagang" value={f.selesaiMagang} onChange={ubah} required />
            </div>
          </>
        )}
      </div>

      <div className="af-aksi">
        <button type="button" className="af-btn garis" onClick={onTutup}>Kembali</button>
        <button type="submit" className="af-btn utama">Simpan dan Kirim ke Katim</button>
      </div>
    </form>
  );
}

export default function NotifikasiAdmin() {
  const semua = usePermintaan();
  const [dipilihId, setDipilihId] = useState(null);
  const [pesan, setPesan] = useState("");

  const masuk = semua.filter((p) => p.status === "Permintaan Masuk");
  const dipilih = masuk.find((p) => p.id === dipilihId);

  return (
    <div className="af-halaman">
      <h1>Notifikasi</h1>
      <p className="af-sub">
        {masuk.length > 0
          ? `${masuk.length} permintaan baru dari Nadyne perlu dilengkapi.`
          : "Belum ada permintaan baru dari Nadyne."}
      </p>

      {pesan && <p className="af-sub" role="status" style={{ color: "#1f9a68" }}>{pesan}</p>}

      {dipilih ? (
        <FormLengkapi
          key={dipilih.id}
          item={dipilih}
          onTutup={() => setDipilihId(null)}
          onSelesai={(teks) => { setDipilihId(null); setPesan(teks); }}
        />
      ) : (
        <section className="af-kartu">
          <h3>Permintaan Masuk dari Nadyne</h3>
          <div className="af-tabel-wrap">
            <table className="af-tabel">
              <thead>
                <tr>
                  <th>No. Surat</th>
                  <th>Pemohon</th>
                  <th>Layanan</th>
                  <th>Perihal</th>
                  <th>Tanggal Surat</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {masuk.map((p) => (
                  <tr key={p.id}>
                    <td>{p.noSurat || "-"}</td>
                    <td><strong>{p.nama || "-"}</strong><small>{p.jenisPemohon || ""}</small></td>
                    <td>{p.jenisPelayanan || "-"}</td>
                    <td>{p.perihal || p.keperluan || "-"}</td>
                    <td>{p.tanggal || "-"}</td>
                    <td>
                      <button type="button" className="af-btn utama" onClick={() => { setPesan(""); setDipilihId(p.id); }}>
                        Lengkapi
                      </button>
                    </td>
                  </tr>
                ))}
                {masuk.length === 0 && (
                  <tr><td colSpan="6" className="af-kosong">Tidak ada permintaan masuk.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}