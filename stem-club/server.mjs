import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import handler from './api/editor.js';
const root = resolve('dist');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.pdf':'application/pdf', '.mp4':'video/mp4', '.xml':'application/xml', '.txt':'text/plain' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    if (url.pathname === '/api/editor') return await handler(req,res);
    if (!['GET','HEAD'].includes(req.method)) { res.statusCode=405; return res.end(); }
    let path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) { res.statusCode=403; return res.end(); }
    let info = await stat(path).catch(()=>null);
    if (!info?.isFile()) {
      if (url.pathname.startsWith('/api/') || extname(url.pathname)) { res.statusCode=404; return res.end(); }
      path=resolve(root,'index.html'); info=await stat(path);
    }
    res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');
    res.setHeader('X-Content-Type-Options','nosniff');
    if (url.pathname === '/editors' || url.pathname.startsWith('/editors/')) {
      res.setHeader('X-Robots-Tag','noindex, nofollow'); res.setHeader('Cache-Control','no-store');
    }
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range && extname(path) === '.mp4') {
      const start = Number(range[1]), end = Math.min(range[2] ? Number(range[2]) : info.size-1, info.size-1);
      if (start > end) { res.statusCode=416;res.setHeader('Content-Range','bytes */'+info.size);return res.end(); }
      res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${info.size}`);res.setHeader('Content-Length',end-start+1);res.setHeader('Accept-Ranges','bytes');
      return req.method==='HEAD'?res.end():createReadStream(path,{start,end}).pipe(res);
    }
    res.setHeader('Content-Length',info.size);
    return req.method==='HEAD'?res.end():createReadStream(path).pipe(res);
  } catch { res.statusCode=500;res.end('Server error'); }
}).listen(Number(process.env.PORT)||4173, process.env.HOST || '0.0.0.0',()=>console.log('STEM Club website listening'));
