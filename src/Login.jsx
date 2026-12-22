import React, { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import { APPS_SCRIPT_URL } from "./config.js";
import { AKUN } from "./akun.js";
import logo from "./logo.png";
import "./Login.css";

// Satu file untuk dua login:
// - <Login onMasuk={...} />               -> halaman masuk (email + sandi)
// - <Login onNavigate onLogin />          -> Login Admin (sandi saja)
export default function Login(props) {
  return props.onMasuk ? <HalamanMasuk {...props} /> : <LoginAdmin {...props} />;
}

function HalamanMasuk({ onMasuk }) {
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihat, setLihat] = useState(false);
  const [salah, setSalah] = useState(false);

  const kirim = (e) => {
    e.preventDefault();
    const akun = AKUN.find((a) => a.email === email.trim().toLowerCase() && a.sandi === sandi);
    if (akun) onMasuk(akun);
    else setSalah(true);
  };

  const isiAkun = (a) => {
    setEmail(a.email);
    setSandi(a.sandi);
    setSalah(false);
  };

  return (
    <div className="lgn-halaman">
      <section className="lgn-kiri">
        <img src={logo} alt="Logo BKAT" className="lgn-logo" />
        <h1>BKAT</h1>
        <p className="lgn-balai">Balai Konservasi Air Tanah</p>
        <h2>Selamat Datang di Pelayanan Sistem Air Tanah</h2>
      </section>

      <section className="lgn-kanan">
        <form className="lgn-kartu" onSubmit={kirim}>
          <h3>Masuk</h3>
          <p className="lgn-sub">Gunakan akun Anda untuk melanjutkan.</p>

          <label htmlFor="lgn-email">Email</label>
          <input id="lgn-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="lgn-sandi">Kata sandi</label>
          <div className="lgn-sandi">
            <input
              id="lgn-sandi"
              type={lihat ? "text" : "password"}
              value={sandi}
              onChange={(e) => setSandi(e.target.value)}
              required
            />
            <button type="button" onClick={() => setLihat(!lihat)}>
              {lihat ? "Sembunyikan" : "Lihat"}
            </button>
          </div>

          {salah && <div className="lgn-error">Email atau kata sandi salah.</div>}

          <button type="submit" className="lgn-masuk">Masuk</button>

          {/* Hanya muncul saat npm run dev */}
          {import.meta.env.DEV && (
            <div className="lgn-uji">
              <strong>Akun Percobaan</strong>
              <small>Klik untuk mengisi otomatis.</small>
              {AKUN.map((a) => (
                <button key={a.email} type="button" onClick={() => isiAkun(a)}>
                  <span>{a.nama}</span>
                  <code>{a.email}</code>
                </button>
              ))}
            </div>
          )}
        </form>
      </section>
    </div>
  );
}

function LoginAdmin({ onNavigate, onLogin }) {
  const [password, setPassword] = useState("");
  const [kirim, setKirim] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setKirim(true);
    setError("");
    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "login", password }),
      });
      const hasil = await res.json();
      if (!hasil.ok) throw new Error(hasil.error || "Login gagal");
      onLogin(hasil.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setKirim(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage="login" onNavigate={onNavigate} />
      <main className="main-content">
        <Header />
        <div className="lg-wrap">
          <form className="lg-card" onSubmit={submit}>
            <span className="lg-eyebrow">Khusus Admin</span>
            <h2>Login Admin</h2>
            <p>Masukkan kata sandi admin untuk menambah data.</p>

            <label>Kata sandi</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />

            {error && <div className="lg-error">{error}</div>}

            <div className="lg-actions">
              <button type="button" className="lg-btn ghost" onClick={() => onNavigate("dashboard")}>
                Kembali
              </button>
              <button type="submit" className="lg-btn primary" disabled={kirim}>
                {kirim ? "Memeriksa..." : "Masuk"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}