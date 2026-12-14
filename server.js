// Máy chủ xem trước chỉ lắng nghe trên máy này, không công bố ra Internet.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const files=new Set(['index.html','style.css','enhancements.css','mismatch.css','ocr-review.css','font-fix.css','hr-workspace.css','knowledge.js','expert-engine.js','examples.js','app.js']);
http.createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  let name;try{name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\//,'')||'index.html'}catch{res.writeHead(400);res.end();return}
  if(!files.has(name)){res.writeHead(404);res.end('Not found');return}
  const type=name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':'text/javascript';
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(path.join(__dirname,name)).pipe(res);
}).listen(8765,'127.0.0.1',()=>console.log('TalentLens: http://127.0.0.1:8765'));
