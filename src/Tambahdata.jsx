import React, { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import { APPS_SCRIPT_URL } from "./config.js";
import { FILE_SERVER_URL, urlFile } from "./server.js";
import "./Tambahdata.css";


const OPSI_JENIS_INSTANSI = [
  "Akademisi",
  "Kementerian/Lembaga",
  "Swasta",
  "Pemerintahan Daerah",
  "Organisasi Keprofesian",
];
const OPSI_VIA = ["Email", "Instagram", "Walk - in", "Whatsapp", "WEB BKAT", "Kurir"];
const OPSI_LAYANAN = ["Permintaan Data", "Kerja Praktek/Magang", "Narasumber", "Bimbingan Teknis"];
const OPSI_STATUS = [
  "Penyiapan Data",
  "Proses Balas Naskah",
  "Menunggu Penandatangan Surat Pernyataan",
  "Done",
  "Sedang Berlangsung",
  "Upcoming",
];

const MAX_FILE_MB = 5;
const MANUAL = "__manual__";

const FORM_AWAL = {
  tanggalMasuk: "",
  namaPemohon: "",
  instansi1: "",
  instansi2: "",
  jenisInstansi: "",
  jenisInstansiManual: "",
  via: "",
  viaManual: "",
  kontak: "",
  keperluan: "",
  jenisPelayanan: "",
  penanggungJawab: "",
  status: "",
  tanggalSelesai: "",
};

// Dropdown + opsi "Tulis manual" yang memunculkan kotak isian
function DropdownManual({ label, name, value, manualValue, options, onChange, required }) {
  return (
    <div className="td-field">
      <label>
        {label} {required && <span className="td-req">*</span>}
      </label>
      <select name={name} value={value} onChange={onChange} required={required}>
        <option value="">-- Pilih --</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <option value={MANUAL}>✎ Tulis manual...</option>
      </select>
      {value === MANUAL && (
        <input
          type="text"
          name={name + "Manual"}
          value={manualValue}
          onChange={onChange}
          placeholder={"Ketik " + label.toLowerCase()}
          required={required}
          autoFocus
        />
      )}
    </div>
  );
}

function bacaFileBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = () => reject(new Error("Gagal membaca file"));
    r.readAsDataURL(file);
  });
}

