// Mirrorhaven — a sunny spot-the-difference postcard game.
// Twenty-one procedural scenes (189 differences), twin panels, campaign /
// Grand Tour (all 21 chained, cumulative score, medals) / timed / daily /
// relaxed modes, a daily challenge calendar, gentle/classic/expert
// difficulty, combo streaks, par times, a hidden Golden Difference bonus in
// every round, per-scene journal mastery stars on the map, journal completion
// % + per-kind mastery, hint lantern, magnifier lens, Flicker Compare (hold F
// to blink the twin over the original, limited charges), difference journal,
// 30 achievements, localStorage save.
// Zero network, zero assets: everything is drawn and synthesized in code.
import {SCENES,TOTAL_DIFFS,paintScene} from './scenes.js';
import {rng,rr,circ,ell,poly,line,txt,clamp,PALETTE} from './util.js';
import {panel,pill,stars,ring,checkBadge,ACHIEVEMENTS} from './ui.js';
import {sfx,unlock,setMuted,isMuted,startPad,stopPad} from './audio.js';

const W=1280,H=720;
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const statusEl=document.getElementById('status');
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);canvas.width=W;canvas.height=H;canvas.style.width=(W*s)+'px';canvas.style.height=(H*s)+'px'}
addEventListener('resize',fit);fit();

const params=new URLSearchParams(location.search);
const SHOT=params.get('shot');
const MODES=[['campaign','Campaign','21 postcards, stars & unlocks'],['tour','Grand Tour','All 21 chained · cumulative score · medals'],['timed','Timed Rush','75s a scene, chain your score'],['daily','Daily Postcard','One seeded scene a day · see Calendar'],['relaxed','Relaxed','No clock, just looking']];
const DIFFS=[['gentle','Gentle','5 differences · 5:00 · 5 hints'],['classic','Classic','All 9 · 4:00 · 3 hints'],['expert','Expert','All 9 · 2:30 · 2 hints · ×1.5']];
const KIND_META={colour:['●','colour','#ef476f'],missing:['∅','missing','#118ab2'],extra:['+','extra','#06a77d'],moved:['⇄','moved','#9b5de5'],sign:['Aa','sign','#e07a1f'],pattern:['▦','pattern','#d6336c'],size:['⤢','size','#4361ee'],count:['#','count','#b5651d']};

let save={stars:{},best:{},unlocked:1,journal:[],ach:[],mode:'campaign',diff:'classic',dailyDone:'',dailyLog:[],finds:0,finished:0,bestRush:0,bestTour:0,tourMedal:'',golden:0,muted:false};
try{const s=JSON.parse(localStorage.getItem('mirrorhaven-v1'));if(s)save=Object.assign(save,s)}catch{}
setMuted(!!save.muted);
function persist(){try{localStorage.setItem('mirrorhaven-v1',JSON.stringify(save))}catch{}}
const journalSet=new Set(save.journal);

let screen='menu',buttons=[],mouse={x:0,y:0},tGlobal=0,lastTs=0;
let G=null; // round state
let toasts=[],particles=[],floaters=[],waves=[];
let helpFrom='menu',sessionFinished=0,calSel=null;
const journalPct=()=>Math.round(100*journalSet.size/TOTAL_DIFFS);
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dailySceneIdx=d=>(d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate())%SCENES.length;
function medalFor(score,done){if(done<SCENES.length)return done>=15?'Bronze pace':done>=8?'On tour':'Just started';
  return score>=72000?'Platinum':score>=60000?'Gold':score>=48000?'Silver':'Bronze'}
function dailyStreak(){const log=new Set(save.dailyLog||[]);let n=0;const d=new Date();
  if(!log.has(dateKey(d)))d.setDate(d.getDate()-1);
  while(log.has(dateKey(d))){n++;d.setDate(d.getDate()-1)}return n}

function announce(s){statusEl.textContent=s}
function toast(title,sub){toasts.push({title,sub,until:tGlobal+3.6})}
function award(id){if(save.ach.includes(id))return;save.ach.push(id);persist();const a=ACHIEVEMENTS.find(x=>x[0]===id);if(a){toast('Achievement: '+a[1],a[2]);sfx.pop()}}
function btn(x,y,w,h,label,fn,opts){buttons.push(Object.assign({x,y,w,h,label,fn},opts||{}))}
function drawButtons(){for(const b of buttons){if(b.invisible)continue;const hov=mouse.x>=b.x&&mouse.x<=b.x+b.w&&mouse.y>=b.y&&mouse.y<=b.y+b.h;
  ctx.save();if(b.disabled)ctx.globalAlpha=0.45;
  ctx.fillStyle=b.fill||(hov?'#ffb703':'#ffffff');rr(ctx,b.x,b.y,b.w,b.h,b.r||14);ctx.fill();
  ctx.strokeStyle=b.stroke||'rgba(7,59,76,.25)';ctx.lineWidth=2;rr(ctx,b.x,b.y,b.w,b.h,b.r||14);ctx.stroke();
  txt(ctx,b.label,b.x+b.w/2,b.y+b.h/2+1,b.size||17,b.col||'#073b4c');ctx.restore()}}
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

function activeFor(scene,mode,diff){
  const all=scene.diffs.map((_,i)=>i);
  if(mode==='daily'){const d=new Date(),R=rng(d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate());
    return all.sort(()=>R()-0.5).slice(0,7).sort((a,b)=>a-b)}
  if(diff==='gentle')return[0,2,4,5,7].filter(i=>i<all.length);
  return all;
}
function startRound(sceneIdx,opts){
  opts=opts||{};const scene=SCENES[sceneIdx];
  const mode=opts.mode||save.mode,diff=opts.diff||save.diff;
  const active=opts.active||activeFor(scene,mode,diff);
  const time=mode==='relaxed'?0:mode==='timed'?75:diff==='gentle'?300:diff==='expert'?150:240;
  G={sceneIdx,scene,mode,diff,active,found:new Set(),score:opts.carryScore||0,scoreAtStart:opts.carryScore||0,chain:opts.chain||0,
     tourDone:mode==='tour'?(opts.chain||0):0,tourMedal:'',
     timeLeft:time,elapsed:0,hints:mode==='relaxed'?5:diff==='gentle'?5:diff==='expert'?2:3,
     mistakes:0,streak:0,bestStreak:0,hintsUsed:0,clicks:0,hintRegion:null,hintUntil:0,
     lens:false,flickers:mode==='relaxed'?5:diff==='gentle'?5:diff==='expert'?2:3,flickerOn:false,flickerStart:0,flickerUsed:0,reticle:{side:0,x:280,y:200,on:false},blots:[],shake:0,msg:'Find '+active.length+' differences — click either postcard!',
     msgUntil:tGlobal+6,over:false,won:false,paused:false,lastTick:-1,newJournal:0,
     tourMsg:mode==='tour'?'⚑ Grand Tour leg '+(sceneIdx+1)+'/'+SCENES.length+' — cumulative score carries over!':'',
     goldenDi:active[(scene.seed*13+save.finds+save.finished*7)%active.length],goldenFound:false};
  screen='play';announce(scene.name+': find '+active.length+' differences');
  startPad();
}
function mult(){return Math.min(5,1+Math.floor((G?G.streak:0)/2))}
const PANELS=[{x:14,y:96,w:618,h:441},{x:648,y:96,w:618,h:441}];
function diffPos(di,side){const d=G.scene.diffs[di],p=PANELS[side];return{x:p.x+d.x/560*p.w,y:p.y+d.y/400*p.h,r:d.r/560*p.w}}
function panelAt(mx,my){for(let s=0;s<2;s++){const p=PANELS[s];if(mx>=p.x&&mx<=p.x+p.w&&my>=p.y&&my<=p.y+p.h)return{side:s,lx:(mx-p.x)/p.w*560,ly:(my-p.y)/p.h*400}}return null}

