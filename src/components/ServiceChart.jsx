import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useSheetData from "../useSheetData.js";
import { JENIS_LAYANAN, cocokJenis } from "../JenisLayanan.js";

// =====================================
// SERVICE CHART COMPONENT
// =====================================

export default function ServiceChart() {
  const { data: pelayanan } = useSheetData();

  // Jumlah permohonan untuk tiap jenis pelayanan
  const data = JENIS_LAYANAN.map((j) => ({
    name: j.label,
    jumlah: pelayanan.filter((d) => cocokJenis(d.jenis, j.label)).length,
  }));

  return (
    <section className="panel">

      {/* PANEL HEADING */}
      <div className="panel-heading">
        <div>
          <h2>Komposisi Jenis Pelayanan</h2>
          <p className="muted">
            Jumlah permohonan per jenis layanan
          </p>
        </div>
      </div>

      {/* CHART CONTAINER */}
      <div
        style={{
          width: "100%",
          height: 260,
        }}
      >
        <ResponsiveContainer>
          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 4,
              right: 18,
              left: 12,
              bottom: 4,
            }}
          >

            {/* GRID */}
            <CartesianGrid
              stroke="#edf1f6"
              horizontal={false}
            />

            {/* X AXIS */}
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{
                fill: "#8190a5",
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
            />

            {/* Y AXIS */}
            <YAxis
              type="category"
              dataKey="name"
              width={125}
              tick={{
                fill: "#61738b",
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
            />

            {/* TOOLTIP */}
            <Tooltip />

            {/* BAR */}
            <Bar
              dataKey="jumlah"
              fill="#3978b9"
              radius={[0, 5, 5, 0]}
              barSize={22}
            />

          </BarChart>
        </ResponsiveContainer>
      </div>

    </section>
  );
}