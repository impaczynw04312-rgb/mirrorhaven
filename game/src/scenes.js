// Mirrorhaven scenes: twenty-one bright procedural postcards, each painted twice.
// The right panel differs ONLY by the scene's defined, active differences:
// colour / missing / extra / moved / sign / pattern / size / count.
// Coordinates are logical 560x400 per panel; painters scale to any rect.
import {rng,rr,circ,ell,poly,line,txt,shadow,PALETTE,clamp} from './util.js';

const P=(k,x,y,s,c,c2,o)=>Object.assign({k,x,y,s:s||1,c,c2:c2||'#ffffff'},o||{});
const D=(kind,label,x,y,r,mut)=>Object.assign({kind,label,x,y,r:r||38},mut||{});

// ---------- prop painters (x,y = ground centre, s = scale) ----------
function stripes(c,x,y,w,h,col,n){c.save();rr(c,x,y,w,h,4);c.clip();c.fillStyle='#fff';c.fillRect(x,y,w,h);c.fillStyle=col;const sw=w/(n||6);for(let i=0;i<(n||6);i+=2)c.fillRect(x+i*sw,y,sw,h);c.restore()}
function dots(c,x,y,w,h,col,bg){c.save();rr(c,x,y,w,h,4);c.clip();c.fillStyle=bg||'#fff';c.fillRect(x,y,w,h);c.fillStyle=col;for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.beginPath();c.arc(x+8+i*(w-14)/4,y+7+j*(h-12)/2,3.4,0,7);c.fill()}c.restore()}
function patternFill(c,p,x,y,w,h){if(p.pat==='dots')dots(c,x,y,w,h,p.c,p.c2);else if(p.pat==='plain'){c.fillStyle=p.c;rr(c,x,y,w,h,4);c.fill()}else stripes(c,x,y,w,h,p.c)}

