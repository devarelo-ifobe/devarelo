const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const {DatabaseSync}=require('node:sqlite');
const session=require('express-session');
function createStore(directory){
 fs.mkdirSync(directory,{recursive:true});
 fs.mkdirSync(path.join(directory,'hojas-de-vida'),{recursive:true});
 const db=new DatabaseSync(path.join(directory,'Devarelo.sqlite'));
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,username TEXT UNIQUE COLLATE NOCASE NOT NULL,password_hash TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY,data TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS offers(id TEXT PRIMARY KEY,title TEXT NOT NULL,area TEXT NOT NULL,state TEXT NOT NULL,payload TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS candidates(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT UNIQUE COLLATE NOCASE NOT NULL,phone TEXT NOT NULL DEFAULT '',company TEXT NOT NULL DEFAULT '',portfolio TEXT NOT NULL DEFAULT '',bank_consent INTEGER NOT NULL DEFAULT 0,in_bank INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS applications(id TEXT PRIMARY KEY,candidate_id TEXT NOT NULL REFERENCES candidates(id),offer_id TEXT REFERENCES offers(id),area TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'nueva',notes TEXT NOT NULL DEFAULT '',cv_file TEXT NOT NULL,cv_name TEXT NOT NULL,cv_size INTEGER NOT NULL,email_verified INTEGER NOT NULL DEFAULT 0,consent INTEGER NOT NULL,bank_consent INTEGER NOT NULL DEFAULT 0,snapshot TEXT NOT NULL DEFAULT '{}',created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS mail_jobs(id TEXT PRIMARY KEY,application_id TEXT REFERENCES applications(id),kind TEXT NOT NULL,recipient TEXT NOT NULL,subject TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pendiente',attempts INTEGER NOT NULL DEFAULT 0,error TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,sent_at TEXT,dedup_key TEXT UNIQUE NOT NULL);
 CREATE TABLE IF NOT EXISTS email_tokens(hash TEXT PRIMARY KEY,application_id TEXT NOT NULL REFERENCES applications(id),expires INTEGER NOT NULL,used_at TEXT);
 CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT,action TEXT NOT NULL,entity_id TEXT,created_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS application_candidate ON applications(candidate_id);
 CREATE INDEX IF NOT EXISTS application_status ON applications(status);
 CREATE INDEX IF NOT EXISTS mail_status ON mail_jobs(status);`);
 const setting=(key,fallback=null)=>{const row=db.prepare('SELECT value FROM settings WHERE key=?').get(key);return row?JSON.parse(row.value):fallback;};
 const setSetting=(key,value)=>db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(value));
 const secretFile=path.join(directory,'session-secret');
 if(!fs.existsSync(secretFile))fs.writeFileSync(secretFile,crypto.randomBytes(48).toString('base64url'),{mode:0o600});
 const tokenFile=path.join(directory,'activation-token');
 if(!db.prepare('SELECT id FROM users LIMIT 1').get()&&!fs.existsSync(tokenFile))fs.writeFileSync(tokenFile,crypto.randomBytes(32).toString('base64url'),{mode:0o600});
 class SQLiteSessionStore extends session.Store{
  get(sid,callback){try{const row=db.prepare('SELECT data FROM sessions WHERE sid=? AND expires>?').get(sid,Date.now());callback(null,row?JSON.parse(row.data):null);}catch(error){callback(error);}}
  set(sid,data,callback=()=>{}){try{const expires=data.cookie?.expires?new Date(data.cookie.expires).getTime():Date.now()+8*3600000;db.prepare('INSERT INTO sessions VALUES(?,?,?) ON CONFLICT(sid) DO UPDATE SET data=excluded.data,expires=excluded.expires').run(sid,JSON.stringify(data),expires);callback();}catch(error){callback(error);}}
  destroy(sid,callback=()=>{}){try{db.prepare('DELETE FROM sessions WHERE sid=?').run(sid);callback();}catch(error){callback(error);}}
  touch(sid,data,callback=()=>{}){this.set(sid,data,callback);}
 }
 const audit=(userId,action,entityId='')=>db.prepare('INSERT INTO audit(user_id,action,entity_id,created_at) VALUES(?,?,?,?)').run(userId||null,action,entityId,new Date().toISOString());
 return{db,directory,setting,setSetting,audit,sessionSecret:fs.readFileSync(secretFile,'utf8'),sessionStore:new SQLiteSessionStore(),tokenFile};
}
module.exports={createStore};
