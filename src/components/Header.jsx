import React from "react";
import "./Header.css";

export default function Header() {
  return (
    <header className="app-header">
      <div className="app-header-teks">
        <p className="app-header-sapaan">
          <span className="app-header-selamat">Selamat Datang di</span>
          <span className="app-header-portal">PORTAL INFORMASI</span>
        </p>
        <p className="app-header-judul">
          Pelayanan Data dan Informasi Air Tanah
        </p>
      </div>

      <div className="app-header-status">
        <span className="app-header-dot" />
        Dashboard Publik
      </div>
    </header>
  );
}