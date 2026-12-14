import { useEffect, useState } from "react";
import { bacaData } from "./simpanData.js";

// Bentuk hasilnya sama dengan useSheetData: { data: [{ detail }], loading, error }
const ambil = () => bacaData().map((baris) => ({ detail: Object.entries(baris) }));

export default function useLocalData() {
  const [data, setData] = useState(ambil);

  useEffect(() => {
    const segarkan = () => setData(ambil());
    window.addEventListener("storage", segarkan);
    return () => window.removeEventListener("storage", segarkan);
  }, []);

  return { data, loading: false, error: null };
}
