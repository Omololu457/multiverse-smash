export const TAILS=['TailCenter','TailRight01','TailRight02','TailRight03','TailRight04','TailLeft01','TailLeft02','TailLeft03','TailLeft04'];
// raise: root tail pitch up; curl: per-bone; wave phase
export function tails(raise=55,curl=10,wave=0,ph=0,spread=0){const b={};TAILS.forEach((t,k)=>{const side=t.includes('Right')?-1:t.includes('Left')?1:0;
  b[t]={x:raise,y:side*spread*(+t.slice(-1)||0)};for(let i=1;i<=6;i++){b[t+'Bone0'+i]={x:curl+wave*Math.sin(ph+k*0.7+i*0.6)}}});return b;}
