import React, { useState } from "react";
import { EditContext } from "./FormDasar.jsx";
import { bacaData } from "./simpanData.js";
import PermintaanData from "./PermintaanData.jsx";
import Magang from "./Magang.jsx";
import BimbinganTA from "./BimbinganTA.jsx";
import Narasumber from "./Narasumber.jsx";
import "./EditData.css";

const FORM = {
  "Permintaan Data": PermintaanData,
  "Kerja Praktek/Magang": Magang,
  "Bimbingan Teknis Tugas Akhir": BimbinganTA,
  "Narasumber": Narasumber,
};

export default function EditData({ nomor, onSelesai }) {
  const [data] = useState(() => bacaData()[Number(nomor) - 1]);
  const Form = data && FORM[data["Jenis Pelayanan"]];

  return (
    <div className="edit-latar">
      <div className="edit-kotak">
        <button type="button" className="edit-tutup" onClick={onSelesai}>Tutup</button>
        {Form ? (
          <EditContext.Provider value={{ nomor, data, onSelesai }}>
            <Form />
          </EditContext.Provider>
        ) : (
          <p>Data ini tidak bisa diedit.</p>
        )}
      </div>
    </div>
  );
}