const DRAW={
house(c,p,t){const w=64*p.s,h=52*p.s;shadow(c,p.x,p.y+3,w*.55,6);c.fillStyle=p.c2;rr(c,p.x-w/2,p.y-h,w,h,4);c.fill();poly(c,[[p.x-w/2-7,p.y-h],[p.x,p.y-h-30*p.s],[p.x+w/2+7,p.y-h]],p.c);c.fillStyle='#7c4a21';rr(c,p.x-8*p.s,p.y-26*p.s,16*p.s,26*p.s,6);c.fill();circ(c,p.x+4*p.s,p.y-13*p.s,2,'#ffd166');[-1,1].forEach(d=>{c.fillStyle='#bde0fe';rr(c,p.x+d*18*p.s-8*p.s,p.y-h+12*p.s,16*p.s,15*p.s,3);c.fill();line(c,p.x+d*18*p.s,p.y-h+12*p.s,p.x+d*18*p.s,p.y-h+27*p.s,'#fff',2)});c.fillStyle='#8d6e63';c.fillRect(p.x+16*p.s,p.y-h-24*p.s,9*p.s,18*p.s)},
stall(c,p){const w=78*p.s;shadow(c,p.x,p.y+3,w*.55,6);c.fillStyle='#a9713f';rr(c,p.x-w/2,p.y-34*p.s,w,34*p.s,3);c.fill();patternFill(c,p,p.x-w/2-4,p.y-62*p.s,w+8,20*p.s);line(c,p.x-w/2+3,p.y-42*p.s,p.x-w/2+3,p.y,'#7c4a21',4);line(c,p.x+w/2-3,p.y-42*p.s,p.x+w/2-3,p.y,'#7c4a21',4);const n=p.n||5;for(let i=0;i<n;i++){const fx=p.x-w/2+12+i*(w-22)/Math.max(1,n-1);circ(c,fx,p.y-38*p.s,6.5*p.s,PALETTE[(i*3+((p.x|0)%5))%12]);circ(c,fx-2,p.y-40*p.s,2,'rgba(255,255,255,.7)')}if(p.label){c.fillStyle='#fff8e1';rr(c,p.x-28*p.s,p.y-26*p.s,56*p.s,19*p.s,3);c.fill();txt(c,p.label,p.x,p.y-16*p.s,13.5*p.s,'#6d3b12')}},
tree(c,p){shadow(c,p.x,p.y+3,26*p.s,6);c.fillStyle='#7c4a21';rr(c,p.x-4*p.s,p.y-34*p.s,8*p.s,34*p.s,3);c.fill();[[0,-58,30],[-22,-42,21],[22,-42,21],[0,-38,24]].forEach(o=>circ(c,p.x+o[0]*p.s,p.y+o[1]*p.s,o[2]*p.s,p.c));const n=p.n||6;for(let i=0;i<n;i++){const a=i*2.4;circ(c,p.x+Math.cos(a)*20*p.s,p.y-50*p.s+Math.sin(a)*16*p.s,4.4*p.s,p.c2)}},
pine(c,p){shadow(c,p.x,p.y+3,22*p.s,5);c.fillStyle='#6d3b12';c.fillRect(p.x-3*p.s,p.y-16*p.s,6*p.s,16*p.s);[0,1,2].forEach(i=>poly(c,[[p.x-(30-i*7)*p.s,p.y-(14+i*20)*p.s],[p.x,p.y-(52+i*20)*p.s],[p.x+(30-i*7)*p.s,p.y-(14+i*20)*p.s]],i%2?p.c2:p.c));circ(c,p.x,p.y-94*p.s,4*p.s,'#ffd166')},
palm(c,p){shadow(c,p.x,p.y+3,26*p.s,5);c.strokeStyle='#a9713f';c.lineWidth=7*p.s;c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+8*p.s,p.y-40*p.s,p.x+16*p.s,p.y-72*p.s);c.stroke();for(let i=0;i<6;i++){const a=-2.7+i*0.55;c.strokeStyle=p.c;c.lineWidth=5*p.s;c.beginPath();c.moveTo(p.x+16*p.s,p.y-72*p.s);c.quadraticCurveTo(p.x+16*p.s+Math.cos(a)*34*p.s,p.y-72*p.s+Math.sin(a)*22*p.s-8,p.x+16*p.s+Math.cos(a)*48*p.s,p.y-72*p.s+Math.sin(a)*30*p.s+14*p.s);c.stroke()}circ(c,p.x+12*p.s,p.y-66*p.s,5*p.s,'#7c4a21');circ(c,p.x+21*p.s,p.y-64*p.s,5*p.s,'#96613a')},
boat(c,p,t){const bob=Math.sin(t*1.6+p.x)*2;shadow(c,p.x,p.y+8,40*p.s,5);poly(c,[[p.x-42*p.s,p.y+bob],[p.x+42*p.s,p.y+bob],[p.x+28*p.s,p.y+18*p.s+bob],[p.x-28*p.s,p.y+18*p.s+bob]],p.c);line(c,p.x,p.y+bob,p.x,p.y-58*p.s+bob,'#7c4a21',4);poly(c,[[p.x+3,p.y-56*p.s+bob],[p.x+3,p.y-6*p.s+bob],[p.x+34*p.s,p.y-6*p.s+bob]],p.c2);poly(c,[[p.x-3,p.y-50*p.s+bob],[p.x-3,p.y-6*p.s+bob],[p.x-26*p.s,p.y-6*p.s+bob]],'#ffffff');poly(c,[[p.x,p.y-58*p.s+bob],[p.x+16*p.s,p.y-53*p.s+bob],[p.x,p.y-48*p.s+bob]],p.flag||'#ef476f');circ(c,p.x-14*p.s,p.y+7*p.s+bob,4*p.s,'#fff');circ(c,p.x+12*p.s,p.y+7*p.s+bob,4*p.s,'#fff')},
balloon(c,p,t){const bob=Math.sin(t*1.2+p.x*0.1)*4,y=p.y+bob;ell(c,p.x,y,30*p.s,36*p.s,p.c);c.save();c.beginPath();c.ellipse(p.x,y,30*p.s,36*p.s,0,0,7);c.clip();if(p.pat==='dots'){c.fillStyle=p.c2;[[-16,-18],[0,-26],[16,-18],[-10,2],[10,2],[0,18],[-18,16],[18,16]].forEach(o=>{c.beginPath();c.arc(p.x+o[0]*p.s,y+o[1]*p.s,6*p.s,0,7);c.fill()})}
else{c.fillStyle=p.c2;[-18,0,18].forEach(dx=>c.fillRect(p.x+dx*p.s-5*p.s,y-38*p.s,10*p.s,76*p.s))}c.restore();line(c,p.x-14*p.s,y+30*p.s,p.x-9*p.s,y+52*p.s,'#7c4a21',2);line(c,p.x+14*p.s,y+30*p.s,p.x+9*p.s,y+52*p.s,'#7c4a21',2);c.fillStyle='#a9713f';rr(c,p.x-11*p.s,y+50*p.s,22*p.s,16*p.s,3);c.fill()},
kite(c,p,t){const wob=Math.sin(t*2+p.x)*5,x=p.x+wob,y=p.y;poly(c,[[x,y-30*p.s],[x+22*p.s,y],[x,y+34*p.s],[x-22*p.s,y]],p.c);poly(c,[[x,y-30*p.s],[x+22*p.s,y],[x,y]],p.c2);poly(c,[[x,y],[x,y+34*p.s],[x-22*p.s,y]],'#ffffff');c.strokeStyle='rgba(60,60,60,.55)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+34*p.s);c.quadraticCurveTo(x-14*p.s,y+70*p.s,x+4*p.s,y+104*p.s);c.stroke();for(let i=0;i<4;i++)poly(c,[[x-6*p.s+((i%2)*10-5)*p.s,y+(48+i*16)*p.s],[x+4*p.s+((i%2)*10-5)*p.s,y+(54+i*16)*p.s],[x-6*p.s+((i%2)*10-5)*p.s,y+(60+i*16)*p.s]],PALETTE[i*3%12])},
umbrella(c,p){shadow(c,p.x,p.y+3,30*p.s,5);line(c,p.x,p.y,p.x,p.y-46*p.s,'#7c4a21',4);c.save();c.beginPath();c.arc(p.x,p.y-44*p.s,38*p.s,Math.PI,0);c.closePath();c.clip();if(p.pat==='dots'){c.fillStyle=p.c2;c.fillRect(p.x-40*p.s,p.y-84*p.s,80*p.s,42*p.s);c.fillStyle=p.c;for(let i=0;i<6;i++)for(let j=0;j<2;j++){c.beginPath();c.arc(p.x-30*p.s+i*12*p.s,p.y-72*p.s+j*16*p.s,4*p.s,0,7);c.fill()}}else{for(let i=0;i<6;i++){c.fillStyle=i%2?p.c2:p.c;c.beginPath();c.moveTo(p.x,p.y-44*p.s);c.arc(p.x,p.y-44*p.s,38*p.s,Math.PI+i*Math.PI/6,Math.PI+(i+1)*Math.PI/6);c.fill()}}c.restore();circ(c,p.x,p.y-84*p.s,4*p.s,p.c)},
sign(c,p){shadow(c,p.x,p.y+3,20*p.s,4);c.fillStyle='#7c4a21';c.fillRect(p.x-3*p.s,p.y-38*p.s,6*p.s,38*p.s);c.fillStyle=p.c;rr(c,p.x-34*p.s,p.y-66*p.s,68*p.s,30*p.s,6);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;rr(c,p.x-30*p.s,p.y-62*p.s,60*p.s,22*p.s,4);c.stroke();txt(c,p.label||'',p.x,p.y-50*p.s,14*p.s,'#ffffff')},
lamp(c,p){shadow(c,p.x,p.y+3,14*p.s,4);line(c,p.x,p.y,p.x,p.y-58*p.s,'#335c67',5);circ(c,p.x,p.y-66*p.s,11*p.s,p.c);circ(c,p.x,p.y-66*p.s,16*p.s,'rgba(255,209,102,.28)');poly(c,[[p.x-13*p.s,p.y-72*p.s],[p.x,p.y-84*p.s],[p.x+13*p.s,p.y-72*p.s]],'#335c67')},
bench(c,p){shadow(c,p.x,p.y+3,34*p.s,5);c.fillStyle=p.c;rr(c,p.x-36*p.s,p.y-30*p.s,72*p.s,9*p.s,3);c.fill();rr(c,p.x-36*p.s,p.y-16*p.s,72*p.s,9*p.s,3);c.fill();line(c,p.x-28*p.s,p.y-7*p.s,p.x-28*p.s,p.y,'#5a3a1a',5);line(c,p.x+28*p.s,p.y-7*p.s,p.x+28*p.s,p.y,'#5a3a1a',5)},
cat(c,p){shadow(c,p.x,p.y+2,20*p.s,4);ell(c,p.x,p.y-12*p.s,20*p.s,13*p.s,p.c);circ(c,p.x+18*p.s,p.y-24*p.s,11*p.s,p.c);poly(c,[[p.x+10*p.s,p.y-32*p.s],[p.x+13*p.s,p.y-42*p.s],[p.x+18*p.s,p.y-33*p.s]],p.c);poly(c,[[p.x+20*p.s,p.y-33*p.s],[p.x+26*p.s,p.y-42*p.s],[p.x+28*p.s,p.y-31*p.s]],p.c);circ(c,p.x+21*p.s,p.y-25*p.s,1.8*p.s,'#222');circ(c,p.x+27*p.s,p.y-21*p.s,1.8*p.s,'#ef476f');c.strokeStyle=p.c;c.lineWidth=5*p.s;c.beginPath();c.moveTo(p.x-18*p.s,p.y-16*p.s);c.quadraticCurveTo(p.x-30*p.s,p.y-30*p.s,p.x-24*p.s,p.y-42*p.s);c.stroke();line(c,p.x-8*p.s,p.y-2*p.s,p.x-8*p.s,p.y,'#00000033',4);line(c,p.x+10*p.s,p.y-2*p.s,p.x+10*p.s,p.y,'#00000033',4)},
dog(c,p){shadow(c,p.x,p.y+2,22*p.s,4);ell(c,p.x,p.y-16*p.s,23*p.s,14*p.s,p.c);circ(c,p.x+22*p.s,p.y-28*p.s,12*p.s,p.c);ell(c,p.x+15*p.s,p.y-34*p.s,5*p.s,10*p.s,p.c2);ell(c,p.x+32*p.s,p.y-24*p.s,8*p.s,6*p.s,'#fff3e0');circ(c,p.x+38*p.s,p.y-26*p.s,2.4*p.s,'#222');circ(c,p.x+24*p.s,p.y-30*p.s,2*p.s,'#222');c.strokeStyle=p.c;c.lineWidth=5*p.s;c.beginPath();c.moveTo(p.x-21*p.s,p.y-20*p.s);c.quadraticCurveTo(p.x-34*p.s,p.y-34*p.s,p.x-28*p.s,p.y-40*p.s);c.stroke();[-12,10].forEach(dx=>line(c,p.x+dx*p.s,p.y-6*p.s,p.x+dx*p.s,p.y,p.c,6));circ(c,p.x-2*p.s,p.y-20*p.s,6*p.s,p.c2)},
bird(c,p,t){const f=Math.sin(t*6+p.x)*4;ell(c,p.x,p.y,14*p.s,10*p.s,p.c);circ(c,p.x+12*p.s,p.y-7*p.s,7*p.s,p.c);poly(c,[[p.x+18*p.s,p.y-7*p.s],[p.x+27*p.s,p.y-4*p.s],[p.x+18*p.s,p.y-1*p.s]],'#ff9f1c');circ(c,p.x+14*p.s,p.y-8*p.s,1.6*p.s,'#222');poly(c,[[p.x-4*p.s,p.y-4*p.s],[p.x-18*p.s,p.y-14*p.s-f],[p.x-14*p.s,p.y+3*p.s]],p.c2);poly(c,[[p.x-12*p.s,p.y],[p.x-26*p.s,p.y-6*p.s],[p.x-24*p.s,p.y+5*p.s]],p.c2)},
duck(c,p,t){const bob=Math.sin(t*2+p.x)*2,y=p.y+bob;ell(c,p.x,y,20*p.s,12*p.s,p.c);circ(c,p.x+16*p.s,y-12*p.s,9*p.s,p.c);poly(c,[[p.x+23*p.s,y-12*p.s],[p.x+34*p.s,y-9*p.s],[p.x+23*p.s,y-6*p.s]],'#ff9f1c');circ(c,p.x+18*p.s,y-14*p.s,1.7*p.s,'#222');ell(c,p.x-2*p.s,y-3*p.s,11*p.s,6*p.s,p.c2);poly(c,[[p.x-18*p.s,y-4*p.s],[p.x-28*p.s,y-12*p.s],[p.x-16*p.s,y+3*p.s]],p.c)},
tent(c,p){shadow(c,p.x,p.y+3,44*p.s,6);poly(c,[[p.x-46*p.s,p.y],[p.x,p.y-58*p.s],[p.x+46*p.s,p.y]],p.c);poly(c,[[p.x-16*p.s,p.y],[p.x,p.y-38*p.s],[p.x+16*p.s,p.y]],p.c2);poly(c,[[p.x,p.y-58*p.s],[p.x+18*p.s,p.y-52*p.s],[p.x,p.y-46*p.s]],'#ffd166');line(c,p.x,p.y-58*p.s,p.x,p.y-66*p.s,'#7c4a21',3);if(p.pat==='dots'){circ(c,p.x-26*p.s,p.y-18*p.s,5*p.s,'#fff');circ(c,p.x+26*p.s,p.y-18*p.s,5*p.s,'#fff');circ(c,p.x,p.y-46*p.s,4*p.s,'#fff')}},
windmill(c,p,t){shadow(c,p.x,p.y+3,30*p.s,6);poly(c,[[p.x-24*p.s,p.y],[p.x-14*p.s,p.y-78*p.s],[p.x+14*p.s,p.y-78*p.s],[p.x+24*p.s,p.y]],p.c2);c.fillStyle='#7c4a21';rr(c,p.x-8*p.s,p.y-26*p.s,16*p.s,26*p.s,7);c.fill();circ(c,p.x,p.y-52*p.s,7*p.s,'#bde0fe');const a=t*0.7;for(let i=0;i<4;i++){const ang=a+i*Math.PI/2,x2=p.x+Math.cos(ang)*46*p.s,y2=p.y-84*p.s+Math.sin(ang)*46*p.s;line(c,p.x,p.y-84*p.s,x2,y2,'#7c4a21',4);poly(c,[[x2,y2],[x2+Math.cos(ang+1.57)*13*p.s,y2+Math.sin(ang+1.57)*13*p.s],[p.x+Math.cos(ang)*30*p.s+Math.cos(ang+1.57)*13*p.s,p.y-84*p.s+Math.sin(ang)*30*p.s+Math.sin(ang+1.57)*13*p.s]],p.c)}circ(c,p.x,p.y-84*p.s,6*p.s,'#ffd166')},
lighthouse(c,p){shadow(c,p.x,p.y+3,28*p.s,6);for(let i=0;i<4;i++){c.fillStyle=i%2?p.c2:p.c;const w1=(30-i*3)*p.s,w2=(27-i*3)*p.s;poly(c,[[p.x-w1,p.y-i*26*p.s],[p.x+w1,p.y-i*26*p.s],[p.x+w2,p.y-(i+1)*26*p.s],[p.x-w2,p.y-(i+1)*26*p.s]],c.fillStyle)}c.fillStyle='#335c67';rr(c,p.x-14*p.s,p.y-122*p.s,28*p.s,20*p.s,3);c.fill();circ(c,p.x,p.y-112*p.s,8*p.s,'#ffe66d');poly(c,[[p.x-17*p.s,p.y-122*p.s],[p.x,p.y-140*p.s],[p.x+17*p.s,p.y-122*p.s]],p.c);c.fillStyle='#5a3a1a';rr(c,p.x-7*p.s,p.y-24*p.s,14*p.s,24*p.s,6);c.fill()},
ferris(c,p,t){shadow(c,p.x,p.y+3,50*p.s,6);line(c,p.x,p.y-78*p.s,p.x-38*p.s,p.y,'#4361ee',6);line(c,p.x,p.y-78*p.s,p.x+38*p.s,p.y,'#4361ee',6);c.strokeStyle=p.c;c.lineWidth=6*p.s;c.beginPath();c.arc(p.x,p.y-78*p.s,62*p.s,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y-78*p.s,50*p.s,0,7);c.stroke();const n=p.n||8;for(let i=0;i<n;i++){const a=t*0.25+i*Math.PI*2/n,x=p.x+Math.cos(a)*62*p.s,y=p.y-78*p.s+Math.sin(a)*62*p.s;line(c,p.x,p.y-78*p.s,x,y,'rgba(67,97,238,.6)',2);c.fillStyle=PALETTE[i%12];rr(c,x-11*p.s,y-2*p.s,22*p.s,17*p.s,5);c.fill();c.fillStyle='#fff';rr(c,x-7*p.s,y+2*p.s,14*p.s,7*p.s,2);c.fill()}circ(c,p.x,p.y-78*p.s,10*p.s,'#ffd166')},
cactus(c,p){shadow(c,p.x,p.y+3,20*p.s,5);c.fillStyle=p.c;rr(c,p.x-10*p.s,p.y-72*p.s,20*p.s,72*p.s,10);c.fill();rr(c,p.x-28*p.s,p.y-52*p.s,12*p.s,26*p.s,6);c.fill();rr(c,p.x-28*p.s,p.y-34*p.s,20*p.s,10*p.s,5);c.fill();rr(c,p.x+16*p.s,p.y-62*p.s,12*p.s,30*p.s,6);c.fill();rr(c,p.x+8*p.s,p.y-40*p.s,20*p.s,10*p.s,5);c.fill();circ(c,p.x,p.y-76*p.s,7*p.s,p.c2);circ(c,p.x,p.y-76*p.s,3*p.s,'#ffd166')},
mushroom(c,p){shadow(c,p.x,p.y+3,30*p.s,6);c.fillStyle='#fff3e0';rr(c,p.x-13*p.s,p.y-36*p.s,26*p.s,36*p.s,8);c.fill();c.beginPath();c.arc(p.x,p.y-34*p.s,38*p.s,Math.PI,0);c.closePath();c.fillStyle=p.c;c.fill();[[-20,-52],[2,-66],[22,-48],[-4,-44]].forEach(o=>circ(c,p.x+o[0]*p.s,p.y+o[1]*p.s,6*p.s,p.c2));c.fillStyle='#7c4a21';rr(c,p.x-7*p.s,p.y-24*p.s,14*p.s,24*p.s,6);c.fill();circ(c,p.x+16*p.s,p.y-22*p.s,5*p.s,'#bde0fe')},
fountain(c,p,t){shadow(c,p.x,p.y+4,52*p.s,7);ell(c,p.x,p.y,54*p.s,16*p.s,p.c);ell(c,p.x,p.y-4*p.s,46*p.s,12*p.s,'#7fdbff');c.fillStyle='#cfd8dc';rr(c,p.x-6*p.s,p.y-42*p.s,12*p.s,40*p.s,4);c.fill();ell(c,p.x,p.y-42*p.s,24*p.s,8*p.s,p.c);circ(c,p.x,p.y-54*p.s,7*p.s,'#ffd166');c.strokeStyle='rgba(127,219,255,.9)';c.lineWidth=3;[-1,1].forEach(d=>{c.beginPath();c.moveTo(p.x,p.y-54*p.s);c.quadraticCurveTo(p.x+d*30*p.s,p.y-58*p.s,p.x+d*40*p.s,p.y-8*p.s);c.stroke()});for(let i=0;i<6;i++)circ(c,p.x-34*p.s+i*14*p.s,p.y-6*p.s+Math.sin(t*3+i)*2,2.4,'#fff')},
car(c,p){shadow(c,p.x,p.y+3,44*p.s,6);c.fillStyle=p.c;rr(c,p.x-44*p.s,p.y-26*p.s,88*p.s,24*p.s,9);c.fill();rr(c,p.x-26*p.s,p.y-46*p.s,50*p.s,24*p.s,9);c.fill();c.fillStyle='#bde0fe';rr(c,p.x-20*p.s,p.y-42*p.s,18*p.s,15*p.s,3);c.fill();rr(c,p.x+3*p.s,p.y-42*p.s,16*p.s,15*p.s,3);c.fill();[-26,26].forEach(dx=>{circ(c,p.x+dx*p.s,p.y-2*p.s,11*p.s,'#263238');circ(c,p.x+dx*p.s,p.y-2*p.s,5*p.s,'#eceff1')});circ(c,p.x+40*p.s,p.y-16*p.s,4*p.s,'#ffe66d')},
tram(c,p){shadow(c,p.x,p.y+4,58*p.s,6);c.fillStyle=p.c;rr(c,p.x-58*p.s,p.y-62*p.s,116*p.s,56*p.s,10);c.fill();c.fillStyle=p.c2;rr(c,p.x-58*p.s,p.y-62*p.s,116*p.s,16*p.s,8);c.fill();for(let i=0;i<4;i++){c.fillStyle='#bde0fe';rr(c,p.x-48*p.s+i*27*p.s,p.y-40*p.s,20*p.s,20*p.s,3);c.fill()}txt(c,p.label||'',p.x,p.y-54*p.s,13*p.s,'#fff');[-36,36].forEach(dx=>{circ(c,p.x+dx*p.s,p.y-2*p.s,10*p.s,'#263238');circ(c,p.x+dx*p.s,p.y-2*p.s,4.5*p.s,'#eceff1')});line(c,p.x-58*p.s,p.y+4*p.s,p.x+58*p.s,p.y+4*p.s,'#78909c',3)},
tower(c,p){shadow(c,p.x,p.y+3,26*p.s,6);c.fillStyle=p.c2;rr(c,p.x-22*p.s,p.y-96*p.s,44*p.s,96*p.s,5);c.fill();poly(c,[[p.x-28*p.s,p.y-96*p.s],[p.x,p.y-128*p.s],[p.x+28*p.s,p.y-96*p.s]],p.c);circ(c,p.x,p.y-72*p.s,14*p.s,'#fff8e1');line(c,p.x,p.y-72*p.s,p.x,p.y-82*p.s,'#333',3);line(c,p.x,p.y-72*p.s,p.x+(p.hour||4)*2.2*p.s,p.y-68*p.s,'#333',3);c.fillStyle='#7c4a21';rr(c,p.x-8*p.s,p.y-28*p.s,16*p.s,28*p.s,7);c.fill();poly(c,[[p.x,p.y-128*p.s],[p.x+20*p.s,p.y-122*p.s],[p.x,p.y-116*p.s]],'#ef476f')},
flower(c,p){line(c,p.x,p.y,p.x,p.y-22*p.s,'#2a9d3f',3);for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(c,p.x+Math.cos(a)*8*p.s,p.y-28*p.s+Math.sin(a)*8*p.s,6*p.s,4*p.s,p.c)}circ(c,p.x,p.y-28*p.s,4.5*p.s,p.c2)},
barrel(c,p){shadow(c,p.x,p.y+3,20*p.s,5);c.fillStyle=p.c;rr(c,p.x-17*p.s,p.y-40*p.s,34*p.s,40*p.s,8);c.fill();c.fillStyle=p.pat==='dots'?'#fff':'rgba(0,0,0,.25)';if(p.pat==='dots'){circ(c,p.x-7*p.s,p.y-26*p.s,4*p.s,'#fff');circ(c,p.x+7*p.s,p.y-14*p.s,4*p.s,'#fff')}else{c.fillRect(p.x-17*p.s,p.y-32*p.s,34*p.s,5*p.s);c.fillRect(p.x-17*p.s,p.y-12*p.s,34*p.s,5*p.s)}},
crate(c,p){shadow(c,p.x,p.y+3,26*p.s,5);c.fillStyle='#c98a4b';rr(c,p.x-26*p.s,p.y-30*p.s,52*p.s,30*p.s,3);c.fill();line(c,p.x-26*p.s,p.y-30*p.s,p.x+26*p.s,p.y,'#96613a',3);line(c,p.x+26*p.s,p.y-30*p.s,p.x-26*p.s,p.y,'#96613a',3);const n=p.n||5;for(let i=0;i<n;i++)circ(c,p.x-18*p.s+i*(36/Math.max(1,n-1))*p.s,p.y-34*p.s,7*p.s,i%2?p.c:p.c2)},
flagpole(c,p,t){line(c,p.x,p.y,p.x,p.y-92*p.s,'#78909c',4);const w=Math.sin(t*3+p.x)*3;poly(c,[[p.x,p.y-92*p.s],[p.x+38*p.s,p.y-84*p.s+w],[p.x,p.y-74*p.s]],p.c);circ(c,p.x,p.y-94*p.s,4*p.s,'#ffd166')},
snowman(c,p){shadow(c,p.x,p.y+3,26*p.s,5);circ(c,p.x,p.y-18*p.s,22*p.s,'#ffffff');circ(c,p.x,p.y-50*p.s,15*p.s,'#ffffff');circ(c,p.x-5*p.s,p.y-54*p.s,2*p.s,'#222');circ(c,p.x+5*p.s,p.y-54*p.s,2*p.s,'#222');poly(c,[[p.x,p.y-50*p.s],[p.x+16*p.s,p.y-47*p.s],[p.x,p.y-44*p.s]],'#ff7b00');c.fillStyle=p.c;rr(c,p.x-14*p.s,p.y-42*p.s,28*p.s,8*p.s,4);c.fill();rr(c,p.x+6*p.s,p.y-34*p.s,8*p.s,20*p.s,3);c.fill();line(c,p.x-18*p.s,p.y-30*p.s,p.x-36*p.s,p.y-44*p.s,'#7c4a21',4);line(c,p.x+18*p.s,p.y-30*p.s,p.x+34*p.s,p.y-40*p.s,'#7c4a21',4);circ(c,p.x,p.y-24*p.s,2.6*p.s,'#222');circ(c,p.x,p.y-14*p.s,2.6*p.s,'#222')},
fish(c,p,t){const w=Math.sin(t*3+p.x)*3;ell(c,p.x,p.y+w,24*p.s,13*p.s,p.c);poly(c,[[p.x-20*p.s,p.y+w],[p.x-38*p.s,p.y-14*p.s+w],[p.x-38*p.s,p.y+14*p.s+w]],p.c2);circ(c,p.x+13*p.s,p.y-3*p.s+w,2.6*p.s,'#123');poly(c,[[p.x-2*p.s,p.y-10*p.s+w],[p.x+8*p.s,p.y-20*p.s+w],[p.x+12*p.s,p.y-8*p.s+w]],p.c2);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.arc(p.x+4*p.s,p.y+w,9*p.s,-1,1);c.stroke()},
turtle(c,p,t){const bob=Math.sin(t*1.4+p.x)*2,y=p.y+bob;ell(c,p.x,y,30*p.s,19*p.s,p.c);ell(c,p.x,y-3*p.s,21*p.s,13*p.s,p.c2);circ(c,p.x,y-4*p.s,7*p.s,p.c);circ(c,p.x+34*p.s,y-6*p.s,9*p.s,'#57cc99');circ(c,p.x+37*p.s,y-8*p.s,1.8*p.s,'#123');ell(c,p.x-22*p.s,y+14*p.s,11*p.s,6*p.s,'#57cc99');ell(c,p.x+22*p.s,y+14*p.s,11*p.s,6*p.s,'#57cc99')},
coral(c,p){c.strokeStyle=p.c;c.lineCap='round';[[-14,-34,7],[0,-52,9],[15,-38,7],[-24,-20,6],[25,-22,6]].forEach(b=>{c.lineWidth=b[2]*p.s;c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+b[0]*0.5*p.s,p.y+b[1]*0.6*p.s,p.x+b[0]*p.s,p.y+b[1]*p.s);c.stroke();circ(c,p.x+b[0]*p.s,p.y+b[1]*p.s,4*p.s,p.c2)})},
camel(c,p){shadow(c,p.x,p.y+3,40*p.s,6);ell(c,p.x,p.y-42*p.s,38*p.s,20*p.s,p.c);circ(c,p.x-10*p.s,p.y-62*p.s,15*p.s,p.c);circ(c,p.x+13*p.s,p.y-62*p.s,15*p.s,p.c);c.fillStyle=p.c2;rr(c,p.x-14*p.s,p.y-72*p.s,28*p.s,14*p.s,4);c.fill();c.strokeStyle=p.c;c.lineWidth=11*p.s;c.beginPath();c.moveTo(p.x+30*p.s,p.y-50*p.s);c.quadraticCurveTo(p.x+46*p.s,p.y-76*p.s,p.x+52*p.s,p.y-84*p.s);c.stroke();ell(c,p.x+58*p.s,p.y-84*p.s,13*p.s,8*p.s,p.c);circ(c,p.x+60*p.s,p.y-87*p.s,2*p.s,'#222');[-26,-12,16,28].forEach(dx=>line(c,p.x+dx*p.s,p.y-28*p.s,p.x+dx*p.s,p.y,p.c,7))},
scarecrow(c,p){line(c,p.x,p.y,p.x,p.y-78*p.s,'#7c4a21',5);line(c,p.x-34*p.s,p.y-58*p.s,p.x+34*p.s,p.y-58*p.s,'#7c4a21',5);c.fillStyle=p.c;rr(c,p.x-17*p.s,p.y-66*p.s,34*p.s,42*p.s,5);c.fill();if(p.pat==='dots'){circ(c,p.x-7*p.s,p.y-52*p.s,4*p.s,'#fff');circ(c,p.x+8*p.s,p.y-38*p.s,4*p.s,'#fff')}circ(c,p.x,p.y-80*p.s,14*p.s,'#ffe0b2');ell(c,p.x,p.y-90*p.s,22*p.s,6*p.s,'#e9c46a');rr(c,p.x-11*p.s,p.y-104*p.s,22*p.s,15*p.s,3);c.fillStyle='#e9c46a';c.fill();circ(c,p.x-5*p.s,p.y-81*p.s,2*p.s,'#222');circ(c,p.x+5*p.s,p.y-81*p.s,2*p.s,'#222');c.strokeStyle='#b5651d';c.beginPath();c.arc(p.x,p.y-76*p.s,6*p.s,0.2,2.9);c.stroke();[-34,34].forEach(dx=>{for(let i=0;i<3;i++)line(c,p.x+dx*p.s,p.y-58*p.s,p.x+(dx+(i-1)*5)*p.s,p.y-44*p.s,'#e9c46a',3)})},
campfire(c,p,t){shadow(c,p.x,p.y+3,26*p.s,5);[-18,0,18].forEach(dx=>circ(c,p.x+dx*p.s,p.y-2*p.s,7*p.s,'#90a4ae'));line(c,p.x-20*p.s,p.y-4*p.s,p.x+18*p.s,p.y-12*p.s,'#7c4a21',6);line(c,p.x+20*p.s,p.y-4*p.s,p.x-18*p.s,p.y-12*p.s,'#96613a',6);const f=1+Math.sin(t*7+p.x)*0.12;poly(c,[[p.x-13*p.s,p.y-10*p.s],[p.x,p.y-44*p.s*f],[p.x+13*p.s,p.y-10*p.s]],'#ff7b00');poly(c,[[p.x-7*p.s,p.y-10*p.s],[p.x,p.y-32*p.s*f],[p.x+7*p.s,p.y-10*p.s]],'#ffd166')},
person(c,p){shadow(c,p.x,p.y+2,14*p.s,4);line(c,p.x-5*p.s,p.y-24*p.s,p.x-7*p.s,p.y,'#335c67',6);line(c,p.x+5*p.s,p.y-24*p.s,p.x+8*p.s,p.y,'#335c67',6);c.fillStyle=p.c;rr(c,p.x-11*p.s,p.y-52*p.s,22*p.s,30*p.s,8);c.fill();circ(c,p.x,p.y-62*p.s,10*p.s,'#ffd9b3');c.beginPath();c.arc(p.x,p.y-64*p.s,10*p.s,Math.PI,0);c.fillStyle=p.c2;c.fill();line(c,p.x-10*p.s,p.y-46*p.s,p.x-20*p.s,p.y-30*p.s,'#ffd9b3',5);line(c,p.x+10*p.s,p.y-46*p.s,p.x+20*p.s,p.y-34*p.s,'#ffd9b3',5)},
vine(c,p,t){const sway=Math.sin(t*1.6+p.x)*1.6;shadow(c,p.x,p.y+3,58*p.s,6);
 [-52,0,52].forEach(dx=>line(c,p.x+dx*p.s,p.y,p.x+dx*p.s,p.y-66*p.s,'#7c4a21',5));
 line(c,p.x-58*p.s,p.y-62*p.s,p.x+58*p.s,p.y-62*p.s,'#5a3a1a',3);line(c,p.x-58*p.s,p.y-40*p.s,p.x+58*p.s,p.y-40*p.s,'#5a3a1a',2.5);
 for(let i=0;i<9;i++){const lx=p.x-52*p.s+i*13*p.s+sway,ly=p.y-(58+((i*29)%16))*p.s;
  circ(c,lx,ly,11*p.s,i%2?p.c:'#38b24d');circ(c,lx-4*p.s,ly-4*p.s,4*p.s,'rgba(255,255,255,.35)')}
 const n=p.n||6;for(let i=0;i<n;i++){const gx=p.x+(n===1?0:-44+i*(88/(n-1)))*p.s+sway,gy=p.y-46*p.s;
  line(c,gx,gy-12*p.s,gx,gy-4*p.s,'#2a7a3b',3);
  [[0,0],[-6,7],[6,7],[-3,14],[3,14],[0,21]].forEach(o=>{circ(c,gx+o[0]*p.s,gy+o[1]*p.s,5.2*p.s,p.c2);circ(c,gx+o[0]*p.s-1.6*p.s,gy+o[1]*p.s-1.6*p.s,1.6*p.s,'rgba(255,255,255,.75)')})}},