export default function TambahData({ onNavigate, onSuccess, token }) {
  const [form, setForm] = useState(FORM_AWAL);
  const [file, setFile] = useState(null);
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState(null); // {tipe: 'ok' | 'err', teks}
  const [linkFile, setLinkFile] = useState("");

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pilihFile = (e) => {
    const f = e.target.files[0];
    if (f && f.size > MAX_FILE_MB * 1024 * 1024) {
      setPesan({ tipe: "err", teks: `Ukuran file maksimal ${MAX_FILE_MB} MB.` });
      e.target.value = "";
      setFile(null);
      return;
    }
    setPesan(null);
    setFile(f || null);
  };

  const reset = () => {
    setForm(FORM_AWAL);
    setFile(null);
    setPesan(null);
    setLinkFile("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setKirim(true);
    setPesan(null);
    try {
      let pathFile = ""; // lokasi file di server lokal, mis. uploads/Kerja Praktek-Magang/...
      const payload = {
        "Tanggal Surat Masuk": form.tanggalMasuk,
        "Nama Pemohon": form.namaPemohon.trim(),
        "Instansi 1": form.instansi1.trim(),
        "Instansi 2": form.instansi2.trim(),
        "Jenis Instansi": form.jenisInstansi === MANUAL ? form.jenisInstansiManual.trim() : form.jenisInstansi,
        "Menghubungi via": form.via === MANUAL ? form.viaManual.trim() : form.via,
        "No. Telp/Email": form.kontak.trim(),
        Keperluan: form.keperluan.trim(),
        "Jenis Pelayanan": form.jenisPelayanan,
        "Penanggung Jawab": form.penanggungJawab.trim(),
        Status: form.status,
        "Tanggal Selesai": form.tanggalSelesai,
        token, // dari login admin, dicek lagi oleh Apps Script
      };
      // File disimpan dulu di server lokal, di folder sesuai Jenis Pelayanan.
      // Yang masuk ke sheet hanya lokasinya (kolom "Link File").
      if (file) {
        let up;
        try {
          const resUp = await fetch(`${FILE_SERVER_URL}/api/upload`, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              nama: file.name,
              jenis: payload["Jenis Pelayanan"],
              base64: await bacaFileBase64(file),
            }),
          });
          up = await resUp.json();
        } catch {
          throw new Error(
            "Server penyimpanan file belum berjalan. Buka terminal baru lalu jalankan: npm run server"
          );
        }
        if (!up.ok) throw new Error(up.error || "Gagal menyimpan file");
        pathFile = up.path;
        payload["Link File"] = pathFile;
      }

      // text/plain supaya browser tidak mengirim preflight CORS ke Apps Script
      let hasil;
      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        hasil = await res.json();
      } catch {
        throw new Error(
          "Tidak bisa terhubung ke Google Apps Script. Periksa URL di src/config.js."
        );
      }
      if (!hasil.ok) throw new Error(hasil.error || "Gagal menyimpan data");

      setLinkFile(pathFile ? urlFile(pathFile) : "");
      setPesan({ tipe: "ok", teks: "Data berhasil ditambahkan ke sheet." });
      setForm(FORM_AWAL);
      setFile(null);
      if (onSuccess) onSuccess(hasil);
    } catch (err) {
      setPesan({ tipe: "err", teks: err.message });
    } finally {
      setKirim(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage="tambah" onNavigate={onNavigate} />

      <main className="main-content">
        <Header />

    <div className="td-wrap">
      <div className="td-head">
        <span className="td-eyebrow">Input Data</span>
        <h2>Tambah Data Permohonan</h2>
        <p>Isi form berikut, data akan langsung masuk sebagai baris baru di Google Sheet.</p>
      </div>

      <form className="td-card" onSubmit={submit}>
        <div className="td-grid">
          <div className="td-field">
            <label>Tanggal Surat Masuk <span className="td-req">*</span></label>
            <input type="date" name="tanggalMasuk" value={form.tanggalMasuk} onChange={ubah} required />
          </div>

          <div className="td-field">
            <label>Nama Pemohon <span className="td-req">*</span></label>
            <input type="text" name="namaPemohon" value={form.namaPemohon} onChange={ubah} required />
          </div>

          <div className="td-field">
            <label>Instansi 1 <span className="td-req">*</span></label>
            <input type="text" name="instansi1" value={form.instansi1} onChange={ubah} required />
          </div>

          <div className="td-field">
            <label>Instansi 2</label>
            <input type="text" name="instansi2" value={form.instansi2} onChange={ubah} />
          </div>

          <DropdownManual
            label="Jenis Instansi"
            name="jenisInstansi"
            value={form.jenisInstansi}
            manualValue={form.jenisInstansiManual}
            options={OPSI_JENIS_INSTANSI}
            onChange={ubah}
            required
          />

          <DropdownManual
            label="Menghubungi via"
            name="via"
            value={form.via}
            manualValue={form.viaManual}
            options={OPSI_VIA}
            onChange={ubah}
            required
          />

          <div className="td-field">
            <label>No. Telp / Email</label>
            <input type="text" name="kontak" value={form.kontak} onChange={ubah} />
          </div>

          <div className="td-field">
            <label>Jenis Pelayanan <span className="td-req">*</span></label>
            <select name="jenisPelayanan" value={form.jenisPelayanan} onChange={ubah} required>
              <option value="">-- Pilih --</option>
              {OPSI_LAYANAN.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          <div className="td-field td-full">
            <label>Keperluan <span className="td-req">*</span></label>
            <textarea name="keperluan" rows="3" value={form.keperluan} onChange={ubah} required />
          </div>

          <div className="td-field">
            <label>Penanggung Jawab</label>
            <input type="text" name="penanggungJawab" value={form.penanggungJawab} onChange={ubah} />
          </div>

          <div className="td-field">
            <label>Status</label>
            <select name="status" value={form.status} onChange={ubah}>
              <option value="">-- Pilih --</option>
              {OPSI_STATUS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          <div className="td-field">
            <label>Tanggal Selesai</label>
            <input type="date" name="tanggalSelesai" value={form.tanggalSelesai} onChange={ubah} />
          </div>

          <div className="td-field">
            <label>Upload File (maks. {MAX_FILE_MB} MB)</label>
            <input type="file" onChange={pilihFile} key={file ? file.name : "kosong"} />
            {file && <small className="td-hint">{file.name}</small>}
          </div>
        </div>

        {pesan && <div className={"td-alert " + pesan.tipe}>{pesan.teks}</div>}

        {linkFile && (
          <a className="td-download" href={linkFile} target="_blank" rel="noreferrer">
            ⬇ Download file yang diupload
          </a>
        )}

        <div className="td-actions">
          <button type="button" className="td-btn ghost" onClick={reset} disabled={kirim}>
            Reset
          </button>
          <button type="submit" className="td-btn primary" disabled={kirim}>
            {kirim ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </form>
    </div>

      </main>
    </div>
  );
}