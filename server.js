
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pg from "pg";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes("railway") ? { rejectUnauthorized: false } : undefined });
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({limit:"30kb"}));
app.use(express.static(path.join(__dirname,"public")));
app.use("/api", rateLimit({windowMs: 15*60*1000, limit: 40, standardHeaders: true, legacyHeaders: false}));

await pool.query(`
CREATE TABLE IF NOT EXISTS tickets (
 id BIGSERIAL PRIMARY KEY,
 code VARCHAR(16) UNIQUE NOT NULL,
 name VARCHAR(100) NOT NULL,
 email VARCHAR(254) NOT NULL,
 category VARCHAR(40) NOT NULL,
 subject VARCHAR(160) NOT NULL,
 message TEXT NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'Open',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS tickets_created_at_idx ON tickets(created_at DESC);
`);

function clean(v,max){ return String(v ?? "").trim().slice(0,max); }
function admin(req,res,next){
 const auth=req.headers.authorization||"";
 const supplied=auth.startsWith("Bearer ")?auth.slice(7):"";
 if(!ADMIN_PASSWORD || !crypto.timingSafeEqual(Buffer.from(supplied.padEnd(128).slice(0,128)),Buffer.from(ADMIN_PASSWORD.padEnd(128).slice(0,128)))) return res.status(401).json({error:"Unauthorized"});
 next();
}
app.post("/api/tickets", async (req,res)=>{
 try{
  const name=clean(req.body.name,100), email=clean(req.body.email,254).toLowerCase(), category=clean(req.body.category,40), subject=clean(req.body.subject,160), message=clean(req.body.message,5000);
  if(!name||!email||!email.includes("@")||!category||!subject||message.length<15) return res.status(400).json({error:"Please complete every field. Your description must be at least 15 characters."});
  const code="PN-"+crypto.randomBytes(4).toString("hex").toUpperCase();
  const {rows}=await pool.query("INSERT INTO tickets(code,name,email,category,subject,message) VALUES($1,$2,$3,$4,$5,$6) RETURNING code,created_at",[code,name,email,category,subject,message]);
  res.status(201).json(rows[0]);
 }catch(e){console.error(e);res.status(500).json({error:"We couldn't submit your request. Please try again."});}
});
app.post("/api/lookup", async(req,res)=>{
 const code=clean(req.body.code,16).toUpperCase(), email=clean(req.body.email,254).toLowerCase();
 if(!code||!email) return res.status(400).json({error:"Enter your reference number and email."});
 const {rows}=await pool.query("SELECT code,category,subject,status,created_at,updated_at FROM tickets WHERE code=$1 AND email=$2",[code,email]);
 if(!rows.length) return res.status(404).json({error:"No matching request found. Check your reference number and email."});
 res.json(rows[0]);
});
app.get("/api/admin/tickets",admin,async(req,res)=>{
 const {rows}=await pool.query("SELECT code,name,email,category,subject,message,status,created_at FROM tickets ORDER BY created_at DESC LIMIT 200");
 res.json(rows);
});
app.patch("/api/admin/tickets/:code",admin,async(req,res)=>{
 const status=clean(req.body.status,20);
 if(!["Open","In Progress","Resolved"].includes(status)) return res.status(400).json({error:"Invalid status"});
 const {rows}=await pool.query("UPDATE tickets SET status=$1,updated_at=NOW() WHERE code=$2 RETURNING code,status,updated_at",[status,clean(req.params.code,16).toUpperCase()]);
 if(!rows.length) return res.status(404).json({error:"Ticket not found"});
 res.json(rows[0]);
});
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`PushNest Support running on ${PORT}`));
