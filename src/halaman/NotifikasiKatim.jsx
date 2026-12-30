
import React, { useState } from "react";
import { usePermintaan, ubahPermintaan } from "../penyimpananLokal.js";
import "./AlurForm.css";
import "./NotifikasiKatim.css";

function KartuReview({ item }) {
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState("");

  const detail = Object.entries(item.detailPic || {}).filter(
    ([, isi]) =>
      isi !== null &&
      isi !== undefined &&
      String(isi).trim() !== ""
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
      setGalat("Tuliskan catatan perbaikan untuk PIC terlebih dahulu.");
      return;
    }

    ubahPermintaan(item.id, {
      status: "Perlu Perbaikan",
      catatanReview: catatan.trim(),
    });
  }

  return (
    <article className="nk-review-card">

      {/* HEADER HASIL PEKERJAAN */}
      <div className="nk-review-header">
        <div>
          <span className="nk-label">HASIL PEKERJAAN PIC</span>

          <h3>{item.nama || "-"}</h3>

          <p className="nk-nomor">
            Nomor Surat: {item.noSurat || "-"}
          </p>
        </div>

        <span className="nk-status">
          Menunggu Review
        </span>
      </div>

      {/* INFORMASI PERMINTAAN */}
      <div className="nk-info-grid">

        <div className="nk-info-item">
          <span>Jenis Pelayanan</span>
          <strong>{item.jenisPelayanan || "-"}</strong>
        </div>

        <div className="nk-info-item">
          <span>Petugas PIC</span>
          <strong>{item.pic || "-"}</strong>
        </div>

        <div className="nk-info-item">
          <span>Instansi</span>
          <strong>{item.instansi || "-"}</strong>
        </div>

        <div className="nk-info-item">
          <span>Perihal</span>
          <strong>{item.perihal || item.keperluan || "-"}</strong>
        </div>

      </div>

      {/* RINCIAN HASIL PEKERJAAN */}
      <div className="nk-detail-section">

        <div className="nk-section-heading">
          <h4>Rincian Hasil Pekerjaan</h4>
          <span>{detail.length} informasi</span>
        </div>

        {detail.length > 0 ? (
          <div className="nk-detail-grid">

            {detail.map(([nama, isi]) => (
              <div className="nk-detail-item" key={nama}>
                <span>{nama.replace(/([A-Z])/g, " $1")}</span>
                <p>{String(isi)}</p>
              </div>
            ))}

          </div>
        ) : (
          <div className="nk-empty-detail">
            PIC belum mengisi rincian hasil pekerjaan.
          </div>
        )}

      </div>

      {/* CATATAN REVIEW */}
      <div className="nk-review-form">

        <label htmlFor={`cat-${item.id}`}>
          Catatan Review
          <small>
            Wajib diisi apabila meminta revisi.
          </small>
        </label>

        <textarea
          id={`cat-${item.id}`}
          rows={3}
          value={catatan}
          placeholder="Tuliskan catatan atau arahan untuk PIC..."
          onChange={(e) => {
            setCatatan(e.target.value);
            setGalat("");
          }}
        />

        {galat && (
          <p className="nk-error" role="alert">
            {galat}
          </p>
        )}

      </div>

      {/* TOMBOL KEPUTUSAN */}
      <div className="nk-review-actions">

        <p>
          Pastikan hasil pekerjaan sudah diperiksa sebelum memberikan keputusan.
        </p>

        <div className="nk-button-group">

          <button
            type="button"
            className="nk-btn nk-btn-revisi"
            onClick={mintaRevisi}
          >
            Minta Revisi
          </button>

          <button
            type="button"
            className="nk-btn nk-btn-setuju"
            onClick={setujui}
          >
            Setujui Hasil
          </button>

        </div>

      </div>

    </article>
  );
}

export default function NotifikasiKatim({
  onNavigate,
  halamanDisposisi = "penugasan",
}) {
  const semua = usePermintaan();

  const review = semua.filter(
    (p) => p.status === "Menunggu Review"
  );

  const menunggu = semua.filter(
    (p) => p.status === "Menunggu Disposisi"
  );

  const total = review.length + menunggu.length;

  return (
    <div className="af-halaman nk-halaman">

      {/* HEADER */}
      <div className="nk-page-header">
        <div>
          <span className="nk-label">PUSAT PEMBERITAHUAN</span>
          <h1>Notifikasi</h1>

          <p className="af-sub">
            Pantau permintaan dan periksa hasil pekerjaan PIC.
          </p>
        </div>

        <div className="nk-total">
          <strong>{total}</strong>
          <span>Menunggu Tindakan</span>
        </div>
      </div>

      {/* HASIL KERJA PIC */}
      <section className="nk-section">

        <div className="nk-section-title">
          <div>
            <h2>Hasil Kerja PIC</h2>
            <p>
              Periksa hasil pekerjaan PIC sebelum menyetujui
              atau meminta perbaikan.
            </p>
          </div>

          <span className="nk-count">
            {review.length} Menunggu Review
          </span>
        </div>

        {review.length > 0 ? (

          <div className="nk-review-list">
            {review.map((p) => (
              <KartuReview
                key={p.id}
                item={p}
              />
            ))}
          </div>

        ) : (

          <div className="nk-empty-state">
            <strong>Belum ada hasil pekerjaan PIC</strong>
            <p>
              Hasil pekerjaan yang dikirim PIC akan muncul di sini.
            </p>
          </div>

        )}

      </section>

      {/* PERMINTAAN MENUNGGU DISPOSISI */}
      <section className="af-kartu nk-disposisi">

        <div className="nk-section-title">
          <div>
            <h2>Permintaan Menunggu Penunjukan PIC</h2>
            <p>
              Tentukan petugas yang akan menangani permintaan.
            </p>
          </div>

          <span className="nk-count">
            {menunggu.length} Permintaan
          </span>
        </div>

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

                  <td>
                    {p.perihal || p.keperluan || "-"}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="af-btn utama"
                      onClick={() =>
                        onNavigate &&
                        onNavigate(halamanDisposisi)
                      }
                    >
                      Tentukan PIC
                    </button>
                  </td>

                </tr>
              ))}

              {menunggu.length === 0 && (
                <tr>
                  <td colSpan="5" className="af-kosong">
                    Tidak ada permintaan yang menunggu.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}
