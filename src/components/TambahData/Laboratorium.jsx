import React from "react";
import FormDasar from "../FormDasar.jsx";
import { KOLOM_PERMINTAAN } from "./PermintaanData.jsx";
import "./PermintaanData.css";

export default function Laboratorium() {
  return (
    <FormDasar
      judul="Permintaan Laboratorium"
      className="form-permintaan"
      kolom={KOLOM_PERMINTAAN}
      awal={{ "Jenis Pelayanan": "Permintaan Laboratorium" }}
    />
  );
}