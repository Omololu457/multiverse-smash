import {anim,kf,mix,add} from './lib.mjs';
const S=Math.sin, C=Math.cos, TAU=Math.PI*2;
const YAW=-35;
// headband tails hang + slight back
const tails=(sw=0)=>({left_Ponytail01:{x:-65+sw},right_Ponytail01:{x:-70+sw}});
// fighting stance (his right side nearest camera; left = far side)
const STANCE={root:{ry:YAW},b:{...tails(),
  Spine:{x:12},Spine1:{x:4},Neck:{x:-8},Head:{x:-6},
  LeftArm:{z:-55,x:-55},LeftForeArm:{x:-95},LeftHand:{x:-10},
  RightArm:{z:55,x:-25},RightForeArm:{x:-110},RightHand:{x:-10},
  LeftUpLeg:{x:-30,z:-4},LeftLeg:{x:40},LeftFoot:{x:-10},
  RightUpLeg:{x:20,z:4},RightLeg:{x:35},RightFoot:{x:-20}}};
const P=(over)=>add(STANCE,over);
const HURT={root:{ry:YAW},b:{...tails(25),Spine:{x:-18},Spine1:{x:-8},Neck:{x:-10},Head:{x:-20},
  LeftArm:{z:-35,x:30},LeftForeArm:{x:-30},RightArm:{z:40,x:40},RightForeArm:{x:-40},
  LeftUpLeg:{x:-15},LeftLeg:{x:25},RightUpLeg:{x:15},RightLeg:{x:30}}};