viaduct(c,p){shadow(c,p.x,p.y+4,270,7);const x0=p.x-272,x1=p.x+272,top=p.y-98;
 c.fillStyle=p.c;c.fillRect(x0,top,544,98);
 c.strokeStyle='rgba(90,50,20,.35)';c.lineWidth=2;
 for(let i=0;i<5;i++){c.beginPath();c.moveTo(x0,top+16+i*17);c.lineTo(x1,top+16+i*17);c.stroke()}
 for(let i=0;i<7;i++){const ax=p.x-228+i*76;
  c.beginPath();c.moveTo(ax-27,p.y);c.lineTo(ax-27,top+44);c.arc(ax,top+44,27,Math.PI,0);c.lineTo(ax+27,p.y);c.closePath();
  c.fillStyle='#a7e08b';c.fill();c.save();c.clip();c.fillStyle='#7fdbff';c.fillRect(ax-27,p.y-26,54,26);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.4;c.beginPath();c.arc(ax,p.y-12,11,Math.PI*1.08,Math.PI*1.92);c.stroke();c.restore();
  c.strokeStyle=p.c2;c.lineWidth=5;c.beginPath();c.moveTo(ax-27,p.y);c.lineTo(ax-27,top+44);c.arc(ax,top+44,27,Math.PI,0);c.lineTo(ax+27,p.y);c.stroke()}
 c.fillStyle=p.c2;c.fillRect(x0,top,544,12);
 for(let i=0;i<18;i++)c.fillRect(x0+8+i*30,top-9,6,9);
 c.fillStyle='#8d6e63';c.fillRect(x0,top-3,544,5)},
train(c,p,t){const y=p.y;
 for(let i=0;i<5;i++){const ph=((t*0.45+i/5)%1),sx=p.x-148*p.s-ph*64*p.s,sy=y-(86+ph*52)*p.s;
  circ(c,sx,sy,(8+ph*15)*p.s,'rgba(255,255,255,'+(0.85-ph*0.6)+')')}
 // carriages
 [[-46,'#118ab2'],[72,'#06a77d']].forEach(([dx,col],ci)=>{
  c.fillStyle=col;rr(c,p.x+dx*p.s,y-64*p.s,110*p.s,50*p.s,9);c.fill();
  c.fillStyle='#5a3a1a';rr(c,p.x+(dx-4)*p.s,y-74*p.s,118*p.s,14*p.s,7);c.fill();
  c.fillStyle=p.c2;c.fillRect(p.x+dx*p.s,y-30*p.s,110*p.s,8*p.s);
  for(let i=0;i<3;i++){c.fillStyle='#dff6ff';rr(c,p.x+(dx+12+i*34)*p.s,y-56*p.s,24*p.s,20*p.s,4);c.fill();
   circ(c,p.x+(dx+24+i*34)*p.s,y-46*p.s,5*p.s,PALETTE[(ci*3+i*4)%12])}
  if(ci===0&&p.label){line(c,p.x+(dx+22)*p.s,y-72*p.s,p.x+(dx+22)*p.s,y-84*p.s,'#5a3a1a',4);
   line(c,p.x+(dx+88)*p.s,y-72*p.s,p.x+(dx+88)*p.s,y-84*p.s,'#5a3a1a',4);
   c.fillStyle='#fff8e1';rr(c,p.x+(dx+8)*p.s,y-104*p.s,94*p.s,21*p.s,5);c.fill();
   c.strokeStyle='#5a3a1a';c.lineWidth=2.5;rr(c,p.x+(dx+8)*p.s,y-104*p.s,94*p.s,21*p.s,5);c.stroke();
   txt(c,p.label,p.x+(dx+55)*p.s,y-93*p.s,13*p.s,'#6d3b12')}});
 // locomotive
 c.fillStyle=p.c;rr(c,p.x-188*p.s,y-52*p.s,128*p.s,38*p.s,10);c.fill();
 c.fillStyle=p.c;rr(c,p.x-96*p.s,y-84*p.s,42*p.s,70*p.s,7);c.fill();
 c.fillStyle='#5a3a1a';rr(c,p.x-102*p.s,y-92*p.s,54*p.s,12*p.s,6);c.fill();
 c.fillStyle='#dff6ff';rr(c,p.x-88*p.s,y-76*p.s,26*p.s,24*p.s,4);c.fill();
 circ(c,p.x-75*p.s,y-64*p.s,6*p.s,'#ffd9b3');
 c.fillStyle='#335c67';c.fillRect(p.x-172*p.s,y-78*p.s,16*p.s,28*p.s);
 poly(c,[[p.x-180*p.s,y-78*p.s],[p.x-148*p.s,y-78*p.s],[p.x-156*p.s,y-64*p.s],[p.x-172*p.s,y-64*p.s]],'#335c67');
 circ(c,p.x-128*p.s,y-56*p.s,11*p.s,p.c2);circ(c,p.x-104*p.s,y-54*p.s,8*p.s,'#ffd166');
 c.fillStyle=p.c2;c.fillRect(p.x-188*p.s,y-28*p.s,128*p.s,8*p.s);
 poly(c,[[p.x-196*p.s,y-4*p.s],[p.x-172*p.s,y-30*p.s],[p.x-172*p.s,y-4*p.s]],'#8d6e63');
 circ(c,p.x-190*p.s,y-40*p.s,6*p.s,'#ffe66d');
 // wheels with rotating spokes
 [[-164,15],[-118,15],[-76,12],[-16,12],[34,12],[102,12],[152,12]].forEach(([dx,r])=>{
  circ(c,p.x+dx*p.s,y-r*p.s+2,r*p.s,'#263238');circ(c,p.x+dx*p.s,y-r*p.s+2,r*0.42*p.s,'#eceff1');
  const a=t*3.2+dx;for(let i=0;i<3;i++){const ang=a+i*Math.PI/3;
   line(c,p.x+dx*p.s-Math.cos(ang)*r*0.8*p.s,y-r*p.s+2-Math.sin(ang)*r*0.8*p.s,
        p.x+dx*p.s+Math.cos(ang)*r*0.8*p.s,y-r*p.s+2+Math.sin(ang)*r*0.8*p.s,'#90a4ae',2.5)}});
 line(c,p.x-196*p.s,y+3,p.x+196*p.s,y+3,'#78909c',3)},
signal(c,p,t){shadow(c,p.x,p.y+3,16*p.s,4);line(c,p.x,p.y,p.x,p.y-86*p.s,'#455a64',6);
 c.fillStyle='#263238';rr(c,p.x-13*p.s,p.y-112*p.s,26*p.s,44*p.s,7);c.fill();
 const blink=Math.sin(t*2.4)>0;
 circ(c,p.x,p.y-100*p.s,7.5*p.s,blink?p.c:'rgba(255,255,255,.25)');
 circ(c,p.x,p.y-80*p.s,7.5*p.s,blink?'rgba(255,255,255,.25)':p.c2);
 for(let i=0;i<4;i++)line(c,p.x-9*p.s,p.y-(14+i*16)*p.s,p.x+9*p.s,p.y-(14+i*16)*p.s,'#78909c',3)},
