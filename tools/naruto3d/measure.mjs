import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path';
const [dir,W]=process.argv.slice(2); const b=await chromium.launch(); const p=await b.newPage();
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.png'))){
 const r=await p.evaluate(async([d,W])=>{const im=new Image();im.src='data:image/png;base64,'+d;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
  const px=x.getImageData(0,0,c.width,c.height).data;let y0=1e9,y1=-1,x0=1e9,x1=-1;for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(px[(y*c.width+xx)*4+3]>20){y0=Math.min(y0,y);y1=Math.max(y1,y);x0=Math.min(x0,xx%W);x1=Math.max(x1,xx%W)}
  return {w:im.width,h:im.height,frames:im.width/W,top:y0,bottomGap:c.height-1-y1,minX:x0,maxX:x1}},[fs.readFileSync(path.join(dir,f)).toString('base64'),+W]);
 console.log(f.padEnd(26),JSON.stringify(r));}
await b.close();
