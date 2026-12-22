import React from "react";
import { EditContext } from "../FormDasar.jsx";
import PermintaanData from "./PermintaanData.jsx";
import Magang from "./Magang.jsx";
import BimbinganTA from "./BimbinganTA.jsx";
import Narasumber from "./Narasumber.jsx";

const FORM = {
  "Permintaan Data": PermintaanData,
  "Kerja Praktek/Magang": Magang,
  "Bimbingan Teknis Tugas Akhir": BimbinganTA,
  "Narasumber": Narasumber,
};

// item = satu baris dari useSheetData
export default function EditData({ item, onSelesai }) {
  const data = Object.fromEntries(item.detail);
  const Form = FORM[data["Jenis Pelayanan"]];

  return (
    <div className="edit-latar">
      <div className="edit-kotak">
        <button type="button" className="edit-tutup" onClick={onSelesai}>
          Tutup
        </button>

        {Form ? (
          <EditContext.Provider value={{ id: item.idInternal, data, files: item.files, onSelesai }}>
            <Form />
          </EditContext.Provider>
        ) : (
          <p>Data ini tidak bisa diedit.</p>
        )}
      </div>
    </div>
  );
}