skater(c,p,t){const bob=Math.abs(Math.sin(t*2.6+p.x))*3,y=p.y-bob,lean=Math.sin(t*2.6+p.x)*4;
 shadow(c,p.x,p.y+4,30*p.s,5);
 c.strokeStyle='rgba(120,190,230,.8)';c.lineWidth=2.5;
 c.beginPath();c.arc(p.x-26*p.s,p.y+5,20*p.s,Math.PI*1.05,Math.PI*1.6);c.stroke();
 // legs + skates
 line(c,p.x-4*p.s,y-30*p.s,p.x-18*p.s,y-4*p.s,'#335c67',7);
 line(c,p.x+5*p.s,y-30*p.s,p.x+22*p.s,y-12*p.s,'#335c67',7);
 line(c,p.x-28*p.s,y-2*p.s,p.x-8*p.s,y-2*p.s,'#90a4ae',3.5);
 line(c,p.x+14*p.s,y-9*p.s,p.x+32*p.s,y-9*p.s,'#90a4ae',3.5);
 // coat skirt + torso
 poly(c,[[p.x-17*p.s,y-30*p.s],[p.x+17*p.s,y-30*p.s],[p.x+10*p.s,y-58*p.s],[p.x-10*p.s,y-58*p.s]],p.c);
 c.fillStyle=p.c;rr(c,p.x-12*p.s,y-72*p.s,24*p.s,26*p.s,8);c.fill();
 circ(c,p.x,y-44*p.s,4*p.s,'#ffffff');circ(c,p.x,y-34*p.s,4*p.s,'#ffffff');
 // arms
 line(c,p.x-10*p.s,y-64*p.s,p.x-30*p.s,y-48*p.s+lean,'#ffd9b3',6);
 line(c,p.x+10*p.s,y-64*p.s,p.x+30*p.s,y-76*p.s-lean,'#ffd9b3',6);
 // head, hat, flowing scarf (c2)
 circ(c,p.x,y-82*p.s,11*p.s,'#ffd9b3');
 c.beginPath();c.arc(p.x,y-85*p.s,11*p.s,Math.PI,0);c.fillStyle=p.c;c.fill();
 circ(c,p.x,y-97*p.s,4.5*p.s,'#ffffff');
 c.strokeStyle=p.c2;c.lineCap='round';c.lineWidth=8*p.s;
 c.beginPath();c.moveTo(p.x-6*p.s,y-72*p.s);
 c.quadraticCurveTo(p.x-30*p.s,y-76*p.s+lean,p.x-44*p.s,y-62*p.s+lean*1.6);c.stroke();
 rr(c,p.x-11*p.s,y-76*p.s,22*p.s,9*p.s,4);c.fillStyle=p.c2;c.fill()},
igloo(c,p){shadow(c,p.x,p.y+3,58*p.s,6);
 c.beginPath();c.arc(p.x,p.y,54*p.s,Math.PI,0);c.closePath();c.fillStyle=p.c;c.fill();
 c.strokeStyle='rgba(110,170,210,.75)';c.lineWidth=2.5;
 [38,24].forEach(r=>{c.beginPath();c.arc(p.x,p.y,r*p.s,Math.PI,0);c.stroke()});
 for(let i=0;i<5;i++){const a=Math.PI+i*Math.PI/4;
  line(c,p.x+Math.cos(a)*24*p.s,p.y+Math.sin(a)*24*p.s,p.x+Math.cos(a)*54*p.s,p.y+Math.sin(a)*54*p.s,'rgba(110,170,210,.6)',2.5)}
 if(p.pat==='dots'){[[-34,-30],[-12,-46],[16,-42],[36,-24],[0,-22]].forEach(o=>circ(c,p.x+o[0]*p.s,p.y+o[1]*p.s,5.5*p.s,'#f15bb5'))}
 c.fillStyle=p.c2;rr(c,p.x-15*p.s,p.y-34*p.s,30*p.s,34*p.s,13);c.fill();
 c.fillStyle='#123a5c';rr(c,p.x-9*p.s,p.y-27*p.s,18*p.s,27*p.s,8);c.fill();
 line(c,p.x,p.y-54*p.s,p.x,p.y-72*p.s,'#78909c',3);
 poly(c,[[p.x,p.y-72*p.s],[p.x+20*p.s,p.y-66*p.s],[p.x,p.y-60*p.s]],'#ef476f')},
seahorse(c,p,t){const sway=Math.sin(t*1.8+p.x)*3,x=p.x+sway,y=p.y;
 c.strokeStyle=p.c;c.lineCap='round';c.lineWidth=17*p.s;c.beginPath();
 c.moveTo(x,y-58*p.s);c.quadraticCurveTo(x+20*p.s,y-30*p.s,x+8*p.s,y+2*p.s);
 c.quadraticCurveTo(x-2*p.s,y+28*p.s,x-18*p.s,y+30*p.s);c.stroke();
 c.strokeStyle=p.c;c.lineWidth=9*p.s;c.beginPath();c.arc(x-22*p.s,y+22*p.s,11*p.s,0.4,4.6);c.stroke();
 ell(c,x+7*p.s,y-24*p.s,12*p.s,20*p.s,p.c2);
 circ(c,x+2*p.s,y-64*p.s,13*p.s,p.c);
 poly(c,[[x+12*p.s,y-68*p.s],[x+34*p.s,y-62*p.s],[x+12*p.s,y-56*p.s]],p.c);
 circ(c,x+6*p.s,y-67*p.s,2.4*p.s,'#123');
 [-8,0,8].forEach(dx=>poly(c,[[x+dx*p.s-4*p.s,y-74*p.s],[x+dx*p.s,y-88*p.s],[x+dx*p.s+5*p.s,y-74*p.s]],p.c2));
 const flap=Math.sin(t*7+p.x)*5;
 ell(c,x-14*p.s,y-34*p.s+flap,14*p.s,7*p.s,p.c2);
 [-44,-30,-16,0].forEach(dy=>circ(c,x+11*p.s,y+dy*p.s,3.2*p.s,p.c2))},
jelly(c,p,t){const bob=Math.sin(t*1.5+p.x)*4,y=p.y+bob;
 c.strokeStyle=p.c;c.lineCap='round';
 [-24,-12,0,12,24].forEach((dx,i)=>{c.lineWidth=5*p.s;c.beginPath();
  c.moveTo(p.x+dx*p.s,y+8*p.s);
  c.quadraticCurveTo(p.x+(dx+Math.sin(t*3+i*1.4)*7)*p.s,y+30*p.s,p.x+(dx+Math.sin(t*3+i)*10)*p.s,y+52*p.s);c.stroke()});
 c.beginPath();c.arc(p.x,y+10*p.s,34*p.s,Math.PI,0);c.closePath();c.fillStyle=p.c;c.fill();
 ell(c,p.x,y+10*p.s,34*p.s,9*p.s,p.c);
 [[-18,-12],[0,-22],[18,-12],[-8,-4],[10,-5]].forEach(o=>circ(c,p.x+o[0]*p.s,y+o[1]*p.s,4.5*p.s,p.c2));
 circ(c,p.x-9*p.s,y-2*p.s,2.4*p.s,'#123');circ(c,p.x+9*p.s,y-2*p.s,2.4*p.s,'#123');
 c.strokeStyle='#123';c.lineWidth=2;c.beginPath();c.arc(p.x,y+2*p.s,7*p.s,0.3,2.8);c.stroke()},
starfish(c,p){shadow(c,p.x,p.y+4,30*p.s,5);
 const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=(i%2?17:38)*p.s;
  pts.push([p.x+Math.cos(a)*r,p.y-22*p.s+Math.sin(a)*r])}
 poly(c,pts,p.c);
 [[0,-34],[-16,-18],[16,-18],[-8,-8],[9,-9],[0,-22]].forEach(o=>circ(c,p.x+o[0]*p.s,p.y+o[1]*p.s,(p.pat==='dots'?5.5:3.4)*p.s,p.pat==='dots'?'#ef476f':p.c2));
 circ(c,p.x-6*p.s,p.y-26*p.s,2.2*p.s,'#123');circ(c,p.x+6*p.s,p.y-26*p.s,2.2*p.s,'#123');
 c.strokeStyle='#123';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y-22*p.s,6*p.s,0.3,2.8);c.stroke()},
robot(c,p,t){shadow(c,p.x,p.y+3,34*p.s,6);
 [-14,14].forEach(dx=>{c.fillStyle='#607d8b';rr(c,p.x+dx*p.s-8*p.s,p.y-26*p.s,16*p.s,24*p.s,4);c.fill();
  c.fillStyle='#37474f';rr(c,p.x+dx*p.s-12*p.s,p.y-6*p.s,24*p.s,7*p.s,3);c.fill()});
 const wave=Math.sin(t*3.2+p.x)*10;
 c.strokeStyle='#90a4ae';c.lineCap='round';c.lineWidth=11*p.s;
 c.beginPath();c.moveTo(p.x-30*p.s,p.y-78*p.s);c.lineTo(p.x-48*p.s,p.y-52*p.s);c.stroke();
 c.beginPath();c.moveTo(p.x+30*p.s,p.y-78*p.s);c.lineTo(p.x+50*p.s,p.y-96*p.s+wave);c.stroke();
 circ(c,p.x-50*p.s,p.y-50*p.s,8*p.s,p.c2);circ(c,p.x+52*p.s,p.y-98*p.s+wave,8*p.s,p.c2);
 c.fillStyle=p.c;rr(c,p.x-32*p.s,p.y-96*p.s,64*p.s,72*p.s,12);c.fill();
 c.fillStyle='rgba(255,255,255,.9)';rr(c,p.x-22*p.s,p.y-84*p.s,44*p.s,34*p.s,8);c.fill();
 const n=p.n||4;for(let i=0;i<n;i++)circ(c,p.x-15*p.s+i*(30/Math.max(1,n-1))*p.s,p.y-67*p.s,5.5*p.s,PALETTE[(i*3)%12]);
 c.fillStyle=p.c2;rr(c,p.x-16*p.s,p.y-42*p.s,32*p.s,10*p.s,5);c.fill();
 c.fillStyle=p.c;rr(c,p.x-24*p.s,p.y-132*p.s,48*p.s,38*p.s,10);c.fill();
 c.fillStyle='#123a5c';rr(c,p.x-17*p.s,p.y-124*p.s,34*p.s,20*p.s,8);c.fill();
 circ(c,p.x-8*p.s,p.y-114*p.s,4*p.s,'#7fdbff');circ(c,p.x+8*p.s,p.y-114*p.s,4*p.s,'#7fdbff');
 line(c,p.x,p.y-132*p.s,p.x,p.y-146*p.s,'#607d8b',4);circ(c,p.x,p.y-150*p.s,6*p.s,p.c2);
 [-28,28].forEach(dx=>circ(c,p.x+dx*p.s,p.y-112*p.s,6*p.s,p.c2))},
rocket(c,p,t){const bob=Math.sin(t*1.7+p.x)*4,y=p.y+bob;
 const fl=1+Math.sin(t*11+p.x)*0.18;
 poly(c,[[p.x-13*p.s,y+34*p.s],[p.x,y+(34+38*fl)*p.s],[p.x+13*p.s,y+34*p.s]],'#ff7b00');
 poly(c,[[p.x-7*p.s,y+34*p.s],[p.x,y+(34+24*fl)*p.s],[p.x+7*p.s,y+34*p.s]],'#ffd93b');
 poly(c,[[p.x-20*p.s,y+8*p.s],[p.x-40*p.s,y+38*p.s],[p.x-16*p.s,y+38*p.s]],'#9b5de5');
 poly(c,[[p.x+20*p.s,y+8*p.s],[p.x+40*p.s,y+38*p.s],[p.x+16*p.s,y+38*p.s]],'#9b5de5');
 ell(c,p.x,y-14*p.s,24*p.s,52*p.s,p.c);
 poly(c,[[p.x-24*p.s,y-34*p.s],[p.x,y-78*p.s],[p.x+24*p.s,y-34*p.s]],p.c);
 circ(c,p.x,y-26*p.s,13*p.s,'#ffffff');circ(c,p.x,y-26*p.s,10*p.s,p.c2);
 circ(c,p.x-3*p.s,y-30*p.s,3*p.s,'rgba(255,255,255,.9)');
 c.fillStyle='#ffd166';rr(c,p.x-20*p.s,y+18*p.s,40*p.s,10*p.s,5);c.fill();
 circ(c,p.x,y+4*p.s,4.5*p.s,'#ffd166')},
teddy(c,p){shadow(c,p.x,p.y+3,36*p.s,6);
 [-30,30].forEach(dx=>{ell(c,p.x+dx*p.s,p.y-34*p.s,13*p.s,20*p.s,p.c);
  ell(c,p.x+dx*0.8*p.s,p.y-6*p.s,15*p.s,10*p.s,p.c)});
 ell(c,p.x,p.y-36*p.s,30*p.s,34*p.s,p.c);
 ell(c,p.x,p.y-30*p.s,19*p.s,24*p.s,p.c2);
 [-20,20].forEach(dx=>{circ(c,p.x+dx*p.s,p.y-88*p.s,13*p.s,p.c);
  circ(c,p.x+dx*p.s,p.y-88*p.s,6.5*p.s,p.c2)});
 circ(c,p.x,p.y-72*p.s,26*p.s,p.c);
 ell(c,p.x,p.y-62*p.s,13*p.s,9*p.s,p.c2);
 circ(c,p.x-9*p.s,p.y-78*p.s,3*p.s,'#123');circ(c,p.x+9*p.s,p.y-78*p.s,3*p.s,'#123');
 ell(c,p.x,p.y-66*p.s,5*p.s,3.6*p.s,'#5a3a1a');
 poly(c,[[p.x,p.y-50*p.s],[p.x-14*p.s,p.y-58*p.s],[p.x-14*p.s,p.y-42*p.s]],'#ef476f');
 poly(c,[[p.x,p.y-50*p.s],[p.x+14*p.s,p.y-58*p.s],[p.x+14*p.s,p.y-42*p.s]],'#ef476f');
 circ(c,p.x,p.y-50*p.s,4.5*p.s,'#ffd166')},
blocks(c,p){shadow(c,p.x,p.y+3,44*p.s,6);
 const n=p.n||5,cols=['#ef476f','#ffd166','#06d6a0','#118ab2','#9b5de5','#ff7b00'];
 const spots=[[-30,0],[2,0],[34,0],[-14,-32],[18,-32],[2,-64]];
 for(let i=0;i<Math.min(n,6);i++){const bx=p.x+spots[i][0]*p.s,by=p.y+spots[i][1]*p.s;
  c.fillStyle=cols[i%6];rr(c,bx-15*p.s,by-30*p.s,30*p.s,30*p.s,4);c.fill();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;rr(c,bx-11*p.s,by-26*p.s,22*p.s,22*p.s,3);c.stroke();
  txt(c,'ABCDEF'[i],bx,by-14*p.s,16*p.s,'#ffffff')}},
rainbow(c,p,t){const bands=['#ef476f','#ff7b00','#ffd93b','#06d6a0','#118ab2','#9b5de5'];
 bands.forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=13*p.s;c.beginPath();
  c.arc(p.x,p.y,(196-i*13)*p.s,Math.PI,0);c.stroke()});
 [-196,196].forEach(dx=>{const cx=p.x+dx*p.s;
  ell(c,cx,p.y-6*p.s,42*p.s,20*p.s,'rgba(255,255,255,.95)');
  ell(c,cx-26*p.s,p.y+2*p.s,28*p.s,15*p.s,'rgba(255,255,255,.95)');
  ell(c,cx+26*p.s,p.y+2*p.s,28*p.s,15*p.s,'rgba(255,255,255,.95)')});
 for(let i=0;i<10;i++){const a=Math.PI*(0.12+0.076*i),r=(150+((i*37)%50))*p.s;
  const sx=p.x+Math.cos(a)*r,sy=p.y-Math.sin(a)*r,tw=2.5+2*Math.abs(Math.sin(t*2.4+i*1.7));
  circ(c,sx,sy,tw,'rgba(255,255,255,.9)')}},
