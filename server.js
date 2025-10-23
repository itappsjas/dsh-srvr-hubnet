require("dotenv").config();
const express = require("express");
const axios = require("axios");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3001;

// Konfigurasi koneksi database
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "hubnet",
  password: process.env.DB_PASS || "JasHubnet2025#",
  database: process.env.DB_NAME || "hubnet",
};

// API endpoint eksternal
const API_URL = "http://139.5.150.205:3002/api/hubnet";

// Fungsi ambil data dan simpan ke database
async function fetchAndSaveData() {
  let connection;
  try {
    console.log("📡 Mengambil data dari API...");
    const response = await axios.get(API_URL);
    const data = response.data;

    if (!Array.isArray(data) || data.length === 0) {
      console.log("⚠️ Tidak ada data yang diterima dari API.");
      return;
    }

    connection = await mysql.createConnection(dbConfig);
    console.log("✅ Terhubung ke database MySQL.");

    const insertQuery = `
      INSERT INTO epost_dt_hubnet_dsh (
        AWB_NO, COD_FLT_CAR, COD_FLT_NUM, FLT_NUMBER, DAT_FLT_ORI,
        PORT_ORI, PORT_DIS, SHIPMENT_ORI, SHIPMENT_DIS, QTY_SHP_PCS,
        QTY_SHP_WGT, QTY_SHP_VOL, CHG_WGT, DES_NOG, COD_COM, COD_SUB_COM,
        DES_BC11_EXP, DAT_BC11_EXP, FLG_IMP_EXP, FLG_DOM_ITL, SENT_STATUS,
        RF_ID, DAT_RFID, is_uploaded
      )
      VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `;

    let insertedCount = 0;
    for (const item of data) {
      try {
        await connection.execute(insertQuery, [
          item.AWB_NO || "",
          item.COD_FLT_CAR || "",
          item.COD_FLT_NUM || "",
          item.FLT_NUMBER || "",
          item.DAT_FLT_ORI || null,
          item.PORT_ORI || "",
          item.PORT_DIS || "",
          item.SHIPMENT_ORI || null,
          item.SHIPMENT_DIS || null,
          item.QTY_SHP_PCS || 0,
          item.QTY_SHP_WGT || 0,
          item.QTY_SHP_VOL || 0.0,
          item.CHG_WGT || null,
          item.DES_NOG || "",
          item.COD_COM || null,
          item.COD_SUB_COM || null,
          item.DES_BC11_EXP || "",
          item.DAT_BC11_EXP || "",
          item.FLG_IMP_EXP || "",
          item.FLG_DOM_ITL || "",
          item.SENT_STATUS || "N",
          item.RF_ID || null,
          item.DAT_RFID || null,
          item.is_uploaded || null,
        ]);
        insertedCount++;
      } catch (err) {
        console.error("❌ Gagal insert baris:", err.message);
      }
    }

    console.log(`✅ Selesai! Total data tersimpan: ${insertedCount}`);
  } catch (err) {
    console.error("❌ Error utama:", err.message);
  } finally {
    if (connection) await connection.end();
  }
}

// Endpoint manual untuk trigger fetch
app.get("/fetch", async (req, res) => {
  await fetchAndSaveData();
  res.send("✅ Proses ambil dan simpan data selesai. Lihat log di console.");
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://0.0.0.0:${PORT}`);
});
