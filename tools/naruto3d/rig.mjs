// usage: node rig.mjs <model.dae> <anims.mjs> <outdir> [only]
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url';
const S=path.dirname(new URL(import.meta.url).pathname), M=process.env.MODELS || path.resolve(S,'models');
const [model,animFile,outDir,only]=process.argv.slice(2);
const spec=(await import(pathToFileURL(path.resolve(animFile))+'?'+Date.now())).default;
fs.mkdirSync(outDir,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage();
p.on('pageerror',e=>console.log('[err]',e.message));
await p.route('http://x/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);let f=u.startsWith('/m/')?path.join(M,u.slice(3)):path.join(S,u);
 if(!fs.existsSync(f))return r.fulfill({status:404,body:''}); r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':'text/xml'})});
await p.goto('http://x/rig.html'); await p.waitForFunction('window.ready');
await p.evaluate(([u,o])=>setup(u,o),['/m/'+model,spec.view]);
if(spec.probe){console.log(JSON.stringify(await p.evaluate(names=>names.map(n=>[n,boneWorld(n)]),spec.probe)));}
await p.waitForTimeout(800);
const out={};
for(const [name,a] of Object.entries(spec.anims)){
  if(only && !only.split(',').includes(name)) continue;
  const frames=[];
  for(let i=0;i<a.frames;i++){const t=a.frames==1?0:i/(a.loop===false?a.frames-1:a.frames); const po=a.pose(t,i); if(a.ground!==false && po.ground===undefined) po.ground=!a.air;
    await p.evaluate(po=>{pose(po); if(po.tint)setTint(po.tint[0],po.tint[1]); else setTint(0,0);},po);
    if(i==0) await p.waitForTimeout(50);
    const d=await p.evaluate(()=>render()); frames.push(d.split(',')[1]);}
  out[name]=frames;
  // compose strip in page canvas
  const OW=spec.view.OW||spec.view.W,OH=spec.view.OH||spec.view.H;
  const strip=await p.evaluate(async([fr,W,H])=>{const c=document.createElement('canvas');c.width=W*fr.length;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';
    for(let i=0;i<fr.length;i++){const im=new Image();im.src='data:image/png;base64,'+fr[i];await im.decode();x.drawImage(im,i*W,0,W,H);} return c.toDataURL('image/png')},[frames,OW,OH]);
  fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(strip.split(',')[1],'base64'));
  console.log(name,a.frames);
}
await b.close();