lantern(c,p,t){const sway=Math.sin(t*1.9+p.x)*5,x=p.x+sway,y=p.y;
 line(c,p.x,y-96*p.s,x,y-30*p.s,'rgba(90,60,30,.75)',2.5);
 circ(c,x,y,34*p.s,'rgba(255,214,64,.22)');
 ell(c,x,y,25*p.s,31*p.s,p.c);
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2.5;
 [-14,0,14].forEach(dx=>{c.beginPath();c.ellipse(x,y,Math.max(4,Math.abs(dx))*p.s,31*p.s,0,0,7);c.stroke()});
 c.fillStyle='#7c4a21';rr(c,x-12*p.s,y-38*p.s,24*p.s,9*p.s,3);c.fill();
 rr(c,x-12*p.s,y+29*p.s,24*p.s,8*p.s,3);c.fill();
 line(c,x,y+37*p.s,x,y+56*p.s,p.c2,4);
 poly(c,[[x-6*p.s,y+56*p.s],[x+6*p.s,y+56*p.s],[x,y+72*p.s]],p.c2);
 circ(c,x-7*p.s,y-9*p.s,5*p.s,'rgba(255,255,255,.75)')},
};

// ---------- background ----------
function background(c,sc,t){
  const g=c.createLinearGradient(0,0,0,400);g.addColorStop(0,sc.sky[0]);g.addColorStop(1,sc.sky[1]);
  c.fillStyle=g;c.fillRect(0,0,560,400);
  const R=rng(sc.seed);
  if(sc.aurora){
    // night sky: seeded stars, a crescent moon and slow aurora ribbons
    // (one shared clock, identical in both panels)
    for(let i=0;i<90;i++){const sx=R()*560,sy=R()*210;
      circ(c,sx,sy,0.8+R()*1.7,'rgba(255,255,255,'+(0.35+0.55*Math.abs(Math.sin(t*1.3+i)))+')')}
    circ(c,492,62,26,'#fff6d8');circ(c,504,54,22,sc.sky[0]);
    [['rgba(64,255,170,.34)',52,26],['rgba(120,220,255,.28)',86,20],['rgba(240,140,255,.22)',118,16]].forEach(([col,y0,amp],band)=>{
      c.beginPath();
      for(let x=-10;x<=570;x+=14){const y=y0+Math.sin(x/95+t*0.55+band*1.7)*amp+Math.sin(x/41-t*0.3+band)*7;
        x===-10?c.moveTo(x,y):c.lineTo(x,y)}
      for(let x=570;x>=-10;x-=14){const y=y0+34+band*8+Math.sin(x/95+t*0.55+band*1.7)*amp+Math.sin(x/41-t*0.3+band)*7;
        c.lineTo(x,y)}
      c.closePath();c.fillStyle=col;c.fill()});
  }else if(sc.far==='workshop'){
    // toy workshop interior: striped wall, round window, toy shelves
    c.fillStyle='#ffe3b3';c.fillRect(0,0,560,282);
    for(let i=0;i<14;i++){c.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(255,183,3,.16)';c.fillRect(i*40,0,20,282)}
    c.fillStyle='#f4a261';c.fillRect(0,238,560,44);
    circ(c,280,118,70,'#8d5a2b');circ(c,280,118,62,'#aee7ff');
    circ(c,248,92,17,'#ffd93b');
    ell(c,312,96,30,12,'rgba(255,255,255,.95)');ell(c,262,140,36,13,'rgba(255,255,255,.9)');
    poly(c,[[222,168],[268,128],[314,168]],'#57cc7a');poly(c,[[286,172],[326,138],[340,172]],'#2a9d5f');
    line(c,280,56,280,180,'#8d5a2b',6);line(c,218,118,342,118,'#8d5a2b',6);
    [[18,150],[392,150],[18,216],[392,216]].forEach(([sx,sy],sh)=>{
      c.fillStyle='#a9713f';rr(c,sx,sy,150,10,3);c.fill();
      for(let i=0;i<5;i++){const ix=sx+16+i*29,col=PALETTE[(i*3+sh*2)%12];
        if((i+sh)%2){circ(c,ix,sy-14,13,col);circ(c,ix-4,sy-19,4,'rgba(255,255,255,.7)')}
        else{c.fillStyle=col;rr(c,ix-12,sy-30,24,30,3);c.fill();
          c.fillStyle='rgba(255,255,255,.8)';rr(c,ix-7,sy-24,14,10,2);c.fill()}}});
    for(let i=0;i<24;i++)circ(c,20+R()*520,20+R()*210,2,'rgba(255,255,255,.5)');
  }else if(sc.far!=='reef'){
    // sun + rays (sunY lets a scene hang a low sunset sun)
    const sunY=sc.sunY||58;
    c.save();c.translate(sc.sunX||492,sunY);c.rotate(t*0.05);c.fillStyle='rgba(255,209,102,.5)';
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);poly(c,[[0,-52],[7,-34],[-7,-34]],'rgba(255,209,102,.55)')}c.restore();
    circ(c,sc.sunX||492,sunY,30,'#ffd93b');circ(c,sc.sunX||492,sunY,24,'#ffe873');
    // clouds (shared clock: identical in both panels)
    for(let i=0;i<5;i++){const cx=((R()*620+t*(4+i))%640)-40,cy=34+R()*78,s=0.7+R()*0.7;
      ell(c,cx,cy,34*s,15*s,'rgba(255,255,255,.92)');ell(c,cx-22*s,cy+5*s,22*s,11*s,'rgba(255,255,255,.92)');ell(c,cx+24*s,cy+5*s,24*s,12*s,'rgba(255,255,255,.92)')}
    // distant birds
    c.strokeStyle='rgba(40,70,90,.65)';c.lineWidth=2;
    for(let i=0;i<6;i++){const bx=60+R()*440,by=44+R()*70,f=Math.sin(t*5+i*2)*3;
      c.beginPath();c.moveTo(bx-8,by+f);c.quadraticCurveTo(bx,by-4,bx+1,by);c.quadraticCurveTo(bx+4,by-4,bx+10,by+f);c.stroke()}
  } else {
    for(let i=0;i<26;i++){const bx=R()*560,by=((R()*400-t*14)%420+420)%420;circ(c,bx,by,2+R()*4,'rgba(255,255,255,.45)')}
    c.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<4;i++)poly(c,[[70+i*130,0],[130+i*130,0],[60+i*130,400],[0+i*130,400]],'rgba(255,255,255,.10)');
  }
  // far layer
  if(sc.far==='hills'||sc.far==='mountains'){
    poly(c,[[-10,268],[90,196],[190,252],[300,182],[420,250],[560,200],[570,400],[-10,400]],sc.farCol);
    poly(c,[[-10,300],[120,238],[260,292],[400,232],[570,296],[570,400],[-10,400]],sc.midCol);
    if(sc.far==='mountains')[[300,182],[90,196],[560,200]].forEach(m=>poly(c,[[m[0]-26,m[1]+26],[m[0],m[1]],[m[0]+26,m[1]+26],[m[0]+8,m[1]+16],[m[0],m[1]+24],[m[0]-10,m[1]+14]],'#ffffff'));
    for(let i=0;i<16;i++){const tx=14+R()*532,ty=238+R()*46,s=0.32+R()*0.3;DRAW.pine(c,P('pine',tx,ty,s,sc.treeCol,'#2a9d5f'),t)}
  }else if(sc.far==='city'){
    for(let i=0;i<9;i++){const bx=i*64-8,bh=110+R()*110,col=PALETTE[(i*2+sc.seed)%12];
      c.fillStyle=col;rr(c,bx,286-bh,56,bh,4);c.fill();poly(c,[[bx-3,286-bh],[bx+28,262-bh],[bx+59,286-bh]],'#8d4b2f');
      for(let wy=0;wy<Math.floor(bh/30);wy++)for(let wx=0;wx<2;wx++){c.fillStyle=R()>0.35?'#fff3b0':'#bde0fe';rr(c,bx+9+wx*26,296-bh+wy*30,15,17,2);c.fill()}}
  }else if(sc.far==='dunes'){
    poly(c,[[-10,290],[150,224],[330,282],[570,232],[570,400],[-10,400]],sc.farCol);
    poly(c,[[-10,322],[200,268],[420,318],[570,282],[570,400],[-10,400]],sc.midCol);
  }else if(sc.far==='sea'){
    c.fillStyle=sc.farCol;c.fillRect(0,196,560,86);
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2.4;
    for(let i=0;i<14;i++){const wx=R()*540,wy=206+R()*64;c.beginPath();c.arc(wx+Math.sin(t*2+i)*4,wy,9,Math.PI*1.08,Math.PI*1.92);c.stroke()}
    poly(c,[[-10,206],[110,168],[230,206]],sc.midCol);poly(c,[[380,206],[480,162],[570,206]],sc.midCol);
  }else if(sc.far==='reef'){
    poly(c,[[-10,330],[120,288],[280,326],[430,284],[570,324],[570,400],[-10,400]],sc.farCol);
    for(let i=0;i<10;i++)DRAW.coral(c,P('coral',24+R()*512,318+R()*30,0.5+R()*0.5,PALETTE[i%12],'#ffd6ff'),t);
  }
  // ground
  c.fillStyle=sc.ground;c.fillRect(0,282,560,118);
  c.fillStyle=sc.ground2;ell(c,110,392,230,54,sc.ground2);ell(c,470,398,240,58,sc.ground2);
  if(sc.path){poly(c,[[238,400],[322,400],[300,284],[266,284]],sc.path);
    for(let i=0;i<7;i++)ell(c,278+((i*37)%18)-9,296+i*15,13-i,4.5,'rgba(120,90,60,.35)')}
  if(sc.water){c.fillStyle=sc.water;c.fillRect(0,330,560,70);
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2.4;
    for(let i=0;i<12;i++){const wx=R()*540;c.beginPath();c.arc(wx+Math.sin(t*2.4+i*1.7)*5,342+R()*48,10,Math.PI*1.08,Math.PI*1.92);c.stroke()}}
  // bunting across the top (festive density in most scenes)
  if(sc.bunting){for(let row=0;row<2;row++){const y0=6+row*26;c.strokeStyle='rgba(90,60,30,.6)';c.lineWidth=2;
    c.beginPath();c.moveTo(-6,y0);c.quadraticCurveTo(280,y0+44,566,y0);c.stroke();
    for(let i=0;i<15;i++){const u=i/14,x=-6+u*572,y=y0+44*2*u*(1-u)*1.0+2;
      poly(c,[[x-10,y],[x+10,y],[x,y+20]],PALETTE[(i+row*5)%12])}}}
  // scatter: flowers / grass / shells / snow sparkle (seeded, identical)
  const R2=rng(sc.seed*7+3);
  for(let i=0;i<70;i++){const x=8+R2()*544,y=292+R2()*102;
    if(sc.scatter==='flowers'){circ(c,x,y,3.2,PALETTE[(R2()*12)|0]);circ(c,x,y,1.3,'#fff')}
    else if(sc.scatter==='grass'){line(c,x,y,x-3,y-9,'#2a9d3f',2);line(c,x+3,y,x+5,y-10,'#38b24d',2)}
    else if(sc.scatter==='shells'){ell(c,x,y,5,3.4,R2()>0.5?'#ffd6e0':'#fff3e0')}
    else if(sc.scatter==='snow'){circ(c,x,y,2.6,'rgba(255,255,255,.95)')}
    else if(sc.scatter==='leaves'){ell(c,x,y,5,3,PALETTE[[1,6,8,10][(R2()*4)|0]])}
    else if(sc.scatter==='sand'){circ(c,x,y,2,'rgba(160,110,50,.5)')}
    else if(sc.scatter==='reef'){circ(c,x,y,3,PALETTE[(R2()*12)|0])}
    else if(sc.scatter==='confetti'){c.save();c.translate(x,y);c.rotate(R2()*3);
      c.fillStyle=PALETTE[(R2()*12)|0];c.fillRect(-4,-2,8,4);c.restore()}}
}

