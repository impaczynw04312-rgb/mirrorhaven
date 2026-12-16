// Mirrorhaven shared helpers: seeded RNG + canvas primitives (no assets).
export function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
export function circ(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);if(fill){c.fillStyle=fill;c.fill()}}
export function ell(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);if(fill){c.fillStyle=fill;c.fill()}}
export function poly(c,pts,fill){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}}
export function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w||2;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
export function txt(c,s,x,y,size,col,align,weight){c.fillStyle=col;c.font=`${weight||800} ${size}px system-ui,Segoe UI,Arial,sans-serif`;c.textAlign=align||'center';c.textBaseline='middle';c.fillText(s,x,y)}
export function shadow(c,x,y,rx,ry){ell(c,x,y,rx,ry,'rgba(60,40,20,.18)')}
export const PALETTE=['#ef476f','#ffd166','#06d6a0','#118ab2','#9b5de5','#f15bb5','#00bbf9','#fee440','#ff7b00','#2ec4b6','#e63946','#4361ee'];
