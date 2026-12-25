import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,relative,extname,isAbsolute} from 'node:path';
const root=resolve('.'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css; charset=utf-8','.png':'image/png','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{const target=new URL(req.url,'http://localhost');const p=resolve(root,'.'+decodeURIComponent(target.pathname==='/'?'/examples/preview.html':target.pathname)),rel=relative(root,p);if(rel.startsWith('..')||isAbsolute(rel)||!(/^(examples|dist|src)[\\/]/.test(rel)))throw new Error('not permitted');const data=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);}catch{if(!res.headersSent)res.writeHead(404);res.end('Not found')}});
server.listen(8766,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:8766'));
