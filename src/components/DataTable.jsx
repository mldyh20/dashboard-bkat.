import React from "react";
import "./DataTable.css";

export default function DataTable({ data, onPilih }) {
  return (
    <div className="table-scroll">
      <table className="service-table">
        <thead>
          <tr>
            <th>Nama Pemohon</th>
            <th>Instansi</th>
            <th>Jenis Pelayanan</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <tr key={`${item.nama}-${index}`}>
                <td className="person-name">
                  {onPilih ? (
                    <button
                      type="button"
                      className="person-link"
                      title="Klik untuk melihat detail"
                      onClick={() => onPilih(item)}
                    >
                      {item.nama}
                    </button>
                  ) : (
                    item.nama
                  )}
                </td>

                <td>{item.instansi}</td>

                <td>{item.jenis}</td>

                <td>
                  <span
                    className={`status ${
                      item.status === "Selesai"
                        ? "done"
                        : "process"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="empty-row">
                Data tidak ditemukan.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}