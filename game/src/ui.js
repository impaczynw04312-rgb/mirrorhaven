// Shared UI painting + achievement table.
import {rr,circ,txt} from './util.js';
export function panel(c,x,y,w,h,fill){c.save();c.shadowColor='rgba(0,40,60,.35)';c.shadowBlur=18;c.shadowOffsetY=6;c.fillStyle=fill||'rgba(255,251,240,.97)';rr(c,x,y,w,h,18);c.fill();c.restore();c.strokeStyle='rgba(7,59,76,.18)';c.lineWidth=2;rr(c,x,y,w,h,18);c.stroke()}
export function pill(c,x,y,w,h,label,fill,col,size){c.fillStyle=fill;rr(c,x,y,w,h,h/2);c.fill();txt(c,label,x+w/2,y+h/2+1,size||15,col||'#fff')}
export function stars(c,x,y,n,s){for(let i=0;i<3;i++){const cx=x+i*(s*2.3);c.save();c.translate(cx,y);c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?s*0.45:s;c[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=i<n?'#ffb703':'rgba(120,120,120,.3)';c.fill();c.strokeStyle=i<n?'#e07a1f':'rgba(120,120,120,.4)';c.lineWidth=1.5;c.stroke();c.restore()}}
export function ring(c,x,y,r,col,lw){c.strokeStyle=col;c.lineWidth=lw||5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.arc(x,y,r+4,0,7);c.stroke()}
export function checkBadge(c,x,y,r){circ(c,x,y,r,'#06a77d');c.strokeStyle='#fff';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x-r*0.45,y);c.lineTo(x-r*0.12,y+r*0.38);c.lineTo(x+r*0.5,y-r*0.4);c.stroke()}
export const ACHIEVEMENTS=[
 ['first','First Find','Spot your first difference','◎'],
 ['flawless','Flawless Eye','Finish a scene with no mistakes','✦'],
 ['streak5','Combo x5','Reach a 5-find streak','🔥'],
 ['streak9','Combo x9','Reach a 9-find streak','☀'],
 ['speed','Under Par','Beat a scene par time','⏱'],
 ['hintless','No Hints Needed','Finish hint-free on Classic+','◐'],
 ['explorer','Postcard Collector','Finish 6 different scenes','✉'],
 ['master','Mirror Master','Finish all 21 scenes','♛'],
 ['stars20','Star Gatherer','Earn 20 campaign stars','★'],
 ['stars36','Perfect Album','Earn all 63 campaign stars','★★★'],
 ['daily','Daily Detective','Finish a Daily scene','☼'],
 ['rush','Rush Hour','Score 3,000 in Timed Rush','⚡'],
 ['relaxed','Slow Looking','Finish a Relaxed scene','❀'],
 ['expert','Expert Eye','Finish a scene on Expert','◆'],
 ['journal50','Half the Album','Collect 95 differences (50%)','▦'],
 ['journal108','Complete Album','Collect all 189 differences','▣'],
 ['comeback','Last Second','Finish with under 10s left','◷'],
 ['tour','Grand Voyage','Finish 4 scenes in one sitting','⚓'],
 ['golden','Golden Eye','Find a hidden Golden Difference','★'],
 ['golden3','Triple Gold','Find 3 Golden Differences','✪'],
 ['finds100','Hundred Finds','Spot 100 differences in all','◎'],
 ['scholar','Scene Scholar','Complete the journal for 5 scenes','✎'],
 ['mastery','Postcard Mastery','Collect all 9 in one scene','♜'],
 ['horizons','New Horizons','Finish Vineyard, Viaduct & Aurora','➤'],
 ['grandtour','Grand Tour','Finish all 21 Grand Tour legs','⚑'],
 ['goldtour','Golden Tour','Earn a Gold Grand Tour medal','🏅'],
 ['calendar','Calendar Keeper','Finish Daily scenes on 3 days','▤'],
 ['trio','Bright Trio','Finish Coral, Workshop & Rainbow','✿'],
 ['flicker','Flicker Compare','Hold F to blink the twin over the original','⚡'],
 ['flickerfind','Blink Spotter','Find a difference while Flicker is on','◉'],
];