export const SCENES=[
{id:'market',name:'Sunpetal Market',sub:'Striped awnings, fruit crates & one very smug cat',par:165,seed:11,sky:['#4fc3f7','#dff6ff'],far:'city',ground:'#f4d58d',ground2:'#eec27a',path:'#e8b96f',bunting:true,scatter:'flowers',
 props:[P('house',66,292,1.05,'#ef476f','#fff1d6'),P('house',492,292,1.05,'#118ab2','#e0fbfc'),P('stall',150,356,1.15,'#ef476f','#ffffff',{label:'MELON 4',n:6}),P('stall',286,368,1.25,'#06d6a0','#ffffff',{label:'BREAD 3',n:5}),P('stall',424,356,1.15,'#9b5de5','#ffffff',{label:'JAM 6',n:6}),P('tree',228,300,0.95,'#2ec46b','#ef476f',{n:7}),P('tree',352,298,0.9,'#38b24d','#ffd166',{n:6}),P('sign',286,300,0.95,'#e63946','',{label:'MARKET 8'}),P('cat',196,392,1.05,'#ff9f1c'),P('crate',96,392,1,'#ef476f','#ffd166',{n:5}),P('barrel',478,390,1,'#118ab2'),P('lamp',40,368,0.95,'#ffe66d'),P('lamp',524,368,0.95,'#ffe66d'),P('person',240,398,0.95,'#4361ee','#22223b'),P('person',338,400,0.9,'#f15bb5','#5a189a'),P('dog',452,398,0.9,'#c98a4b','#7c4a21'),P('flower',120,330,1,'#f15bb5','#ffd166'),P('flower',462,332,1,'#00bbf9','#fff')],
 diffs:[D('sign','Melon sign price',150,300,40,{p:2,label:'MELON 7'}),D('colour','Green awning turns coral',286,296,46,{p:3,c:'#ff7b54'}),D('pattern','Purple awning spots',424,296,46,{p:4,pat:'dots'}),D('missing','Market cat vanishes',196,378,36,{p:8,hide:true}),D('sign','Market sign number',286,252,40,{p:7,label:'MARKET 3'}),D('count','Oranges in the crate',96,362,38,{p:9,n:1}),D('moved','Blue barrel rolls left',452,372,42,{p:10,dx:-52}),D('extra','A parrot joins the tree',228,238,38,{extra:P('bird',228,242,1.15,'#06d6a0','#ffd166')}),D('colour','Left roof turns teal',66,214,44,{p:0,c:'#00a8a8'})]},
{id:'kite',name:'Kite Hill Fair',sub:'Kites, picnic blankets & a runaway balloon',par:170,seed:23,sky:['#38b6ff','#e3f7ff'],far:'hills',farCol:'#7ed491',midCol:'#57cc7a',treeCol:'#1f9d55',ground:'#69d67c',ground2:'#57c96b',path:'#f7e3a1',bunting:true,scatter:'flowers',sunX:70,
 props:[P('kite',110,120,1.2,'#ef476f','#ffd166'),P('kite',252,86,1.05,'#118ab2','#ffffff'),P('kite',408,112,1.25,'#9b5de5','#00bbf9'),P('kite',500,170,0.9,'#ff7b00','#fee440'),P('balloon',330,128,0.95,'#f15bb5','#ffffff'),P('tree',66,330,1.25,'#2ec46b','#ef476f',{n:8}),P('tree',500,332,1.2,'#38b24d','#ffd166',{n:7}),P('tent',168,366,1.05,'#ffd166','#ef476f'),P('tent',402,370,1,'#00bbf9','#ffffff'),P('sign',284,338,1,'#06a77d','',{label:'KITE 5'}),P('person',226,392,1,'#ef476f','#22223b'),P('person',340,394,0.95,'#118ab2','#ffd166'),P('dog',452,396,0.95,'#f4f1de','#e07a5f'),P('crate',116,398,0.95,'#ff7b00','#fee440',{n:5}),P('bench',284,398,1,'#e07a5f'),P('flower',180,330,1.1,'#f15bb5','#ffd166'),P('flower',372,334,1.1,'#9b5de5','#fff'),P('bird',176,196,1,'#00bbf9','#ffd166')],
 diffs:[D('colour','Pink kite turns green',110,120,42,{p:0,c:'#06d6a0'}),D('missing','Blue kite is gone',252,108,54,{p:1,hide:true}),D('moved','Purple kite drifts right',436,142,74,{p:2,dx:56,dy:18}),D('extra','Second balloon appears',452,84,42,{extra:P('balloon',452,84,0.8,'#06d6a0','#ffd166')}),D('sign','Kite sign number',284,290,40,{p:9,label:'KITE 9'}),D('pattern','Yellow tent gains spots',168,330,46,{p:7,pat:'dots'}),D('missing','Picnic dog vanishes',452,380,36,{p:12,hide:true}),D('count','Apples in the crate',116,368,36,{p:13,n:2}),D('size','Right tree grows',500,292,60,{p:6,scale:1.35})]},
{id:'lagoon',name:'Lagoon Parade',sub:'Sailboats, beach umbrellas & the striped lighthouse',par:175,seed:37,sky:['#29b6f6','#e0f7ff'],far:'sea',farCol:'#00a8c8',midCol:'#57cc99',ground:'#ffe3a3',ground2:'#ffd98a',scatter:'shells',
 props:[P('lighthouse',66,330,1.05,'#e63946','#ffffff'),P('boat',196,268,1,'#ef476f','#ffd166'),P('boat',352,258,0.85,'#118ab2','#ffffff'),P('boat',478,276,1.1,'#06d6a0','#fee440'),P('umbrella',150,372,1.15,'#ef476f','#ffffff'),P('umbrella',300,384,1.2,'#118ab2','#ffd166'),P('umbrella',452,372,1.1,'#ff7b00','#ffffff'),P('palm',96,392,1,'#1fbf75'),P('palm',520,394,0.95,'#2ec46b'),P('sign',300,402,0.9,'#0077b6','',{label:'LAGOON 2'}),P('duck',232,356,1,'#ffd93b','#ff9f1c'),P('crate',386,398,0.95,'#06d6a0','#ef476f',{n:5}),P('cat',196,400,0.9,'#5a5a72'),P('person',344,402,0.9,'#f15bb5','#4361ee'),P('barrel',512,402,0.9,'#9b5de5'),P('flower',250,398,1,'#ef476f','#fff')],
 diffs:[D('colour','Lighthouse stripes turn blue',66,250,48,{p:0,c:'#118ab2'}),D('missing','Middle sailboat gone',352,232,42,{p:2,hide:true}),D('colour','Green hull turns pink',478,262,44,{p:3,c:'#f15bb5'}),D('pattern','Red umbrella spots',150,330,46,{p:4,pat:'dots'}),D('sign','Lagoon sign number',300,356,38,{p:9,label:'LAGOON 6'}),D('extra','A second duck paddles in',420,348,36,{extra:P('duck',420,348,0.95,'#ffffff','#ffd166')}),D('moved','Crate slides left',357,378,40,{p:11,dx:-58}),D('missing','Beach cat vanishes',196,386,34,{p:12,hide:true}),D('size','Right palm shrinks',520,360,44,{p:8,scale:0.68})]},
{id:'grove',name:'Lemon Grove Line',sub:'A little tram, lemon trees & the old windmill',par:170,seed:41,sky:['#57c7ff','#fff7d6'],far:'hills',farCol:'#a7e08b',midCol:'#7ed491',treeCol:'#2a9d5f',ground:'#8fe06e',ground2:'#76cf5c',path:'#f2d492',scatter:'flowers',
 props:[P('windmill',84,322,1.1,'#ef476f','#fff7e0'),P('tram',300,356,1.15,'#06a77d','#ffd166',{label:'GROVE 4'}),P('tree',176,330,1.15,'#38b24d','#ffe93b',{n:9}),P('tree',452,326,1.2,'#2ec46b','#ffe93b',{n:9}),P('tree',528,356,0.95,'#57cc7a','#ffd166',{n:6}),P('house',500,300,0.9,'#ff7b00','#fff1d6'),P('sign',150,382,0.95,'#e07a1f','',{label:'LEMON 3'}),P('crate',216,400,1,'#ffe93b','#ff9f1c',{n:6}),P('crate',398,402,0.95,'#ff9f1c','#ffe93b',{n:5}),P('dog',330,402,0.9,'#ffffff','#333333'),P('lamp',40,376,0.95,'#ffe66d'),P('person',258,398,0.9,'#9b5de5','#22223b'),P('bird',392,150,1.05,'#ef476f','#ffd166'),P('flower',120,398,1.1,'#ffffff','#ffd166'),P('bench',452,398,0.95,'#118ab2')],
 diffs:[D('colour','Windmill sails turn blue',84,232,50,{p:0,c:'#118ab2'}),D('sign','Tram number changes',300,296,48,{p:1,label:'GROVE 8'}),D('count','Lemons on the left tree',176,272,48,{p:2,n:2}),D('missing','Right lemon tree gone',452,272,50,{p:3,hide:true}),D('sign','Lemon sign price',150,336,38,{p:6,label:'LEMON 5'}),D('count','Lemons in the crate',216,370,36,{p:7,n:2}),D('moved','Dog trots right',362,386,42,{p:9,dx:64}),D('extra','A goat-sized cat appears',112,402,34,{extra:P('cat',112,402,1,'#ffffff')}),D('colour','Orange roof turns purple',500,238,42,{p:5,c:'#9b5de5'})]},
{id:'reef',name:'Bubble Reef',sub:'Turtles, coral gardens & very curious fish',par:180,seed:53,sky:['#0077c8','#35c4e8'],far:'reef',farCol:'#0e7fa8',ground:'#f7e3a1',ground2:'#efd18a',scatter:'reef',
 props:[P('turtle',150,150,1.2,'#2a9d5f','#a7e08b'),P('turtle',430,110,0.95,'#118ab2','#7fdbff'),P('fish',270,96,1.15,'#ff9f1c','#ef476f'),P('fish',368,190,1,'#f15bb5','#9b5de5'),P('fish',96,240,0.95,'#ffd93b','#118ab2'),P('fish',492,224,1.05,'#06d6a0','#ffd166'),P('coral',70,386,1.25,'#ef476f','#ffd6ff'),P('coral',210,392,1.1,'#ff7b00','#ffe66d'),P('coral',350,390,1.2,'#9b5de5','#00bbf9'),P('coral',496,388,1.15,'#f15bb5','#ffffff'),P('sign',280,352,0.9,'#0077b6','',{label:'REEF 7'}),P('duck',280,262,0.9,'#ffd93b','#ff9f1c'),P('crate',150,398,0.9,'#ffd166','#ef476f',{n:5}),P('barrel',430,398,0.9,'#8d6e63'),P('flower',316,398,1,'#ef476f','#fff')],
 diffs:[D('colour','Big turtle shell turns coral',150,146,48,{p:0,c:'#ff7b54'}),D('missing','Small turtle swims off',430,106,42,{p:1,hide:true}),D('colour','Orange fish turns teal',270,96,42,{p:2,c:'#00a8a8'}),D('moved','Pink fish darts down',353,216,48,{p:3,dy:52,dx:-30}),D('extra','A baby fish joins',180,206,34,{extra:P('fish',180,206,0.75,'#00bbf9','#ffd166')}),D('colour','Purple coral turns green',350,350,44,{p:8,c:'#06d6a0'}),D('sign','Reef sign number',280,308,38,{p:10,label:'REEF 2'}),D('missing','Rubber duck sinks away',280,262,36,{p:11,hide:true}),D('count','Pearls in the crate',150,370,36,{p:12,n:2})]},
{id:'carnival',name:'Candy Carnival',sub:'A ferris wheel, prize tents & popcorn for everyone',par:175,seed:67,sky:['#6ec6ff','#ffeef8'],far:'hills',farCol:'#ffb3d9',midCol:'#ff8fc7',treeCol:'#2a9d5f',ground:'#ffe0ec',ground2:'#ffd0e2',path:'#fff3b0',bunting:true,scatter:'flowers',sunX:66,
 props:[P('ferris',150,330,1.25,'#ef476f','',{n:8}),P('tent',352,368,1.2,'#9b5de5','#ffd166'),P('tent',478,360,1.05,'#06d6a0','#ffffff'),P('stall',282,392,1.05,'#ff7b00','#ffffff',{label:'POP 2',n:6}),P('sign',420,306,0.95,'#d6336c','',{label:'FAIR 6'}),P('balloon',520,130,0.9,'#ffd166','#ef476f'),P('balloon',300,104,0.8,'#00bbf9','#ffffff'),P('tree',44,386,1,'#2ec46b','#f15bb5',{n:7}),P('person',222,400,0.95,'#4361ee','#ffd166'),P('person',452,400,0.9,'#ef476f','#22223b'),P('dog',386,402,0.85,'#c98a4b','#ffffff'),P('crate',96,402,0.9,'#f15bb5','#ffd166',{n:5}),P('lamp',540,376,0.9,'#ffe66d'),P('flower',330,340,1,'#ffd166','#ef476f')],
 diffs:[D('count','Ferris cabins change',150,238,66,{p:0,n:6}),D('colour','Blue balloon turns pink',300,104,40,{p:6,c:'#f15bb5'}),D('pattern','Purple tent gains spots',352,326,48,{p:1,pat:'dots'}),D('sign','Popcorn price',282,348,40,{p:3,label:'POP 5'}),D('sign','Fair sign number',420,262,38,{p:4,label:'FAIR 9'}),D('missing','Gold balloon floats away',520,130,42,{p:5,hide:true}),D('extra','A cat wins a prize',500,402,34,{extra:P('cat',500,402,0.95,'#ff9f1c')}),D('moved','Prize crate slides right',125,382,40,{p:11,dx:58}),D('colour','Green tent turns coral',478,322,44,{p:2,c:'#ff7b54'})]},
{id:'camp',name:'Pine Lake Camp',sub:'Tents, a campfire & one brave little boat',par:175,seed:71,sky:['#4fc3f7','#e8fbff'],far:'mountains',farCol:'#8ecae6',midCol:'#57a773',treeCol:'#1b7a43',ground:'#69c24a',ground2:'#57ad3e',path:'#f2d492',scatter:'grass',
 props:[P('pine',56,340,1.15,'#1b7a43','#2a9d5f'),P('pine',120,322,0.95,'#2a9d5f','#57cc7a'),P('pine',492,330,1.1,'#1b7a43','#2a9d5f'),P('pine',540,352,0.9,'#2a9d5f','#57cc7a'),P('tent',196,366,1.15,'#ff7b00','#ffd166'),P('tent',392,362,1.1,'#118ab2','#ffffff'),P('campfire',296,392,1.1),P('boat',150,368,0.8,'#e63946','#ffffff'),P('sign',296,322,0.9,'#2a7a3b','',{label:'CAMP 3'}),P('dog',452,398,0.9,'#8d6e63','#ffffff'),P('crate',96,402,0.9,'#ef476f','#ffd166',{n:4}),P('person',248,398,0.9,'#ffd166','#4361ee'),P('bird',420,140,1,'#118ab2','#ffffff'),P('lamp',352,398,0.85,'#ffe66d'),P('flower',170,402,1,'#ffffff','#ffd166')],
 diffs:[D('colour','Orange tent turns pink',196,330,46,{p:4,c:'#f15bb5'}),D('pattern','Blue tent gains spots',392,328,46,{p:5,pat:'dots'}),D('missing','Campfire goes out',296,372,40,{p:6,hide:true}),D('colour','Boat hull turns green',150,356,40,{p:7,c:'#06a77d'}),D('sign','Camp sign number',296,280,38,{p:8,label:'CAMP 8'}),D('extra','A second dog arrives',508,402,34,{extra:P('dog',508,402,0.85,'#f4f1de','#e07a5f')}),D('moved','Supply crate slides right',124,382,40,{p:10,dx:56}),D('size','Tall pine shrinks',56,292,48,{p:0,scale:0.66}),D('missing','Camp bird flies off',420,140,34,{p:12,hide:true})]},
{id:'roofs',name:'Rainbow Roofs',sub:'Colourful rooftops, a tram & the clock tower',par:180,seed:83,sky:['#5ec8ff','#fff3d6'],far:'city',ground:'#d9c7a7',ground2:'#cbb28a',path:'#f7e3a1',bunting:true,scatter:'flowers',
 props:[P('tower',84,340,1.1,'#e63946','#fff1d6'),P('house',196,330,1.1,'#ff7b00','#ffe8cc'),P('house',316,326,1.05,'#06a77d','#e0fbfc'),P('house',436,330,1.1,'#9b5de5','#f3e8ff'),P('house',528,344,0.9,'#118ab2','#e0fbfc'),P('tram',250,392,1.05,'#ef476f','#ffd166',{label:'CITY 7'}),P('car',452,398,0.95,'#ffd93b'),P('sign',150,392,0.9,'#4361ee','',{label:'ROOF 4'}),P('tree',356,392,0.85,'#2ec46b','#ef476f',{n:6}),P('lamp',40,392,0.9,'#ffe66d'),P('lamp',520,392,0.9,'#ffe66d'),P('cat',392,404,0.85,'#33334d'),P('person',150,404,0.85,'#06a77d','#22223b'),P('bird',452,120,1,'#f15bb5','#ffd166'),P('bench',316,404,0.9,'#e07a5f')],
 diffs:[D('sign','Clock tells a new time',84,262,42,{p:0,hour:-4}),D('colour','Orange roof turns blue',196,262,46,{p:1,c:'#118ab2'}),D('missing','Green-roof house gone',316,262,46,{p:2,hide:true}),D('sign','Tram number changes',250,338,48,{p:5,label:'CITY 2'}),D('colour','Yellow car turns red',452,374,44,{p:6,c:'#e63946'}),D('sign','Roof sign number',150,350,38,{p:7,label:'ROOF 9'}),D('extra','A balloon over the roofs',392,96,40,{extra:P('balloon',392,96,0.85,'#ef476f','#ffd166')}),D('moved','Street cat strolls left',361,390,40,{p:11,dx:-62}),D('count','Blossoms on the street tree',356,348,42,{p:8,n:1})]},
{id:'dunes',name:'Saffron Dunes',sub:'A camel caravan, palms & a desert oasis',par:175,seed:97,sky:['#ffb347','#fff3d6'],far:'dunes',farCol:'#f2c879',midCol:'#eab676',ground:'#f7d08a',ground2:'#f0c173',path:'#ffe9b8',scatter:'sand',sunX:76,
 props:[P('camel',180,356,1.15,'#d9a05b','#ef476f'),P('camel',356,338,0.95,'#c98a4b','#118ab2'),P('palm',84,360,1.15,'#1fbf75'),P('palm',486,352,1.1,'#2ec46b'),P('tent',452,396,1,'#ef476f','#ffd166'),P('cactus',120,402,0.95,'#2a9d5f','#f15bb5'),P('cactus',300,404,0.85,'#38b24d','#ffd166'),P('sign',268,318,0.9,'#b5651d','',{label:'OASIS 5'}),P('crate',214,402,0.9,'#ff9f1c','#ffe93b',{n:5}),P('barrel',404,402,0.9,'#118ab2'),P('duck',120,382,0.9,'#ffd93b','#ff9f1c'),P('person',318,398,0.9,'#ffffff','#ef476f'),P('bird',420,120,1,'#e63946','#ffd166'),P('flower',516,404,1,'#f15bb5','#fff')],
 diffs:[D('colour','Camel blanket turns teal',180,282,50,{p:0,c2:'#00a8a8'}),D('missing','Second camel wanders off',356,282,48,{p:1,hide:true}),D('size','Left palm grows',92,292,66,{p:2,scale:1.4}),D('pattern','Pink tent gains spots',452,364,44,{p:4,pat:'dots'}),D('colour','Cactus flower turns gold',120,330,40,{p:5,c2:'#ffd93b'}),D('sign','Oasis sign number',268,276,38,{p:7,label:'OASIS 9'}),D('count','Dates in the crate',214,374,36,{p:8,n:2}),D('moved','Water barrel rolls right',432,382,40,{p:9,dx:56}),D('extra','A second duck at the oasis',196,382,34,{extra:P('duck',196,382,0.85,'#ffffff','#ffd166')})]},
{id:'mushroom',name:'Mushroom Hollow',sub:'Toadstool cottages & a very round frog pond',par:170,seed:103,sky:['#7ee0c3','#f2ffe8'],far:'hills',farCol:'#8fe08b',midCol:'#5fc96e',treeCol:'#1f9d55',ground:'#6fd66b',ground2:'#5cc45e',path:'#f7e3a1',scatter:'flowers',
 props:[P('mushroom',110,356,1.25,'#ef476f','#ffffff'),P('mushroom',280,338,1.05,'#9b5de5','#ffd6ff'),P('mushroom',452,358,1.2,'#ff7b00','#ffffff'),P('tree',196,330,1,'#2ec46b','#ffd166',{n:7}),P('tree',372,326,0.95,'#38b24d','#f15bb5',{n:7}),P('sign',280,396,0.9,'#7b2d8b','',{label:'HOLLOW 6'}),P('duck',180,402,0.95,'#57cc99','#ffd166'),P('cat',368,402,0.9,'#ff9f1c'),P('flower',64,402,1.2,'#f15bb5','#ffd166'),P('flower',520,402,1.2,'#00bbf9','#ffffff'),P('lamp',232,392,0.9,'#ffe66d'),P('lamp',332,392,0.9,'#ffe66d'),P('bird',452,110,1,'#118ab2','#ffd166'),P('crate',452,404,0.85,'#ef476f','#ffffff',{n:4}),P('bench',110,404,0.9,'#a9713f')],
 diffs:[D('colour','Red toadstool turns blue',110,286,52,{p:0,c:'#118ab2'}),D('colour','Purple spots turn gold',280,278,46,{p:1,c2:'#ffd93b'}),D('missing','Orange cottage gone',452,292,52,{p:2,hide:true}),D('count','Fruit on the left tree',196,278,46,{p:3,n:1}),D('sign','Hollow sign number',280,354,38,{p:5,label:'HOLLOW 1'}),D('moved','Pond duck paddles right',212,390,42,{p:6,dx:64}),D('extra','A second cat naps here',500,404,34,{extra:P('cat',500,404,0.9,'#5a5a72')}),D('size','Pink flower grows',64,376,38,{p:8,scale:1.7}),D('missing','Hollow bird flies off',452,110,34,{p:12,hide:true})]},
{id:'snowcap',name:'Snowcap Village',sub:'Snowy rooftops, a snowman & pine trees',par:175,seed:109,sky:['#8fd8ff','#ffffff'],far:'mountains',farCol:'#bde0fe',midCol:'#dff3ff',treeCol:'#1b7a43',ground:'#ffffff',ground2:'#eaf6ff',path:'#d6ecff',bunting:true,scatter:'snow',
 props:[P('house',96,330,1.1,'#e63946','#fff7e0'),P('house',252,322,1.05,'#118ab2','#ffffff'),P('house',420,330,1.1,'#ff7b00','#fff1d6'),P('pine',176,368,1,'#1b7a43','#2a9d5f'),P('pine',340,362,0.95,'#2a9d5f','#57cc7a'),P('pine',516,366,1.05,'#1b7a43','#2a9d5f'),P('snowman',150,402,1.1,'#ef476f'),P('snowman',452,404,0.9,'#118ab2'),P('sign',300,398,0.9,'#0077b6','',{label:'SNOW 4'}),P('dog',356,404,0.85,'#ffffff','#e63946'),P('lamp',44,392,0.9,'#ffe66d'),P('lamp',540,392,0.9,'#ffe66d'),P('crate',232,404,0.85,'#ef476f','#ffd166',{n:4}),P('person',398,402,0.9,'#9b5de5','#ffd166'),P('bird',300,110,1,'#e63946','#ffffff')],
 diffs:[D('colour','Red roof turns green',96,262,48,{p:0,c:'#06a77d'}),D('missing','Blue-roof house gone',252,258,48,{p:1,hide:true}),D('colour','Snowman scarf turns gold',150,356,42,{p:6,c:'#ffd93b'}),D('moved','Small snowman slides left',419,366,44,{p:7,dx:-66}),D('sign','Snow sign number',300,356,38,{p:8,label:'SNOW 7'}),D('extra','A cat in the snow',96,404,34,{extra:P('cat',96,404,0.9,'#33334d')}),D('size','Middle pine grows',340,316,46,{p:4,scale:1.4}),D('count','Apples in the crate',232,378,34,{p:12,n:1}),D('colour','Orange roof turns pink',420,262,48,{p:2,c:'#f15bb5'})]},
{id:'orchard',name:'Autumn Orchard',sub:'Apple trees, a scarecrow & harvest crates',par:175,seed:127,sky:['#ffb26b','#fff3d6'],far:'hills',farCol:'#f2a65a',midCol:'#e07a5f',treeCol:'#c1443c',ground:'#e9c46a',ground2:'#dfb354',path:'#f7e3a1',bunting:true,scatter:'leaves',sunX:70,
 props:[P('tree',92,350,1.25,'#e07a1f','#e63946',{n:9}),P('tree',252,332,1.15,'#d1495b','#ffd166',{n:8}),P('tree',420,346,1.2,'#f2a65a','#e63946',{n:9}),P('house',520,330,0.95,'#b5651d','#ffe8cc'),P('scarecrow',176,392,1.1,'#4361ee'),P('sign',330,396,0.9,'#b5651d','',{label:'APPLE 6'}),P('crate',110,404,1,'#e63946','#ffd166',{n:6}),P('crate',268,404,0.95,'#ff9f1c','#e63946',{n:5}),P('crate',452,404,0.95,'#ffd166','#e07a1f',{n:5}),P('dog',376,404,0.9,'#c98a4b','#ffffff'),P('barrel',216,404,0.9,'#9b5de5'),P('person',492,400,0.9,'#06a77d','#ffd166'),P('bird',330,120,1.05,'#4361ee','#ffd166'),P('flower',56,404,1,'#ef476f','#fff'),P('bench',330,352,0.9,'#7c4a21')],
 diffs:[D('count','Apples on the left tree',92,288,52,{p:0,n:2}),D('colour','Middle tree turns green',252,276,50,{p:1,c:'#38b24d'}),D('missing','Right apple tree gone',420,286,52,{p:2,hide:true}),D('pattern','Scarecrow shirt spots',176,340,44,{p:4,pat:'dots'}),D('sign','Apple sign price',330,354,38,{p:5,label:'APPLE 9'}),D('count','Apples in the first crate',110,376,36,{p:6,n:2}),D('moved','Harvest barrel rolls right',245,384,40,{p:10,dx:58}),D('extra','A cat under the tree',150,404,34,{extra:P('cat',150,404,0.9,'#ff9f1c')}),D('colour','Barn roof turns teal',520,268,44,{p:3,c:'#00a8a8'})]},
{id:'vineyard',name:'Sunset Vineyard',sub:'Grape rows, harvest barrels & a very low sun',par:180,seed:131,sky:['#ff9a5c','#ffe3b3'],far:'hills',farCol:'#c97b8a',midCol:'#7fb069',treeCol:'#2a7a3b',ground:'#a7c957',ground2:'#8fb84a',path:'#f2d492',bunting:true,scatter:'flowers',sunX:492,sunY:86,
 props:[P('house',78,318,1,'#b5651d','#ffe8cc'),P('windmill',500,314,0.9,'#ef476f','#fff7e0'),P('vine',196,356,1.1,'#2a9d5f','#9b5de5',{n:6}),P('vine',356,366,1.15,'#2a9d5f','#4361ee',{n:7}),P('sign',282,372,0.95,'#7b2d8b','',{label:'VINE 6'}),P('barrel',120,398,1,'#9b5de5'),P('crate',470,402,1,'#9b5de5','#4361ee',{n:6}),P('cat',250,404,1.05,'#ff9f1c'),P('person',316,404,0.95,'#4361ee','#22223b'),P('flower',424,404,1.6,'#ffd93b','#7c4a21'),P('lamp',36,384,0.95,'#ffe66d'),P('dog',536,404,0.9,'#c98a4b','#ffffff'),P('bird',392,150,1,'#ef476f','#ffd166'),P('flower',60,404,1,'#f15bb5','#ffffff')],
 diffs:[D('colour','Barn roof turns teal',78,252,48,{p:0,c:'#00a8a8'}),D('count','Grape bunches on the left vine',196,314,58,{p:2,n:2}),D('colour','Blue grapes turn pink',356,320,60,{p:3,c2:'#f15bb5'}),D('sign','Vine sign number',282,326,40,{p:4,label:'VINE 9'}),D('pattern','Harvest barrel gains spots',120,378,34,{p:5,pat:'dots'}),D('missing','Vineyard cat vanishes',250,382,38,{p:7,hide:true}),D('extra','A green bird joins the sunset',150,118,40,{extra:P('bird',150,118,1.15,'#06d6a0','#ffd166')}),D('moved','Grape picker strolls right',345,372,62,{p:8,dx:58}),D('size','Sunflower grows tall',424,352,54,{p:9,scale:1.55})]},
{id:'viaduct',name:'Steam Train Viaduct',sub:'A little express, seven arches & picnic stalls',par:185,seed:139,sky:['#38b6ff','#e3f7ff'],far:'hills',farCol:'#7ed491',midCol:'#57cc7a',treeCol:'#1f9d55',ground:'#69d67c',ground2:'#57c96b',path:'#e8d8a8',scatter:'grass',sunX:70,
 props:[P('viaduct',280,356,1,'#d9a05b','#a9713f'),P('train',280,256,1,'#e63946','#ffd166',{label:'EXPRESS 7'}),P('signal',536,356,0.95,'#e63946','#06d6a0'),P('pine',52,386,1,'#1b7a43','#2a9d5f'),P('pine',512,392,0.85,'#2a9d5f','#57cc7a'),P('stall',356,404,1,'#ff7b00','#ffffff',{label:'TICKETS 4',n:5}),P('crate',150,404,0.95,'#ef476f','#ffd166',{n:5}),P('crate',452,404,0.9,'#06d6a0','#ffd166',{n:5}),P('person',250,404,0.9,'#9b5de5','#ffd166'),P('dog',96,404,0.9,'#f4f1de','#e07a5f'),P('lamp',196,398,0.9,'#ffe66d'),P('bird',150,96,1,'#118ab2','#ffffff'),P('flower',300,404,1.1,'#f15bb5','#ffd166')],
 diffs:[D('colour','Locomotive turns teal',162,214,90,{p:1,c:'#00a8a8'}),D('sign','Express number changes',289,162,50,{p:1,label:'EXPRESS 3'}),D('missing','Signal post vanishes',536,303,58,{p:2,hide:true}),D('extra','A balloon over the valley',462,104,52,{extra:P('balloon',462,104,0.8,'#f15bb5','#ffd166')}),D('size','Left pine grows',52,322,72,{p:3,scale:1.35}),D('moved','Luggage crate slides right',178,384,58,{p:6,dx:56}),D('count','Apples in the right crate',452,376,36,{p:7,n:1}),D('pattern','Ticket stall awning spots',356,352,50,{p:5,pat:'dots'}),D('colour','Purple coat turns orange',250,374,40,{p:8,c:'#ff7b00'})]},
{id:'aurora',name:'Aurora Ice Rink',sub:'Skaters, an igloo & ribbons of polar light',par:180,seed:149,sky:['#123a6d','#3a7ca5'],far:'mountains',aurora:true,farCol:'#1d5c73',midCol:'#2a7f8f',treeCol:'#14532d',ground:'#eaf6ff',ground2:'#d6ecff',water:'#aee7ff',bunting:true,scatter:'snow',
 props:[P('igloo',92,348,1.05,'#ffffff','#bde0fe'),P('skater',204,396,1.1,'#ef476f','#ffd166'),P('skater',368,402,1,'#118ab2','#ffffff'),P('snowman',292,404,0.9,'#9b5de5'),P('sign',468,398,0.9,'#0077b6','',{label:'RINK 8'}),P('pine',532,372,1,'#14532d','#2a9d5f'),P('crate',150,404,0.9,'#ef476f','#ffd166',{n:5}),P('flagpole',36,392,0.95,'#ef476f'),P('tent',452,356,0.9,'#9b5de5','#ffd166'),P('lamp',500,404,0.9,'#ffe66d'),P('dog',410,404,0.85,'#f4f1de','#e07a5f'),P('bird',150,128,0.95,'#ffd166','#ef476f'),P('pine',24,356,0.7,'#14532d','#2a9d5f')],
 diffs:[D('pattern','Igloo gains pink spots',92,318,48,{p:0,pat:'dots'}),D('colour','Gold scarf turns teal',186,322,42,{p:1,c2:'#00a8a8'}),D('missing','Blue skater glides away',368,354,56,{p:2,hide:true}),D('moved','Snowman slides right',319,370,64,{p:3,dx:54}),D('sign','Rink sign number',468,352,38,{p:4,label:'RINK 3'}),D('extra','A cat on the ice',64,384,38,{extra:P('cat',64,404,0.95,'#33334d')}),D('size','Right pine grows',532,308,76,{p:5,scale:1.35}),D('count','Apples in the crate',150,376,36,{p:6,n:1}),D('colour','Red flag turns gold',54,314,36,{p:7,c:'#ffd93b'})]},
{id:'coral',name:'Coral Crown Reef',sub:'Seahorses, jellyfish & a treasure sign',par:175,seed:163,sky:['#00a6d6','#7fe7f2'],far:'reef',farCol:'#0e8fb8',ground:'#ffe9a8',ground2:'#f7d774',scatter:'reef',
 props:[P('seahorse',110,190,1.15,'#ffd166','#ef476f'),P('jelly',250,110,1.1,'#f15bb5','#ffffff'),P('jelly',430,90,0.9,'#9b5de5','#ffd6ff'),P('turtle',360,196,1.05,'#06a77d','#a7e08b'),P('fish',150,88,1.1,'#ff7b00','#118ab2'),P('fish',500,216,1,'#00bbf9','#ffd166'),P('coral',70,390,1.3,'#ef476f','#ffd6ff'),P('coral',230,394,1.15,'#ff7b00','#ffe66d'),P('starfish',330,394,1.1,'#ff9f1c','#fff3e0'),P('sign',450,362,0.95,'#0077b6','',{label:'CORAL 4'}),P('crate',150,402,0.9,'#ffd166','#ef476f',{n:6}),P('barrel',522,400,0.9,'#9b5de5'),P('fish',302,272,0.9,'#06d6a0','#ffd166'),P('coral',408,400,0.8,'#06d6a0','#ffffff'),P('fish',66,286,0.85,'#ffd93b','#ef476f'),P('fish',468,142,0.8,'#f15bb5','#ffd166'),P('fish',332,82,0.75,'#ffd93b','#118ab2'),P('jelly',522,296,0.68,'#06d6a0','#ffffff'),P('coral',182,400,0.72,'#9b5de5','#ffd6ff'),P('starfish',262,402,0.62,'#f15bb5','#ffffff')],
 diffs:[D('colour','Gold seahorse turns teal',110,162,78,{p:0,c:'#00c2a8'}),D('missing','Purple jellyfish drifts away',430,102,54,{p:2,hide:true}),D('sign','Coral sign number',450,315,40,{p:9,label:'CORAL 9'}),D('count','Pearls in the crate',150,372,36,{p:10,n:1}),D('pattern','Purple barrel gains spots',522,380,36,{p:11,pat:'dots'}),D('moved','Green fish darts left',270,288,64,{p:12,dx:-56,dy:24}),D('extra','A baby seahorse joins',192,266,56,{extra:P('seahorse',196,286,0.8,'#f15bb5','#00bbf9')}),D('size','Starfish grows',330,366,70,{p:8,scale:1.4}),D('colour','Turtle shell turns pink',360,192,50,{p:3,c:'#f15bb5'})]},
{id:'workshop',name:'Toy Workshop',sub:'Robots, rockets & a very proud teddy',par:170,seed:167,sky:['#ffe5b4','#fff3d6'],far:'workshop',ground:'#e8b06f',ground2:'#d99a52',path:'#ef476f',bunting:true,scatter:'confetti',
 props:[P('robot',122,394,1.12,'#118ab2','#ffd166',{n:4}),P('rocket',472,298,1.08,'#ef476f','#bde0fe'),P('teddy',250,400,1.12,'#c98a4b','#fff3e0'),P('blocks',388,402,1.08,'#ef476f','#ffd166',{n:5}),P('sign',330,322,0.92,'#d6336c','',{label:'TOYS 6'}),P('balloon',66,118,0.82,'#06d6a0','#ffffff'),P('lamp',534,394,0.95,'#ffe66d'),P('cat',202,406,0.95,'#9b5de5'),P('crate',58,406,0.88,'#06d6a0','#ffd166',{n:5}),P('person',438,404,0.95,'#06a77d','#22223b'),P('bird',384,104,1,'#ff7b00','#118ab2'),P('duck',160,406,0.8,'#ffd93b','#ff9f1c'),P('balloon',150,150,0.62,'#f15bb5','#ffffff')],
 diffs:[D('colour','Blue robot turns pink',122,306,68,{p:0,c:'#f15bb5'}),D('count','Toy blocks stack',390,351,44,{p:3,n:3}),D('sign','Toys sign number',330,276,40,{p:4,label:'TOYS 2'}),D('missing','Purple cat slips away',202,392,38,{p:7,hide:true}),D('extra','A second toy duck rolls in',336,400,40,{extra:P('duck',336,404,0.8,'#00bbf9','#ffd166')}),D('moved','Toy crate slides right',86,388,58,{p:8,dx:56}),D('pattern','Green balloon gains spots',66,118,50,{p:5,pat:'dots'}),D('size','Teddy grows',250,330,90,{p:2,scale:1.35}),D('colour','Red rocket turns teal',472,268,70,{p:1,c:'#00a8a8'})]},
{id:'rainbow',name:'Rainbow Market',sub:'Lanterns, rainbow stalls & a fountain',par:175,seed:173,sky:['#38b6ff','#e0f7ff'],far:'city',ground:'#ffe3a3',ground2:'#f7cf7d',path:'#fff3b0',bunting:true,scatter:'flowers',sunX:60,
 props:[P('rainbow',280,302,1.1),P('stall',112,368,1.1,'#ef476f','#ffffff',{label:'RAIN 3',n:6}),P('stall',450,368,1.1,'#06d6a0','#ffffff',{label:'CAKE 5',n:5}),P('fountain',280,400,1.02,'#118ab2'),P('umbrella',202,394,1,'#9b5de5','#ffffff'),P('umbrella',368,394,1,'#ff7b00','#ffffff'),P('sign',280,332,0.9,'#d6336c','',{label:'ARC 7'}),P('lantern',72,182,1,'#ef476f','#ffd166'),P('lantern',492,182,1,'#00bbf9','#ffd166'),P('house',38,302,0.88,'#ffd166','#fff1d6'),P('house',524,302,0.88,'#06d6a0','#e0fbfc'),P('cat',168,406,0.95,'#ff9f1c'),P('dog',402,406,0.9,'#c98a4b','#7c4a21'),P('crate',88,406,0.9,'#f15bb5','#ffd166',{n:6}),P('barrel',482,404,0.95,'#9b5de5'),P('person',234,406,0.9,'#4361ee','#ffd166'),P('bird',352,88,1,'#ef476f','#ffd166')],
 diffs:[D('colour','Pink awning turns teal',112,312,50,{p:1,c:'#00a8a8'}),D('pattern','Orange umbrella gains spots',368,352,48,{p:5,pat:'dots'}),D('sign','Arc sign number',280,287,40,{p:6,label:'ARC 2'}),D('missing','Market cat vanishes',168,392,38,{p:11,hide:true}),D('extra','A lantern joins the rainbow',280,150,82,{extra:P('lantern',280,160,0.9,'#ffd166','#ef476f')}),D('moved','Purple barrel rolls left',454,384,46,{p:14,dx:-56}),D('count','Fruit in the crate',88,376,36,{p:13,n:1}),D('size','Fountain grows',280,366,80,{p:3,scale:1.3}),D('colour','Blue lantern turns pink',492,168,52,{p:8,c:'#f15bb5'})]},
{id:'balloonfest',name:'Balloon Festival',sub:'Hot-air balloons, prize tents & a little ferris wheel',par:175,seed:179,sky:['#38b6ff','#fff3d6'],far:'hills',farCol:'#7ed491',midCol:'#57cc7a',treeCol:'#1f9d55',ground:'#69d67c',ground2:'#57c96b',path:'#f7e3a1',bunting:true,scatter:'flowers',sunX:520,
 props:[P('balloon',110,120,1.15,'#ef476f','#ffffff'),P('balloon',250,88,0.95,'#118ab2','#ffffff'),P('balloon',392,116,1.2,'#ffd166','#ef476f'),P('balloon',502,168,0.9,'#06d6a0','#ffffff'),P('ferris',140,356,0.95,'#9b5de5','',{n:8}),P('tent',330,374,1.1,'#06a77d','#ffffff'),P('tent',462,368,1,'#ff7b00','#ffffff'),P('stall',238,398,1,'#f15bb5','#ffffff',{label:'SKY 4',n:6}),P('sign',404,322,0.95,'#d6336c','',{label:'FEST 7'}),P('tree',524,352,1,'#2ec46b','#ef476f',{n:7}),P('person',300,402,0.95,'#4361ee','#ffd166'),P('dog',420,402,0.9,'#c98a4b','#ffffff'),P('crate',84,402,0.9,'#ef476f','#ffd166',{n:5}),P('cat',180,404,0.9,'#ff9f1c'),P('bird',320,180,1,'#00bbf9','#ffd166')],
 diffs:[D('colour','Pink balloon turns teal',110,130,62,{p:0,c:'#00a8a8'}),D('missing','Blue balloon drifts away',250,100,52,{p:1,hide:true}),D('pattern','Gold balloon gains spots',392,128,60,{p:2,pat:'dots'}),D('extra','A gold balloon rises',180,208,48,{extra:P('balloon',180,196,0.8,'#ffd93b','#ef476f')}),D('count','Ferris cabins change',140,282,74,{p:4,n:6}),D('pattern','Teal tent gains spots',330,342,54,{p:5,pat:'dots'}),D('sign','Sky stall price',238,366,42,{p:7,label:'SKY 9'}),D('sign','Fest sign number',404,274,38,{p:8,label:'FEST 2'}),D('moved','Festival dog trots right',448,384,64,{p:11,dx:56})]},
{id:'garden',name:'Botanical Garden',sub:'A fountain, blossom trees & striped parasols',par:175,seed:181,sky:['#57c7ff','#eafff2'],far:'hills',farCol:'#a7e08b',midCol:'#7ed491',treeCol:'#2a9d5f',ground:'#69d67c',ground2:'#57c96b',path:'#f7e3a1',bunting:true,scatter:'flowers',
 props:[P('fountain',280,398,1.1,'#118ab2'),P('tree',92,340,1.25,'#2ec46b','#f15bb5',{n:8}),P('tree',468,340,1.25,'#38b24d','#ffd166',{n:8}),P('umbrella',176,384,1.1,'#ef476f','#ffffff'),P('umbrella',392,384,1.1,'#118ab2','#ffd166'),P('stall',112,402,0.95,'#06a77d','#ffffff',{label:'BLOOM 6',n:6}),P('sign',448,402,0.95,'#d6336c','',{label:'ROSE 3'}),P('bench',368,338,1,'#e07a5f'),P('lamp',36,384,0.95,'#ffe66d'),P('lamp',524,384,0.95,'#ffe66d'),P('cat',330,404,0.95,'#ff9f1c'),P('dog',226,404,0.9,'#f4f1de','#e07a5f'),P('crate',496,404,0.9,'#f15bb5','#ffd166',{n:5}),P('bird',280,104,1.05,'#118ab2','#ffd166'),P('flower',40,404,1.6,'#f15bb5','#ffd166')],
 diffs:[D('size','Fountain grows',280,360,86,{p:0,scale:1.3}),D('colour','Left tree turns orange',92,280,68,{p:1,c:'#ff7b00'}),D('count','Blossoms on the right tree',468,280,68,{p:2,n:2}),D('pattern','Pink parasol gains spots',176,330,50,{p:3,pat:'dots'}),D('colour','Blue parasol turns purple',392,330,50,{p:4,c:'#9b5de5'}),D('sign','Bloom stall price',112,372,44,{p:5,label:'BLOOM 9'}),D('sign','Rose sign number',448,356,40,{p:6,label:'ROSE 8'}),D('missing','Garden cat vanishes',330,390,38,{p:10,hide:true}),D('extra','A teal bird joins',392,140,38,{extra:P('bird',392,140,1,'#06d6a0','#ffd166')})]},
{id:'nightmarket',name:'Aurora Night Market',sub:'Lantern stalls under ribbons of polar light',par:180,seed:191,sky:['#14295e','#3a5f8a'],far:'mountains',aurora:true,farCol:'#1d4e5f',midCol:'#276b74',treeCol:'#14532d',ground:'#2a6b5e',ground2:'#21594e',path:'#f2d492',bunting:true,scatter:'flowers',
 props:[P('stall',120,378,1.15,'#ef476f','#ffffff',{label:'MOON 5',n:6}),P('stall',280,390,1.2,'#06a77d','#ffffff',{label:'TEA 3',n:5}),P('stall',440,378,1.15,'#9b5de5','#ffffff',{label:'STAR 8',n:6}),P('lantern',70,170,1.05,'#ef476f','#ffd166'),P('lantern',210,140,0.95,'#ffd166','#ef476f'),P('lantern',350,140,0.95,'#00bbf9','#ffd166'),P('lantern',492,170,1.05,'#06d6a0','#ffd166'),P('house',524,330,0.85,'#ffd166','#fff1d6'),P('cat',196,404,0.95,'#ff9f1c'),P('dog',368,404,0.9,'#f4f1de','#e07a5f'),P('crate',56,404,0.9,'#ef476f','#ffd166',{n:5}),P('barrel',504,404,0.95,'#9b5de5'),P('bird',280,80,0.95,'#ffd166','#ef476f'),P('flower',452,404,1.4,'#f15bb5','#ffffff')],
 diffs:[D('sign','Moon stall price',120,348,48,{p:0,label:'MOON 9'}),D('pattern','Tea stall awning spots',280,354,66,{p:1,pat:'dots'}),D('colour','Purple awning turns coral',440,344,62,{p:2,c:'#ff7b54'}),D('colour','Pink lantern turns teal',70,184,62,{p:3,c:'#00c2a8'}),D('missing','Gold lantern goes dark',210,130,86,{p:4,hide:true}),D('extra','A lantern joins the market',280,186,80,{extra:P('lantern',280,196,0.9,'#f15bb5','#ffd166')}),D('moved','Market dog trots left',339,386,66,{p:9,dx:-58}),D('count','Fruit in the crate',56,376,38,{p:10,n:1}),D('pattern','Purple barrel gains spots',504,384,36,{p:11,pat:'dots'})]},
];
export const TOTAL_DIFFS=SCENES.reduce((n,s)=>n+s.diffs.length,0);

