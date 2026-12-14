import React, { createContext, useContext, useState } from "react";
import simpanData, { ubahData } from "./simpanData.js";
import "./FormDasar.css";

export const JENIS_INSTANSI = ["Perguruan Tinggi", "Pemerintah", "Swasta", "Perorangan", "Lainnya"];
export const VIA = ["Email", "WhatsApp", "Surat", "Datang Langsung"];
export const STATUS = [
  "Penyiapan Data",
  "Proses Balas Naskah",
  "Menunggu Penandatanganan Surat Pernyataan",
  "Done",
  "Sedang Berlangsung",
  "Upcoming",
];

// Diisi saat form dipakai untuk mengedit data lama
export const EditContext = createContext(null);

// kolom: { nama, tipe, pilihan, opsional, otomatis(nilai) }
export default function FormDasar({ judul, className, kolom, awal = {} }) {
  const edit = useContext(EditContext);
  const [nilai, setNilai] = useState(() => {
    if (!edit) return awal;
    const { files: _, ...isian } = edit.data;
    return { ...awal, ...isian };
  });
  const [lama, setLama] = useState(edit?.data.files || []); // lampiran tersimpan
  const [files, setFiles] = useState([]);
  const [pesan, setPesan] = useState("");
  const [kirim, setKirim] = useState(false);
  const [versi, setVersi] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    const data = { ...nilai };
    kolom.forEach((k) => k.otomatis && (data[k.nama] = k.otomatis(nilai)));
    setKirim(true);
    setPesan("");
    try {
      if (edit) {
        await ubahData(edit.nomor, data, files, lama);
        edit.onSelesai();
        return;
      }
      await simpanData(data, files);
      setNilai(awal);
      setFiles([]);
      setVersi((v) => v + 1);
      setPesan("Data tersimpan.");
    } catch (err) {
      setPesan(`Gagal menyimpan: ${err.message}`);
    } finally {
      setKirim(false);
    }
  };

  return (
    <form className={`form-data ${className}`} onSubmit={submit}>
      <h2>{judul}</h2>
      <div className="form-grid">
        {kolom.map(({ nama, tipe = "text", pilihan, opsional, otomatis }) => {
          const props = {
            value: otomatis ? otomatis(nilai) : nilai[nama] ?? "",
            required: !opsional,
            onChange: (e) => setNilai({ ...nilai, [nama]: e.target.value }),
          };
          return (
            <label key={nama} className={tipe === "textarea" ? "penuh" : ""}>
              {nama}{opsional ? " (opsional)" : " *"}
              {pilihan ? (
                <select {...props}>
                  <option value="">Pilih...</option>
                  {pilihan.map((p) => <option key={p}>{p}</option>)}
                </select>
              ) : tipe === "textarea" ? (
                <textarea rows="3" {...props} />
              ) : (
                <input type={tipe} {...props} readOnly={!!otomatis || nama in awal}
                  min={nama === "Waktu Selesai Magang" ? nilai["Waktu Mulai Magang"] : undefined} />
              )}
            </label>
          );
        })}
        {lama.length > 0 && (
          <div className="penuh">
            {lama.map((f, i) => (
              <p key={i}>
                {f.nama}{" "}
                <button type="button" onClick={() => setLama(lama.filter((_, x) => x !== i))}>
                  Buang
                </button>
              </p>
            ))}
          </div>
        )}
        <label className="penuh">
          Tambahkan File (opsional, total maks. 2 MB)
          <input key={versi} type="file" multiple onChange={(e) => setFiles([...e.target.files])} />
        </label>
      </div>
      <button type="submit" disabled={kirim}>{kirim ? "Menyimpan..." : edit ? "Simpan Perubahan" : "Simpan Data"}</button>
      {pesan && <p role="status">{pesan}</p>}
    </form>
  );
}
