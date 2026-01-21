const express=require("express");
const cors=require("cors");
require("dotenv").config();
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});
const app=express();
app.use(cors());
app.use(express.json());
app.get("/",(req,res)=>{res.json({message:"API e-Cuti PNS siap!"});});
app.get("/api/status",(req,res)=>{res.json({status:"online",timestamp:new Date().toISOString(),version:"1.0.0"});});
app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ db_status: "connected", time: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ db_status: "error", error: error.message });
  }
});
const PORT=process.env.PORT||3000;
const cutiRoutes = require('./routes/cuti');
app.use('/api', cutiRoutes);
app.listen(PORT,()=>{console.log("Server jalan di port "+PORT);});