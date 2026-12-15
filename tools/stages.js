const fs=require("fs");const txt=fs.readFileSync(process.argv[2],"utf8");
const rows=[];let row=[],f="",q=false;
for(let i=0;i<txt.length;i++){const c=txt[i];
 if(q){if(c=='"'){if(txt[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
 else if(c=='"')q=true;else if(c==','){row.push(f);f=""}else if(c=='\n'){row.push(f);rows.push(row);row=[];f=""}else if(c!='\r')f+=c}
const h=rows.shift();const ix=n=>h.indexOf(n);
const g={};for(const r of rows){if(r.length<10)continue;const lab=r[ix("label")];if(/^T0/.test(lab))continue;
 const tg=r[ix("threadName")].split(" ")[0];const s=g[tg]=g[tg]||{n:0,err:0,el:[],fail:{},t0:1e18,t1:0};
 s.n++;const el=+r[ix("elapsed")];s.el.push(el);const ts=+r[ix("timeStamp")];s.t0=Math.min(s.t0,ts);s.t1=Math.max(s.t1,ts+el);
 if(r[ix("success")]!="true"){s.err++;const m=r[ix("failureMessage")]||(r[ix("responseCode")]);const k=r[ix("responseCode")]=="429"?"HTTP 429 Too Many Requests":m.replace(/[0-9 ]+/g," ").slice(0,60);s.fail[k]=(s.fail[k]||0)+1}}
for(const [k,s] of Object.entries(g)){s.el.sort((a,b)=>a-b);const p=x=>s.el[Math.min(s.el.length-1,Math.floor(x*s.el.length))];
 console.log(k,"n="+s.n,"err="+s.err,"("+(100*s.err/s.n).toFixed(2)+"%)","avg="+(s.el.reduce((a,b)=>a+b,0)/s.n).toFixed(0),"med="+p(.5),"p90="+p(.9),"p95="+p(.95),"max="+s.el[s.el.length-1],"thr="+(s.n/((s.t1-s.t0)/1000)).toFixed(2)+"/s","dur="+((s.t1-s.t0)/1000).toFixed(0)+"s",JSON.stringify(s.fail))}