function guess(side,lx,ly){
  if(!G||G.over||G.paused)return;unlock();
  const radiusMul=G.diff==='gentle'?1.35:G.diff==='expert'?0.82:1;
  let best=null,bestD=1e9;
  for(const di of G.active){if(G.found.has(di))continue;const d=G.scene.diffs[di];
    const dist=Math.hypot(lx-d.x,ly-d.y);if(dist<d.r*radiusMul&&dist<bestD){best=di;bestD=dist}}
  G.clicks++;
  if(best!==null){
    G.found.add(best);G.streak++;G.bestStreak=Math.max(G.bestStreak,G.streak);
    const isGolden=best===G.goldenDi;
    const pts=Math.round(100*mult()*(G.diff==='expert'?1.5:1))+(isGolden?250:0);G.score+=pts;
    if(G.mode!=='relaxed')G.timeLeft+=isGolden?8:3;
    if(isGolden){G.goldenFound=true;save.golden=(save.golden||0)+1}
    const d=G.scene.diffs[best],pos=diffPos(best,side);
    waves.push({x:pos.x,y:pos.y,r:10,until:tGlobal+0.7});
    for(let i=0;i<26;i++){const a=Math.random()*7,v=60+Math.random()*170;
      particles.push({x:pos.x,y:pos.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:0.9,col:PALETTE[i%12],r:3+Math.random()*4})}
    floaters.push({x:pos.x,y:pos.y-44,text:(isGolden?'★ GOLDEN +':' +')+pts+(G.mode!=='relaxed'?'  +'+(isGolden?8:3)+'s':''),until:tGlobal+1.6,col:isGolden?'#e07a1f':'#06a77d'});
    if(isGolden)for(let i=0;i<34;i++){const a=Math.random()*7,v=90+Math.random()*220;
      particles.push({x:pos.x,y:pos.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,life:1.2,col:i%2?'#ffb703':'#ffe66d',r:3.5+Math.random()*4})}
    const key=G.scene.id+':'+best;
    if(!journalSet.has(key)){journalSet.add(key);save.journal=[...journalSet];G.newJournal++;
      floaters.push({x:640,y:96,text:'✉ Journal '+journalPct()+'% ('+journalSet.size+'/'+TOTAL_DIFFS+') — '+d.label,until:tGlobal+2,col:'#7b2d8b'})}
    save.finds++;persist();
    G.msg=(isGolden?'★ Golden Difference! ':'Found: ')+d.label+'  ·  '+(G.active.length-G.found.size)+' remain';G.msgUntil=tGlobal+3.4;
    sfx.find(G.streak);announce('Found '+G.found.size+' of '+G.active.length+'. '+d.label);
    if(G.flickerOn)award('flickerfind');
    award('first');if(G.streak>=5)award('streak5');if(G.streak>=9)award('streak9');
    if(isGolden){award('golden');if(save.golden>=3)award('golden3')}
    if(save.finds>=100)award('finds100');
    if(journalSet.size>=Math.ceil(TOTAL_DIFFS/2))award('journal50');if(journalSet.size>=TOTAL_DIFFS)award('journal108');
    const completeScenes=SCENES.filter(sc=>sc.diffs.every((dd,di)=>journalSet.has(sc.id+':'+di))).length;
    if(completeScenes>=1)award('mastery');if(completeScenes>=5)award('scholar');
    if(G.found.size>=G.active.length)finishRound(true);
  }else{
    G.mistakes++;G.streak=0;G.shake=tGlobal+0.35;
    G.score=Math.max(0,G.score-30);
    if(G.mode!=='relaxed')G.timeLeft=Math.max(0,G.timeLeft-5);
    const p=PANELS[side];G.blots.push({side,x:lx,y:ly,until:tGlobal+6});
    floaters.push({x:p.x+lx/560*p.w,y:p.y+ly/400*p.h-30,text:'✗ −5s',until:tGlobal+1.1,col:'#e63946'});
    G.msg='Not a difference — streak broken, −5 seconds.';G.msgUntil=tGlobal+2.6;
    sfx.miss();announce('Wrong guess. '+G.mistakes+' mistakes.');
    if(G.mode!=='relaxed'&&G.timeLeft<=0)finishRound(false);
  }
}
function useHint(){
  if(!G||G.over||G.hints<=0)return;
  const left=G.active.filter(di=>!G.found.has(di));if(!left.length)return;
  const di=left[(Math.random()*left.length)|0],d=G.scene.diffs[di];
  G.hints--;G.hintsUsed++;G.score=Math.max(0,G.score-50);
  G.hintRegion={x:clamp(d.x+(Math.random()*70-35),90,470),y:clamp(d.y+(Math.random()*50-25),70,330),rx:150,ry:105,di};
  G.hintUntil=tGlobal+4;G.msg='The hint lantern glows over one hiding difference…';G.msgUntil=tGlobal+3;
  sfx.hint();
}
function startFlicker(){
  if(!G||G.over||G.paused||G.flickerOn||G.flickers<=0)return;
  G.flickers--;G.flickerUsed++;G.flickerOn=true;G.flickerStart=tGlobal;
  G.msg='⚡ Flicker Compare — the twin blinks over the original; differences jump out!';G.msgUntil=tGlobal+3;
  award('flicker');sfx.flicker();announce('Flicker Compare on. '+G.flickers+' charges left.');
}
function stopFlicker(){if(G)G.flickerOn=false}
const flickerTwin=()=>G&&G.flickerOn&&Math.floor((tGlobal-G.flickerStart)/0.32)%2===1;
function gradeFor(won){if(!won)return'C';const par=G.scene.par;
  if(G.mistakes===0&&G.hintsUsed===0&&G.elapsed<=par)return'S';
  if(G.mistakes<=2&&G.elapsed<=par*1.5)return'A';if(G.mistakes<=5)return'B';return'C'}
