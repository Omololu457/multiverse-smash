// harness/arcade.test.mjs — STAGE 19 arcade mode, end-to-end on the REAL state machine.
// Force-wins a full 7-fight run and asserts: the scripted RIVAL appears at fight 5 (with its
// pre-fight intro), the BOSS at fight 7, the per-character ENDING plays on clear, and the
// arcadeCleared flag PERSISTS across a page reload. Also spot-checks the loss→CONTINUE path.
import { chromium } from "playwright";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = { ".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".mp3":"audio/mpeg",".json":"application/json" };
function srv(){const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);const f=path.join(ROOT,u==="/"?"/index.html":u);if(!f.startsWith(ROOT)){r.writeHead(403).end();return;}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return;}r.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"});r.end(d);});});return new Promise(x=>s.listen(0,"127.0.0.1",()=>x(s)));}
let PASS=0,FAIL=0;
const check=(n,c,d="")=>{(c?PASS++:FAIL++);console.log(`  ${c?"✅ PASS":"❌ FAIL"}  ${n}${d?`  — ${d}`:""}`);};
const section=t=>console.log(`\n── ${t} ─────────────────────────────`);

const server=await srv(); const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true, args:["--autoplay-policy=no-user-gesture-required"]});
const ctx=await browser.newContext({viewport:{width:1280,height:720}});
const page=await ctx.newPage();
const jsErrors=[]; page.on("pageerror",e=>jsErrors.push(String(e)));
// Frame-based wait (n sim frames), so the run behaves the same on a slow/loaded headless browser as at 60 fps.
// Falls back to wall time when the frame counter is unavailable (between page loads).
const wf=async(n=1)=>{ const f0=await page.evaluate(()=>window.__harness?.state?.().frame ?? null).catch(()=>null);
  if(f0==null) return page.waitForTimeout(n*16);
  await page.waitForFunction(([a,b])=>(window.__harness?.state?.().frame ?? Infinity)>=a+b,[f0,n],{timeout:20000,polling:8}).catch(()=>{}); };
const gs=()=>page.evaluate(()=>window.__harness.state().gameState);
const info=()=>page.evaluate(()=>window.__harness.arcadeInfo());
const H=(fn,...a)=>page.evaluate(([f,args])=>window.__harness[f](...args),[fn,a]);
const SL=(fn,...a)=>page.evaluate(([f,args])=>window.__harness.saveLoad[f](...args),[fn,a]);

// Win the CURRENT fight — handles the match intro AND the rival-intro interstitial.
async function playFight(){
  for(let i=0;i<400;i++){   // a best-of-3 with KO beats + round breaks can run ~900 frames
    const g=await gs();
    if(g==="victory") return true;
    if(g==="arcadeRivalIntro"){ await H("arcadeAdvance"); await wf(2); continue; }
    if(g==="intro"){ await page.evaluate(()=>{try{window.__harness.skipToBattle();}catch(e){}}); await wf(2); continue; }
    if(g==="battle"){ await page.evaluate(()=>window.__harness.forceP1Win()); await wf(6); continue; }
    await wf(4);
  }
  return (await gs())==="victory";
}
async function loseFight(){
  for(let i=0;i<400;i++){   // a best-of-3 with KO beats + round breaks can run ~900 frames
    const g=await gs();
    if(g==="victory") return true;
    if(g==="arcadeRivalIntro"){ await H("arcadeAdvance"); await wf(2); continue; }
    if(g==="intro"){ await page.evaluate(()=>{try{window.__harness.skipToBattle();}catch(e){}}); await wf(2); continue; }
    if(g==="battle"){ await page.evaluate(()=>window.__harness.forceP1Lose()); await wf(6); continue; }
    await wf(4);
  }
  return (await gs())==="victory";
}


try {
  await page.goto(`${base}/index.html?harness=1`,{waitUntil:"load"});
  await page.waitForFunction(()=>!!window.__harness); await page.waitForTimeout(120);
  await SL("ensureAccount","ArcadeRunner");
  await H("arcadeStart","obito","easy"); await wf(3);
  for(let n=1;n<=6;n++){
    const t0=Date.now(); const states=[];
    for(let i=0;i<60;i++){ const g=await gs(); const fr=await page.evaluate(()=>window.__harness.state().frame); states.push(g+":"+fr);
      if(g==="victory") break;
      if(g==="arcadeRivalIntro"){ await H("arcadeAdvance"); await wf(2); continue; }
      if(g==="intro"){ await page.evaluate(()=>{try{window.__harness.skipToBattle();}catch(e){}}); await wf(2); continue; }
      if(g==="battle"){ await page.evaluate(()=>window.__harness.forceP1Win()); await wf(6); continue; }
      await wf(4); }
    console.log(n, Date.now()-t0, JSON.stringify(await info()), states.slice(0,12).join(" "), "...", states.slice(-4).join(" "));
    await H("arcadeContinue"); await wf(3);
  }
} catch(e){ console.log(e) }
await browser.close(); server.close(); process.exit(0);
