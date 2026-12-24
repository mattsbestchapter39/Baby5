const express = require("express");
const { Pool } = require("pg");
const crypto = require("crypto");
const path = require("path");
const app = express();
app.use(express.json({limit:"20kb"}));
app.use(express.static(path.join(__dirname,"public")));
const pool = process.env.DATABASE_URL ? new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes("localhost")?false:{rejectUnauthorized:false}}) : null;
const memoryVotes = new Map();
const milestones=[
{id:"welcome",title:"The adventure begins",detail:"A very special Christmas story is underway.",done:true},
{id:"on-the-way",title:"On the way to meet us",detail:"We'll share confirmed updates here as the family confirms them.",done:false},
{id:"here",title:"Our little Christmas miracle",detail:"The moment we've all been waiting for.",done:false}
];
let ready=false;
async function init(){if(!pool){ready=true;return;}await pool.query("CREATE TABLE IF NOT EXISTS votes (voter_hash TEXT PRIMARY KEY, choice TEXT NOT NULL CHECK(choice IN ('yes','no')), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");ready=true;}
const hash=v=>crypto.createHash("sha256").update(v+(process.env.VOTE_SALT||"baby-adventure")).digest("hex");
app.get("/api/status",async(_req,res)=>{try{if(!ready)await init();let yes=0,no=0;if(pool){const r=await pool.query("SELECT choice,COUNT(*)::int AS total FROM votes GROUP BY choice");for(const row of r.rows)row.choice==="yes"?yes=row.total:no=row.total;}else for(const v of memoryVotes.values())v==="yes"?yes++:no++;res.json({yes,no,total:yes+no,persistent:!!pool,milestones});}catch(e){console.error("status error",e.message);res.status(503).json({error:"Poll is temporarily unavailable."});}});
app.post("/api/vote",async(req,res)=>{const choice=req.body?.choice,voterId=req.body?.voterId;if(!["yes","no"].includes(choice))return res.status(400).json({error:"Choose Yes or No."});if(typeof voterId!=="string"||voterId.length<20||voterId.length>100)return res.status(400).json({error:"Please refresh and try again."});try{if(!ready)await init();const voter=hash(voterId);if(pool){const r=await pool.query("INSERT INTO votes(voter_hash,choice) VALUES($1,$2) ON CONFLICT(voter_hash) DO NOTHING RETURNING choice",[voter,choice]);if(!r.rowCount)return res.status(409).json({error:"A prediction has already been submitted from this browser."});}else{if(memoryVotes.has(voter))return res.status(409).json({error:"A prediction has already been submitted from this browser."});memoryVotes.set(voter,choice);}res.json({ok:true});}catch(e){console.error("vote error",e.message);res.status(503).json({error:"We couldn't record your vote. Please try again."});}});
app.get("/healthz",(_req,res)=>res.json({ok:true}));
app.listen(process.env.PORT||3000,()=>console.log("Baby's Big Adventure is running"));