// Paint one panel. side 0 = original, 1 = twin (active diffs applied).
// active: Set of diff indices in play this round. t: shared animation clock.
export function paintScene(c,sc,x,y,w,h,side,active,t){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/560,h/400);
  background(c,sc,t||0);
  const list=[];
  sc.props.forEach((p,i)=>{
    let q=p;
    if(side===1&&active){sc.diffs.forEach((d,di)=>{if(active.has(di)&&d.p===i){
      q=Object.assign({},q);if(d.hide)q._hide=true;
      if(d.c)q.c=d.c;if(d.c2)q.c2=d.c2;if(d.kind==='sign'&&d.label)q.label=d.label;if(d.pat)q.pat=d.pat;
      if(d.n!==undefined)q.n=d.n;if(d.hour!==undefined)q.hour=d.hour;
      if(d.dx)q.x+=d.dx;if(d.dy)q.y+=d.dy;if(d.scale)q.s*=d.scale;}})}
    if(!q._hide)list.push(q);
  });
  const extras=[];if(side===1&&active)sc.diffs.forEach((d,di)=>{if(active.has(di)&&d.extra)extras.push(d.extra)});
  list.sort((a,b)=>a.y-b.y).forEach(p=>{if(DRAW[p.k]){c.lineCap='round';c.lineJoin='round';c.setLineDash([]);c.globalAlpha=1;DRAW[p.k](c,p,t||0)}});
  extras.forEach(p=>{if(DRAW[p.k]){c.lineCap='round';c.lineJoin='round';c.setLineDash([]);c.globalAlpha=1;DRAW[p.k](c,p,t||0)}});
  c.restore();
}
export {P,D};