function finishRound(won){
  if(G.over)return;G.over=true;G.won=won;stopPad();
  const timeBonus=won&&G.mode!=='relaxed'?Math.round(G.timeLeft)*5:0;
  G.timeBonus=timeBonus;G.score+=timeBonus;G.grade=gradeFor(won);
  G.stars=won?(G.grade==='S'||G.grade==='A'?3:G.grade==='B'?2:1):0;
  if(won){sessionFinished++;save.finished++;
    if(G.mistakes===0)award('flawless');
    if(G.elapsed<=G.scene.par)award('speed');
    if(G.hintsUsed===0&&G.diff!=='gentle')award('hintless');
    if(G.mode==='daily'){award('daily');save.dailyDone=new Date().toDateString();
      save.dailyLog=save.dailyLog||[];const k=dateKey(new Date());
      if(!save.dailyLog.includes(k))save.dailyLog.push(k);
      if(save.dailyLog.length>=3)award('calendar')}
    if(G.mode==='relaxed')award('relaxed');
    if(G.diff==='expert')award('expert');
    if(G.mode!=='relaxed'&&G.timeLeft<10)award('comeback');
    if(sessionFinished>=4)award('tour');
    if(G.mode==='campaign'){save.stars[G.scene.id]=Math.max(save.stars[G.scene.id]||0,G.stars);
      save.unlocked=Math.max(save.unlocked,Math.min(SCENES.length,G.sceneIdx+2))}
    save.best[G.scene.id]=Math.max(save.best[G.scene.id]||0,G.score);
    const doneScenes=Object.keys(save.stars).length;
    if(doneScenes>=6)award('explorer');if(doneScenes>=SCENES.length)award('master');
    if(['vineyard','viaduct','aurora'].every(id=>save.stars[id]))award('horizons');
    if(['coral','workshop','rainbow'].every(id=>save.stars[id]))award('trio');
    const totStars=Object.values(save.stars).reduce((a,b)=>a+b,0);
    if(totStars>=20)award('stars20');if(totStars>=SCENES.length*3)award('stars36');
    if(G.mode==='tour'){G.tourDone=G.chain+1;G.tourMedal=medalFor(G.score,G.tourDone);
      if(G.tourDone>=SCENES.length){award('grandtour');
        if(G.tourMedal==='Gold'||G.tourMedal==='Platinum')award('goldtour');
        if(G.score>(save.bestTour||0)){save.bestTour=G.score;save.tourMedal=G.tourMedal}}}
    persist();sfx.win();
    for(let i=0;i<90;i++)particles.push({x:Math.random()*W,y:-10-Math.random()*160,vx:-30+Math.random()*60,vy:120+Math.random()*160,life:2.6,col:PALETTE[i%12],r:3+Math.random()*4,confetti:true});
  }else sfx.lose();
  if(G.mode==='timed')save.bestRush=Math.max(save.bestRush,G.score),persist();
  screen='results';announce(won?'Scene complete! Grade '+G.grade:'Time up.');
}

