// Servidor estático mínimo para las pruebas. Uso: node servidor.cjs <carpeta> <puerto>
const http=require('http'),fs=require('fs'),path=require('path');
const tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.ico':'image/x-icon','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
function servir(raiz,puerto=0){
  raiz=path.resolve(raiz);
  // Las mismas cabeceras generales de Vercel, para que las pruebas corran con la política de seguridad puesta.
  let cab={};try{cab=Object.fromEntries(JSON.parse(fs.readFileSync(path.join(raiz,'vercel.json'),'utf8')).headers.find(x=>x.source==='/(.*)').headers.map(x=>[x.key,x.value]));}catch{}
  return new Promise(ok=>{const s=http.createServer((q,r)=>{
    const ruta=decodeURIComponent(q.url.split('?')[0]),f=path.join(raiz,ruta.endsWith('/')?ruta+'index.html':ruta);
    if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end('404');return;}
    r.writeHead(200,{...cab,'Content-Type':tipos[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(r);
  }).listen(puerto,'127.0.0.1',()=>ok({puerto:s.address().port,cerrar:()=>s.close()}));});
}
module.exports={servir};
if(require.main===module)servir(process.argv[2]||path.join(__dirname,'..'),+process.argv[3]||4173).then(s=>console.log('http://127.0.0.1:'+s.puerto+'/'));
