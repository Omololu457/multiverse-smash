// pose = {root:{ry,rx,rz,dy,dz}, b:{Bone:{z,x,y}}}; angles deg in CHARACTER frame
// x axis = his left; y = up; z = forward.  x+ on hanging limb = swing BACK; x+ on spine = lean FORWARD.
// z on LeftArm: negative = lower arm; RightArm: positive = lower arm.
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
export function mix(A,B,t){const o={root:{},b:{}};
  const rk=new Set([...Object.keys(A.root||{}),...Object.keys(B.root||{})]); for(const k of rk)o.root[k]=lerp((A.root||{})[k]||0,(B.root||{})[k]||0,t);
  const bk=new Set([...Object.keys(A.b||{}),...Object.keys(B.b||{})]);
  for(const n of bk){const a=(A.b||{})[n]||{},b=(B.b||{})[n]||{};o.b[n]={};for(const ax of ['z','x','y'])o.b[n][ax]=lerp(a[ax]||0,b[ax]||0,t);}
  if(A.tint||B.tint)o.tint=(t<.5?A.tint:B.tint)||null; return o;}
export function add(...ps){const o={root:{},b:{}};for(const p of ps){if(!p)continue;for(const k in p.root||{})o.root[k]=(o.root[k]||0)+p.root[k];
  for(const n in p.b||{}){o.b[n]=o.b[n]||{};for(const ax in p.b[n])o.b[n][ax]=(o.b[n][ax]||0)+p.b[n][ax];} if(p.tint)o.tint=p.tint;}return o;}
// keyframes: [[t0,pose],[t1,pose]...]
export function kf(keys,t,e=ease){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const [t0,a]=keys[i],[t1,b]=keys[i+1];if(t<=t1)return mix(a,b,e((t-t0)/(t1-t0)));}return keys[keys.length-1][1];}
export function toRig(p,extraRoot){const r=p.root||{};const rootRot=[];if(r.ry)rootRot.push(['y',r.ry]);if(r.rx)rootRot.push(['x',r.rx]);if(r.rz)rootRot.push(['z',r.rz]);
  const b={};for(const n in p.b||{}){const v=p.b[n];const l=[];if(v.z)l.push(['z',v.z]);if(v.x)l.push(['x',v.x]);if(v.y)l.push(['y',v.y]);if(l.length)b[n]=l;}
  return {root:[0,r.dy||0,r.dz||0],rootRot,b,s:p.s||GLOBAL_S,tint:p.tint||null};}
export let GLOBAL_S=null; export const setScale=s=>{GLOBAL_S=s};
export const anim=(frames,fn,opts={})=>({frames,loop:opts.loop,air:opts.air,pose:(t,i)=>toRig(fn(t,i))});
