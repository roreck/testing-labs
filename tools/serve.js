const http=require("http"),fs=require("fs"),path=require("path");const root=process.argv[2];
const t={".html":"text/html",".js":"application/javascript",".css":"text/css",".png":"image/png",".json":"application/json",".svg":"image/svg+xml",".woff":"font/woff",".woff2":"font/woff2",".ttf":"font/ttf"};
http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split("?")[0]));if(p.endsWith(path.sep))p+="index.html";
fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{"Content-Type":t[path.extname(p)]||"application/octet-stream"});r.end(d)})}).listen(8765,"127.0.0.1");
