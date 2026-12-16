// Synthesized WebAudio: seaside chimes, no audio files.
let ctx=null,master=null,muted=false,padNodes=null;
export function setMuted(m){muted=m;if(master)master.gain.value=m?0:0.5}
export function isMuted(){return muted}
function ensure(){if(ctx)return true;try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=muted?0:0.5;master.connect(ctx.destination)}catch{return false}return true}
export function unlock(){if(ensure()&&ctx.state==='suspended')ctx.resume()}
function tone(f,t0,dur,type,vol,slide){if(!ensure())return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+dur);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol||0.18,t0+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+0.05)}
const now=()=>ctx?ctx.currentTime:0;
export const sfx={
  click(){unlock();tone(660,now(),0.08,'triangle',0.1)},
  find(streak){unlock();const base=523*Math.pow(2,Math.min(streak,10)/12);[0,4,7,12].forEach((s,i)=>tone(base*Math.pow(2,s/12),now()+i*0.055,0.28,'triangle',0.16))},
  miss(){unlock();tone(160,now(),0.22,'sawtooth',0.07,90)},
  hint(){unlock();[880,1174,1568].forEach((f,i)=>tone(f,now()+i*0.07,0.3,'sine',0.1))},
  tick(){tone(990,now(),0.05,'square',0.04)},
  win(){unlock();[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,now()+i*0.11,0.42,'triangle',0.17))},
  lose(){unlock();[392,349,311,262].forEach((f,i)=>tone(f,now()+i*0.16,0.4,'triangle',0.14))},
  flicker(){unlock();[1320,880,1320,880].forEach((f,i)=>tone(f,now()+i*0.09,0.09,'square',0.05))},
  pop(){unlock();tone(420,now(),0.12,'sine',0.14,840)},
};
export function startPad(){if(!ensure()||padNodes)return;const g=ctx.createGain();g.gain.value=0.028;g.connect(master);const os=[261.6,329.6,392].map(f=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;o.connect(g);o.start();return o});padNodes={g,os}}
export function stopPad(){if(!padNodes)return;try{padNodes.os.forEach(o=>o.stop());padNodes.g.disconnect()}catch{}padNodes=null}
