const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3001;
const FOLDER_UPLOAD = path.join(__dirname, "uploads");
const MAKS_BYTE = 5 * 1024 * 1024; // 5 MB
const MAKS_BODY = Math.ceil(MAKS_BYTE * 1.4) + 64 * 1024; // base64 + JSON

// Hanya jenis file ini yang boleh disimpan dan dibuka
const MIME = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".zip": "application/zip",
  ".csv": "text/csv",
  ".txt": "text/plain",
};

// Bersihkan teks agar aman dipakai sebagai nama folder / file
function bersihkan(teks, cadangan) {
  const hasil = String(teks || "")
    .replace(/[\\/]+/g, "-")
    .replace(/[^\p{L}\p{N}._ -]/gu, "_")
    .replace(/^[.\s]+/, "")
    .trim()
    .slice(0, 80);
  return hasil || cadangan;
}

function stempel() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const acak = Math.random().toString(36).slice(2, 6);
  return (
    `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-` +
    `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${acak}`
  );
}

// Hanya halaman dari komputer sendiri (localhost) yang boleh memanggil server ini
function pasangCors(req, res) {
  const asal = req.headers.origin || "";
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(asal)) {
    res.setHeader("Access-Control-Allow-Origin", asal);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function kirimJson(res, kode, isi) {
  res.writeHead(kode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(isi));
}

function bacaBody(req) {
  return new Promise((resolve, reject) => {
    let ukuran = 0;
    let terlalu = false;
    const potongan = [];

    req.on("data", (c) => {
      ukuran += c.length;
      if (ukuran > MAKS_BODY) {
        terlalu = true; // tetap dibaca sampai habis, tapi tidak disimpan
        return;
      }
      potongan.push(c);
    });
    req.on("end", () => {
      if (terlalu) reject(new Error("Ukuran file maksimal 5 MB."));
      else resolve(Buffer.concat(potongan).toString("utf8"));
    });
    req.on("error", reject);
  });
}

async function simpanFile(req, res) {
  let data;
  try {
    data = JSON.parse(await bacaBody(req));
  } catch (err) {
    const kode = /5 MB/.test(err.message) ? 413 : 400;
    return kirimJson(res, kode, {
      ok: false,
      error: kode === 413 ? err.message : "Data yang dikirim tidak valid.",
    });
  }

  const namaAsli = String(data.nama || "");
  const ext = path.extname(namaAsli).toLowerCase();

  if (!MIME[ext]) {
    return kirimJson(res, 400, {
      ok: false,
      error: `Jenis file ${ext || "tanpa ekstensi"} tidak diizinkan. Boleh: ${Object.keys(MIME).join(", ")}`,
    });
  }

  const isi = Buffer.from(String(data.base64 || ""), "base64");
  if (isi.length === 0) {
    return kirimJson(res, 400, { ok: false, error: "File kosong." });
  }
  if (isi.length > MAKS_BYTE) {
    return kirimJson(res, 413, { ok: false, error: "Ukuran file maksimal 5 MB." });
  }

  const folder = bersihkan(data.jenis, "Lainnya");
  const dasar = bersihkan(path.basename(namaAsli, ext), "file").slice(0, 60);
  const namaFile = `${stempel()}_${dasar}${ext}`;
  const tujuan = path.join(FOLDER_UPLOAD, folder);

  await fs.promises.mkdir(tujuan, { recursive: true });
  await fs.promises.writeFile(path.join(tujuan, namaFile), isi);

  kirimJson(res, 200, {
    ok: true,
    path: `uploads/${folder}/${namaFile}`,
    nama: namaAsli,
  });
}

async function sajikanFile(url, res) {
  let relatif;
  try {
    relatif = decodeURIComponent(url.pathname.slice("/uploads/".length));
  } catch {
    return kirimJson(res, 400, { ok: false, error: "Alamat tidak valid." });
  }

  const lengkap = path.resolve(FOLDER_UPLOAD, relatif);

  // Cegah akses ke luar folder uploads (misalnya ../../)
  if (!lengkap.startsWith(FOLDER_UPLOAD + path.sep)) {
    return kirimJson(res, 403, { ok: false, error: "Akses ditolak." });
  }

  const info = await fs.promises.stat(lengkap).catch(() => null);
  const ext = path.extname(lengkap).toLowerCase();

  if (!info || !info.isFile() || !MIME[ext]) {
    return kirimJson(res, 404, { ok: false, error: "File tidak ditemukan." });
  }

  res.writeHead(200, {
    "Content-Type": MIME[ext],
    "Content-Length": info.size,
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(path.basename(lengkap))}`,
  });
  fs.createReadStream(lengkap).pipe(res);
}

const server = http.createServer(async (req, res) => {
  pasangCors(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    return kirimJson(res, 400, { ok: false, error: "Alamat tidak valid." });
  }

  try {
    if (req.method === "GET" && url.pathname === "/api/ping") {
      return kirimJson(res, 200, { ok: true });
    }
    if (req.method === "POST" && url.pathname === "/api/upload") {
      return await simpanFile(req, res);
    }
    if (req.method === "GET" && url.pathname.startsWith("/uploads/")) {
      return await sajikanFile(url, res);
    }
    kirimJson(res, 404, { ok: false, error: "Tidak ditemukan." });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      kirimJson(res, 500, { ok: false, error: "Terjadi kesalahan di server." });
    }
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Server file berjalan di http://localhost:${PORT}`);
  console.log(`File disimpan di: ${FOLDER_UPLOAD}`);
});