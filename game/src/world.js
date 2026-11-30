import {FIELD,FIGHTERS,PHYSICS,ROUND_FRAMES} from './config.js';
export const EVENT_HIT=1,EVENT_BLOCK=2,EVENT_FIRE=4,EVENT_KO=8,EVENT_BELL=16,EVENT_KICK=32;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const neutral=()=>({move:0});
export function createWorld(random){
 const state={fighters:[],projectiles:[],particles:[],sparks:[],frame:0,phase:'title',mode:'cpu',timer:ROUND_FRAMES,round:1,wins:[0,0],winner:null,roundWinner:null,freeze:0,shake:0,phaseTick:0,slow:0,banner:'',lastHit:''};
 let events=0;
 function fighter(i){return {id:i,x:i?900:380,y:0,vy:0,vx:0,facing:i?-1:1,hp:100,ghost:100,meter:0,state:'idle',attack:null,attackFrame:0,connected:false,stun:0,buffer:null,bufferTime:0,blocking:false,combo:0};}
 function reset(mode='cpu'){Object.assign(state,{fighters:[fighter(0),fighter(1)],projectiles:[],particles:[],sparks:[],frame:0,phase:'versus',mode,timer:ROUND_FRAMES,round:1,wins:[0,0],winner:null,roundWinner:null,freeze:0,shake:0,phaseTick:0,slow:0,lastHit:''});}
 function nextRound(){const meters=state.fighters.map(f=>f.meter);state.fighters=[fighter(0),fighter(1)];state.fighters.forEach((f,i)=>f.meter=meters[i]);Object.assign(state,{phase:'versus',phaseTick:0,timer:ROUND_FRAMES,round:state.round+1,projectiles:[],sparks:[],freeze:0,slow:0,roundWinner:null});}
 function burst(x,y,color,count=22){for(let i=0;i<count;i++){const a=random()*Math.PI*2,s=2+random()*9;state.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:20+random()*18,max:38,color,size:2+random()*4});}}
 function finishRound(){if(state.phase!=='fight')return;const [a,b]=state.fighters;state.roundWinner=a.hp===b.hp?-1:a.hp>b.hp?0:1;if(state.roundWinner>=0)state.wins[state.roundWinner]++;state.phase='round-end';state.phaseTick=0;state.slow=80;state.shake=15;events|=EVENT_KO;state.fighters.forEach(f=>{f.attack=null;if(f.hp<=0)f.state='ko';});}
 function startAttack(f,key){if(key==='special'&&f.meter<100)return;f.attack=key;f.attackFrame=0;f.connected=false;f.state='attack';f.blocking=false;if(key==='special')f.meter=0;}
 function hit(a,b,move,projectile=false){
  if(b.hp<=0)return;
  const blocked=b.blocking&&b.y===0&&b.facing===-a.facing;
  b.hp=clamp(b.hp-(blocked?Math.max(1,Math.floor(move.damage*.18)):move.damage),0,100);
  b.stun=blocked?12:move.stun;b.state=blocked?'block':'hit';b.attack=null;b.vx=a.facing*move.push*(blocked?.55:1);a.vx=-a.facing*(blocked?2.2:1.1);
  if(!blocked&&a.id===1&&a.attack==='special'){b.vy=12;b.y=Math.max(1,b.y);}
  a.meter=clamp(a.meter+(blocked?7:move.damage*1.5),0,100);b.meter=clamp(b.meter+move.damage*.95,0,100);
  state.freeze=blocked?PHYSICS.blockstop:PHYSICS.hitstop;state.shake=blocked?3:9;state.lastHit=blocked?'GUARD':projectile?'EMBER SHOT':a.attack==='special'?'TIDAL RISE':a.attack==='kick'?'HEAVY KICK':'QUICK STRIKE';
  const x=b.x-a.facing*26,y=FIELD.groundY-b.y-112;state.sparks.push({x,y,life:16,blocked});burst(x,y,blocked?'#99f4ff':'#ffca77',blocked?12:26);events|=blocked?EVENT_BLOCK:(a.attack==='kick'?EVENT_KICK:EVENT_HIT);
 }
 function cpu(){const a=state.fighters[1],b=state.fighters[0],d=Math.abs(a.x-b.x);if(a.stun)return neutral();if(state.frame%20!==0)return state.cpuInput||neutral();const r=random();return state.cpuInput={move:d>158?Math.sign(b.x-a.x):d<90&&r<.25?-Math.sign(b.x-a.x):0,block:!!b.attack&&r<.57,jump:r>.94,punch:d<121&&r<.42,kick:d<199&&r>.35&&r<.8,special:a.meter===100&&d<290&&r>.7};}
 function step(inputs=[neutral(),neutral()]){
  events=0;state.frame++;state.shake*=.83;
  state.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.life--;});state.particles=state.particles.filter(p=>p.life>0);state.sparks.forEach(s=>s.life--);state.sparks=state.sparks.filter(s=>s.life>0);
  if(state.freeze>0){state.freeze--;return events;}
  if(state.phase==='versus'){state.phaseTick++;if(state.phaseTick>=PHYSICS.intro){state.phase='fight';state.phaseTick=0;events|=EVENT_BELL;}return events;}
  if(state.phase==='round-end'){state.phaseTick++;if(state.phaseTick%4===0)state.fighters.forEach(f=>{f.vx*=.8;f.x=clamp(f.x+f.vx,FIELD.left,FIELD.right);f.y=Math.max(0,f.y+f.vy);f.vy-=PHYSICS.gravity;});if(state.phaseTick>PHYSICS.roundEnd){if(state.wins.some(w=>w===2)){state.winner=state.wins[0]===2?0:1;state.phase='match-end';}else nextRound();}return events;}
  if(state.phase!=='fight')return events;
  state.phaseTick++;state.timer--;if(state.mode==='cpu')inputs=[inputs[0],cpu()];
  state.fighters.forEach((f,i)=>{
   const other=state.fighters[1-i],input=inputs[i]||neutral(),cfg=FIGHTERS[i];f.ghost=Math.max(f.hp,f.ghost-.2);f.x=clamp(f.x+f.vx,FIELD.left,FIELD.right);f.vx*=.78;
   if(f.y>0||f.vy>0){f.y=Math.max(0,f.y+f.vy);f.vy-=PHYSICS.gravity;if(f.y===0)f.vy=0;}
   for(const key of ['special','kick','punch'])if(input[key]){f.buffer=key;f.bufferTime=9;break;}
   if(f.bufferTime>0)f.bufferTime--;else f.buffer=null;
   if(f.stun>0){f.stun--;return;}
   if(f.attack){const m=cfg.attacks[f.attack];f.attackFrame++;if(f.attack==='special'&&i===0&&f.attackFrame===m.startup){state.projectiles.push({x:f.x+f.facing*65,y:FIELD.groundY-f.y-110,dir:f.facing,owner:i,life:100});events|=EVENT_FIRE;}
    if(f.attack==='special'&&i===1&&f.attackFrame>=m.startup&&f.attackFrame<m.startup+m.active){f.x=clamp(f.x+f.facing*9,FIELD.left,FIELD.right);if(f.attackFrame===m.startup){f.vy=9;f.y=1;events|=EVENT_FIRE;}}
    if(f.attackFrame>=m.startup+m.active+m.recovery){f.attack=null;f.state=f.y>0?'jump':'idle';}return;}
   f.facing=other.x>=f.x?1:-1;f.blocking=!!input.block&&f.y===0;
   if(f.buffer&&!f.blocking){startAttack(f,f.buffer);f.buffer=null;return;}
   if(input.jump&&f.y===0&&!f.blocking){f.vy=cfg.jump;f.y=1;}
   f.state=f.blocking?'crouch':f.y>0?'jump':input.move?'walk':'idle';if(!f.blocking)f.x=clamp(f.x+(input.move||0)*cfg.speed*(f.y>0?.86:1),FIELD.left,FIELD.right);
  });
  const [a,b]=state.fighters,d=b.x-a.x;if(Math.abs(d)<PHYSICS.separation&&Math.abs(a.y-b.y)<120){const push=(PHYSICS.separation-Math.abs(d))/2,s=d>=0?1:-1;a.x=clamp(a.x-push*s,FIELD.left,FIELD.right);b.x=clamp(b.x+push*s,FIELD.left,FIELD.right);}
  for(const f of state.fighters){if(!f.attack||f.connected)continue;const m=FIGHTERS[f.id].attacks[f.attack],o=state.fighters[1-f.id];if(f.attackFrame>=m.startup&&f.attackFrame<m.startup+m.active&&m.range&&Math.abs(o.x-f.x)<m.range&&Math.abs(o.y-f.y)<110&&(o.x-f.x)*f.facing>0){f.connected=true;hit(f,o,m);}}
  state.projectiles=state.projectiles.filter(p=>{p.x+=p.dir*9;p.life--;const o=state.fighters[1-p.owner];if(Math.abs(p.x-o.x)<43&&Math.abs(p.y-(FIELD.groundY-o.y-95))<66){hit(state.fighters[p.owner],o,FIGHTERS[p.owner].attacks.special,true);return false;}return p.life>0&&p.x>0&&p.x<FIELD.width;});
  if(a.hp<=0||b.hp<=0||state.timer<=0)finishRound();return events;
 }
 reset();state.phase='title';return {state,step,reset,nextRound,burst};
}
