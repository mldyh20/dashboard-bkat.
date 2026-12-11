import React, { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import { APPS_SCRIPT_URL } from "./config.js";
import "./Login.css";

export default function Login({ onNavigate, onLogin }) {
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
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              required
            />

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