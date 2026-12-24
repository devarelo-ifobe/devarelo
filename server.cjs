require('dotenv').config({quiet:true});
const {createApplication}=require('./backend/aplicacion.cjs');
const port=Number(process.env.PORT||5173);
const host=process.env.HOST||'127.0.0.1';
const instance=createApplication();
const server=instance.app.listen(port,host,()=>{
 console.log(`Devarelo: http://${host}:${port}`);
 console.log(`Panel privado: http://${host}:${port}/admin/login.html`);
 console.log(`Primer acceso: ${instance.privateDirectory}\\primer-acceso.html`);
});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'El puerto está ocupado. Cierra la instancia anterior del portal.':'No se pudo iniciar el servidor.');instance.close();process.exitCode=1;});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{instance.close();process.exit(0);}));