const anims={
 idle: anim(6,t=>add(STANCE,{b:{Spine:{x:2*S(t*TAU)},LeftArm:{x:3*S(t*TAU)},RightArm:{x:-3*S(t*TAU)},LeftUpLeg:{x:-3*S(t*TAU)},LeftLeg:{x:6*S(t*TAU)},RightLeg:{x:6*S(t*TAU)},RightUpLeg:{x:-3*S(t*TAU)}}})),
 walk: anim(8,t=>{const a=t*TAU;return {root:{ry:YAW},b:{...tails(10),Spine:{x:10},Neck:{x:-6},
   LeftArm:{z:-55,x:-35+20*S(a)},LeftForeArm:{x:-90},RightArm:{z:55,x:-15-20*S(a)},RightForeArm:{x:-100},
   LeftUpLeg:{x:-28*S(a)-5},LeftLeg:{x:20+25*Math.max(0,S(a+1.6))},RightUpLeg:{x:28*S(a)-5},RightLeg:{x:20+25*Math.max(0,S(a+1.6+Math.PI))},LeftFoot:{x:-5},RightFoot:{x:-5}}}}),
 // Naruto run: lean hard, arms trailing back
 run: anim(6,t=>{const a=t*TAU;return {root:{ry:YAW,rx:0},b:{...tails(40),Spine:{x:35},Spine1:{x:10},Neck:{x:-25},Head:{x:-15},
   LeftArm:{z:-35,x:70},LeftForeArm:{x:-10},RightArm:{z:35,x:75},RightForeArm:{x:-10},
   LeftUpLeg:{x:-45*S(a)-15},LeftLeg:{x:35+40*Math.max(0,S(a+1.8))},RightUpLeg:{x:45*S(a)-15},RightLeg:{x:35+40*Math.max(0,S(a+1.8+Math.PI))}}}}),
 jump: anim(4,t=>kf([[0,P({b:{LeftUpLeg:{x:-10},RightUpLeg:{x:-10},LeftLeg:{x:10},RightLeg:{x:10}}})],[1,{root:{ry:YAW},b:{...tails(-10),Spine:{x:5},LeftArm:{z:-20,x:-40},LeftForeArm:{x:-40},RightArm:{z:20,x:-60},RightForeArm:{x:-50},LeftUpLeg:{x:-70},LeftLeg:{x:100},RightUpLeg:{x:-20},RightLeg:{x:80}}}]],t),{air:true}),
 fall: anim(4,t=>kf([[0,{root:{ry:YAW},b:{...tails(-10),Spine:{x:5},LeftArm:{z:-20,x:-40},LeftForeArm:{x:-40},RightArm:{z:20,x:-60},RightForeArm:{x:-50},LeftUpLeg:{x:-70},LeftLeg:{x:100},RightUpLeg:{x:-20},RightLeg:{x:80}}}],[1,{root:{ry:YAW},b:{...tails(30),Spine:{x:0},LeftArm:{z:-5,x:-20},LeftForeArm:{x:-30},RightArm:{z:5,x:-10},RightForeArm:{x:-30},LeftUpLeg:{x:-30},LeftLeg:{x:30},RightUpLeg:{x:5},RightLeg:{x:20}}}]],t),{air:true}),
 guard: anim(2,t=>P({b:{Spine:{x:6},Neck:{x:8},Head:{x:10},LeftArm:{z:15,x:-40},LeftForeArm:{x:-50,z:0},RightArm:{z:-10,x:-50},RightForeArm:{x:-60},LeftUpLeg:{x:-5},RightUpLeg:{x:5},LeftLeg:{x:5+3*t},RightLeg:{x:5+3*t}}})),
 hurt: anim(4,t=>kf([[0,STANCE],[0.35,HURT],[1,mix(HURT,STANCE,0.4)]],t)),
 knockdown: anim(6,t=>{const tl=Math.min(1,t*1.4);return {root:{ry:YAW,rx:-88*tl,dz:1.3*tl},b:{...tails(30),Spine:{x:-15*(1-tl)},Head:{x:-20+30*tl},LeftArm:{z:-30-40*tl,x:40},RightArm:{z:30+40*tl,x:40},LeftUpLeg:{x:-30*S(tl*3.1)},LeftLeg:{x:30*S(tl*3.1)},RightUpLeg:{x:-15*S(tl*3.1)},RightLeg:{x:20}}}},{}),
 // jab: near (right) arm straight punch
 light: anim(5,t=>kf([[0,STANCE],[0.35,P({b:{Spine:{y:-10,x:4},RightArm:{x:-55,z:-30},RightForeArm:{x:-110},LeftArm:{x:5}}})],[0.55,P({b:{Spine:{y:20,x:8},Spine1:{y:10},RightArm:{z:-5,x:-60},RightForeArm:{x:105},RightHand:{x:10},LeftArm:{x:20},LeftUpLeg:{x:-10},RightUpLeg:{x:5}}})],[1,STANCE]],t)),
 // heavy: spinning roundhouse with far leg
 heavy: anim(7,t=>kf([[0,STANCE],[0.25,P({root:{ry:-20},b:{Spine:{x:-6,y:-25},LeftUpLeg:{x:-15},LeftLeg:{x:60}}})],[0.55,P({root:{ry:10},b:{Spine:{x:-25,y:30},Spine1:{x:-10},Neck:{x:20},LeftUpLeg:{x:-115,z:-10},LeftLeg:{x:-30},LeftFoot:{x:20},RightUpLeg:{x:-10},RightLeg:{x:-20},LeftArm:{x:40,z:20},RightArm:{x:60,z:-10}}})],[0.75,P({root:{ry:5},b:{Spine:{x:-20,y:25},LeftUpLeg:{x:-105,z:-10},LeftLeg:{x:-30},RightUpLeg:{x:-10},RightLeg:{x:-20},LeftArm:{x:40,z:20},RightArm:{x:60,z:-10}}})],[1,STANCE]],t)),
 // up: rising uppercut-kick (near leg) launcher
 up: anim(6,t=>kf([[0,STANCE],[0.25,P({b:{Spine:{x:20},RightUpLeg:{x:-20},RightLeg:{x:70},LeftLeg:{x:40},LeftUpLeg:{x:-30}}})],[0.55,P({b:{Spine:{x:-28},Spine1:{x:-8},Neck:{x:25},RightUpLeg:{x:-170},RightLeg:{x:-35},LeftUpLeg:{x:10},LeftLeg:{x:-30},RightArm:{x:50,z:30},LeftArm:{x:40,z:-10}}})],[0.8,P({b:{Spine:{x:-20},RightUpLeg:{x:-150},RightLeg:{x:-30},LeftUpLeg:{x:5},LeftLeg:{x:-30},RightArm:{x:50,z:30},LeftArm:{x:40}}})],[1,STANCE]],t)),
 // air: aerial flip kick
 air: anim(6,t=>{const AIRB={root:{ry:YAW},b:{...tails(10),Spine:{x:20},LeftUpLeg:{x:-80},LeftLeg:{x:110},RightUpLeg:{x:-60},RightLeg:{x:100},LeftArm:{z:-40,x:-40},LeftForeArm:{x:-60},RightArm:{z:40,x:-40},RightForeArm:{x:-70}}};
   return kf([[0,AIRB],[0.3,add(AIRB,{root:{rx:-25}})],[0.55,{root:{ry:YAW,rx:20},b:{...tails(20),Spine:{x:-10},RightUpLeg:{x:-95},RightLeg:{x:-15},LeftUpLeg:{x:20},LeftLeg:{x:80},LeftArm:{z:-40,x:40},RightArm:{z:40,x:50}}}],[1,AIRB]],t)},{air:true}),
 // down_air: axe stomp
 down_air: anim(5,t=>{const A={root:{ry:YAW},b:{...tails(-20),Spine:{x:-15},RightUpLeg:{x:-120},RightLeg:{x:-10},LeftUpLeg:{x:-20},LeftLeg:{x:90},LeftArm:{z:-60,x:-120},RightArm:{z:60,x:-130},LeftForeArm:{x:-20},RightForeArm:{x:-20}}};
   const B={root:{ry:YAW},b:{...tails(30),Spine:{x:35},RightUpLeg:{x:-10},RightLeg:{x:5},LeftUpLeg:{x:-60},LeftLeg:{x:100},LeftArm:{z:-30,x:40},RightArm:{z:30,x:50}}};
   return kf([[0,A],[0.5,B],[1,B]],t)},{air:true}),
 grab: anim(4,t=>kf([[0,STANCE],[0.5,P({b:{Spine:{x:20},LeftArm:{x:-30,z:10},LeftForeArm:{x:60},RightArm:{x:-45,z:-25},RightForeArm:{x:90}}})],[1,P({b:{Spine:{x:15},LeftArm:{x:-35,z:10},LeftForeArm:{x:30},RightArm:{x:-45,z:-25},RightForeArm:{x:60}}})]],t)),
 // rasengan: hold near palm forward, other hand over it, then thrust
 rasengan_cast: anim(10,t=>{const HOLD=P({b:{Spine:{x:6,y:-10},RightArm:{z:-20,x:-40},RightForeArm:{x:-10},RightHand:{x:-20},LeftArm:{z:-30,x:-50},LeftForeArm:{x:-70},LeftUpLeg:{x:-10},LeftLeg:{x:30}}});
   const THR=P({b:{Spine:{x:22,y:18},Spine1:{x:8},RightArm:{z:-5,x:-80},RightForeArm:{x:70},RightHand:{x:-25},LeftArm:{z:-55,x:50},LeftForeArm:{x:-30},LeftUpLeg:{x:-45},LeftLeg:{x:55},RightUpLeg:{x:35},RightLeg:{x:10}}});
   return kf([[0,STANCE],[0.2,HOLD],[0.6,add(HOLD,{b:{RightForeArm:{x:-6}}})],[0.8,THR],[1,THR]],t)},{loop:false}),
 rasenshuriken_cast: anim(10,t=>{const UP=P({b:{Spine:{x:-12},Neck:{x:15},RightArm:{z:-5,x:-170},RightForeArm:{x:-5},LeftArm:{z:-55,x:20},LeftForeArm:{x:-40}}});
   const THROW=P({b:{Spine:{x:30,y:20},Spine1:{x:8},RightArm:{z:-5,x:-75},RightForeArm:{x:60},LeftArm:{z:-55,x:60},LeftUpLeg:{x:-50},LeftLeg:{x:60},RightUpLeg:{x:35},RightLeg:{x:5}}});
   return kf([[0,STANCE],[0.2,UP],[0.65,add(UP,{b:{Spine:{x:-6}}})],[0.85,THROW],[1,THROW]],t)},{loop:false}),
 // clone hand-seal (cross sign) — reused for transform / summon
 seal: anim(6,t=>{const SEAL=P({b:{Spine:{x:5},Neck:{x:6},RightArm:{z:-35,x:-45},RightForeArm:{x:-95},RightHand:{y:20},LeftArm:{z:-25,x:-50},LeftForeArm:{x:-100},LeftHand:{y:-20},LeftUpLeg:{x:-10},LeftLeg:{x:20},RightUpLeg:{x:10},RightLeg:{x:15}}});
   return kf([[0,STANCE],[0.35,SEAL],[1,add(SEAL,{b:{Spine:{x:2}}})]],t)},{loop:false}),
 // transform: power-up crouch → roar arms out
 transform: anim(8,t=>{const CR=P({b:{Spine:{x:30},Neck:{x:10},LeftArm:{z:-55,x:-10},RightArm:{z:55,x:-10},LeftForeArm:{x:-60},RightForeArm:{x:-60},LeftUpLeg:{x:-40},LeftLeg:{x:70},RightUpLeg:{x:-10},RightLeg:{x:60}}});
   const ROAR={root:{ry:YAW},b:{...tails(30),Spine:{x:-20},Spine1:{x:-8},Neck:{x:15},Head:{x:-25},LeftArm:{z:10,x:-10},LeftForeArm:{x:-30},RightArm:{z:-10,x:-10},RightForeArm:{x:-30},LeftUpLeg:{x:-20,z:-12},LeftLeg:{x:20},RightUpLeg:{x:15,z:12},RightLeg:{x:20}}};
   return kf([[0,STANCE],[0.35,CR],[0.65,ROAR],[1,add(ROAR,{b:{Spine:{x:-4}}})]],t)},{loop:false}),
 win: anim(6,t=>{const W={root:{ry:-55},b:{...tails(),Spine:{x:-4},Neck:{x:-5},Head:{x:-8},RightArm:{z:30,x:-10},RightForeArm:{x:-130},RightHand:{x:-20},LeftArm:{z:-20,x:-10},LeftForeArm:{x:-130,y:30},LeftUpLeg:{x:-8,z:-6},RightUpLeg:{x:5,z:6}}};
   return kf([[0,STANCE],[0.5,W],[1,W]],t)},{loop:false}),
 crouch: anim(2,t=>P({b:{Spine:{x:20},LeftUpLeg:{x:-55},LeftLeg:{x:100},RightUpLeg:{x:-15},RightLeg:{x:110},RightFoot:{x:-10}}}))
};
export default {view:{W:320,H:260,OW:160,OH:130,viewH:5.0375,viewCY:2.37},anims};
