import React, { useState } from "react";
import { EditContext } from "../FormDasar.jsx";
import PermintaanData from "./PermintaanData.jsx";
import Magang from "./Magang.jsx";
import BimbinganTA from "./BimbinganTA.jsx";
import Narasumber from "./Narasumber.jsx";
import Laboratorium from "./Laboratorium.jsx";

const FORM = {
  "Permintaan Data": PermintaanData,
  "Kerja Praktek/Magang": Magang,
  "Bimbingan Teknis Tugas Akhir": BimbinganTA,
  "Narasumber": Narasumber,
  "Permintaan Laboratorium": Laboratorium,
};

// daftar = data yang ditugaskan Katim ke PIC ini
export default function NotifikasiPIC({ daftar = [], onSelesai }) {
  const [dipilih, setDipilih] = useState(null);
  const Form = dipilih && FORM[dipilih["Jenis Pelayanan"]];

  if (Form) {
    return (
      <EditContext.Provider
        key={dipilih.id}
        value={{
          id: dipilih.id,
          data: dipilih,
          files: dipilih.files || [],
          bagian: ["pic"],
          onSelesai: () => {
            setDipilih(null);
            onSelesai?.();
          },
        }}
      >
        <button type="button" onClick={() => setDipilih(null)}>← Kembali</button>
        <p>
          <strong>{dipilih["Nama Pemohon"]}</strong>: {dipilih["Perihal"]}
        </p>
        <Form />
      </EditContext.Provider>
    );
  }

  return (
    <div>
      <h2>Notifikasi ({daftar.length})</h2>
      {daftar.map((d) => (
        <button type="button" key={d.id} onClick={() => setDipilih(d)}>
          Tugas baru dari Katim: {d["Jenis Pelayanan"]} - {d["Nama Pemohon"]}
        </button>
      ))}
    </div>
  );
}