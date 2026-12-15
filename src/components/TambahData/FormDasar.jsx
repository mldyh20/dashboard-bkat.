import React, { createContext, useContext, useState } from "react";
import simpanData, { ubahData } from "./simpanData.js";
import "./FormDasar.css";

/* =========================================
   PILIHAN DROPDOWN
========================================= */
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

/* =========================================
   SATU KOLOM ISIAN
========================================= */
function KolomInput({ kolom, nilai, onUbah, terkunci }) {
  const { nama, tipe = "text", pilihan, opsional, otomatis } = kolom;
  const [mengetik, setMengetik] = useState(false); // sedang mengisi "Lainnya"

  const isi = otomatis ? otomatis(nilai) : nilai[nama] ?? "";
  const props = {
    value: isi,
    required: !opsional,
    onChange: (e) => onUbah(nama, e.target.value),
  };

  // daftar yang punya "Lainnya" bisa diisi dengan ketikan sendiri
  const bisaManual = pilihan?.includes("Lainnya");
  const tampilKetik = bisaManual && (mengetik || (isi !== "" && !pilihan.includes(isi)));

  const pilih = (e) => {
    const lainnya = e.target.value === "__lain";
    setMengetik(lainnya);
    onUbah(nama, lainnya ? "" : e.target.value);
  };

  const buatInput = () => {
    // kosongkan lalu klik di luar untuk kembali ke daftar
    if (tampilKetik) {
      return (
        <input
          type="text"
          {...props}
          autoFocus={mengetik}
          placeholder="Tulis jenis instansi"
          onFocus={() => setMengetik(true)}
          onBlur={() => !isi.trim() && setMengetik(false)}
        />
      );
    }

    if (pilihan) {
      return (
        <select {...props} onChange={bisaManual ? pilih : props.onChange}>
          <option value="">Pilih...</option>
          {pilihan
            .filter((p) => !bisaManual || p !== "Lainnya")
            .map((p) => (
              <option key={p}>{p}</option>
            ))}
          {bisaManual && <option value="__lain">Lainnya (ketik sendiri)</option>}
        </select>
      );
    }

    if (tipe === "textarea") {
      return <textarea rows="3" {...props} />;
    }

    return (
      <input
        type={tipe}
        {...props}
        readOnly={terkunci || !!otomatis}
        min={nama === "Waktu Selesai Magang" ? nilai["Waktu Mulai Magang"] : undefined}
      />
    );
  };

  return (
    <label className={tipe === "textarea" ? "penuh" : ""}>
      {nama}
      {opsional ? " (opsional)" : " *"}
      {buatInput()}
    </label>
  );
}

/* =========================================
   FORM UTAMA
   kolom: { nama, tipe, pilihan, opsional, otomatis(nilai) }
========================================= */
export default function FormDasar({ judul, className, kolom, awal = {} }) {
  const edit = useContext(EditContext);

  const [nilai, setNilai] = useState(() => {
    if (!edit) return awal;
    const { files: _, ...isian } = edit.data;
    return { ...awal, ...isian };
  });
  const [fileLama, setFileLama] = useState(edit?.data.files || []);
  const [fileBaru, setFileBaru] = useState([]);
  const [pesan, setPesan] = useState("");
  const [kirim, setKirim] = useState(false);
  const [versi, setVersi] = useState(0); // untuk mengosongkan form setelah simpan

  const ubah = (nama, isi) => setNilai((lama) => ({ ...lama, [nama]: isi }));

  const submit = async (e) => {
    e.preventDefault();

    const data = { ...nilai };
    kolom.forEach((k) => {
      if (k.otomatis) data[k.nama] = k.otomatis(nilai);
    });

    setKirim(true);
    setPesan("");

    try {
      if (edit) {
        await ubahData(edit.nomor, data, fileBaru, fileLama);
        edit.onSelesai();
        return;
      }

      await simpanData(data, fileBaru);
      setNilai(awal);
      setFileBaru([]);
      setVersi((v) => v + 1);
      setPesan("Data tersimpan.");
    } catch (err) {
      setPesan(`Gagal menyimpan: ${err.message}`);
    } finally {
      setKirim(false);
    }
  };

  const buangFile = (nomor) => setFileLama(fileLama.filter((_, i) => i !== nomor));

  let tulisanTombol = edit ? "Simpan Perubahan" : "Simpan Data";
  if (kirim) tulisanTombol = "Menyimpan...";

  return (
    <form className={`form-data ${className}`} onSubmit={submit}>
      <h2>{judul}</h2>

      <div className="form-grid">
        {kolom.map((k) => (
          <KolomInput
            key={`${k.nama}-${versi}`}
            kolom={k}
            nilai={nilai}
            onUbah={ubah}
            terkunci={k.nama in awal}
          />
        ))}

        {/* lampiran yang sudah tersimpan (saat edit) */}
        {fileLama.length > 0 && (
          <div className="penuh">
            {fileLama.map((f, i) => (
              <p key={i}>
                {f.nama}{" "}
                <button type="button" onClick={() => buangFile(i)}>
                  Buang
                </button>
              </p>
            ))}
          </div>
        )}

        <label className="penuh">
          Tambahkan File (opsional, total maks. 2 MB)
          <input
            key={versi}
            type="file"
            multiple
            onChange={(e) => setFileBaru([...e.target.files])}
          />
        </label>
      </div>

      <button type="submit" disabled={kirim}>
        {tulisanTombol}
      </button>
      {pesan && <p role="status">{pesan}</p>}
    </form>
  );
}