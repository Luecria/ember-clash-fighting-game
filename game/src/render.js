import {COLORS,FIELD,FIGHTERS,MENU} from './config.js';
export const SCREEN_TITLE='title',SCREEN_FIGHT='fight',SCREEN_PAUSED='paused',SCREEN_MATCH='match-end',SCREEN_ROUND='round-end',SCREEN_VERSUS='versus';
export function createRenderer(canvas){const c=canvas.getContext('2d'),view={s:1,x:0,y:0};function resize(){const r=devicePixelRatio||1;canvas.width=innerWidth*r;canvas.height=innerHeight*r;view.s=Math.min(canvas.width/1280,canvas.height/720);view.x=(canvas.width-1280*view.s)/2;view.y=(canvas.height-720*view.s)/2;}addEventListener('resize',resize);resize();
 function txt(t,x,y,size,color=COLORS.cream,align='center',weight='700'){c.font=`${weight} ${size}px system-ui,sans-serif`;c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
 function bg(){const g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,'#101b42');g.addColorStop(.6,'#4a2a62');g.addColorStop(1,'#f06b55');c.fillStyle=g;c.fillRect(0,0,1280,720);c.fillStyle='#f8c778';c.beginPath();c.arc(1050,130,52,0,7);c.fill();c.fillStyle='#18203a';for(let x=0;x<1280;x+=76){const h=90+(x*17%160);c.fillRect(x,620-h,56,h);for(let y=620-h+18;y<600;y+=28){c.fillStyle='#ffcb76';c.fillRect(x+12,y,5,4);c.fillRect(x+32,y+9,5,4);c.fillStyle='#18203a';}}c.strokeStyle='#ffdd8a';c.lineWidth=3;c.beginPath();c.moveTo(0,145);c.quadraticCurveTo(640,230,1280,145);c.stroke();for(let x=40;x<1280;x+=80){c.fillStyle='#ff8b74';c.beginPath();c.arc(x,180+Math.sin(x)*12,5,0,7);c.fill();}c.fillStyle='#12172d';c.fillRect(0,620,1280,100);c.strokeStyle='#394466';c.lineWidth=2;for(let x=0;x<1280;x+=64)c.strokeRect(x,620,64,100);}
 function fighter(f) {
  const x = f.x;
  const y = FIELD.groundY - f.y;
  const b = FIGHTERS[f.id];
  const flip = f.facing;
  c.save();
  c.translate(x, y);
  c.scale(flip, 1);
  // Lay the KO pose flat, with the head pointing away from the opponent.
  if (f.state === 'ko') {
   c.translate(0, -32);
   c.rotate(-Math.PI / 2);
  }
  let bob = f.state === 'idle' ? Math.sin(performance.now() / 180 + f.id) * 3 : 0;
  c.translate(0, bob);
  c.globalAlpha = f.state === 'hit' && f.stun % 4 < 2 ? .6 : 1;
  c.strokeStyle = '#0b1228';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.fillStyle = b.color;
  c.beginPath();
  c.arc(0, -143, 26, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = b.id === 0 ? '#ffb45f' : '#c6fbff';
  c.fillRect(-27, -111, 54, 69);
  c.strokeRect(-27, -111, 54, 69);
  c.strokeStyle = b.color;
  c.lineWidth = 16;
  c.beginPath();
  if (f.state === 'attack' && f.attack === 'punch') {
   c.moveTo(18, -96);
   c.lineTo(70, -115);
  } else if (f.state === 'attack' && f.attack === 'kick') {
   c.moveTo(15, -48);
   c.lineTo(91, -36);
  } else if (f.state === 'block') {
   c.moveTo(20, -104);
   c.lineTo(55, -152);
  } else {
   c.moveTo(19, -100);
   c.lineTo(48, -64);
  }
  c.stroke();
  c.beginPath();
  c.moveTo(-18, -45);
  c.lineTo(-30, 0);
  c.moveTo(16, -45);
  c.lineTo(30, 0);
  c.stroke();
  c.restore();
 }
 function bars(s){for(let i=0;i<2;i++){const f=s.fighters[i],x=i?710:90;c.fillStyle='#11182f';c.fillRect(x,35,480,27);c.fillStyle='#273454';c.fillRect(x+4,39,472,19);c.fillStyle=FIGHTERS[i].color;c.fillRect(i?x+4:x+4,39,472*(f.hp/100),19);c.fillStyle='#ffe09a';c.globalAlpha=.35;c.fillRect(x+4,39,472*(f.ghost/100),19);c.globalAlpha=1;for(let j=0;j<2;j++){c.fillStyle=s.wins[i]>j?'#ffd079':'#3e4c6d';c.beginPath();c.arc(x+18+j*25,80,7,0,7);c.fill();}txt(FIGHTERS[i].name,x+(i?470:10),31,22,COLORS.cream,i?'right':'left');c.fillStyle='#16203d';c.fillRect(x,93,220,8);c.fillStyle='#d77dff';c.fillRect(x,93,220*f.meter/100,8);}txt(`${Math.ceil(s.timer/60)}`,640,60,28,COLORS.cream);}
 function draw(s, screen) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#090e21';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(view.s, 0, 0, view.s, view.x, view.y);
  bg();
  if (screen === SCREEN_TITLE) {
   txt('EMBER', 640, 170, 90, COLORS.ash, 'center', '900');
   txt('CLASH', 640, 255, 90, COLORS.mira, 'center', '900');
   txt('ROOFTOP RUMBLE', 640, 290, 20, COLORS.gold);
   for (const m of MENU) {
    c.fillStyle = '#172342';
    c.fillRect(440, m.y - 35, 400, 52);
    txt(m.label, 640, m.y, 25, COLORS.cream);
   }
   txt('ENTER: select   P: pause   M: mute', 640, 590, 18, COLORS.muted);
   return;
  }
  if (screen !== SCREEN_MATCH) {
   bars(s);
  }
  s.fighters?.forEach(fighter);
  s.projectiles?.forEach(p => {
   c.fillStyle = COLORS.ash;
   c.shadowColor = '#ffbd65';
   c.shadowBlur = 22;
   c.beginPath();
   c.arc(p.x, p.y, 18, 0, 7);
   c.fill();
   c.shadowBlur = 0;
   c.strokeStyle = '#ffd079';
   c.lineWidth = 5;
   c.stroke();
  });
  s.particles?.forEach(p => {
   c.fillStyle = p.color;
   c.globalAlpha = Math.max(0, p.life / p.max);
   c.fillRect(p.x, p.y, p.size, p.size);
  });
  c.globalAlpha = 1;
  if (screen === SCREEN_VERSUS) {
   c.fillStyle = '#10183480';
   c.fillRect(0, 0, 1280, 720);
   txt('VERSUS', 640, 115, 48, COLORS.gold);
   txt('ASH', 320, 300, 62, COLORS.ash, 'center', '900');
   txt('MIRA', 960, 300, 62, COLORS.mira, 'center', '900');
   txt('VS', 640, 320, 34, COLORS.cream);
   txt('ROUND 1', 640, 570, 32, COLORS.gold);
  }
  // A staged banner replaces the intro text; the move name sits below it.
  if (screen === SCREEN_FIGHT && s.banner) {
   txt(s.banner, 640, 190, 64, COLORS.gold, 'center', '900');
   if (s.lastHit) {
    txt(s.lastHit, 640, 235, 24, COLORS.gold);
   }
  } else if (screen === SCREEN_FIGHT && s.phaseTick < 90) {
   txt(s.phaseTick < 55 ? 'ROUND ' + s.round : 'FIGHT!', 640, 190, 54, s.phaseTick < 55 ? COLORS.gold : COLORS.cream, 'center', '900');
  }
  if (screen === SCREEN_ROUND) {
   // Keep both fighters visible behind the round-end text.
   c.fillStyle = '#11182d99';
   c.fillRect(0, 0, 1280, 720);
   txt('K.O.', 640, 245, 110, COLORS.ash, 'center', '900');
   txt(s.roundWinner < 0 ? 'TIME!' : FIGHTERS[s.roundWinner].name + ' TAKES THE ROUND', 640, 320, 30, COLORS.cream);
   txt('NEXT ROUND', 640, 520, 22, COLORS.gold);
  }
  if (screen === SCREEN_MATCH) {
   c.fillStyle = '#11182df2';
   c.fillRect(0, 0, 1280, 720);
   txt('MATCH COMPLETE', 640, 190, 42, COLORS.gold);
   txt(FIGHTERS[s.winner].name + ' WINS', 640, 315, 70, FIGHTERS[s.winner].color, 'center', '900');
   txt('ENTER / R REMATCH', 640, 525, 24, COLORS.cream);
  }
  if (screen === SCREEN_PAUSED) {
   c.fillStyle = '#11182dbb';
   c.fillRect(0, 0, 1280, 720);
   txt('PAUSED', 640, 300, 64, COLORS.cream);
   txt('P TO RESUME', 640, 365, 22, COLORS.gold);
  }
 }
 return {draw};}
