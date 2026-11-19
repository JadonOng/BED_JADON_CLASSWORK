const express = require("express");
const sql = require("mssql"); // new line
const app = express();
require ("dotenv").config();

console.log(process.env.DB_USER);
console.log(process.env.DB_PASSWORD);
console.log(process.env.DB_SERVER);
console.log(process.env.DB_DATABASE);


app.get("/categories", (req, res) => {
  res.json([
    { id: 1, name: "Fiction" },
    { id: 2, name: "Non-Fiction" },
    { id: 3, name: "Biography" },
  ]);
});
app.get("/", (req, res) => {
  res.send("Welcome to the Book Category API");
});
app.get("/db-test", async (req, res) => {
  try {
    const pool = await sql.connect({
      server: process.env.DB_SERVER || "localhost",
      port: Number(process.env.DB_PORT || 1433),
      database: process.env.DB_DATABASE,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      options: { trustServerCertificate: true },
    });
    const result = await pool
      .request()
      .query("SELECT COUNT(*) AS Total FROM Author");
    await pool.close();
    res.json({ connected: true, authors: result.recordset[0].Total });
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message });
  }
});
app.listen(3000, () => {
  console.log("Listening on port 3000");
});
