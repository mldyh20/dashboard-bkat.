import React, { useMemo, useState } from "react";
import Header from "../components/Header.jsx";
import useSheetData from "../useSheetData.js";
import EditData from "../components/TambahData/EditData.jsx";
import { rinci, tahapDari, TAHAP } from "./bantu.js";
import "./Halaman.css";

export default function Pic({ akun }) {
  const { data, loading, error } = useSheetData();
  const [dipilih, setDipilih] = useState(null);

  // PIC hanya melihat tugasnya sendiri; super admin melihat semua tugas PIC
  const baris = useMemo(
    () =>
      data.filter((d) => {
        if (!["ditugaskan", "selesai"].includes(tahapDari(d))) return false;
        return akun.peran === "super_admin" || rinci(d)["Email PIC"] === akun.email;
      }),
    [data, akun]
  );
  const baru = baris.filter((d) => tahapDari(d) === "ditugaskan").length;

  return (
    <div className="hal">
      <Header />
      <h1>Halaman PIC</h1>
      <p className="hal-info">{baru} tugas perlu dikerjakan.</p>
      {loading && <p className="hal-info">Memuat data...</p>}
      {error && <p className="hal-info">Gagal memuat data: {error}</p>}

      <table className="hal-tabel">
        <thead>
          <tr>
            <th>Nama Pemohon</th>
            <th>Jenis Pelayanan</th>
            <th>Instansi</th>
            <th>PIC</th>
            <th>Status</th>
            <th>Tahap</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {baris.length === 0 && (
            <tr>
              <td colSpan="7" className="hal-kosong">Belum ada tugas untukmu.</td>
            </tr>
          )}
          {baris.map((item) => {
            const t = tahapDari(item);
            return (
              <tr key={item.idInternal}>
                <td>{item.nama}</td>
                <td>{item.jenis}</td>
                <td>{item.instansi || "-"}</td>
                <td>{item.penanggungJawab || "-"}</td>
                <td>{rinci(item)["Status"] || "-"}</td>
                <td><span className={`badge ${t}`}>{TAHAP[t]}</span></td>
                <td>
                  <button type="button" className="hal-tombol" onClick={() => setDipilih(item)}>
                    {t === "ditugaskan" ? "Isi Form" : "Ubah"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {dipilih && (
        <EditData
          item={dipilih}
          bagian={["pic"]}
          tambahan={(d) => ({ Tahap: d["Status"] === "Done" ? "selesai" : "ditugaskan" })}
          onSelesai={() => setDipilih(null)}
        />
      )}
    </div>
  );
}