// ---------- drawing ----------
function bgGradient(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a7ea4');g.addColorStop(0.55,'#12a5c4');g.addColorStop(1,'#073b4c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const R=rng(99);for(let i=0;i<40;i++){circ(ctx,R()*W,R()*H,1.5+R()*2.5,'rgba(255,255,255,.16)')}}
function drawMenu(){
  bgGradient();
  // twin postcards behind the title
  const sc=SCENES[17]; // Rainbow Market twin postcards (brightest, densest scene)
  [[70,'ORIGINAL'],[690,'TWIN']].forEach(([x,label],side)=>{
    ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=22;ctx.fillStyle='#fffaf0';rr(ctx,x,150,520,380,16);ctx.fill();ctx.restore();
    paintScene(ctx,sc,x+12,162,496,354,side,new Set(sc.diffs.map((_,i)=>i)),tGlobal);
    pill(ctx,x+24,174,104,28,label,side?'#9b5de5':'#06a77d','#fff',14);
  });
  [0,2,8].forEach(di=>{const d=sc.diffs[di];[70,690].forEach(x=>{const px=x+12+d.x/560*496,py=162+d.y/400*354;ring(ctx,px,py,36,'#ffb703',6);checkBadge(ctx,px+26,py-26,14)})});
  pill(ctx,430,118,420,30,'⚡ NEW: Flicker Compare — hold F, the twin blinks!','#d6336c','#fff',16);
  txt(ctx,'MIRRORHAVEN',640,64,64,'#ffffff','center',900);
  txt(ctx,'Two sunny postcards. Nine little lies. Spot them all!',640,108,22,'#ffe9a8');
  pill(ctx,1012,34,230,36,'✉ Journal '+journalPct()+'% · '+journalSet.size+'/'+TOTAL_DIFFS,'rgba(7,59,76,.75)','#fff',16);
  pill(ctx,38,34,240,36,'★ '+Object.values(save.stars).reduce((a,b)=>a+b,0)+'/'+(SCENES.length*3)+'   🏆 '+save.ach.length+'/'+ACHIEVEMENTS.length+(save.tourMedal?'   🏅 '+save.tourMedal:''),'rgba(7,59,76,.75)','#fff',15);
  panel(ctx,240,548,800,158);
  MODES.forEach((m,i)=>{const x=254+i*156;btn(x,564,146,44,(save.mode===m[0]?'● ':'')+m[1],()=>{save.mode=m[0];persist();sfx.click()},
    {fill:save.mode===m[0]?'#ffd166':'#eef7f9',size:14.5})});
  DIFFS.forEach((d,i)=>{const x=322+i*216;btn(x,618,204,40,(save.diff===d[0]?'● ':'')+d[1],()=>{save.diff=d[0];persist();sfx.click()},
    {fill:save.diff===d[0]?'#a7e8d8':'#eef7f9',size:16})});
  txt(ctx,MODES.find(m=>m[0]===save.mode)[2]+'  ·  '+DIFFS.find(d=>d[0]===save.diff)[2],640,540,14.5,'#ffffff');
  btn(430,668,200,0,'',()=>{},{invisible:true});
  // main actions row (below panel edges)
  btn(30,668,196,44,'▶  Play',()=>{sfx.click();playPressed()},{fill:'#06a77d',col:'#fff',size:21});
  btn(238,668,196,44,'🗺  Scene Map',()=>{screen='map';sfx.click()},{size:18});
  btn(446,668,196,44,'✉  Journal '+journalPct()+'%',()=>{screen='journal';sfx.click()},{size:18});
  btn(654,668,196,44,'▤  Calendar',()=>{screen='calendar';sfx.click()},{size:18});
  btn(862,668,196,44,'🏆  Awards',()=>{screen='awards';sfx.click()},{size:18});
  btn(1070,668,180,44,'? Help',()=>{helpFrom='menu';screen='help';sfx.click()},{size:18});
  drawButtons();drawToasts();
}
function playPressed(){
  if(save.mode==='daily'){startRound(dailySceneIdx(new Date()));return}
  if(save.mode==='tour'){startRound(0,{mode:'tour',carryScore:0,chain:0});return}
  if(save.mode==='campaign'){screen='map';return}
  startRound((Math.random()*SCENES.length)|0);
}
function drawMap(){
  bgGradient();
  txt(ctx,'Scene Map — pick a postcard',640,46,38,'#fff','center',900);
  txt(ctx,(save.mode==='campaign'?'Campaign: finish a scene to unlock the next':save.mode==='tour'?'Grand Tour route: all 21 legs in order, one cumulative score, medals at the end':MODES.find(m=>m[0]===save.mode)[1]+' mode: any scene, any time')+
    '  ·  ✉ Journal '+journalPct()+'% ('+journalSet.size+'/'+TOTAL_DIFFS+')',640,80,16,'#ffe9a8');
  SCENES.forEach((sc,i)=>{
    const x=14+(i%7)*180,y=96+((i/7)|0)*188,w=172,h=178;
    const locked=save.mode==='campaign'&&i>=save.unlocked;
    panel(ctx,x,y,w,h,locked?'rgba(220,230,235,.92)':'rgba(255,251,240,.97)');
    paintScene(ctx,sc,x+8,y+8,w-16,92,0,new Set(),tGlobal);
    if(locked){ctx.fillStyle='rgba(40,60,80,.45)';rr(ctx,x+8,y+8,w-16,92,8);ctx.fill();txt(ctx,'🔒',x+w/2,y+55,36,'#fff')}
    if(save.mode==='tour')pill(ctx,x+14,y+14,64,24,'LEG '+(i+1),'#d6336c','#fff',12);
    txt(ctx,(i+1)+'. '+sc.name,x+10,y+118,11.5,'#073b4c','left',900);
    const got=sc.diffs.filter((d,di)=>journalSet.has(sc.id+':'+di)).length;
    const mastery=got>=9?3:got>=6?2:got>=3?1:0;
    txt(ctx,'par '+fmt(sc.par)+(save.best[sc.id]?' · best '+save.best[sc.id]:''),x+10,y+138,11.5,'#5a7a86','left',700);
    stars(ctx,x+w-50,y+138,save.stars[sc.id]||0,7.5);
    txt(ctx,'✉ '+got+'/9 mastery '+'★'.repeat(mastery)+'☆'.repeat(3-mastery),x+10,y+158,11.5,'#7b2d8b','left',700);
    if(!locked)btn(x,y,w,h,'',()=>{sfx.click();startRound(i)},{invisible:true});
  });
  btn(24,668,170,42,'← Menu',()=>{screen='menu';sfx.click()},{size:18});
  btn(1086,668,170,42,'▶ Play next',()=>{const i=Math.min(save.unlocked-1,SCENES.length-1);startRound(save.mode==='campaign'?i:(Math.random()*SCENES.length)|0)},{fill:'#06a77d',col:'#fff',size:18});
  drawButtons();drawToasts();
}
function drawJournal(){
  bgGradient();
  txt(ctx,'Difference Journal',640,46,38,'#fff','center',900);
  txt(ctx,'✉ '+journalPct()+'% complete — '+journalSet.size+' of '+TOTAL_DIFFS+' differences collected, every find kept forever',640,80,17,'#ffe9a8');
  // mastery bars by kind
  const kinds=Object.keys(KIND_META);
  kinds.forEach((k,i)=>{let tot=0,got=0;SCENES.forEach(sc=>sc.diffs.forEach((d,di)=>{if(d.kind===k){tot++;if(journalSet.has(sc.id+':'+di))got++}}));
    const x=70+i*148;txt(ctx,KIND_META[k][0]+' '+KIND_META[k][1],x+62,116,15,'#fff');
    ctx.fillStyle='rgba(255,255,255,.25)';rr(ctx,x,130,124,14,7);ctx.fill();
    ctx.fillStyle=KIND_META[k][2];if(got) {rr(ctx,x,130,Math.max(14,124*got/tot),14,7);ctx.fill()}
    txt(ctx,got+'/'+tot,x+62,158,13,'#dff6ff')});
  SCENES.forEach((sc,i)=>{
    const x=14+(i%7)*180,y=176+((i/7)|0)*158,w=172,h=146;
    panel(ctx,x,y,w,h);
    paintScene(ctx,sc,x+8,y+8,w-16,52,0,new Set(),tGlobal);
    txt(ctx,sc.name,x+10,y+76,12.5,'#073b4c','left',900);
    const got=sc.diffs.filter((d,di)=>journalSet.has(sc.id+':'+di)).length;
    const mastery=got>=9?3:got>=6?2:got>=3?1:0;
    txt(ctx,'✉ '+got+'/9  '+'★'.repeat(mastery)+'☆'.repeat(3-mastery)+' mastery',x+10,y+96,12,'#b5651d','left',800);
    sc.diffs.forEach((d,di)=>{const cx=x+18+di*16.8,cy=y+122;
      circ(ctx,cx,cy,8.5,journalSet.has(sc.id+':'+di)?KIND_META[d.kind][2]:'rgba(120,140,150,.3)');
      txt(ctx,KIND_META[d.kind][0],cx,cy+1,9,'#fff')});
  });
  btn(24,668,170,42,'← Menu',()=>{screen='menu';sfx.click()},{size:18});
  drawButtons();drawToasts();
}
function drawAwards(){
  bgGradient();
  txt(ctx,'Achievements',640,46,38,'#fff','center',900);
  txt(ctx,save.ach.length+' of '+ACHIEVEMENTS.length+' earned',640,80,17,'#ffe9a8');
  ACHIEVEMENTS.forEach((a,i)=>{
    const x=36+(i%4)*312,y=90+((i/4)|0)*74,w=296,h=66,got=save.ach.includes(a[0]);
    panel(ctx,x,y,w,h,got?'rgba(255,243,196,.97)':'rgba(235,242,245,.9)');
    circ(ctx,x+32,y+33,20,got?'#ffb703':'rgba(120,140,150,.35)');
    txt(ctx,a[3],x+32,y+35,got?17:15,'#fff');
    txt(ctx,a[1],x+64,y+22,15.5,'#073b4c','left',900);
    txt(ctx,a[2],x+64,y+45,12,'#5a7a86','left',600);
    if(got)txt(ctx,'✓',x+w-22,y+33,22,'#06a77d');
  });
  btn(24,20,130,40,'← Menu',()=>{screen='menu';sfx.click()},{size:17});
  drawButtons();drawToasts();
}
function drawCalendar(){
  bgGradient();
  const now=new Date(),year=now.getFullYear(),month=now.getMonth();
  const monthName=now.toLocaleString('en-US',{month:'long'});
  txt(ctx,'Daily Challenge Calendar',640,44,38,'#fff','center',900);
  txt(ctx,monthName+' '+year+'  ·  🔥 streak '+dailyStreak()+' day'+(dailyStreak()===1?'':'s')+
    '  ·  '+(save.dailyLog||[]).length+' daily postcards finished  ·  ✉ Journal '+journalPct()+'%',640,78,17,'#ffe9a8');
  const first=new Date(year,month,1),startDow=(first.getDay()+6)%7;
  const days=new Date(year,month+1,0).getDate(),today=now.getDate();
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach((d,i)=>txt(ctx,d,110+i*176,108,15,'#dff6ff'));
  const log=new Set(save.dailyLog||[]);
  for(let day=1;day<=days;day++){
    const idx=startDow+day-1,x=24+(idx%7)*176,y=122+((idx/7)|0)*82,w=164,h=72;
    const date=new Date(year,month,day),sc=SCENES[dailySceneIdx(date)];
    const done=log.has(dateKey(date)),isToday=day===today;
    panel(ctx,x,y,w,h,done?'rgba(167,232,216,.97)':isToday?'rgba(255,243,196,.97)':'rgba(255,251,240,.92)');
    if(isToday){ctx.strokeStyle='#e63946';ctx.lineWidth=4;rr(ctx,x,y,w,h,18);ctx.stroke()}
    txt(ctx,String(day),x+18,y+20,19,'#073b4c','left',900);
    if(done)txt(ctx,'✓ done',x+w-12,y+20,14,'#06a77d','right',900);
    else if(isToday)txt(ctx,'▶ TODAY',x+w-12,y+20,13,'#e63946','right',900);
    txt(ctx,sc.name,x+12,y+48,12.5,'#5a7a86','left',700);
    btn(x,y,w,h,'',()=>{calSel={day,scene:sc.name,done,isToday};sfx.click();
      if(isToday)startRound(dailySceneIdx(now),{mode:'daily'})},{invisible:true});
  }
  const sel=calSel||{day:today,scene:SCENES[dailySceneIdx(now)].name,done:log.has(dateKey(now)),isToday:true};
  panel(ctx,240,624,800,40,'rgba(7,59,76,.75)');
  txt(ctx,(sel.isToday?'Today':monthName+' '+sel.day)+' → '+sel.scene+(sel.done?'  ·  ✓ already finished':sel.isToday?'  ·  click today\'s cell to play (7 differences)':'  ·  seeded daily postcard'),640,645,16,'#ffffff');
  btn(24,668,170,42,'← Menu',()=>{screen='menu';sfx.click()},{size:18});
  btn(1086,668,170,42,'▶ Play today',()=>startRound(dailySceneIdx(new Date()),{mode:'daily'}),{fill:'#06a77d',col:'#fff',size:17});
  drawButtons();drawToasts();
}
function drawHelp(){
  bgGradient();panel(ctx,290,44,700,624);
  txt(ctx,'How to play Mirrorhaven',640,86,32,'#073b4c','center',900);
  const lines=[
    'Two postcards of the same sunny scene sit side by side —',
    'but the TWIN hides 9 little lies: colours swapped, things',
    'missing or extra, moved, resized, re-patterned, re-signed.',
    '',
    '👆 Click a difference on EITHER postcard. It is ringed',
    '     with a ✓ badge on BOTH, and you gain +3 seconds.',
    '✗  A wrong click breaks your combo, costs −5s and',
    '     leaves an ink blot where you guessed.',
    '🔥 Consecutive finds build a combo multiplier up to ×5.',
    '🏮 Hint (H) — the lantern glows over a broad region.',
    '🔍 Lens (L) — a 2× magnifier follows your mouse.',
    '⚡ Flicker Compare — hold F (or the pink button) and',
    '     the TWIN blinks over the ORIGINAL: differences',
    '     jump out. Limited charges per scene!',
    '⌨  Arrows/WASD move the reticle, Enter marks, Tab',
    '     swaps postcard, Esc pauses, M mutes.',
    '',
    '★ One difference each round is secretly GOLDEN:',
    '     find it for +250 points and +8 seconds.',
    'Modes: Campaign (21 postcards, stars & unlocks),',
    'Grand Tour (all 21 chained, cumulative score,',
    '     Bronze→Platinum medals), Timed Rush (75s',
    '     chains), Daily (see the Calendar), Relaxed.',
    'Every find joins your Journal (189, with % and',
    'per-kind mastery) and earns mastery stars.',
  ];
  lines.forEach((l,i)=>txt(ctx,l,370,120+i*19,17,'#274b57','left',600));
  btn(540,606,200,42,'Got it!',()=>{screen=helpFrom;sfx.click()},{fill:'#06a77d',col:'#fff',size:19});
  drawButtons();
}
function drawToasts(){
  toasts=toasts.filter(t=>t.until>tGlobal);
  toasts.forEach((t,i)=>{const y=636-i*58;panel(ctx,390,y,500,50,'rgba(255,243,196,.97)');
    txt(ctx,'🏆 '+t.title,640,y+17,17,'#7a4a00');txt(ctx,t.sub,640,y+37,14,'#8a6a2a')});
}

function drawPlay(){
  bgGradient();
  const sc=G.scene,remain=G.active.length-G.found.size;
  // top HUD (big, thumbnail-legible)
  panel(ctx,10,8,1260,80,'rgba(255,251,240,.97)');
  txt(ctx,sc.name,30,36,31,'#073b4c','left',900);
  txt(ctx,(G.mode==='campaign'?'Campaign':G.mode==='tour'?'⚑ Tour leg '+(G.chain+1)+'/'+SCENES.length+' · cumulative':G.mode==='timed'?'Timed Rush · chain '+(G.chain+1):G.mode==='daily'?'Daily Postcard':'Relaxed')+
    ' · '+G.diff+' · par '+fmt(sc.par)+(G.elapsed<=sc.par?' ('+fmt(sc.par-G.elapsed)+' to spare)':' (over par)'),30,68,15,'#5a7a86','left',700);
  const counter='Found '+G.found.size+'/'+G.active.length+'  ·  '+remain+' remain';
  ctx.fillStyle=remain<=3?'#e63946':'#073b4c';rr(ctx,404,16,472,48,24);ctx.fill();
  txt(ctx,'◎ '+counter,640,41,33,'#ffffff','center',900);
  G.active.forEach((di,i)=>{const x=640-(G.active.length-1)*18+i*36;
    circ(ctx,x,76,9.5,G.found.has(di)?'#06a77d':'rgba(7,59,76,.18)');
    if(G.found.has(di))txt(ctx,'✓',x,77,12,'#fff')});
  const urgent=G.mode!=='relaxed'&&G.timeLeft<=20;
  pill(ctx,892,16,158,46,(G.mode==='relaxed'?'⏱ ':'⏳ ')+fmt(G.mode==='relaxed'?G.elapsed:G.timeLeft),urgent?'#e63946':'#118ab2','#fff',27);
  pill(ctx,1060,16,196,46,'★ '+G.score,'#ffb703','#5a3a00',27);
  pill(ctx,892,66,364,20,'🔥 Combo '+G.streak+'  ·  ×'+mult()+' pts  ·  ✉ Journal '+journalPct()+'%'+(G.mistakes?'  ·  ✗ '+G.mistakes:''),'rgba(7,59,76,.10)','#073b4c',14.5);

  // panels with postcard frames + shake; Flicker blinks the twin over the original
  const shake=G.shake>tGlobal?Math.sin(tGlobal*70)*5:0;
  PANELS.forEach((p,side)=>{
    const paintSide=side===0&&flickerTwin()?1:side;
    ctx.save();ctx.translate(shake*(side?1:-1),0);
    ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=20;ctx.shadowOffsetY=7;
    ctx.fillStyle=side===0&&G.flickerOn?'#f15bb5':'#fffaf0';rr(ctx,p.x-8,p.y-8,p.w+16,p.h+16,14);ctx.fill();ctx.restore();
    ctx.save();ctx.translate(shake*(side?1:-1),0);
    paintScene(ctx,sc,p.x,p.y,p.w,p.h,paintSide,new Set(G.active),tGlobal);
    if(G.hintRegion&&G.hintUntil>tGlobal){const hr=G.hintRegion;
      const hx=p.x+hr.x/560*p.w,hy=p.y+hr.y/400*p.h,rx=hr.rx/560*p.w,ry=hr.ry/400*p.h;
      const pulse=1+Math.sin(tGlobal*5)*0.05;
      const g=ctx.createRadialGradient(hx,hy,10,hx,hy,rx);
      g.addColorStop(0,'rgba(255,214,64,.55)');g.addColorStop(1,'rgba(255,214,64,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(hx,hy,rx*pulse,ry*pulse,0,0,7);ctx.fill();
      ctx.strokeStyle='rgba(255,160,0,.9)';ctx.lineWidth=3;ctx.setLineDash([10,8]);
      ctx.beginPath();ctx.ellipse(hx,hy,rx*pulse,ry*pulse,0,0,7);ctx.stroke();ctx.setLineDash([]);
      txt(ctx,'🏮',hx,hy-ry*pulse-4,26,'#fff')}
    G.blots.filter(b=>b.side===side&&b.until>tGlobal).forEach(b=>{
      const bx=p.x+b.x/560*p.w,by=p.y+b.y/400*p.h,a=clamp((b.until-tGlobal)/6,0,1);
      circ(ctx,bx,by,15,'rgba(230,57,70,'+(0.35*a)+')');txt(ctx,'✗',bx,by+1,20,'rgba(230,57,70,'+a+')')});
    // found rings on BOTH panels (thick gold + white halo, big ✓ badge)
    G.found.forEach(di=>{const pos=diffPos(di,side),rr2=Math.min(54,Math.max(27,pos.r*0.80));
      ring(ctx,pos.x,pos.y,rr2,'#ffb703',7);
      checkBadge(ctx,pos.x+rr2*0.72,pos.y-rr2*0.72,17)});
    if(side===0&&G.flickerOn){
      pill(ctx,p.x+14,p.y+12,318,38,'⚡ FLICKER COMPARE — twin overlay','#d6336c','#fff',17);
    }else pill(ctx,p.x+14,p.y+12,134,34,side?'TWIN':'ORIGINAL',side?'#9b5de5':'#06a77d','#fff',17);
    if(G.reticle.on&&G.reticle.side===side){const rx=p.x+G.reticle.x/560*p.w,ry=p.y+G.reticle.y/400*p.h;
      ctx.strokeStyle='#e63946';ctx.lineWidth=3;ctx.beginPath();ctx.arc(rx,ry,20,0,7);ctx.stroke();
      line(ctx,rx-28,ry,rx-10,ry,'#e63946',3);line(ctx,rx+10,ry,rx+28,ry,'#e63946',3);
      line(ctx,rx,ry-28,rx,ry-10,'#e63946',3);line(ctx,rx,ry+10,rx,ry+28,'#e63946',3)}
    ctx.restore();
  });
  // magnifier lens
  if(G.lens){const at=panelAt(mouse.x,mouse.y);
    if(at){const p=PANELS[at.side],R=105;ctx.save();ctx.beginPath();ctx.arc(mouse.x,mouse.y,R,0,7);ctx.clip();
      ctx.fillStyle='#fff';ctx.fillRect(mouse.x-R,mouse.y-R,R*2,R*2);
      const zw=p.w*2.1,zh=p.h*2.1,zx=mouse.x-at.lx/560*zw,zy=mouse.y-at.ly/400*zh;
      paintScene(ctx,sc,zx,zy,zw,zh,at.side,new Set(G.active),tGlobal);
      G.found.forEach(di=>{const d=sc.diffs[di];ring(ctx,zx+d.x/560*zw,zy+d.y/400*zh,Math.max(24,d.r/560*zw*0.80),'#ffb703',7)});
      ctx.restore();ctx.strokeStyle='#073b4c';ctx.lineWidth=6;ctx.beginPath();ctx.arc(mouse.x,mouse.y,R,0,7);ctx.stroke();
      line(ctx,mouse.x+R*0.7,mouse.y+R*0.7,mouse.x+R*1.25,mouse.y+R*1.25,'#073b4c',13)}}

  // bottom strip: type tally + message + Flicker / hint / lens buttons
  panel(ctx,10,545,1260,167,'rgba(255,251,240,.97)');
  txt(ctx,'Still hiding:',30,572,17,'#073b4c','left',900);
  const kinds=Object.keys(KIND_META);let tx=142;
  kinds.forEach(k=>{const left=G.active.filter(di=>!G.found.has(di)&&sc.diffs[di].kind===k).length;
    const tot=G.active.filter(di=>sc.diffs[di].kind===k).length;if(!tot)return;
    const label=KIND_META[k][0]+' '+KIND_META[k][1]+' ×'+left;
    const w=label.length*7.6+16;
    pill(ctx,tx,554,w,36,label,left?KIND_META[k][2]:'rgba(120,140,150,.35)','#fff',15);tx+=w+7});
  pill(ctx,1032,554,224,36,G.goldenFound?'★ Golden found! +250':'★ Golden hiding…',
    G.goldenFound?'#ffb703':'rgba(7,59,76,.75)',G.goldenFound?'#5a3a00':'#ffe9a8',16);
  const msg=G.msgUntil>tGlobal?G.msg:'Click a difference on either postcard · hold F Flicker · H hint · L lens · Esc pause';
  txt(ctx,msg,30,622,21,'#274b57','left',800);
  ctx.fillStyle='rgba(7,59,76,.15)';rr(ctx,30,648,640,18,9);ctx.fill();
  if(G.found.size){ctx.fillStyle='#06a77d';rr(ctx,30,648,Math.max(18,640*G.found.size/G.active.length),18,9);ctx.fill()}
  txt(ctx,Math.round(100*G.found.size/G.active.length)+'% · ✉ '+journalPct()+'%',680,658,15,'#5a7a86','left',800);
  txt(ctx,'⚡ Flicker charges '+'●'.repeat(G.flickers)+'○'.repeat(Math.max(0,(G.diff==='expert'?2:G.diff==='gentle'||G.mode==='relaxed'?5:3)-G.flickers)),30,692,15,'#d6336c','left',800);
  btn(828,606,428,52,(G.flickerOn?'⚡ FLICKER ON — release to stop':'⚡ Flicker Compare ×'+G.flickers+'  (hold F)'),
    ()=>{},{fill:G.flickerOn?'#d6336c':G.flickers?'#f15bb5':'#dfe9ec',col:G.flickers||G.flickerOn?'#fff':'#073b4c',size:20,disabled:!G.flickers&&!G.flickerOn,flickerBtn:true});
  btn(828,666,136,38,'🏮 Hint ×'+G.hints,useHint,{fill:G.hints?'#ffd166':'#dfe9ec',size:17,disabled:!G.hints});
  btn(972,666,136,38,(G.lens?'🔍 Lens ON':'🔍 Lens'),()=>{G.lens=!G.lens;sfx.click()},{fill:G.lens?'#a7e8d8':'#eef7f9',size:17});
  btn(1116,666,140,38,'⏸ Pause',()=>{G.paused=true;stopFlicker();sfx.click()},{size:16});
  drawButtons();
  if(G.paused)drawPause();
  drawFx();drawToasts();
}
function drawPause(){
  ctx.fillStyle='rgba(4,40,55,.62)';ctx.fillRect(0,0,W,H);
  panel(ctx,440,180,400,384);
  txt(ctx,'Paused',640,262,38,'#073b4c','center',900);
  txt(ctx,G.scene.name+' · Found '+G.found.size+'/'+G.active.length,640,300,17,'#5a7a86');
  btn(520,330,240,48,'▶ Resume',()=>{G.paused=false;sfx.click()},{fill:'#06a77d',col:'#fff',size:19});
  btn(520,390,240,48,'↻ Restart scene',()=>{startRound(G.sceneIdx,{mode:G.mode,diff:G.diff,carryScore:G.mode==='timed'?0:G.score,chain:G.chain});sfx.click()},{size:18});
  btn(520,450,240,48,'🗺 Scene map',()=>{stopPad();screen='map';sfx.click()},{size:18});
  btn(520,506,240,40,isMuted()?'🔇 Muted (M)':'🔊 Sound (M)',toggleMute,{size:16});
  drawButtons();
}
function toggleMute(){setMuted(!isMuted());save.muted=isMuted();persist()}
function drawFx(){
  waves=waves.filter(w=>w.until>tGlobal);
  waves.forEach(w=>{const u=1-(w.until-tGlobal)/0.7;ctx.strokeStyle='rgba(255,183,3,'+(1-u)+')';ctx.lineWidth=6;
    ctx.beginPath();ctx.arc(w.x,w.y,14+u*70,0,7);ctx.stroke()});
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{circ(ctx,p.x,p.y,p.r,p.col)});
  floaters=floaters.filter(f=>f.until>tGlobal);
  floaters.forEach(f=>{const u=f.until-tGlobal;ctx.save();ctx.globalAlpha=clamp(u,0,1);
    txt(ctx,f.text,f.x,f.y-(1.3-u)*34,22,f.col,'center',900);ctx.restore()});
}
function drawResults(){
  bgGradient();const sc=G.scene;
  txt(ctx,G.won?'Postcard Complete!':'Time Up!',640,52,44,'#fff','center',900);
  // twin postcard with every difference ringed (true 560:400 aspect)
  [86,690].forEach((px0,side)=>{
    ctx.save();ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=18;ctx.fillStyle='#fffaf0';
    rr(ctx,px0-8,76,520,376,14);ctx.fill();ctx.restore();
    paintScene(ctx,sc,px0,84,504,360,side,new Set(G.active),tGlobal);
    G.active.forEach(di=>{const d=sc.diffs[di];
      const px=px0+d.x/560*504,py=84+d.y/400*360,r=Math.min(44,Math.max(22,d.r/560*504*0.80));
      ring(ctx,px,py,r,G.found.has(di)?'#06a77d':'#e63946',6);
      if(G.found.has(di))checkBadge(ctx,px+r*0.66,py-r*0.66,12)});
    pill(ctx,px0+14,96,104,26,side?'TWIN':'ORIGINAL',side?'#9b5de5':'#06a77d','#fff',13);
  });
  panel(ctx,240,466,800,158);
  circ(ctx,332,530,48,G.grade==='S'?'#ffb703':G.grade==='A'?'#06a77d':G.grade==='B'?'#118ab2':'#90a4ae');
  txt(ctx,G.grade,332,533,48,'#fff','center',900);
  stars(ctx,306,600,G.stars,13);
  const acc=G.clicks?Math.round(100*G.found.size/G.clicks):100;
  txt(ctx,'Score '+G.score+(G.timeBonus?'  (incl. +'+G.timeBonus+' time bonus)':'')+'   ·   Time '+fmt(G.elapsed)+' / par '+fmt(sc.par),690,500,20,'#073b4c','center',900);
  txt(ctx,'Found '+G.found.size+'/'+G.active.length+'  ·  Accuracy '+acc+'%  ·  Best combo '+G.bestStreak+'  ·  Mistakes '+G.mistakes+'  ·  Hints '+G.hintsUsed,690,536,16,'#274b57');
  txt(ctx,(G.goldenFound?'★ Golden found (+250)  ·  ':'')+(G.newJournal?'✉ +'+G.newJournal+' journal '+journalPct()+'%  ·  ':'')+
    '🏆 '+save.ach.length+'/'+ACHIEVEMENTS.length+'  ·  '+
    (G.won?(G.elapsed<=sc.par?'Under par — sharp eyes!':'Finished! Beat par '+fmt(sc.par)+' for an S.'):'Red rings were still hiding.'),690,566,15,'#7b2d8b');
  if(G.mode==='tour')txt(ctx,G.tourDone>=SCENES.length?
    '🏅 GRAND TOUR COMPLETE — '+G.tourMedal+' medal!  Cumulative '+G.score:
    '⚑ Grand Tour leg '+G.tourDone+'/'+SCENES.length+' done  ·  cumulative '+G.score+'  ·  medal pace: '+medalFor(G.score,G.tourDone),690,596,16,'#d6336c','center',900);
  else if(G.mode==='daily')txt(ctx,'▤ Daily done — streak '+dailyStreak()+' day'+(dailyStreak()===1?'':'s')+'  ·  '+(save.dailyLog||[]).length+' daily postcards finished',690,596,15,'#118ab2','center',800);
  const isLast=G.sceneIdx>=SCENES.length-1;
  if(G.mode==='tour'&&G.won&&!isLast)btn(300,644,250,50,'⚑ Next tour leg '+(G.chain+2)+'/'+SCENES.length,()=>startRound(G.sceneIdx+1,{mode:'tour',diff:G.diff,carryScore:G.score,chain:G.chain+1}),{fill:'#d6336c',col:'#fff',size:19});
  else if(G.mode==='tour'&&!G.won)btn(300,644,250,50,'↻ Retry tour leg',()=>startRound(G.sceneIdx,{mode:'tour',diff:G.diff,carryScore:G.scoreAtStart,chain:G.chain}),{fill:'#d6336c',col:'#fff',size:19});
  else if(G.mode==='tour')btn(300,644,250,50,'🏅 Tour complete!',()=>{screen='map'},{fill:'#ffb703',col:'#5a3a00',size:19});
  else if(G.mode==='timed')btn(300,644,250,50,'▶ Next scene (chain)',()=>startRound((G.sceneIdx+1)%SCENES.length,{mode:'timed',carryScore:G.score,chain:G.chain+1}),{fill:'#06a77d',col:'#fff',size:19});
  else if(!isLast)btn(300,644,250,50,'▶ Next postcard',()=>startRound(G.sceneIdx+1,{mode:G.mode,diff:G.diff}),{fill:'#06a77d',col:'#fff',size:19});
  else btn(300,644,250,50,'🗺 Scene map',()=>{screen='map'},{fill:'#06a77d',col:'#fff',size:19});
  btn(570,644,200,50,'↻ Replay',()=>startRound(G.sceneIdx,{mode:G.mode,diff:G.diff}),{size:18});
  btn(790,644,200,50,'🗺 Map',()=>{screen='map';sfx.click()},{size:18});
  btn(1010,644,170,50,'Menu',()=>{screen='menu';sfx.click()},{size:18});
  drawButtons();drawFx();drawToasts();
}

// ---------- input ----------
function toGame(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
canvas.addEventListener('pointermove',e=>{mouse=toGame(e)});
canvas.addEventListener('pointerdown',e=>{
  unlock();mouse=toGame(e);
  for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];
    if(!b.disabled&&mouse.x>=b.x&&mouse.x<=b.x+b.w&&mouse.y>=b.y&&mouse.y<=b.y+b.h){
      if(b.flickerBtn)startFlicker();else b.fn();return}}
  if(screen==='play'&&G&&!G.paused){const at=panelAt(mouse.x,mouse.y);if(at)guess(at.side,at.lx,at.ly)}
});
addEventListener('pointerup',()=>stopFlicker());
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='f')stopFlicker()});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='m'){toggleMute();return}
  if(screen==='play'&&G){
    if(k==='escape'){G.paused=!G.paused;if(G.paused)stopFlicker();return}
    if(G.paused)return;
    const r=G.reticle,step=e.shiftKey?8:22;
    if(k==='arrowleft'||k==='a'){r.x=clamp(r.x-step,10,550);r.on=true;e.preventDefault()}
    else if(k==='arrowright'||k==='d'){r.x=clamp(r.x+step,10,550);r.on=true;e.preventDefault()}
    else if(k==='arrowup'||k==='w'){r.y=clamp(r.y-step,10,390);r.on=true;e.preventDefault()}
    else if(k==='arrowdown'||k==='s'){r.y=clamp(r.y+step,10,390);r.on=true;e.preventDefault()}
    else if(k==='tab'){r.side=1-r.side;r.on=true;e.preventDefault()}
    else if(k==='enter'||k===' '){r.on=true;guess(r.side,r.x,r.y);e.preventDefault()}
    else if(k==='h')useHint();
    else if(k==='l')G.lens=!G.lens;
    else if(k==='f'&&!e.repeat)startFlicker();
  }else if(k==='escape'&&screen!=='menu')screen='menu';
});

