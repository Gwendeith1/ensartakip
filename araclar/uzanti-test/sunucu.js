const https=require('https'),fs=require('fs');
https.createServer({key:fs.readFileSync(__dirname+'/k.pem'),cert:fs.readFileSync(__dirname+'/c.pem')},(q,r)=>{ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); r.end(fs.readFileSync(__dirname+(q.url.startsWith('/admin/orders')?'/liste.html':'/sayfa.html'))); }).listen(8443,'127.0.0.1',()=>console.log('sunucu hazir'));
