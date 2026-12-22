import React, { useState } from "react";
import { AKUN } from "./akun.js";
import "./Masuk.css";

export default function Masuk({ onMasuk }) {
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [salah, setSalah] = useState(false);

  const kirim = (e) => {
    e.preventDefault();
    const akun = AKUN.find((a) => a.email === email.trim().toLowerCase() && a.sandi === sandi);
    if (akun) onMasuk(akun);
    else setSalah(true);
  };

  return (
    <div className="masuk-latar">
      <form className="masuk-kotak" onSubmit={kirim}>
        <h1>Selamat Datang Di Pelayanan Sistem Air Tanah</h1>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Kata sandi
          <input type="password" value={sandi} onChange={(e) => setSandi(e.target.value)} required />
        </label>
        {salah && <p className="masuk-salah">Email atau kata sandi salah.</p>}
        <button type="submit">Masuk</button>
      </form>
    </div>
  );
}