// ---------- main loop ----------
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(0.05,(ts-lastTs)/1000||0);lastTs=ts;
  if(!SHOT)tGlobal+=dt; else tGlobal=2.3;
  buttons=[];
  if(screen==='play'&&G&&!G.over&&!G.paused&&!SHOT){
    G.elapsed+=dt;
    if(G.flickerOn&&tGlobal-G.flickerStart>5)stopFlicker();
    if(G.mode!=='relaxed'){G.timeLeft-=dt;
      const sec=Math.ceil(G.timeLeft);
      if(sec<=10&&sec>0&&sec!==G.lastTick){G.lastTick=sec;sfx.tick()}
      if(G.timeLeft<=0){G.timeLeft=0;finishRound(false)}}
  }
  particles.forEach(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.confetti?60:260)*dt});
  if(screen==='menu')drawMenu();
  else if(screen==='map')drawMap();
  else if(screen==='journal')drawJournal();
  else if(screen==='calendar')drawCalendar();
  else if(screen==='awards')drawAwards();
  else if(screen==='help')drawHelp();
  else if(screen==='play')drawPlay();
  else if(screen==='results')drawResults();
  if(SHOT)window.__shotReady=true;
}

// ---------- screenshot staging (real state, frozen clock) ----------
function stageShot(name){
  if(name==='cover'){ // Rainbow Market mid-game, Flicker Compare ON (twin blinking over original), 6 ringed on both
    save.mode='campaign';save.diff='classic';
    startRound(17);G.goldenDi=0;G.goldenFound=true;save.golden=2;
    G.found=new Set([0,1,2,3,5,8]);G.score=2140;G.streak=6;G.bestStreak=6;
    G.timeLeft=158;G.elapsed=104;G.mistakes=1;G.clicks=7;
    G.flickers=2;G.flickerUsed=1;G.flickerOn=true;G.flickerStart=1.9; // frozen clock 2.3 -> twin phase
    G.msg='⚡ Flicker Compare ON — ★ Golden found!  ·  3 remain';G.msgUntil=1e9;
    SCENES.forEach((sc,i)=>{if(i<11)sc.diffs.forEach((d,di)=>journalSet.add(sc.id+':'+di))});
  }else if(name==='map'){
    save.unlocked=21;save.mode='tour';
    SCENES.forEach((sc,i)=>{save.stars[sc.id]=[3,3,2,3,2,3,1,2,2,1,0,2,3,2,1,3,2,3,2,1,0][i];
      if(i<18)save.best[sc.id]=900+i*137;
      const got=[9,9,9,9,9,9,9,9,6,3,0,9,6,3,9,9,6,9,6,3,0][i];
      sc.diffs.forEach((d,di)=>{if(di<got)journalSet.add(sc.id+':'+di)})});
    screen='map';
  }else if(name==='lagoon'){ // Balloon Festival (new), Grand Tour leg 19/21, lens + hint lantern + ink blot
    save.mode='tour';save.diff='classic';
    startRound(18,{mode:'tour',carryScore:51200,chain:18});
    G.goldenDi=1;G.goldenFound=false;
    G.found=new Set([0,2,4]);G.score=51980;G.streak=3;G.timeLeft=171;G.elapsed=84;G.mistakes=1;G.clicks=4;
    G.blots=[{side:0,x:150,y:330,until:1e9}];
    G.hintRegion={x:440,y:300,rx:150,ry:105,di:8};G.hintUntil=1e9;G.hints=2;G.hintsUsed=1;
    G.msg='⚑ Leg 19/21 — lens on, hint glows, ★ Golden hiding…';G.msgUntil=1e9;
    SCENES.forEach((sc,i)=>{if(i<15)sc.diffs.forEach((d,di)=>journalSet.add(sc.id+':'+di))});
    mouse={x:1010,y:300};G.lens=true;
  }else if(name==='results'){ // Aurora Night Market: Grand Tour complete 21/21, Gold medal, S grade
    save.mode='tour';save.diff='classic';
    startRound(20,{mode:'tour',carryScore:59800,chain:20});
    G.goldenDi=0;G.goldenFound=true;save.golden=5;
    G.found=new Set(G.active);G.score=63480;G.timeBonus=460;G.elapsed=132;G.bestStreak=9;
    G.tourDone=21;G.tourMedal=medalFor(G.score,21);save.bestTour=G.score;save.tourMedal=G.tourMedal;
    SCENES.forEach((sc,i)=>{if(i<18||i===20)sc.diffs.forEach((d,di)=>journalSet.add(sc.id+':'+di))});
    save.ach=ACHIEVEMENTS.slice(0,26).map(a=>a[0]);
    G.clicks=9;G.newJournal=5;G.grade='S';G.stars=3;G.won=true;G.over=true;screen='results';
    save.stars.nightmarket=3;
  }else if(name==='journal'){
    SCENES.forEach((sc,i)=>sc.diffs.forEach((d,di)=>{if(i<12||di<4)journalSet.add(sc.id+':'+di)}));
    screen='journal';
  }else if(name==='calendar'){
    const now=new Date();save.dailyLog=[];
    for(let k=1;k<=4;k++){const d=new Date(now);d.setDate(d.getDate()-k);save.dailyLog.push(dateKey(d))}
    SCENES.forEach((sc,i)=>{if(i<11)sc.diffs.forEach((d,di)=>journalSet.add(sc.id+':'+di))});
    screen='calendar';
  }
}
if(SHOT)stageShot(SHOT);

