const express=require('express');
const session=require('express-session');
const helmet=require('helmet');
const {rateLimit}=require('express-rate-limit');
const multer=require('multer');
const bcrypt=require('bcryptjs');
const crypto=require('crypto');
const fs=require('fs');
const path=require('path');
const os=require('os');
const {execFileSync}=require('child_process');
const {createStore}=require('./almacen.cjs');
const {createMailer}=require('./correos.cjs');
const AREAS=['distribucion','desarrollo','calidad','otros'];
const STATES=['nueva','en_revision','preseleccionada','seleccionada','no_seleccionada','retirada'];
const EMAIL=/^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/;
const clean=(value,max=200)=>typeof value==='string'?value.trim().slice(0,max):'';
const now=()=>new Date().toISOString();
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
const equal=(a,b)=>{const left=Buffer.from(String(a)),right=Buffer.from(String(b));return left.length===right.length&&crypto.timingSafeEqual(left,right);};
function createApplication(options={}){
 const root=options.root||path.resolve(__dirname,'..');
 const defaultPrivate=process.platform==='win32'?path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local'),'Zentrix','Talento'):path.join(os.homedir(),'.local','share','zentrix-talento');
 const privateDirectory=options.privateDirectory||process.env.ZENTRIX_PRIVATE_DIR||defaultPrivate;
 const store=createStore(privateDirectory);
 const {db,setting,setSetting,audit}=store;
 const mailer=createMailer(store,{transport:options.mailTransport});
 const publicURL=()=>setting('publicURL',process.env.PUBLIC_URL||'http://127.0.0.1:5173');
 const contact=JSON.parse(fs.readFileSync(path.join(root,'data/contacto.json'),'utf8'));
 if(!setting('smtp'))setSetting('smtp',{from:contact.email||'',hrEmail:contact.email||'',host:'',port:587,secure:false,user:'',password:'',authMode:'password',accessToken:''});
 if(!setting('offersSeeded',false)){
  const initial=options.seedOffers||JSON.parse(fs.readFileSync(path.join(root,'data/ofertas.json'),'utf8'));
  for(const offer of initial)db.prepare('INSERT OR IGNORE INTO offers VALUES(?,?,?,?,?,?,?)').run(offer.id,offer.titulo,offer.area,offer.estado,JSON.stringify(offer),now(),now());
  setSetting('offersSeeded',true);
 }
 const hasAdmin=()=>Boolean(db.prepare('SELECT id FROM users LIMIT 1').get());
 if(!hasAdmin()){
  const token=fs.readFileSync(store.tokenFile,'utf8');
  const url=new URL('/admin/activar.html',publicURL());url.searchParams.set('token',token);
  fs.writeFileSync(path.join(privateDirectory,'primer-acceso.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Activar panel Zentrix</title><body style="font:18px system-ui;padding:50px;background:#f4f7fc;color:#0a1f44"><h1>Tu panel privado de Zentrix</h1><p>Este acceso es personal y sirve para crear el primer administrador.</p><p><a href="${url.href}">Crear mi usuario y contraseña</a></p><p>El enlace deja de funcionar cuando se crea la cuenta.</p></body></html>`,{mode:0o600});
 }
 function syncOffers(){
  if(options.publishOffers)return options.publishOffers(db.prepare('SELECT payload FROM offers').all().map(row=>JSON.parse(row.payload)));
  const offers=db.prepare('SELECT payload FROM offers ORDER BY created_at DESC').all().map(row=>JSON.parse(row.payload));
  fs.writeFileSync(path.join(root,'data/ofertas.json'),JSON.stringify(offers,null,2)+'\n');
  execFileSync(process.execPath,['scripts/generar-trabaja.cjs'],{cwd:root,stdio:'pipe',timeout:15000});
  for(const offer of offers.filter(o=>o.estado==='borrador')){
   const file=path.join(root,'html/trabaja-con-nosotros/ofertas',offer.id+'.html');
   if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(offer.id)&&fs.existsSync(file))fs.unlinkSync(file);
  }
 }
 const app=express();
 app.disable('x-powered-by');
 app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'"],imgSrc:["'self'",'data:'],fontSrc:["'self'",'data:'],connectSrc:["'self'"],objectSrc:["'none'"],baseUri:["'self'"],formAction:["'self'"],upgradeInsecureRequests:null}},crossOriginEmbedderPolicy:false}));
 app.use(express.json({limit:'64kb'}));
 app.use('/api',session({name:'zentrix.sid',secret:store.sessionSecret,resave:false,saveUninitialized:false,rolling:true,store:store.sessionStore,cookie:{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:8*3600000}}));
 app.use('/admin',session({name:'zentrix.sid',secret:store.sessionSecret,resave:false,saveUninitialized:false,rolling:true,store:store.sessionStore,cookie:{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:8*3600000}}));
 app.use((req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
 const originGuard=(req,res,next)=>{
  if(['GET','HEAD','OPTIONS'].includes(req.method))return next();
  const origin=req.headers.origin;
  const allowed=new Set([new URL(publicURL()).origin]);
  if(['127.0.0.1','localhost','[::1]'].includes(req.hostname))allowed.add(`${req.protocol}://${req.get('host')}`);
  if(origin&&!allowed.has(origin))return res.status(403).json({error:'Origen de la solicitud no permitido.'});
  next();
 };
 app.use('/api',originGuard);
 const requireUser=(req,res,next)=>req.session.userId?next():res.status(401).json({error:'Inicia sesión para continuar.'});
 const csrf=(req,res,next)=>{
  if(['GET','HEAD'].includes(req.method))return next();
  if(!req.session.csrf||!equal(req.get('x-csrf-token')||'',req.session.csrf))return res.status(403).json({error:'La sesión de seguridad cambió. Actualiza la página.'});
  next();
 };
 const loginLimiter=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Demasiados intentos. Intenta nuevamente en unos minutos.'}});
 const applyLimiter=rateLimit({windowMs:60*60*1000,limit:20,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Se alcanzó el límite de envíos. Intenta más tarde.'}});
 const regenerate=req=>new Promise((resolve,reject)=>req.session.regenerate(error=>error?reject(error):resolve()));
 app.get('/api/auth/session',(req,res)=>{
  if(!req.session.csrf)req.session.csrf=crypto.randomBytes(32).toString('base64url');
  const user=req.session.userId?db.prepare('SELECT id,username FROM users WHERE id=?').get(req.session.userId):null;
  res.json({authenticated:Boolean(user),user:user||null,csrf:req.session.csrf,setupRequired:!hasAdmin()});
 });
 app.post('/api/auth/setup',loginLimiter,csrf,async(req,res)=>{
  if(hasAdmin()||!fs.existsSync(store.tokenFile)||!equal(clean(req.body.activationToken,100),fs.readFileSync(store.tokenFile,'utf8')))return res.status(403).json({error:'El enlace de activación no es válido o ya fue utilizado.'});
  const username=clean(req.body.username,80),password=req.body.password;
  if(!/^[a-zA-Z0-9@._-]{3,80}$/.test(username)||typeof password!=='string'||password.length<12||password.length>64||Buffer.byteLength(password)>72||password!==req.body.confirmation)return res.status(400).json({error:'Revisa el usuario y la contraseña. Utiliza de 12 a 64 caracteres y confirma la misma contraseña.'});
  const passwordHash=await bcrypt.hash(password,12);
  db.exec('BEGIN IMMEDIATE');
  try{
   if(hasAdmin())throw Error('La cuenta ya fue creada.');
   const id=crypto.randomUUID();db.prepare('INSERT INTO users VALUES(?,?,?,?)').run(id,username,passwordHash,now());
   db.exec('COMMIT');
   fs.unlinkSync(store.tokenFile);
   fs.writeFileSync(path.join(privateDirectory,'primer-acceso.html'),'<!doctype html><meta charset="utf-8"><p>La cuenta ya está activada. <a href="'+new URL('/admin/login.html',publicURL()).href+'">Iniciar sesión</a></p>');
   await regenerate(req);req.session.userId=id;req.session.csrf=crypto.randomBytes(32).toString('base64url');audit(id,'cuenta_creada',id);
   res.status(201).json({ok:true,csrf:req.session.csrf});
  }catch(error){if(db.isTransaction)db.exec('ROLLBACK');throw error;}
 });
 app.post('/api/auth/login',loginLimiter,csrf,async(req,res)=>{
  const user=db.prepare('SELECT * FROM users WHERE username=?').get(clean(req.body.username,80));
  const password=typeof req.body.password==='string'?req.body.password:'';
  if(!user||password.length>128||!await bcrypt.compare(password,user.password_hash))return res.status(401).json({error:'Usuario o contraseña incorrectos.'});
  await regenerate(req);req.session.userId=user.id;req.session.csrf=crypto.randomBytes(32).toString('base64url');audit(user.id,'inicio_sesion',user.id);res.json({ok:true,csrf:req.session.csrf});
 });
 app.post('/api/auth/logout',requireUser,csrf,(req,res)=>req.session.destroy(()=>{res.clearCookie('zentrix.sid',{path:'/'});res.json({ok:true});}));
 app.post('/api/auth/password',requireUser,csrf,async(req,res)=>{
  const user=db.prepare('SELECT * FROM users WHERE id=?').get(req.session.userId),password=req.body.password;
  if(!await bcrypt.compare(String(req.body.currentPassword||''),user.password_hash))return res.status(400).json({error:'La contraseña actual no es correcta.'});
  if(typeof password!=='string'||password.length<12||password.length>64||Buffer.byteLength(password)>72||password!==req.body.confirmation)return res.status(400).json({error:'Revisa la nueva contraseña y su confirmación.'});
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(await bcrypt.hash(password,12),user.id);
  db.prepare('DELETE FROM sessions').run();await regenerate(req);req.session.userId=user.id;req.session.csrf=crypto.randomBytes(32).toString('base64url');audit(user.id,'cambio_contraseña',user.id);res.json({ok:true,csrf:req.session.csrf});
 });
 app.use('/api/admin',requireUser,csrf);
 const appQuery=`SELECT a.*,c.name,c.email,c.phone,c.company,c.portfolio,c.in_bank,c.bank_consent AS candidate_bank_consent FROM applications a JOIN candidates c ON c.id=a.candidate_id`;
 const applicationView=row=>row?{...row,...JSON.parse(row.snapshot||'{}')}:row;
 app.get('/api/admin/resumen',(req,res)=>res.json({counts:{ofertas:db.prepare("SELECT count(*) AS n FROM offers WHERE state='abierta'").get().n,postulaciones:db.prepare('SELECT count(*) AS n FROM applications').get().n,nuevas:db.prepare("SELECT count(*) AS n FROM applications WHERE status='nueva'").get().n,seleccionadas:db.prepare("SELECT count(*) AS n FROM applications WHERE status='seleccionada'").get().n,banco:db.prepare('SELECT count(*) AS n FROM candidates WHERE in_bank=1').get().n,correos:db.prepare("SELECT count(*) AS n FROM mail_jobs WHERE status IN ('pendiente','fallido')").get().n},recent:db.prepare(appQuery+' ORDER BY a.created_at DESC LIMIT 6').all(),smtpConfigured:mailer.configured()}));
 app.get('/api/admin/ofertas',(req,res)=>res.json(db.prepare('SELECT * FROM offers ORDER BY updated_at DESC').all().map(row=>({...JSON.parse(row.payload),created_at:row.created_at,updated_at:row.updated_at,postulaciones:db.prepare('SELECT count(*) AS n FROM applications WHERE offer_id=?').get(row.id).n}))));
 function validateOffer(body,id){
  const offer={id,titulo:clean(body.titulo,160),area:clean(body.area,30),estado:clean(body.estado,20),resumen:clean(body.resumen,700),descripcion:clean(body.descripcion,8000),modalidad:clean(body.modalidad,100),vinculacion:clean(body.vinculacion,100),ubicacion:clean(body.ubicacion,150)};
  for(const field of ['funciones','requisitos','condiciones'])offer[field]=Array.isArray(body[field])?body[field].map(text=>clean(text,600)).filter(Boolean).slice(0,25):[];
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||id.length>90||!offer.titulo||!offer.resumen||!AREAS.includes(offer.area)||!['borrador','abierta','cerrada'].includes(offer.estado))throw Object.assign(Error('Completa el título, resumen, área y estado de la oferta.'),{status:400});
  return offer;
 }
 app.post('/api/admin/ofertas',(req,res)=>{
  const id=clean(req.body.id,90)||'oferta-'+crypto.randomBytes(6).toString('hex');
  if(db.prepare('SELECT id FROM offers WHERE id=?').get(id))return res.status(409).json({error:'Ya existe una oferta con ese identificador.'});
  const offer=validateOffer(req.body,id);db.prepare('INSERT INTO offers VALUES(?,?,?,?,?,?,?)').run(id,offer.titulo,offer.area,offer.estado,JSON.stringify(offer),now(),now());
  syncOffers();audit(req.session.userId,'oferta_creada',id);res.status(201).json(offer);
 });
 app.put('/api/admin/ofertas/:id',(req,res)=>{
  const existing=db.prepare('SELECT * FROM offers WHERE id=?').get(req.params.id);if(!existing)return res.status(404).json({error:'Oferta no encontrada.'});
  const offer=validateOffer(req.body,existing.id);db.prepare('UPDATE offers SET title=?,area=?,state=?,payload=?,updated_at=? WHERE id=?').run(offer.titulo,offer.area,offer.estado,JSON.stringify(offer),now(),offer.id);
  syncOffers();audit(req.session.userId,'oferta_actualizada',offer.id);res.json(offer);
 });
 app.get('/api/admin/postulaciones',(req,res)=>{
  const q=clean(req.query.q,100).toLowerCase();let rows=db.prepare(appQuery+' ORDER BY a.created_at DESC LIMIT 1000').all();
  if(req.query.estado)rows=rows.filter(row=>row.status===req.query.estado);if(req.query.area)rows=rows.filter(row=>row.area===req.query.area);if(q)rows=rows.filter(row=>`${row.name} ${row.email} ${row.company}`.toLowerCase().includes(q));
  res.json(rows.map(applicationView));
 });
 app.get('/api/admin/postulaciones/:id',(req,res)=>{const row=applicationView(db.prepare(appQuery+' WHERE a.id=?').get(req.params.id));if(!row)return res.status(404).json({error:'Postulación no encontrada.'});const offer=row.offer_id?db.prepare('SELECT title FROM offers WHERE id=?').get(row.offer_id):null;res.json({...row,offerTitle:offer?.title||null});});
 app.get('/api/admin/postulaciones/:id/cv',(req,res)=>{
  const row=db.prepare('SELECT cv_file,cv_name FROM applications WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({error:'Archivo no encontrado.'});
  if(!/^[0-9a-f-]+\.pdf$/.test(row.cv_file))return res.status(404).end();
  const file=path.join(privateDirectory,'hojas-de-vida',row.cv_file);if(!fs.existsSync(file))return res.status(404).json({error:'El archivo ya no está disponible.'});
  audit(req.session.userId,'descarga_cv',req.params.id);res.type('application/pdf');res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");res.download(file,row.cv_name);
 });
 app.post('/api/admin/postulaciones/:id/confirmacion',(req,res)=>{
  const row=applicationView(db.prepare(appQuery+' WHERE a.id=?').get(req.params.id));if(!row)return res.status(404).json({error:'Postulación no encontrada.'});
  if(row.email_verified)return res.status(409).json({error:'El correo ya está confirmado.'});
  const token=crypto.randomBytes(32).toString('base64url');
  const link=new URL('/html/trabaja-con-nosotros/confirmar-correo.html',publicURL());link.searchParams.set('token',token);
  db.prepare('INSERT INTO email_tokens VALUES(?,?,?,NULL)').run(hash(token),row.id,Date.now()+72*3600000);
  mailer.enqueue({applicationId:row.id,kind:'acuse',to:row.email,subject:'Zentrix · Confirma el correo de tu postulación',body:`Hola ${row.name},\n\nConfirma el correo de tu postulación abriendo el siguiente enlace y pulsando el botón:\n${link.href}\n\nEl enlace es válido durante 72 horas.\n\nZentrix Technologies`,key:'confirmacion:'+row.id+':'+Math.floor(Date.now()/300000)});
  audit(req.session.userId,'reenvio_confirmacion',row.id);res.json({ok:true});
 });
 app.put('/api/admin/postulaciones/:id',(req,res)=>{
  const row=applicationView(db.prepare(appQuery+' WHERE a.id=?').get(req.params.id));if(!row)return res.status(404).json({error:'Postulación no encontrada.'});
  const status=clean(req.body.status,30),notes=clean(req.body.notes,8000);
  if(!STATES.includes(status))return res.status(400).json({error:'Estado no válido.'});
  if((status==='seleccionada'||req.body.includeBank)&&!row.email_verified)return res.status(409).json({error:'El candidato debe confirmar su correo antes de seleccionarlo o incluirlo en el banco.'});
  if(req.body.includeBank&&!row.bank_consent&&!row.candidate_bank_consent)return res.status(409).json({error:'Esta persona no autorizó su inclusión en el banco de talento.'});
  db.exec('BEGIN');
  try{
   db.prepare('UPDATE applications SET status=?,notes=?,updated_at=? WHERE id=?').run(status,notes,now(),row.id);
   if(req.body.includeBank)db.prepare('UPDATE candidates SET in_bank=1,updated_at=? WHERE id=?').run(now(),row.candidate_id);
   if(status==='seleccionada'&&req.body.notify===true){mailer.enqueue({applicationId:row.id,kind:'seleccion',to:row.email,subject:'Zentrix · Avance en tu postulación',body:`Hola ${row.name},\n\nEl equipo de Zentrix Technologies te ha seleccionado para continuar en el proceso de colaboración. Nos pondremos en contacto contigo para conversar sobre las condiciones y los siguientes pasos.\n\nEsta comunicación no sustituye la definición de las condiciones de vinculación.\n\nZentrix Technologies`,key:'seleccion:'+row.id});}
   audit(req.session.userId,'revision_'+status,row.id);db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
  res.json({ok:true});
 });
 app.get('/api/admin/banco',(req,res)=>res.json(db.prepare('SELECT c.*,(SELECT count(*) FROM applications a WHERE a.candidate_id=c.id) AS applications FROM candidates c WHERE in_bank=1 ORDER BY updated_at DESC').all()));
 app.put('/api/admin/banco/:id',(req,res)=>{const row=db.prepare('SELECT id FROM candidates WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({error:'Perfil no encontrado.'});db.prepare('UPDATE candidates SET in_bank=0,updated_at=? WHERE id=?').run(now(),row.id);audit(req.session.userId,'retiro_banco',row.id);res.json({ok:true});});
 app.get('/api/admin/correos',(req,res)=>res.json({configured:mailer.configured(),jobs:db.prepare('SELECT id,application_id,kind,recipient,subject,status,attempts,error,created_at,sent_at FROM mail_jobs ORDER BY created_at DESC LIMIT 500').all()}));
 app.post('/api/admin/correos/procesar',async(req,res)=>{const result=await mailer.processQueue();audit(req.session.userId,'procesar_correos');res.json(result);});
 app.post('/api/admin/correos/:id/reintentar',(req,res)=>{const job=db.prepare('SELECT * FROM mail_jobs WHERE id=?').get(req.params.id);if(!job||job.status!=='fallido')return res.status(400).json({error:'Solo puedes reintentar un envío fallido.'});db.prepare("UPDATE mail_jobs SET status='pendiente',error='' WHERE id=?").run(job.id);audit(req.session.userId,'reintento_correo',job.id);res.json({ok:true});});
 app.get('/api/admin/configuracion',(req,res)=>{const c=mailer.configuration();res.json({publicURL:publicURL(),smtp:{host:c.host,port:c.port,secure:c.secure,user:c.user,from:c.from,hrEmail:c.hrEmail,authMode:c.authMode||'password',passwordSaved:Boolean(c.password),tokenSaved:Boolean(c.accessToken)},configured:mailer.configured()});});
 app.put('/api/admin/configuracion',(req,res)=>{
  const previous=setting('smtp',{}),body=req.body;
  let url;try{url=new URL(body.publicURL);}catch{return res.status(400).json({error:'Revisa la dirección pública del portal.'});}
  if(url.username||url.password||!['http:','https:'].includes(url.protocol)||(url.protocol==='http:'&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname)))return res.status(400).json({error:'Usa HTTPS para la dirección pública del portal.'});
  const config={host:clean(body.host,250),port:Number(body.port),secure:body.secure===true,user:clean(body.user,254),from:clean(body.from,254),hrEmail:clean(body.hrEmail,254),password:body.password?String(body.password).slice(0,2000):previous.password||'',authMode:body.authMode==='oauth2'?'oauth2':'password',accessToken:body.accessToken?String(body.accessToken).slice(0,10000):previous.accessToken||''};
  if((config.from&&!EMAIL.test(config.from))||(config.hrEmail&&!EMAIL.test(config.hrEmail))||!Number.isInteger(config.port)||config.port<1||config.port>65535||/[\s/:]/.test(config.host))return res.status(400).json({error:'Revisa el servidor SMTP, el puerto y los correos.'});
  setSetting('smtp',config);setSetting('publicURL',url.origin);audit(req.session.userId,'configuracion_actualizada');res.json({ok:true,configured:mailer.configured()});
 });
 app.post('/api/admin/configuracion/verificar',async(req,res)=>{try{await mailer.verify();audit(req.session.userId,'smtp_verificado');res.json({ok:true,message:'Conexión y autenticación SMTP comprobadas. No se envió ningún mensaje.'});}catch{res.status(400).json({error:'No fue posible verificar el servidor SMTP. Revisa el método de autenticación y sus credenciales.'});}});
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:15,parts:16,fieldSize:12000},fileFilter:(req,file,callback)=>callback(null,path.extname(file.originalname).toLowerCase()==='.pdf'&&file.mimetype==='application/pdf')});
 app.post('/api/postulaciones',applyLimiter,upload.single('cv'),(req,res)=>{
  const b=req.body;const name=clean(b.nombre,100),email=clean(b.correo,254).toLowerCase(),area=clean(b.area,30),message=clean(b.mensaje,2500),portfolio=clean(b.portafolio,500),offerId=clean(b.oferta,90)||null;
  if(!name||/[\r\n]/.test(name)||!EMAIL.test(email)||!AREAS.includes(area)||message.length<20||b.consentimiento!=='true')return res.status(400).json({error:'Completa tus datos y autoriza el uso de la información para revisar tu postulación.'});
  if(b.sitio)return res.status(400).json({error:'No se pudo registrar la solicitud.'});
  if(portfolio){try{if(!['https:','http:'].includes(new URL(portfolio).protocol))throw Error();}catch{return res.status(400).json({error:'El enlace al portafolio no es válido.'});}}
  if(offerId){const offer=db.prepare("SELECT * FROM offers WHERE id=? AND state='abierta'").get(offerId);if(!offer||offer.area!==area)return res.status(409).json({error:'La oferta ya no está disponible o corresponde a otra área.'});}
  const file=req.file;
  if(!file||file.buffer.subarray(0,5).toString('ascii')!=='%PDF-'||!file.buffer.subarray(-2048).includes(Buffer.from('%%EOF')))return res.status(400).json({error:'Adjunta una hoja de vida en PDF válido, de máximo 5 MB.'});
  const existing=db.prepare('SELECT * FROM candidates WHERE email=?').get(email);
  if(existing&&db.prepare('SELECT id FROM applications WHERE candidate_id=? AND coalesce(offer_id,\'\')=? AND created_at>?').get(existing.id,offerId||'',new Date(Date.now()-5*60000).toISOString()))return res.status(409).json({error:'Ya recibimos una postulación reciente con estos datos. Espera unos minutos antes de enviar otra.'});
  const candidateId=existing?.id||crypto.randomUUID(),id=crypto.randomUUID(),filename=crypto.randomUUID()+'.pdf',cvName=path.basename(file.originalname).replace(/[^a-zA-Z0-9_. -]/g,'_').slice(0,100)||'hoja-de-vida.pdf';
  const bank=b.banco==='true'?1:0,token=crypto.randomBytes(32).toString('base64url');
  const fullFile=path.join(privateDirectory,'hojas-de-vida',filename);fs.writeFileSync(fullFile,file.buffer,{mode:0o600});
  db.exec('BEGIN');
  try{
   if(!existing)db.prepare('INSERT INTO candidates(id,name,email,phone,company,portfolio,bank_consent,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)').run(candidateId,name,email,clean(b.telefono,30),clean(b.empresa,150),portfolio,bank,now(),now());
   const snapshot=JSON.stringify({name,email,phone:clean(b.telefono,30),company:clean(b.empresa,150),portfolio});
   db.prepare('INSERT INTO applications(id,candidate_id,offer_id,area,message,cv_file,cv_name,cv_size,consent,bank_consent,snapshot,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,candidateId,offerId,area,message,filename,cvName,file.size,1,bank,snapshot,now(),now());
   db.prepare('INSERT INTO email_tokens VALUES(?,?,?,NULL)').run(hash(token),id,Date.now()+72*3600000);
   const verification=new URL('/html/trabaja-con-nosotros/confirmar-correo.html',publicURL());verification.searchParams.set('token',token);
   mailer.enqueue({applicationId:id,kind:'acuse',to:email,subject:'Zentrix · Recibimos tu postulación',body:`Hola ${name},\n\nRecibimos tu presentación y hoja de vida.\nReferencia: ${id}\n\nConfirma tu correo abriendo este enlace y pulsando el botón de confirmación:\n${verification.href}\n\nEl enlace es válido durante 72 horas. Si no enviaste una postulación, puedes ignorar este mensaje.\n\nZentrix Technologies`,key:'acuse:'+id});
   const hr=mailer.configuration().hrEmail;
   if(hr)mailer.enqueue({applicationId:id,kind:'aviso_interno',to:hr,subject:'Nueva postulación · '+name,body:`Hay una nueva postulación en el panel privado.\n\nNombre: ${name}\nÁrea: ${area}\nReferencia: ${id}\n\nRevisar: ${new URL('/admin/postulaciones.html?id='+id,publicURL()).href}\n\nLa hoja de vida requiere iniciar sesión.`,key:'interno:'+id});
   audit(null,'postulacion_recibida',id);db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');fs.unlinkSync(fullFile);throw error;}
  res.status(201).json({accepted:true,reference:id,confirmationStatus:'pendiente'});
 });
 app.post('/api/postulaciones/confirmar',applyLimiter,(req,res)=>{
  const token=clean(req.body.token,100);if(!/^[A-Za-z0-9_-]{43}$/.test(token))return res.status(400).json({error:'El enlace de confirmación no es válido.'});
  const entry=db.prepare('SELECT * FROM email_tokens WHERE hash=?').get(hash(token));
  if(!entry||entry.expires<Date.now())return res.status(400).json({error:'El enlace venció o no es válido. Contacta a Zentrix para solicitar ayuda.'});
  if(!entry.used_at){db.exec('BEGIN');try{db.prepare('UPDATE email_tokens SET used_at=? WHERE hash=?').run(now(),hash(token));db.prepare('UPDATE applications SET email_verified=1 WHERE id=?').run(entry.application_id);const application=db.prepare('SELECT * FROM applications WHERE id=?').get(entry.application_id);const snapshot=JSON.parse(application.snapshot||'{}');db.prepare('UPDATE candidates SET name=?,phone=?,company=?,portfolio=?,bank_consent=max(bank_consent,?),updated_at=? WHERE id=?').run(snapshot.name||'',snapshot.phone||'',snapshot.company||'',snapshot.portfolio||'',application.bank_consent,now(),application.candidate_id);db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}}
  res.json({ok:true});
 });
 app.get('/api/ofertas',(req,res)=>res.json(db.prepare("SELECT payload FROM offers WHERE state='abierta'").all().map(row=>JSON.parse(row.payload))));
 app.get('/admin',(req,res)=>res.redirect('/admin/resumen.html'));
 app.get('/admin/:page.html',(req,res,next)=>{
  if(!['login','activar'].includes(req.params.page)&&!req.session.userId)return res.redirect('/admin/login.html');
  if(!['login','activar','resumen','ofertas','postulaciones','banco-talento','correos','configuracion'].includes(req.params.page))return res.status(404).end();
  res.sendFile(path.join(root,'admin',req.params.page+'.html'));
 });
 app.use('/admin/assets',express.static(path.join(root,'admin/assets'),{dotfiles:'deny',fallthrough:false}));
 app.get('/',(req,res)=>res.sendFile(path.join(root,'index.html')));
 app.get('/index.html',(req,res)=>res.sendFile(path.join(root,'index.html')));
 app.use((req,res,next)=>{
  const routes=JSON.parse(fs.readFileSync(path.join(root,'data/paginas.json'),'utf8'));
  const previous=routes.find(page=>'/'+page.anterior===req.path);
  if(previous)return res.redirect(302,'/'+previous.file+(req.originalUrl.includes('?')?'?'+req.originalUrl.split('?').slice(1).join('?'):''));
  next();
 });
 for(const directory of ['html','css','js','assets'])app.use('/'+directory,express.static(path.join(root,directory),{dotfiles:'deny',index:false,fallthrough:true}));
 app.use('/api',(req,res)=>res.status(404).json({error:'Recurso no encontrado.'}));
 app.use((req,res)=>res.status(404).type('text').send('Página no encontrada.'));
 app.use((error,req,res,next)=>{
  if(res.headersSent)return next(error);
  const status=error instanceof multer.MulterError?400:error.status||500;
  const message=error instanceof multer.MulterError?'Revisa el PDF: máximo 5 MB y un único archivo.':status<500?error.message:'No se pudo completar la operación. Intenta nuevamente.';
  if(status>=500)console.error('Error de operación:',error.code||error.name);
  res.status(status).json({error:message});
 });
 const interval=options.disableWorker?null:setInterval(()=>mailer.processQueue().catch(()=>{}),30000);interval?.unref();
 return{app,store,mailer,syncOffers,close:()=>{if(interval)clearInterval(interval);db.close();},privateDirectory};
}
module.exports={createApplication};
