import {anim,kf,mix,add,setScale} from './lib.mjs'; import {tails} from './kura_base.mjs';
const S=Math.sin,TAU=Math.PI*2,YAW=-35;
setScale({TailCenter:0.6,TailRight01:0.6,TailRight02:0.6,TailRight03:0.6,TailRight04:0.6,TailLeft01:0.6,TailLeft02:0.6,TailLeft03:0.6,TailLeft04:0.6,Head:1.25});
const T=(r=-12,c=6,w=0,ph=0,sp=7)=>tails(r,c,w,ph,sp);
const BODY=(sp=-50)=>({Spine:{x:sp},Spine1:{x:sp*0.3},Spine2:{x:sp*0.2},Neck:{x:-sp*0.8},Head:{x:-sp*0.35}});
const STANCE={root:{ry:YAW},b:{...T(),...BODY(),
  LeftArm:{z:-60,x:-35},RightArm:{z:60,x:-25},LeftForeArm:{x:-45},RightForeArm:{x:-55},LeftHand:{x:-15},RightHand:{x:-15},
  LeftUpLeg:{x:-25},RightUpLeg:{x:-5},LeftLeg:{x:10},RightLeg:{x:5}}};
const P=o=>add(STANCE,o);
const wave=(t,amp=6)=>({b:T(0,0,amp,t*TAU,0)});   // additive tail sway
const sway=(t,a=6)=>{const w=T(0,0,a,t*TAU,0);return {b:w}};
const anims={
 idle: anim(8,t=>add(STANCE,sway(t),{b:{Spine:{x:3*S(t*TAU)},LeftArm:{x:4*S(t*TAU)},RightArm:{x:-4*S(t*TAU)}}})),
 walk: anim(8,t=>{const a=t*TAU;return add(STANCE,sway(t,5),{b:{LeftUpLeg:{x:-25*S(a)},LeftLeg:{x:25*Math.max(0,S(a+1.6))},RightUpLeg:{x:25*S(a)},RightLeg:{x:25*Math.max(0,S(a+1.6+Math.PI))},LeftArm:{x:15*S(a)},RightArm:{x:-15*S(a)}}})}),
 // charging run: lean forward on all fours-ish
 run: anim(6,t=>{const a=t*TAU;return {root:{ry:YAW},b:{...T(5,2,8,a,4),...BODY(-10),LeftArm:{z:-70,x:-40*S(a)+10},RightArm:{z:70,x:40*S(a)+10},LeftForeArm:{x:-20},RightForeArm:{x:-20},
   LeftUpLeg:{x:-40*S(a)-10},LeftLeg:{x:30*Math.max(0,S(a+1.6))},RightUpLeg:{x:40*S(a)-10},RightLeg:{x:30*Math.max(0,S(a+1.6+Math.PI))}}}}),
 jump: anim(3,t=>kf([[0,P({b:{LeftUpLeg:{x:-20},RightUpLeg:{x:-20},LeftLeg:{x:20},RightLeg:{x:20}}})],[1,P({b:{...BODY(-20),LeftUpLeg:{x:-50},LeftLeg:{x:40},RightUpLeg:{x:-30},RightLeg:{x:30},LeftArm:{x:-40},RightArm:{x:-50}}})]],t),{air:true}),
 fall: anim(3,t=>kf([[0,P({b:{...BODY(-20),LeftUpLeg:{x:-50},LeftLeg:{x:40},RightUpLeg:{x:-30},RightLeg:{x:30}}})],[1,P({b:{LeftUpLeg:{x:-10},RightUpLeg:{x:10},LeftArm:{z:30},RightArm:{z:-30}}})]],t),{air:true}),
 guard: anim(2,t=>P({b:{...BODY(-25),LeftArm:{z:20,x:-50},RightArm:{z:-15,x:-55},LeftForeArm:{x:-70},RightForeArm:{x:-75},...T(-8,8,0,0,10)}})),
 hurt: anim(4,t=>kf([[0,STANCE],[0.35,P({b:{...BODY(-75),Head:{x:-30},LeftArm:{z:20,x:30},RightArm:{z:-20,x:40},...T(10,6)}})],[1,mix(STANCE,P({b:{...BODY(-75)}}),0.3)]],t)),
 knockdown: anim(6,t=>{const k=Math.min(1,t*1.4);return add(STANCE,{root:{rx:-80*k},b:{...BODY(-15*k),LeftArm:{z:30*k,x:40},RightArm:{z:-30*k,x:40},...T(-20*k,0)}})}),
 // claw swipe (near arm)
 light: anim(5,t=>kf([[0,STANCE],[0.35,P({b:{Spine:{y:-15},RightArm:{x:-90,z:-20},RightForeArm:{x:-60}}})],[0.6,P({b:{...BODY(-30),Spine:{y:20},RightArm:{x:-40,z:-40},RightForeArm:{x:20},LeftArm:{x:20}}})],[1,STANCE]],t)),
 // heavy: two-handed overhead slam
 heavy: anim(7,t=>kf([[0,STANCE],[0.3,P({b:{...BODY(-70),LeftArm:{z:30,x:-130},RightArm:{z:-30,x:-140},LeftForeArm:{x:-30},RightForeArm:{x:-30},...T(15,8)}})],[0.55,P({b:{...BODY(-5),LeftArm:{z:10,x:-60},RightArm:{z:-10,x:-60},LeftForeArm:{x:10},RightForeArm:{x:10},LeftUpLeg:{x:-45},LeftLeg:{x:40},...T(-5,2)}})],[0.75,P({b:{...BODY(0),LeftArm:{z:10,x:-50},RightArm:{z:-10,x:-50},LeftUpLeg:{x:-45},LeftLeg:{x:40}}})],[1,STANCE]],t)),
 // up: rising uppercut claw
 up: anim(6,t=>kf([[0,STANCE],[0.3,P({b:{...BODY(-20),RightArm:{x:30,z:-10},LeftUpLeg:{x:-40},LeftLeg:{x:50}}})],[0.6,P({b:{...BODY(-85),RightArm:{x:-165,z:-10},RightForeArm:{x:-10},LeftArm:{x:30},...T(30,8)}})],[1,STANCE]],t)),
 air: anim(5,t=>kf([[0,P({b:{...BODY(-30),LeftUpLeg:{x:-60},LeftLeg:{x:50}}})],[0.5,P({b:{...BODY(-10),RightArm:{x:-70,z:-30},RightForeArm:{x:10},LeftArm:{x:-70,z:30},LeftForeArm:{x:10},LeftUpLeg:{x:-60},LeftLeg:{x:50},...T(10,6)}})],[1,P({b:{...BODY(-30),LeftUpLeg:{x:-60},LeftLeg:{x:50}}})]],t),{air:true}),
 down_air: anim(5,t=>kf([[0,P({b:{...BODY(-60),LeftArm:{x:-140},RightArm:{x:-150}}})],[0.5,P({b:{...BODY(10),LeftArm:{x:-10},RightArm:{x:-10},LeftUpLeg:{x:-40},RightUpLeg:{x:-40},...T(30,6)}})],[1,P({b:{...BODY(10),LeftArm:{x:-10},RightArm:{x:-10},LeftUpLeg:{x:-40},RightUpLeg:{x:-40}}})]],t),{air:true}),
 grab: anim(4,t=>kf([[0,STANCE],[0.5,P({b:{...BODY(-20),LeftArm:{x:-70,z:10},RightArm:{x:-70,z:-10},LeftForeArm:{x:0},RightForeArm:{x:0}}})],[1,P({b:{...BODY(-25),LeftArm:{x:-60,z:10},RightArm:{x:-60,z:-10},LeftForeArm:{x:-40},RightForeArm:{x:-40}}})]],t)),
 // Tailed Beast Bomb: rear up, tails flare forward, then lunge
 bomb: anim(10,t=>{const CH=P({b:{...BODY(-80),Head:{x:20},FaceJaw:{x:25},LeftArm:{z:30,x:-20},RightArm:{z:-30,x:-20},...T(70,14,0,0,10)}});
   const FIRE=P({b:{...BODY(-10),Head:{x:-10},FaceJaw:{x:35},LeftArm:{z:-20,x:20},RightArm:{z:20,x:20},LeftUpLeg:{x:-45},LeftLeg:{x:45},RightUpLeg:{x:25},...T(30,6,0,0,12)}});
   return kf([[0,STANCE],[0.3,CH],[0.7,add(CH,{b:{Spine:{x:-6}}})],[0.85,FIRE],[1,FIRE]],t)},{loop:false}),
 // intro / transform-in roar
 intro: anim(8,t=>{const CR=P({b:{...BODY(-5),LeftArm:{z:-75,x:-10},RightArm:{z:75,x:-10},...T(-10,2,0,0,2)}});
   const ROAR=P({b:{...BODY(-80),Head:{x:-15},FaceJaw:{x:35},LeftArm:{z:30,x:-30},RightArm:{z:-30,x:-30},LeftForeArm:{x:-20},RightForeArm:{x:-20},...T(45,10,0,0,12)}});
   return kf([[0,CR],[0.5,ROAR],[1,ROAR]],t)},{loop:false}),
 win: anim(6,t=>add(P({b:{...BODY(-70),Head:{x:-10},LeftArm:{z:15,x:-10},RightArm:{z:-15,x:-10},LeftForeArm:{x:-90},RightForeArm:{x:-90}}}),sway(t,5)))
};
anims.dash=anims.run;
export default {view:{W:640,H:420,OW:448,OH:294,viewH:131.25,viewCY:63.6},anims};
