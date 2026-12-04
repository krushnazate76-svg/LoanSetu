import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
// Resolve the database beside the server package, not from whichever folder
// happened to be the current working directory when npm starts the server.
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here, '../data');
fs.mkdirSync(dir,{recursive:true});
export const db=new Database(path.join(dir,'loansetu.sqlite'));
db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('admin','manager','agent')),status TEXT DEFAULT 'active',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY,name TEXT NOT NULL,phone TEXT,address TEXT,city TEXT,loan_account_number TEXT UNIQUE,loan_amount REAL,emi_amount REAL,outstanding_amount REAL,days_past_due INTEGER DEFAULT 0,missed_emis INTEGER DEFAULT 0,repayment_history TEXT DEFAULT 'Good',broken_promises INTEGER DEFAULT 0,risk_score INTEGER DEFAULT 0,risk_category TEXT DEFAULT 'Low',contact_preference TEXT DEFAULT 'SMS',contact_restricted INTEGER DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS recovery_cases(id INTEGER PRIMARY KEY,customer_id INTEGER UNIQUE REFERENCES customers(id),assigned_agent_id INTEGER REFERENCES users(id),manager_id INTEGER REFERENCES users(id),priority TEXT DEFAULT 'Normal',status TEXT DEFAULT 'Pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP,updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS visits(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),agent_id INTEGER REFERENCES users(id),visit_date TEXT DEFAULT CURRENT_TIMESTAMP,outcome TEXT,notes TEXT,next_followup_date TEXT,promised_amount REAL,promised_date TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),user_id INTEGER REFERENCES users(id),channel TEXT,message TEXT,status TEXT DEFAULT 'Simulated',sent_at TEXT DEFAULT CURRENT_TIMESTAMP,response TEXT);
CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),amount REAL,payment_date TEXT DEFAULT CURRENT_TIMESTAMP,payment_status TEXT DEFAULT 'Recorded');
CREATE TABLE IF NOT EXISTS activity_logs(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),user_id INTEGER REFERENCES users(id),activity_type TEXT,description TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS promises(id INTEGER PRIMARY KEY,customer_id INTEGER REFERENCES customers(id),promised_amount REAL,promised_date TEXT,status TEXT DEFAULT 'Open',notes TEXT);
CREATE INDEX IF NOT EXISTS idx_customers_risk ON customers(risk_category); CREATE INDEX IF NOT EXISTS idx_cases_agent ON recovery_cases(assigned_agent_id);
`);
// Lightweight migration for databases created by earlier prototype versions.
// SQLite CREATE TABLE IF NOT EXISTS does not add columns to an existing table.
const userColumns = (db.prepare('PRAGMA table_info(users)').all() as any[]).map(c => c.name);
if (!userColumns.includes('status')) db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
const users=[['Aarav Admin','admin@loansetu.demo','Admin@123','admin'],['Meera Shah','manager@loansetu.demo','Manager@123','manager'],['Karan Mehta','manager2@loansetu.demo','Manager@123','manager'],['Pooja Nair','manager3@loansetu.demo','Manager@123','manager'],['Amit Patil','agent@loansetu.demo','Agent@123','agent'],['Sneha Rao','sneha@loansetu.demo','Agent@123','agent'],['Vikram Joshi','vikram@loansetu.demo','Agent@123','agent'],['Neha Kulkarni','neha@loansetu.demo','Agent@123','agent'],['Rohit Deshmukh','rohit@loansetu.demo','Agent@123','agent']];
const upsertDemoUser=db.prepare(`INSERT INTO users(name,email,password_hash,role,status) VALUES(?,?,?,?, 'active') ON CONFLICT(email) DO UPDATE SET name=excluded.name,password_hash=excluded.password_hash,role=excluded.role,status='active'`);
// Keep the published demo credentials valid even when an older local database exists.
for(const [n,e,p,r] of users) upsertDemoUser.run(n,e,bcrypt.hashSync(p,10),r);
const count=(db.prepare('SELECT COUNT(*) n FROM customers').get() as any).n;
if(!count){
 const names=['Rahul Sharma','Priya Patil','Amit Verma','Sneha Deshmukh','Rohan Kulkarni','Neha Joshi','Arjun Singh','Kavita More','Sahil Khan','Ananya Iyer','Manish Gupta','Pallavi Shah','Omkar Pawar','Isha Mehta','Nikhil Jadhav','Aditi Rao','Suresh Yadav','Tanvi Nair','Kunal Bhosale','Mira Shetty'];
 const areas=['Pimpri','Chinchwad','Aundh','Baner','Wakad','Kothrud','Hadapsar','Viman Nagar'];
 const ins=db.prepare(`INSERT INTO customers(name,phone,address,city,loan_account_number,loan_amount,emi_amount,outstanding_amount,days_past_due,missed_emis,repayment_history,broken_promises,risk_score,risk_category) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
 const agentIds=(db.prepare("SELECT id FROM users WHERE role='agent' ORDER BY id").all() as any[]).map(x=>x.id); const mgrIds=(db.prepare("SELECT id FROM users WHERE role='manager'").all() as any[]).map(x=>x.id);
 names.forEach((n,i)=>{const dpd=[8,24,67,42,91,12,75,35,4,58,103,18,82,29,47,6,69,33,115,15][i],miss=[0,1,3,2,4,0,3,1,0,2,5,1,4,1,2,0,3,1,5,0][i],broken=i%4;const score=Math.min(100,Math.round(dpd*.45+miss*9+broken*7+(i%3)*5));const cat=score>=70?'High':score>=40?'Medium':'Low';const cid=ins.run(n,`98${String(10000000+i).slice(-8)}`,`${i+10}, ${areas[i%areas.length]} Road`, 'Pune',`LN${2026000+i}`,200000+(i%5)*100000,4500+(i%4)*100,18000+(i%7)*12500,dpd,miss,i%3===0?'Good':'Irregular',broken,score,cat).lastInsertRowid as number;
 db.prepare('INSERT INTO recovery_cases(customer_id,assigned_agent_id,manager_id,priority,status) VALUES(?,?,?,?,?)').run(cid,agentIds[i%agentIds.length],mgrIds[i%mgrIds.length],cat==='High'?'High':'Normal',i%5===0?'In Progress':i%6===0?'Recovered':'Pending');
 if(i%3===0)db.prepare('INSERT INTO visits(customer_id,agent_id,outcome,notes,next_followup_date) VALUES(?,?,?,?,?)').run(cid,agentIds[i%agentIds.length],'Follow-up Required','Customer requested a convenient callback.','2026-12-05');
 if(i%4===0)db.prepare('INSERT INTO reminders(customer_id,user_id,channel,message,status) VALUES(?,?,?,?,?)').run(cid,1,'SMS','Demo reminder: please review your loan account and contact support.','Simulated');
 if(i%5===0)db.prepare('INSERT INTO payments(customer_id,amount) VALUES(?,?)').run(cid,5000+(i*250));
 db.prepare('INSERT INTO activity_logs(customer_id,user_id,activity_type,description) VALUES(?,?,?,?)').run(cid,1,'Case Created','Recovery case added to the shared customer record.');
 });
}
