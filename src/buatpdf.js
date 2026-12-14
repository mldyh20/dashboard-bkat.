import { jsPDF } from "jspdf";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-12-11" -> "11 Des 2026"; kosong -> "-"
function rapikan(isi) {
  const s = String(isi ?? "").trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${Number(m[3])} ${BULAN[Number(m[2]) - 1]} ${m[1]}`;
  return s || "-";
}

// baris = [[label, isi], ...]  ->  mengembalikan base64 PDF
export function buatPdf(baris) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const lebar = doc.internal.pageSize.getWidth();
  const tinggi = doc.internal.pageSize.getHeight();
  const kiri = 18;
  const labelW = 52;
  const isiW = lebar - kiri * 2 - labelW;
  const tinggiBaris = 5;
  const batasBawah = tinggi - 20;
  let y = 22;

  // Kop
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Formulir Permohonan Pelayanan", kiri, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Pelayanan Data dan Informasi Air Tanah - BKAT", kiri, y);
  y += 4;
  doc.line(kiri, y, lebar - kiri, y);
  y += 8;

  // Isi: dicetak per baris supaya teks panjang bisa lanjut ke halaman berikutnya
  baris.forEach(([label, isi]) => {
    const teks = doc.splitTextToSize(rapikan(isi), isiW);

    teks.forEach((barisTeks, i) => {
      if (y + tinggiBaris > batasBawah) {
        doc.addPage();
        y = 22;
      }
      if (i === 0) {
        doc.setFont("helvetica", "bold");
        doc.text(String(label), kiri, y);
      }
      doc.setFont("helvetica", "normal");
      doc.text(barisTeks, kiri + labelW, y);
      y += tinggiBaris;
    });

    y += 2; // jarak antar field
  });

  // Footer di setiap halaman
  const jumlahHalaman = doc.getNumberOfPages();
  const waktu = new Date().toLocaleString("id-ID");
  for (let i = 1; i <= jumlahHalaman; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Dibuat otomatis pada " + waktu, kiri, tinggi - 10);
    doc.text(`Halaman ${i} dari ${jumlahHalaman}`, lebar - kiri, tinggi - 10, { align: "right" });
  }

  return doc.output("datauristring").split("base64,")[1];
} 