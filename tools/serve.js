// node serve.js <folder> [port] [open] - static server on localhost; takes the next port if busy
const http = require("http"), fs = require("fs"), path = require("path"), { exec } = require("child_process");
const root = path.resolve(process.argv[2]);
let port = +(process.argv[3] || 8765);
const last = port + 20;
const types = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".png": "image/png",
  ".json": "application/json", ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const server = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (p !== root && !p.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  if (p === root || p.endsWith(path.sep)) p = path.join(p, "index.html");
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(d);
  });
});
server.on("error", (e) => {
  if (e.code === "EADDRINUSE" && port < last) return server.listen(++port, "127.0.0.1");
  console.error(e.message); process.exit(1);
});
server.on("listening", () => {
  const url = `http://127.0.0.1:${port}/index.html`;
  console.log(url);
  if (process.argv[4] === "open") exec(`start "" "${url}"`);
});
server.listen(port, "127.0.0.1");
