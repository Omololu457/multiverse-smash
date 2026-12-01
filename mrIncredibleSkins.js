import { MR_MOVES, mrTimeline } from './mrIncredibleData.js'
import { MR_ANIM } from './mrIncredibleSprites.js'
import { MR_SKIN_TABLE } from './mrIncredibleSkinTable.js'
// Cached immutable paired form maps. Skin IDs never enter simulation decisions.
export const MR_FORM_SKINS=Object.fromEntries(MR_SKIN_TABLE.map(s=>[s.id,Object.fromEntries(Object.entries(MR_ANIM).map(([form,anims])=>[form,Object.fromEntries(Object.entries(anims).map(([k,a])=>[k,{...a,sheet:a.sheet.replace('/default/',`/${s.tag}/`)}]))]))]))
export const MR_SKINS=MR_SKIN_TABLE.map(s=>({...s,unlockLevel:0,spriteScale:1.8,recolorTag:s.tag,portrait:`./assets/mr_incredible/${s.tag}/veteran/portrait.png`,animationData:MR_FORM_SKINS[s.id].veteran,
 regionMapping:'./docs/mr_incredible/region_mapping.json',source:{version:'Supplied GBA The Incredibles sheets; ripped by Perseus',inspiration:s.name,caveat:'Cosmetic interpretation on original pixels; no new anatomy or poses.'}}))
// Precomputed visual alternatives use every useful authored roll/spin/slam group.
const variants=new Map()
for(const [skin,forms] of Object.entries(MR_FORM_SKINS))for(const [form,base] of Object.entries(forms)){
 const list=[];for(let n=0;n<4;n++){
  const spin=['miSpin','miRoll','miSpinGround','miRollFlash'][n],slam=['miSlam','miSlamAlt','miSlamFlash','miSlamAlt'][n]
  const retime=(a,m)=>({...a,frameTimeline:mrTimeline(a,m)})
  list.push({...base,miSpin:retime(base[spin],MR_MOVES.miSpin),miSlam:retime(base[slam],MR_MOVES.miSlam),getup:n===1?base.miRecovery:base.getup,hurt_air:n===2?base.miDefeatAir:base.hurt_air})
 }
 variants.set(skin+':'+form,list)
}
// SKIN FIX (2026-11-30, owner: "Mr. Incredible's new skins don't stick"): the CREATIVE (mr_incredible_cs*) and EDO TENSEI skins
// live outside the 11-skin table as `<sheet>__<tag>.png` beside the default VETERAN sheets. They used to fall to 'default' here
// (this runs every tick → the skin was wiped). Now the default variant is retagged to that art (veteran only — prime has no
// tagged sheets, so prime keeps the default prime art and the skin comes back with the veteran form).
const tagged=new Map()
const SKIN_TAG=f=>{if(MR_FORM_SKINS[f.skinId])return null;if(f.skinId==='mr_incredible_edoTensei')return 'edo';const m=/^mr_incredible_(cs[a-z0-9]+)$/.exec(f.skinId||'');return m?m[1]:null}
const retag=a=>a&&typeof a==='object'&&typeof a.sheet==='string'&&a.sheet.includes('/veteran/')?{...a,sheet:a.sheet.replace(/(__[a-z0-9]+)?\.png$/,'')+'__'+retag.tag+'.png'}:a
function taggedVariant(tag,i){const k=tag+':'+i;let v=tagged.get(k);if(!v){retag.tag=tag;const base=variants.get('default:veteran')[i];v=Object.fromEntries(Object.entries(base).map(([n,a])=>[n,retag(a)]));tagged.set(k,v)}return v}
export function mrVisual(f){if(f?.rosterKey!=='mr_incredible')return;const tag=SKIN_TAG(f),form=f._mrIncredible?.visual||'veteran',i=(f._mrIncredible?.serial||0)%4
 if(tag&&form==='veteran'){f._skinAnim=taggedVariant(tag,i);return}
 const skin=MR_FORM_SKINS[f.skinId]?f.skinId:'default';f._skinAnim=variants.get(skin+':'+form)[i]}
