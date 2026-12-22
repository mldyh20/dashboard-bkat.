import { useEffect, useState } from "react";
import Papa from "papaparse";
import { SHEET_ID, GID } from "./sheetConfig.js";
import { urlFile } from "./server.js";

export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=${GID}`;

// Dikirim setelah data ditambah, diubah, atau dihapus, supaya tabel langsung diperbarui
export const KEJADIAN_BERUBAH = "sheet-berubah";

// "Tanggal Surat Masuk" -> "tanggal_surat_masuk"
const norm = (h) =>
  String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// Judul kolom di Google Sheet lama -> nama yang dipakai form dan halaman lain.
// Tidak berpengaruh ke sheet baru, dibiarkan supaya sheet lama tetap terbaca.
const NAMA_SHEET = {
  tanggal_surat_masuk_s: "Tanggal Surat Masuk",
  nama_pemohon_s: "Nama Pemohon",
  instansi_1_a: "Instansi 1",
  instansi_2_a: "Instansi 2",
  jenis_pemohon_o: "Jenis Instansi",
  via_a: "Menghubungi via",
  no_telp_email_a: "No. Telp/Email",
  jenis_pelayanan_o: "Jenis Pelayanan",
  penanggung_jawab_o2: "Penanggung Jawab",
};

// Setiap field boleh punya beberapa kemungkinan nama header
const KOLOM = {
  no: ["no"],
  idInternal: ["id_internal"],
  tanggal: ["tanggal_surat_masuk", "tanggal_surat"],
  penanggungJawab: ["penanggung_jawab"],
  nama: ["nama_pemohon"],
  instansi: ["instansi_1", "instansi"],
  instansi2: ["sub_instansi", "instansi_2"],
  jenisInstansi: ["jenis_instansi", "jenis_pemohon"],
  jenis: ["jenis_pelayanan"],
  status: ["status"],
  statusAlur: ["status_alur"],
  noSurat: ["no_surat"],
  perihal: ["perihal"],
  file: ["link_file", "file"],
  // Permintaan Data
  judul: ["judul_penelitian"],
  tujuan: ["tujuan_permintaan_data", "tujuan_permintaan", "keperluan"],
  tema: ["tema"],
  dataDiminta: ["data_yang_diminta"],
  lokasi: ["lokasi_permintaan_data", "lokasi"],
  tahun: ["tahun"],
  tindakLanjut: ["tindak_lanjut"],
  keterangan: ["keterangan"],
};

const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

// "01/01/26" -> "01 Jan 2026"
function rapikanTanggal(teks) {
  const m = String(teks).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return String(teks).trim();
  const hari = m[1].padStart(2, "0");
  const bulan = BULAN[Number(m[2]) - 1] || m[2];
  const tahun = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${hari} ${bulan} ${tahun}`;
}

// Done = Selesai, selain itu = Proses
function normalisasiStatus(teks) {
  return String(teks).trim().toLowerCase() === "done" ? "Selesai" : "Proses";
}

// Ambil nilai pertama yang ketemu dari daftar kemungkinan header
function ambilNilai(row, kandidat) {
  for (const k of kandidat) {
    if (row[k] != null && String(row[k]).trim() !== "") return String(row[k]).trim();
  }
  return "";
}

// Kolom Link File: link Drive (dipisah spasi/baris) atau path lokal (dipisah " | ")
function daftarFile(teks) {
  const t = String(teks).trim();
  if (!t) return [];

  const bagian = t.includes("http") ? t.split(/\s+/) : t.split("|");

  return bagian
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => {
      const luar = p.startsWith("http");
      return {
        nama: luar ? `Lampiran ${i + 1}` : p.split("/").pop(),
        url: luar ? p : urlFile(p),
      };
    });
}

export default function useSheetData(intervalMs = 60000) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let aktif = true;

    async function ambil() {
      try {
        const res = await fetch(`${SHEET_URL}&_=${Date.now()}`);
        if (!res.ok) throw new Error("Gagal mengambil data sheet");
        const teks = await res.text();

        // Kalau sheet belum publik, Google mengirim halaman HTML login, bukan CSV
        if (teks.trim().startsWith("<")) {
          throw new Error(
            "Spreadsheet belum publik atau GID salah. Atur Share: Anyone with the link (Viewer)."
          );
        }

        // simpan nama kolom asli supaya bisa ditampilkan di detail pemohon
        const namaAsli = {};
        const sudahAda = new Set();
        const hasil = Papa.parse(teks, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (h, i) => {
            // judul sheet yang berbeda dari form disamakan dulu
            const awal = norm(h);
            const nama = NAMA_SHEET[awal] || String(h).trim();
            const k = norm(nama);

            // kolom tanpa judul atau judul kembar (kolom bantu) diabaikan
            if (!k || sudahAda.has(k)) return `__abaikan${i}`;
            sudahAda.add(k);
            namaAsli[k] = nama;
            return k;
          },
        });

        const rapi = hasil.data
          .map((row) => {
            const v = (key) => ambilNilai(row, KOLOM[key]);
            return {
              // semua kolom yang terisi: [[nama kolom, isi], ...]
              detail: Object.entries(row)
                .filter(([k, val]) => namaAsli[k] && val != null && String(val).trim() !== "")
                .map(([k, val]) => [namaAsli[k], String(val).trim()]),
              no: v("no"),
              idInternal: v("idInternal"),
              tanggal: rapikanTanggal(v("tanggal")),
              penanggungJawab: v("penanggungJawab"),
              nama: v("nama"),
              instansi: v("instansi"),
              instansi2: v("instansi2"),
              jenisInstansi: v("jenisInstansi"),
              jenis: v("jenis"),
              status: normalisasiStatus(v("status")),
              statusAlur: v("statusAlur"),
              noSurat: v("noSurat"),
              perihal: v("perihal"),
              files: daftarFile(v("file")),
              // Permintaan Data
              judul: v("judul"),
              tujuan: v("tujuan"),
              tema: v("tema"),
              dataDiminta: v("dataDiminta"),
              lokasi: v("lokasi"),
              tahun: v("tahun"),
              tindakLanjut: v("tindakLanjut"),
              keterangan: v("keterangan"),
            };
          })
          .filter((row) => row.nama);

        // ===== LOG UNTUK CEK (boleh dihapus kalau dashboard sudah normal) =====
        console.log("KOLOM TERBACA:", hasil.meta.fields);
        console.log("BARIS MENTAH:", hasil.data.length, "| BARIS TERPAKAI:", rapi.length);
        if (hasil.data.length > 0 && rapi.length === 0) {
          console.warn("Semua baris dibuang: kolom Nama Pemohon tidak ditemukan atau kosong.");
        }
        // =====================================================================

        if (aktif) {
          setData(rapi);
          setError("");
        }
      } catch (e) {
        if (aktif) setError(e.message);
      } finally {
        if (aktif) setLoading(false);
      }
    }

    ambil();
    const timer = setInterval(ambil, intervalMs);
    window.addEventListener(KEJADIAN_BERUBAH, ambil);

    return () => {
      aktif = false;
      clearInterval(timer);
      window.removeEventListener(KEJADIAN_BERUBAH, ambil);
    };
  }, [intervalMs]);

  return { data, loading, error };
}