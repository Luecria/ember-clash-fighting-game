const maps=[['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Comma','Period','Slash']];
const gameKeys=new Set([...maps.flat(),'Enter','KeyP','KeyR','KeyM','Escape']);
export function createInput(canvas,onGesture){
 const held=new Set(),pressed=new Set();let clicks=[];
 window.addEventListener('keydown',e=>{if(!gameKeys.has(e.code))return;e.preventDefault();onGesture();held.add(e.code);if(!e.repeat)pressed.add(e.code);});
 window.addEventListener('keyup',e=>{if(gameKeys.has(e.code))e.preventDefault();held.delete(e.code);});
 window.addEventListener('blur',()=>{held.clear();pressed.clear();});
 canvas.addEventListener('pointerdown',e=>{onGesture();canvas.focus();const r=canvas.getBoundingClientRect();clicks.push({x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height});});
 return {take(){const players=maps.map(m=>({move:Number(held.has(m[1]))-Number(held.has(m[0])),jump:pressed.has(m[2]),block:held.has(m[3]),punch:pressed.has(m[4]),kick:pressed.has(m[5]),special:pressed.has(m[6])}));const result={players,keys:new Set(pressed),clicks};pressed.clear();clicks=[];return result;}};
}
