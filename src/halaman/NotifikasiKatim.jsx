import React, { useState } from "react";
import { usePermintaan, ubahPermintaan } from "../penyimpananLokal.js";
import "./AlurForm.css";

/* Satu hasil kerja PIC yang menunggu keputusan Katim */
function KartuReview({ item }) {
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState("");

  const detail = Object.entries(item.detailPic || {}).filter(
    ([, isi]) => String(isi).trim() !== ""
  );

  function setujui() {
    ubahPermintaan(item.id, {
      status: "Selesai",
      catatanReview: catatan.trim(),
      selesaiPada: new Date().toISOString(),
    });
  }

  function mintaRevisi() {
    if (!catatan.trim()) {
      setGalat("Tulis catatan revisi untuk PIC terlebih dahulu.");
      return;
    }
    ubahPermintaan(item.id, { status: "Perlu Perbaikan", catatanReview: catatan.trim() });
  }

  return (
    <article className="af-kartu">
      <h3>
        {item.nama || "-"} · Surat {item.noSurat || "-"}
      </h3>
      <p className="af-sub" style={{ margin: "-6px 0 12px" }}>
        {item.jenisPelayanan || "-"} · dikerjakan oleh <b>{item.pic || "-"}</b>
      </p>

      <dl className="af-detail">
        {detail.length === 0 && <p className="af-sub">PIC belum mengisi detail pelayanan.</p>}
        {detail.map(([nama, isi]) => (
          <div key={nama}>
            <dt>{nama}</dt>
            <dd>{String(isi)}</dd>
          </div>
        ))}
      </dl>

      <div className="af-field penuh" style={{ marginTop: 14 }}>
        <label htmlFor={"cat-" + item.id}>Catatan untuk PIC (wajib kalau meminta revisi)</label>
        <textarea
          id={"cat-" + item.id}
          rows="2"
          value={catatan}
          onChange={(e) => {
            setCatatan(e.target.value);
            setGalat("");
          }}
        />
      </div>

      <div className="af-aksi">
        <span role="alert" style={{ color: "#c62828" }}>{galat}</span>
        <button type="button" className="af-btn garis" onClick={mintaRevisi}>Minta Revisi</button>
        <button type="button" className="af-btn utama" onClick={setujui}>Setujui</button>
      </div>
    </article>
  );
}

/* ======================================================================
   HALAMAN NOTIFIKASI KATIM
   halamanDisposisi = nama halaman tempat Katim menentukan PIC
   (sesuaikan dengan kunci menu di App.jsx kalau berbeda)
   ====================================================================== */
export default function NotifikasiKatim({ onNavigate, halamanDisposisi = "penugasan" }) {
  const semua = usePermintaan();
  const review = semua.filter((p) => p.status === "Menunggu Review");
  const menunggu = semua.filter((p) => p.status === "Menunggu Disposisi");

  const total = review.length + menunggu.length;

  return (
    <div className="af-halaman">
      <h1>Notifikasi</h1>
      <p className="af-sub">
        {total > 0
          ? `${total} hal menunggu tindakanmu.`
          : "Tidak ada notifikasi baru."}
      </p>

      {review.length > 0 && (
        <>
          <h3 style={{ margin: "4px 0 -4px" }}>Hasil kerja PIC menunggu review ({review.length})</h3>
          {review.map((p) => (
            <KartuReview key={p.id} item={p} />
          ))}
        </>
      )}

      <section className="af-kartu">
        <h3>Permintaan menunggu penunjukan PIC ({menunggu.length})</h3>
        <div className="af-tabel-wrap">
          <table className="af-tabel">
            <thead>
              <tr>
                <th>No. Surat</th>
                <th>Pemohon</th>
                <th>Layanan</th>
                <th>Perihal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {menunggu.map((p) => (
                <tr key={p.id}>
                  <td>{p.noSurat || "-"}</td>
                  <td>
                    <strong>{p.nama || "-"}</strong>
                    <small>{p.instansi || ""}</small>
                  </td>
                  <td>{p.jenisPelayanan || "-"}</td>
                  <td>{p.perihal || p.keperluan || "-"}</td>
                  <td>
                    <button
                      type="button"
                      className="af-btn utama"
                      onClick={() => onNavigate && onNavigate(halamanDisposisi)}
                    >
                      Tentukan PIC
                    </button>
                  </td>
                </tr>
              ))}
              {menunggu.length === 0 && (
                <tr><td colSpan="5" className="af-kosong">Tidak ada permintaan yang menunggu.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}