const fs=require("fs");const x=fs.readFileSync(process.argv[2],"utf8");
const res=[...x.matchAll(/<UnitTestResult [^>]*testName="([^"]+)"[^>]*duration="([^"]+)"[^>]*outcome="([^"]+)"/g)];
const defs={};for(const m of x.matchAll(/<UnitTest name="([^"]+)"[^>]*>[\s\S]*?className="([^"]+)"/g))defs[m[1]]=m[2].split(".").pop();
const esc=s=>s.replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/</g,"&lt;");
const groups={};for(const [,n,d,o] of res){const c=defs[n]||"?";(groups[c]=groups[c]||[]).push([esc(n),d.slice(3,11),o]);}
let h=`<html><head><meta charset="utf-8"><style>body{font:13px Segoe UI,Arial;margin:16px;width:900px}h3{margin:4px 0 10px}table{border-collapse:collapse;width:100%}td{padding:3px 8px;border-bottom:1px solid #eee}.g td{background:#f3f3f3;font-weight:600}.ok{color:#2e7d32;font-weight:700}.sum{margin:10px 0;padding:8px;background:#e8f5e9;border:1px solid #a5d6a7}</style></head><body><h3>Test Explorer — Lab3.ApiTests (SpecFlow + NUnit + RestSharp)</h3>`;
const total=res.length,passed=res.filter(r=>r[3]=="Passed").length;
h+=`<div class="sum">Total: <b>${total}</b> &nbsp; Passed: <b class="ok">${passed}</b> &nbsp; Failed: <b>${total-passed}</b> &nbsp; Skipped: <b>0</b></div><table>`;
for(const [c,rs] of Object.entries(groups)){h+=`<tr class="g"><td colspan=3>${c} (${rs.length})</td></tr>`;for(const [n,d,o] of rs)h+=`<tr><td><span class="ok">✔</span> ${n}</td><td>${o}</td><td>${d}</td></tr>`;}
fs.writeFileSync(process.argv[3],h+"</table></body></html>");