// ---------- test handle ----------
window.__game={
  get screen(){return screen},get sceneId(){return G?G.scene.id:null},
  get foundCount(){return G?G.found.size:0},get totalDiffs(){return G?G.active.length:0},
  get score(){return G?G.score:0},get mistakes(){return G?G.mistakes:0},
  get streak(){return G?G.streak:0},get hints(){return G?G.hints:0},get flickers(){return G?G.flickers:0},get flickerOn(){return G?!!G.flickerOn:false},get flickerTwin(){return !!flickerTwin()},
  get hintRegion(){return G?G.hintRegion:null},get inkBlots(){return G?G.blots.length:0},
  get journalCount(){return journalSet.size},get buttons(){return buttons},
  get achievementsTotal(){return ACHIEVEMENTS.length},
  get totalDiffsAll(){return TOTAL_DIFFS},
  get goldenFound(){return G?!!G.goldenFound:false},
  get goldenDi(){return G?G.goldenDi:-1},
  get saveGolden(){return save.golden||0},
  get mode(){return G?G.mode:save.mode},
  get tourLeg(){return G&&G.mode==='tour'?G.chain+1:0},
  get tourDone(){return G?G.tourDone||0:0},
  get tourMedal(){return G?G.tourMedal||'':''},
  get journalPct(){return journalPct()},
  get dailyLogCount(){return (save.dailyLog||[]).length},
  get dailyStreakNow(){return dailyStreak()},
  get bestTour(){return save.bestTour||0},
  scenes:SCENES.map(s=>({id:s.id,name:s.name,diffs:s.diffs.length})),
  diffScreenPos(side){const di=G.active.find(d=>!G.found.has(d));return diffPos(di,side||0)},
  wrongPos(){for(let x=30;x<540;x+=24)for(let y=30;y<380;y+=24){
    if(G.active.every(di=>Math.hypot(x-G.scene.diffs[di].x,y-G.scene.diffs[di].y)>G.scene.diffs[di].r+26)){
      const p=PANELS[0];return{x:p.x+x/560*p.w,y:p.y+y/400*p.h}}}return{x:100,y:150}},
  completeScene(){[...G.active].forEach(di=>{if(!G.found.has(di)){const d=G.scene.diffs[di];guess(0,d.x,d.y)}})},
  startScene(id){const i=SCENES.findIndex(s=>s.id===id);if(i>=0)startRound(i)},
  startTour(){save.mode='tour';startRound(0,{mode:'tour',carryScore:0,chain:0})},
  openCalendar(){screen='calendar'},
  openAwards(){screen='awards'},openHelp(){helpFrom='menu';screen='help'},
  openJournal(){screen='journal'},
  openMap(){screen='map'},
  mastery(kind){let tot=0,got=0;SCENES.forEach(sc=>sc.diffs.forEach((d,di)=>{if(d.kind===kind){tot++;if(journalSet.has(sc.id+':'+di))got++}}));return{got,total:tot}},
};
requestAnimationFrame(frame);
