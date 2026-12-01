import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path';
const [out,dir,names,h='110']=process.argv.slice(2); const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:2000}});
const rows=names.split(',').map(n=>`<div style="display:flex;align-items:center"><span style="width:90px;font:12px sans-serif">${n}</span><img src="data:image/png;base64,${fs.readFileSync(path.join(dir,n+'.png')).toString('base64')}" style="height:${h}px;background:#7a9cc0;outline:1px solid #333"></div>`).join('');
await p.setContent(`<body style="margin:0;background:#ddd;display:inline-block" id=b>${rows}</body>`); await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const e=document.getElementById('b').getBoundingClientRect();return [e.width,e.height]});
await p.screenshot({path:out,clip:{x:0,y:0,width:Math.min(1600,r[0]),height:r[1]}}); await b.close();
