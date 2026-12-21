const crypto=require('crypto');
const nodemailer=require('nodemailer');
function createMailer(store,{transport:injectedTransport}={}){
 const {db,setting}=store;
 let busy=false;
 const configuration=()=>{
  const saved=setting('smtp',{});
  return{...saved,host:process.env.SMTP_HOST||saved.host||'',port:Number(process.env.SMTP_PORT||saved.port||587),secure:process.env.SMTP_SECURE?process.env.SMTP_SECURE==='true':Boolean(saved.secure),user:process.env.SMTP_USER||saved.user||'',password:process.env.SMTP_PASSWORD||saved.password||'',authMode:process.env.SMTP_AUTH_MODE||saved.authMode||'password',accessToken:process.env.SMTP_ACCESS_TOKEN||saved.accessToken||'',from:process.env.MAIL_FROM||saved.from||'',hrEmail:process.env.HR_EMAIL||saved.hrEmail||''};
 };
 const configured=()=>{const c=configuration();return Boolean(injectedTransport||(c.host&&c.from&&(!c.user||(c.authMode==='oauth2'?c.accessToken:c.password))));};
 const transport=()=>{if(injectedTransport)return injectedTransport;const c=configuration();const auth=c.user?(c.authMode==='oauth2'?{type:'OAuth2',user:c.user,accessToken:c.accessToken}:{user:c.user,pass:c.password}):undefined;return nodemailer.createTransport({host:c.host,port:c.port,secure:c.secure,requireTLS:!c.secure,auth,connectionTimeout:12000,socketTimeout:20000,tls:{minVersion:'TLSv1.2'}});};
 function enqueue({applicationId=null,kind,to,subject,body,key}){
  const id=crypto.randomUUID();
  db.prepare('INSERT OR IGNORE INTO mail_jobs(id,application_id,kind,recipient,subject,body,created_at,dedup_key) VALUES(?,?,?,?,?,?,?,?)').run(id,applicationId,kind,to,subject,body,new Date().toISOString(),key);
  return id;
 }
 async function processQueue(){
  if(busy||!configured())return{configured:configured(),processed:0};
  busy=true;let processed=0;
  try{
   const smtp=transport();
   const jobs=db.prepare("SELECT * FROM mail_jobs WHERE status='pendiente' ORDER BY created_at LIMIT 5").all();
   for(const job of jobs){
    db.prepare("UPDATE mail_jobs SET status='enviando',attempts=attempts+1 WHERE id=?").run(job.id);
    try{
     const c=configuration();
     const result=await smtp.sendMail({from:{name:'Zentrix Technologies',address:c.from||'pruebas@example.com'},to:job.recipient,subject:job.subject,text:job.body,messageId:`<${job.id}@zentrix-notificaciones.local>`});
     if(result.rejected?.length||!result.accepted?.length)throw Error('El servidor de correo no aceptó al destinatario.');
     db.prepare("UPDATE mail_jobs SET status='enviado',sent_at=?,error='' WHERE id=?").run(new Date().toISOString(),job.id);
    }catch(error){
     const message=error.code?`No se pudo enviar (${String(error.code).slice(0,60)}).`:'No se pudo confirmar el envío con el servidor SMTP.';
     db.prepare("UPDATE mail_jobs SET status='fallido',error=? WHERE id=?").run(message,job.id);
    }
    processed++;
   }
   if(!injectedTransport&&typeof smtp.close==='function')smtp.close();
  }finally{busy=false;}
  return{configured:true,processed};
 }
 // Una interrupción puede dejar un mensaje con resultado incierto. No se reenvía automáticamente.
 db.prepare("UPDATE mail_jobs SET status='fallido',error='Envío interrumpido; revisar antes de reintentar.' WHERE status='enviando'").run();
 return{configuration,configured,enqueue,processQueue,verify:async()=>{if(!configured())throw Error('Configura primero el remitente y el servidor SMTP.');return transport().verify();}};
}
module.exports={createMailer};
