/* NIGHTSHIFT // Home Athletic Protocol — offline workout tracker.
   12-week home athletic plan: 30 minutes a day, no equipment, built up from zero.
   All data stays in this browser under localStorage "nightshift.home.v1". The gym plan was replaced by the home plan,
   so this plan starts on a fresh key. New fields stay additive. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const KEY='nightshift.home.v1';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const pd=s=>new Date(s+'T00:00:00');
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const wd=s=>(pd(s).getDay()+6)%7;
const mondayOf=s=>addDays(s,-wd(s));
const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':':'')+pad(m)+':'+pad(s%60)};
const secTxt=s=>{s=Math.round(s);return s>=60&&s%60===0?`${s/60} MIN`:`${s} SEC`};
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const DN=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const shortDate=s=>pd(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).toUpperCase();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- FORM GUIDES ---------- */
const yt=(q,form=true)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(form?q+' proper form':q).replace(/%20/g,'+');
const ICON={
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>',
  flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="flame" d="M12 1.5c.6 3.6 4.2 5.6 5.4 9.2 1.3 4-1.2 9.8-5.4 11.8-4.2-2-6.7-6.4-5.7-10.2.5-2 1.8-3 2.4-4.8 1.3 1.2 1.8 2.6 1.9 4 1.3-2.6 1.9-6.3 1.4-10z"/></svg>',
  shield:(full)=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="shield"><path d="M12 1.8 20.5 5v6.4c0 5.3-3.6 9.3-8.5 10.9-4.9-1.6-8.5-5.6-8.5-10.9V5z"/>${full?'<path class="fill" d="M12 4.2 18.3 6.6v4.8c0 4-2.6 7.1-6.3 8.5-3.7-1.4-6.3-4.5-6.3-8.5V6.6z"/>':''}</svg>`
};
const watch=(q,label='WATCH FORM',form=true,cls='')=>`<a class="watch ${cls}" href="${yt(q,form)}" target="_blank" rel="noopener noreferrer">${ICON.play}<span>${label}</span><span class="sr-only"> (opens YouTube search in a new tab)</span></a>`;

/* ---------- PLAN DATA — 12-week home athletic plan ---------- */
// t: bw bodyweight reps | hold timed hold (seconds) | run running / intervals | mob mobility stretch | walk easy walk
const EX={
 jumpstick:{n:'Jump-and-Stick Landings',t:'bw',q:'jump and stick landing exercise'},
 squat:{n:'Squats',t:'bw',q:'bodyweight squat'},
 rlunge:{n:'Reverse Lunges',t:'bw',q:'reverse lunge'},
 glute:{n:'Glute Bridges',t:'bw',q:'glute bridge'},
 calf:{n:'Calf Raises',t:'bw',q:'calf raise'},
 ipush:{n:'Incline Push-ups (hands on bed or table)',t:'bw',q:'incline push up on bed or table'},
 bprow:{n:'Backpack Rows',t:'bw',q:'backpack row exercise'},
 ytw:{n:'Lying Y-T-W Raises',t:'bw',q:'lying y t w raises'},
 plank:{n:'Plank',t:'hold',q:'plank'},
 deadbug:{n:'Dead Bugs',t:'bw',q:'dead bug'},
 pogo:{n:'Low Pogo Hops',t:'bw',q:'pogo hops'},
 skip:{n:'Skips',t:'hold',q:'skipping drill'},
 squatcalf:{n:'Squat to Fast Calf Raise',t:'bw',q:'squat to calf raise'},
 bear:{n:'Bear Crawl',t:'hold',q:'bear crawl'},
 inch:{n:'Inchworms',t:'bw',q:'inchworm exercise'},
 squatjump:{n:'Squat Jumps',t:'bw',q:'squat jump'},
 broad:{n:'Broad Jumps',t:'bw',q:'broad jump'},
 split:{n:'Split Squats',t:'bw',q:'split squat'},
 slglute:{n:'One-Leg Glute Bridges',t:'bw',q:'single leg glute bridge'},
 sldl:{n:'One-Leg Deadlifts',t:'bw',q:'single leg deadlift'},
 pushup:{n:'Push-ups',t:'bw',q:'push up'},
 pike:{n:'Pike Push-ups',t:'bw',q:'pike push up'},
 bprowh:{n:'Heavier Backpack Rows',t:'bw',q:'backpack row weighted'},
 sideplank:{n:'Side Plank',t:'hold',q:'side plank'},
 climber:{n:'Mountain Climbers',t:'hold',q:'mountain climbers'},
 jlunge:{n:'Jumping Lunges',t:'bw',q:'jumping lunge'},
 thrust:{n:'Squat Thrusts (burpees without the push-up or jump)',t:'bw',q:'squat thrust'},
 highknee:{n:'High Knees',t:'hold',q:'high knees'},
 tuck:{n:'Tuck Jumps',t:'bw',q:'tuck jump'},
 skater:{n:'Side-to-Side Skater Jumps',t:'bw',q:'skater jumps'},
 rfess:{n:'Rear-Foot-Raised Split Squats (foot on chair)',t:'bw',q:'rear foot elevated split squat'},
 legcurl:{n:'Sliding Leg Curls (socks on smooth floor)',t:'bw',q:'sliding leg curl'},
 epush:{n:'Explosive Push-ups',t:'bw',q:'explosive push up'},
 hollow:{n:'Hollow Hold',t:'hold',q:'hollow body hold'},
 taps:{n:'Plank Shoulder Taps',t:'bw',q:'plank shoulder taps'},
 burpee:{n:'Burpees',t:'bw',q:'burpee'},
 onehop:{n:'One-Leg Hops',t:'bw',q:'single leg hop'},
 jogwalk:{n:'Jog / Walk Intervals',t:'run',q:'jog walk intervals'},
 jog:{n:'Easy Jog',t:'run',q:'easy jogging'},
 fastfinish:{n:'Faster Finish',t:'run',q:'faster finish run'},
 fastjog:{n:'Fast Jog Intervals',t:'run',q:'fast jog intervals'},
 walk:{n:'Easy Walk',t:'walk',q:'brisk walking'},
 fsquat:{n:'Deep Squat',t:'mob',q:'deep squat stretch'},
 couch:{n:'Couch Stretch (front of hip)',t:'mob',q:'couch stretch'},
 fold:{n:'Seated Forward Fold',t:'mob',q:'seated forward fold stretch'},
 pigeon:{n:'Pigeon Pose',t:'mob',q:'pigeon pose stretch'},
 sidelunge:{n:'Side Lunge Stretch',t:'mob',q:'side lunge stretch'},
 downdog:{n:'Downward Dog',t:'mob',q:'downward dog stretch'},
 trotation:{n:'Upper-Back Rotations',t:'mob',q:'upper back rotation stretch'}
};
const X=(id,sets,lo,hi,rest,per=null,disp=null,note=null)=>({id,sets,lo,hi,rest,per,disp,note});
const W={
 /* PHASE 1 — BUILD THE BASE (weeks 1–4) */
 LJ1:{name:'LEGS AND JUMPS',sub:'PHASE 1 · BASE',ex:[X('jumpstick',3,5,5,60),X('squat',3,12,12,60),X('rlunge',3,8,8,60,'leg'),X('glute',3,12,12,60),X('calf',3,15,15,60)]},
 UC1:{name:'UPPER BODY AND CORE',sub:'PHASE 1 · BASE',ex:[X('ipush',3,8,8,60),X('bprow',3,12,12,60),X('ytw',2,8,8,60),X('plank',3,20,20,60),X('deadbug',3,8,8,60,'side')]},
 ER1A:{name:'EASY RUN',sub:'PHASE 1 · WEEKS 1–2',ex:[X('jogwalk',7,60,60,120,null,'7 ROUNDS · JOG 1 MIN / WALK 2 MIN','KEEP IT EASY — YOU SHOULD BE ABLE TO TALK.')]},
 ER1B:{name:'EASY RUN',sub:'PHASE 1 · WEEKS 3–4',ex:[X('jogwalk',7,120,120,60,null,'7 ROUNDS · JOG 2 MIN / WALK 1 MIN','KEEP IT EASY — YOU SHOULD BE ABLE TO TALK.')]},
 FP1:{name:'FULL-BODY POWER',sub:'PHASE 1 · BASE',ex:[X('pogo',3,15,15,60),X('skip',3,20,20,60),X('squatcalf',3,8,8,60),X('bear',3,20,20,60),X('inch',3,5,5,60)]},
 SP1:{name:'SPEED',sub:'PHASE 1 · FROM WEEK 3',ex:[X('fastjog',6,10,10,50,null,'6 ROUNDS · 10 SEC FAST JOG (~70%) / 50 SEC WALK','ABOUT 70% EFFORT. WALK FOR THE REST OF THE 20 MINUTES.')]},
 WALK:{name:'EASY WALK',sub:'PHASE 1 · WEEKS 1–2',ex:[X('walk',1,1200,1200,0,null,'20 MIN EASY WALK','IN WEEKS 1–2, SATURDAY IS JUST A WALK.')]},
 /* PHASE 2 — GET STRONGER (weeks 5–8) */
 LJ2:{name:'LEGS AND JUMPS',sub:'PHASE 2 · STRONGER',ex:[X('squatjump',4,6,6,75),X('broad',3,4,4,75),X('split',3,10,10,75,'leg'),X('slglute',3,8,8,75,'side'),X('sldl',3,8,8,75,'side')]},
 UC2:{name:'UPPER BODY AND CORE',sub:'PHASE 2 · STRONGER',ex:[X('pushup',3,8,12,75),X('pike',3,6,6,75),X('bprowh',3,12,12,75),X('sideplank',3,25,25,75,'side'),X('climber',3,20,20,75)]},
 ER2:{name:'EASY RUN',sub:'PHASE 2 · STRONGER',ex:[X('jog',1,1200,1200,0,null,'20 MIN CONTINUOUS EASY JOG','YOU SHOULD BE ABLE TO TALK THE WHOLE WAY.')]},
 FP2:{name:'FULL-BODY POWER',sub:'PHASE 2 · STRONGER',ex:[X('pogo',3,20,20,75),X('jlunge',3,5,5,75,'leg'),X('thrust',3,8,8,75),X('highknee',3,20,20,75),X('bear',3,30,30,75)]},
 SP2:{name:'SPEED',sub:'PHASE 2 · STRONGER',ex:[X('fastjog',8,15,15,60,null,'8 ROUNDS · 15 SEC AT 80% / 60–75 SEC WALK','80% EFFORT. WALK 60–75 SEC BETWEEN ROUNDS.')]},
 /* PHASE 3 — GET EXPLOSIVE (weeks 9–12) */
 LJ3:{name:'LEGS AND JUMPS',sub:'PHASE 3 · EXPLOSIVE',ex:[X('tuck',3,5,5,90),X('broad',4,4,4,90),X('skater',3,8,8,90,'side'),X('rfess',3,8,8,90,'leg'),X('legcurl',3,8,8,90)]},
 UC3:{name:'UPPER BODY AND CORE',sub:'PHASE 3 · EXPLOSIVE',ex:[X('epush',4,5,5,90),X('pike',3,8,8,90),X('bprow',3,12,12,90),X('hollow',3,25,25,90),X('taps',3,20,20,90)]},
 ER3:{name:'EASY RUN',sub:'PHASE 3 · EXPLOSIVE',ex:[X('jog',1,900,900,30,null,'15 MIN EASY JOG'),X('fastfinish',1,300,300,0,null,'5 MIN FASTER FINISH','THE LAST 5 MINUTES OF THE 20 — A BIT FASTER.')]},
 FP3:{name:'FULL-BODY POWER',sub:'PHASE 3 · EXPLOSIVE',ex:[X('burpee',4,8,8,90),X('jlunge',3,6,6,90,'leg'),X('onehop',3,6,6,90,'leg'),X('squatjump',3,6,6,90)]},
 SP3:{name:'SPEED',sub:'PHASE 3 · EXPLOSIVE',ex:[X('fastjog',8,20,20,90,null,'8 ROUNDS · 20 SEC AT 90% / 90 SEC WALK','90% EFFORT. WALK 90 SEC BETWEEN ROUNDS.')]},
 /* ALL 12 WEEKS — FLEXIBILITY DAY */
 FX:{name:'FLEXIBILITY',sub:'ALL 12 WEEKS',ex:[X('fsquat',2,45,45,15),X('couch',2,45,45,15,'side'),X('fold',2,45,45,15),X('pigeon',2,45,45,15,'side'),X('sidelunge',2,45,45,15,'side'),X('downdog',2,45,45,15),X('trotation',2,45,45,15,'side')]}
};
const SHORT={LJ1:'LJ',UC1:'UC',ER1A:'ER',ER1B:'ER',FP1:'FP',SP1:'SP',WALK:'WK',LJ2:'LJ',UC2:'UC',ER2:'ER',FP2:'FP',SP2:'SP',LJ3:'LJ',UC3:'UC',ER3:'ER',FP3:'FP',SP3:'SP',FX:'FX'};
const weekKeys=w=>w<=2?['LJ1','UC1','ER1A','FP1','FX','WALK']:w<=4?['LJ1','UC1','ER1B','FP1','FX','SP1']:w<=8?['LJ2','UC2','ER2','FP2','FX','SP2']:['LJ3','UC3','ER3','FP3','FX','SP3'];
const wkSchedule=[['MON','Legs and jumps'],['TUE','Upper body and core'],['WED','Easy run'],['THU','Full-body power'],['FRI','Flexibility'],['SAT','Speed'],['SUN','Rest or easy walk']];
const GOAL=[
 ['30 MINUTES A DAY','Every session is 5 min warm-up, 20 min main work, 5 min cool-down. No equipment.'],
 ['THREE 4-WEEK PHASES','Build the base, get stronger, then get explosive.'],
 ['BUILT UP FROM ZERO','Weeks 1–2 use 2 sets only. Weeks 4 and 8 take one set off everything.']
];
const WARM=[
 {n:'Marching or Light Jogging',d:'1 minute',q:'marching in place light jogging warm up'},
 {n:'Arm Circles',d:'10 each direction',q:'arm circles warm up'},
 {n:'Hip Circles',d:'10 each direction',q:'hip circles warm up'},
 {n:'Leg Swings',d:'10 each leg',q:'leg swings warm up'},
 {n:'Slow Squats',d:'10 reps',q:'slow bodyweight squat warm up'},
 {n:'Inchworms',d:'5 reps',q:'inchworm warm up'},
 {n:'Small Ankle Hops',d:'20 reps',q:'small ankle hops warm up'}
];
const WARM_Q='5 minute home workout warm up no equipment';
const COOL=[
 {n:'Hip Flexors',d:'30–45 sec per side',q:'hip flexor stretch'},
 {n:'Hamstrings',d:'30–45 sec per side',q:'hamstring stretch'},
 {n:'Calves',d:'30–45 sec per side',q:'calf stretch'},
 {n:'Chest',d:'30–45 sec per side',q:'chest stretch'},
 {n:"Child's Pose",d:'30–45 sec',q:"child's pose stretch"}
];
const COOL_Q='5 minute full body cool down after workout';
const TECH={
 base:['BASE PHASE','how to build an aerobic base beginner bodyweight'],
 addreps:['ADD 2 REPS','how to progress bodyweight exercises add reps'],
 deload:['DELOAD WEEK','deload week what to do recovery'],
 quality:['POWER QUALITY','plyometric training quality over quantity'],
 land:['LAND QUIETLY','how to land softly jumping knees over toes'],
 mobility:['MOBILITY','full body mobility routine stretches'],
 safety:['SAFETY','exercise safety sharp pain stop warning signs']
};
const PHASES=[
 {k:1,from:1,to:4,n:'BUILD THE BASE',full:'Build the base',w:'WEEKS 1–4',tag:'REST 60S',
  rules:['Every session: 5 min warm-up, 20 min main work, 5 min cool-down.','Rest 60 seconds between sets. Do jumps first, while you are fresh.','Weeks 1–2: only 2 sets of each exercise, and just walk on Saturday.','Week 4: take one set off everything so your body can recover.'],tech:['base','deload']},
 {k:2,from:5,to:8,n:'GET STRONGER',full:'Get stronger',w:'WEEKS 5–8',tag:'REST 60–75S',
  rules:['Rest 60–75 seconds between sets.','When all reps feel easy with good form, add 2 reps.','Week 8: take one set off everything so your body can recover.'],tech:['addreps','deload']},
 {k:3,from:9,to:12,n:'GET EXPLOSIVE',full:'Get explosive',w:'WEEKS 9–12',tag:'REST 60–90S',
  rules:['Rest 60–90 seconds between sets.','Every jump fast and high — stop the set when you slow down.','Run speed days outside on flat ground if you can.'],tech:['quality','land']}
];
const HABITS=[
 {k:'protein',n:'Protein at every meal',d:'Eggs, shiro, misir, kik, chickpeas, meat, milk or ayib'},
 {k:'veg',n:'Vegetables',d:'Add vegetables to your meals'},
 {k:'bread',n:'Injera & bread moderate',d:'Keep portions moderate'},
 {k:'cut',n:'Cut sugary drinks & fried snacks',d:'Cut back on both'},
 {k:'water',n:'Water through the day',d:'Drink water as you go'},
 {k:'sleep',n:'Sleep 7–9 hours',d:'Recovery is part of the plan'}
];
const TESTS=[['broad','Broad jump (cm)'],['push','Push-ups in a row'],['plank','Plank (seconds)'],['dist','Distance covered in 10 min'],['toe','Toe touch (gap in cm)']];
const TEST_WEEKS=[1,4,8,12];
const TYPE={bw:'BODYWEIGHT',hold:'TIMED HOLD',run:'RUN',mob:'MOBILITY',walk:'WALK'};
const TIME_LABEL={hold:'HOLD',run:'RUN',mob:'STRETCH',walk:'WALK'};
const TIME_ACTIVE={hold:'HOLDING',run:'RUNNING',mob:'HOLDING',walk:'WALKING'};

/* ---------- PLAN RULES ---------- */
const setCount=(w,base)=>w<=2?Math.min(base,2):(w===4||w===8)?Math.max(1,base-1):base;
const listFor=(key,w)=>W[key].ex.map(x=>{const t=EX[x.id].t,s=(t==='run'||t==='walk')?x.sets:setCount(w,x.sets);return s===x.sets?x:Object.assign({},x,{sets:s})});
const weekNum=(start,s)=>Math.floor(dayDiff(mondayOf(start),s)/7)+1;
const weekOf=s=>weekNum(S.start,s);
const phaseOfWeek=w=>PHASES.find(p=>w>=p.from&&w<=p.to)||null;
const PH=k=>PHASES.find(p=>p.k===k)||null;
const weekRule=w=>w<=2?'WEEKS 1–2 · 2 SETS ONLY · SATURDAY WALK':(w===4||w===8)?'DELOAD WEEK · ONE SET OFF EVERYTHING':'';

/* ---------- STATE ---------- */
const TABS=['today','cal','plan','progress','fuel','system'];
const def=()=>({start:today(),bwStart:null,onboarded:false,logs:[],bw:[],daily:{},tests:{},draft:null,tab:'today',chartEx:null,calMode:'month',calM:null,calW:null,calSel:null});
function clean(d,existing){
  const o=Object.assign(def(),d&&typeof d==='object'?d:{});
  delete o.split;delete o.days3;delete o.weeks;
  if(!DATE_RE.test(o.start))o.start=today();
  o.bwStart=+o.bwStart>0?+o.bwStart:null;
  o.logs=(Array.isArray(o.logs)?o.logs:[]).filter(l=>l&&W[l.key]&&DATE_RE.test(l.date)&&l.sets&&typeof l.sets==='object').map(l=>({
    date:l.date,key:l.key,dur:+l.dur||0,
    sets:Object.fromEntries(Object.entries(l.sets).filter(([id,a])=>EX[id]&&Array.isArray(a)).map(([id,a])=>[id,a.map(s=>({r:+s.r||0})).filter(s=>s.r>0)]).filter(([,a])=>a.length))
  }));
  o.bw=(Array.isArray(o.bw)?o.bw:[]).filter(x=>x&&DATE_RE.test(x.date)&&+x.kg>0).map(x=>({date:x.date,kg:+x.kg}));
  const dl={};if(o.daily&&typeof o.daily==='object')Object.entries(o.daily).forEach(([k,v])=>{if(DATE_RE.test(k)&&v&&typeof v==='object'){const h={};HABITS.forEach(x=>{h[x.k]=!!(v.habits&&v.habits[x.k])});dl[k]={habits:h}}});o.daily=dl;
  const ts={};if(o.tests&&typeof o.tests==='object')Object.entries(o.tests).forEach(([k,v])=>{if(TEST_WEEKS.includes(+k)&&v&&typeof v==='object'){const row={};TESTS.forEach(([key])=>{const n=+v[key];if(v[key]!==null&&v[key]!==''&&isFinite(n)&&n>=0)row[key]=n});if(Object.keys(row).length)ts[+k]=row}});o.tests=ts;
  if(o.draft&&!(W[o.draft.key]&&o.draft.sets&&typeof o.draft.sets==='object'))o.draft=null;
  if(o.draft){
    const dr=o.draft;dr.date=DATE_RE.test(dr.date)?dr.date:today();
    const l=listFor(dr.key,weekNum(o.start,dr.date));
    const ns={};l.forEach(x=>{const cur=Array.isArray(dr.sets[x.id])?dr.sets[x.id]:[];ns[x.id]=Array.from({length:x.sets},(_,i)=>{const s=cur[i];return {r:s&&s.r!=null?String(s.r):'',done:!!(s&&s.done)}})});
    dr.sets=ns;
    dr.warm=Array.isArray(dr.warm)&&dr.warm.length===WARM.length?dr.warm.map(Boolean):WARM.map(()=>false);
    dr.cool=Array.isArray(dr.cool)&&dr.cool.length===COOL.length?dr.cool.map(Boolean):COOL.map(()=>false);
    dr.t0=+dr.t0||Date.now();dr.paused=!!dr.paused;dr.pauseT0=+dr.pauseT0||Date.now();dr.pausedMs=+dr.pausedMs||0;
    dr.cx=Number.isInteger(dr.cx)&&dr.cx>=-1&&dr.cx<=l.length?dr.cx:-1;
    dr.ph=+dr.ph||0;delete dr.ramp;
    dr.rest=dr.rest&&+dr.rest.end>0&&+dr.rest.total>0?{end:+dr.rest.end,total:+dr.rest.total,kind:String(dr.rest.kind||'set'),left:+dr.rest.left||0}:null;
    dr.hold=dr.hold&&EX[dr.hold.id]&&+dr.hold.t0>0?{id:dr.hold.id,i:+dr.hold.i||0,t0:+dr.hold.t0}:null;
  }
  if(!TABS.includes(o.tab))o.tab='today';
  if(typeof o.onboarded!=='boolean')o.onboarded=!!existing;
  return o;
}
let S=(()=>{try{const raw=localStorage.getItem(KEY);return clean(raw?JSON.parse(raw):null,!!raw)}catch(e){return def()}})();
let SCH=null;
const save=()=>{SCH=null;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- SCHEDULE ENGINE ---------- */
function genWeek(start,w){
  const m0=addDays(mondayOf(start),(w-1)*7);
  return weekKeys(w).map((key,i)=>({date:addDays(m0,i),key,w})).filter(s=>s.date>=start);
}
function sched(){
  const t=today();
  if(SCH&&SCH.t===t)return SCH;
  const cw=weekOf(t),lastW=Math.min(260,Math.max(12,cw+5));
  const slots=[];for(let w=1;w<=lastW;w++)slots.push(...genWeek(S.start,w));
  const byW={},used=new Set();
  slots.forEach(s=>{s.log=null;s.makeup=false;(byW[s.w]=byW[s.w]||[]).push(s)});
  const logs=S.logs.map((l,i)=>({i,date:l.date,key:l.key,w:weekNum(S.start,l.date)})).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.i-b.i);
  Object.values(byW).forEach(sl=>{
    const ls=logs.filter(l=>l.w===sl[0].w);
    sl.forEach(s=>{const l=ls.find(l=>!used.has(l.i)&&l.date===s.date);if(l){s.log=l.i;used.add(l.i)}});
    ls.forEach(l=>{
      if(used.has(l.i))return;
      const s=sl.find(s=>s.log===null&&s.date<=l.date&&s.key===l.key)||sl.find(s=>s.log===null&&s.date<=l.date);
      if(s){s.log=l.i;s.makeup=true;used.add(l.i)}
    });
  });
  slots.forEach(s=>s.st=s.log!==null?'done':s.date<t?'missed':s.date===t?'today':'up');
  const byDate={},logsByDate={};
  slots.forEach(s=>byDate[s.date]=s);
  S.logs.forEach((l,i)=>(logsByDate[l.date]=logsByDate[l.date]||[]).push(i));
  const extras=new Set(logs.filter(l=>!used.has(l.i)).map(l=>l.i));
  return SCH={t,cw,slots,byW,byDate,logsByDate,extras};
}
function streaks(){
  const {slots,t}=sched();let cur=0,best=0,broken=false;
  for(const s of slots){if(s.date>t)break;if(s.st==='done'){cur++;best=Math.max(best,cur);broken=false}else if(s.st==='missed'){cur=0;broken=true}}
  return {cur,best,broken};
}
const weekStat=w=>{const sl=sched().byW[w]||[];return {done:sl.filter(s=>s.st==='done').length,total:sl.length,missed:sl.filter(s=>s.st==='missed').length}};
function focus(){
  const sc=sched(),t=sc.t;
  return {ts:sc.byDate[t]||null,missed:(sc.byW[sc.cw]||[]).filter(s=>s.st==='missed'),next:sc.slots.find(s=>s.date>t&&s.st!=='done')||null};
}

/* ---------- PROGRESSION ---------- */
const timedType=t=>t!=='bw';
const prEligible=id=>EX[id].t==='bw'||EX[id].t==='hold';
function lastSets(id){
  for(let i=S.logs.length-1;i>=0;i--){const a=S.logs[i].sets[id];if(a&&a.length)return a}
  return null;
}
const bestR=id=>{let m=null;S.logs.forEach(l=>(l.sets[id]||[]).forEach(s=>{if(s.r>0&&(m===null||s.r>m))m=s.r}));return m};
const unitTxt=id=>EX[id].t==='bw'?'REPS':'SEC';
const setLine=(id,a)=>`${esc(EX[id].n)}: ${a.map(s=>s.r).join(' / ')} ${unitTxt(id)}`;
function prog(x){
  const e=EX[x.id];if(e.t==='run'||e.t==='walk'||e.t==='mob')return null;
  const last=lastSets(x.id),per=x.per?` / ${x.per.toUpperCase()}`:'',unit=e.t==='bw'?' REPS':' SEC';
  if(!last)return {state:'new',txt:`FIRST TIME · START AT ${x.lo===x.hi?x.lo:x.lo+'–'+x.hi}${unit}${per} WITH GOOD FORM`};
  const ls=last.map(s=>s.r).join(' / ');
  if(last.filter(s=>s.r>=x.hi).length>=x.sets)return {state:'up',txt:e.t==='bw'?`${ls} REPS LAST TIME · TARGET HIT — ADD 2 REPS WHEN IT FEELS EASY`:`${ls} SEC LAST TIME · TARGET HELD — GO A LITTLE LONGER WHEN IT FEELS EASY`};
  return {state:'hold',txt:`LAST TIME ${ls}${unit} · BUILD TO ${x.sets} × ${x.hi}${unit}${per} WITH GOOD FORM`};
}
const repTxt=x=>{
  if(x.disp)return x.disp;
  const e=EX[x.id],v=x.lo===x.hi?x.lo:`${x.lo}–${x.hi}`,per=x.per?` / ${x.per.toUpperCase()}`:'';
  if(e.t==='bw')return `${x.sets} × ${v} REPS${per}`;
  if(e.t==='hold')return `${x.sets} × ${v} SEC HOLD${per}`;
  return `${x.sets} × ${v} SEC${per}`;
};
const restLabel=x=>{
  const t=EX[x.id].t;
  if(!x.rest)return '';
  if(t==='run'||t==='walk')return '';
  return t==='mob'?`${x.rest}s RESET`:`${x.rest}s REST`;
};
const runWord=id=>id==='fastjog'?'FAST JOG':id==='jogwalk'?'JOG':'WALK';
const targetTxt=x=>{
  const e=EX[x.id],v=x.lo===x.hi?x.lo:`${x.lo}–${x.hi}`,per=x.per?` / ${x.per.toUpperCase()}`:'';
  if(e.t==='bw')return `${v} REPS${per}`;
  if(e.t==='hold')return `${v} SEC HOLD${per}`;
  if(e.t==='mob')return `${v} SEC${per}`;
  if(e.t==='run')return x.sets>1?`${v} SEC ${runWord(x.id)}${x.rest?' + '+secTxt(x.rest)+' WALK':''}`:(x.disp||`${secTxt(x.lo)} JOG`);
  return x.disp||`${secTxt(x.lo)} WALK`;
};
const REST_NOTE='Weeks 1–2: 2 sets per exercise · Weeks 4 & 8: one set off everything. Rest is set to the low end of each phase range — add +15s when you need it. Between moves the timer uses the longer of the two rests.';

/* ---------- SESSION ---------- */
function startSession(key){
  const t=today(),w=weekOf(t),ph=phaseOfWeek(w),sets={};
  listFor(key,w).forEach(x=>{sets[x.id]=Array.from({length:x.sets},()=>({r:'',done:false}))});
  S.draft={key,t0:Date.now(),date:t,ph:ph?ph.k:0,warm:WARM.map(()=>false),sets,cx:-1,cool:COOL.map(()=>false),paused:false,pauseT0:0,pausedMs:0,rest:null,hold:null};
  S.tab='today';save();render();window.scrollTo({top:0});
}
function finishSession(){
  const d=S.draft;if(!d)return;
  const out={},prs=[];let n=0;
  listFor(d.key,weekOf(d.date||today())).forEach(x=>{
    const done=(d.sets[x.id]||[]).filter(s=>s.done&&+s.r>0).map(s=>({r:+s.r}));
    if(!done.length)return;
    out[x.id]=done;n+=done.length;
    if(prEligible(x.id)){
      const prev=bestR(x.id);
      if(prev!==null&&Math.max(...done.map(s=>s.r))>prev)prs.push(EX[x.id].n);
    }
  });
  if(!n){toast('LOG AT LEAST ONE SET',true);return}
  const dur=Math.round(elapsed(d)),t=d.date||today(),w=weekOf(t);
  S.logs.push({date:t,key:d.key,dur,sets:out});
  S.draft=null;stopRest();S.tab='cal';S.calSel=null;save();render();window.scrollTo({top:0});
  const st=streaks(),ws=weekStat(sched().cw),f=focus();
  showModal(`<div class="done-art" aria-hidden="true"></div><div class="tape red">${W[d.key].sub}</div>
    <h2 id="modal-title" class="big">SESSION COMPLETE.</h2>
    <p class="mono mute">${W[d.key].name} · ${fmt(dur)} · ${n} ${n===1?'SET':'SETS'}</p>
    ${prs.length?`<div class="card red"><div class="kick red-t">NEW RECORDS</div><ul class="rules">${prs.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`:''}
    ${TEST_WEEKS.includes(w)?`<p class="note y"><b>TEST WEEK</b> End of week ${w} — log your checkpoint in RECORD.</p>`:''}
    <div class="streak">${streakTile(st)}${weekTile(ws)}</div>
    ${f.missed.length?`<p class="note"><b>YOU MISSED ONE. CORRECT IT.</b> ${f.missed.length} session${f.missed.length>1?'s':''} still open this week.</p>`:''}
    ${f.next?`<p class="kick">NEXT · ${shortDate(f.next.date)} · ${W[f.next.key].sub}</p>`:''}
    <button class="btn block" style="margin-top:16px" data-act="close-modal">DISMISS</button>`);
  if(prs.length)prfx(false);
}

/* ---------- GUIDED SESSION ENGINE ----------
   One active exercise at a time. Rest after a set = that exercise's prescribed rest.
   Timed moves (holds, stretches, runs, walks) run the hold timer and log seconds.
   Between exercises = the longer of the two rests. All timers are timestamp-based so
   they stay accurate in the background and survive a refresh; pause freezes both clock and rest. */
let actx=null,lastCue=-1;
const RING=2*Math.PI*88;
function audio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}return actx}
function tone(f,ms,vol=.15){try{const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=vol;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+ms/1000)}catch(e){}}
function beep(){tone(880,220);setTimeout(()=>tone(1320,320),260);navigator.vibrate&&navigator.vibrate([120,60,120])}
function cue(){tone(560,90,.1);navigator.vibrate&&navigator.vibrate(30)}
const elapsed=d=>Math.max(0,(Date.now()-d.t0-(d.pausedMs||0)-(d.paused?Date.now()-d.pauseT0:0))/1000);
const exList=d=>listFor(d.key,weekOf(d.date||today()));
const openIdx=(d,id)=>(d.sets[id]||[]).findIndex(s=>!s.done);
function nextOpenEx(d,from){const l=exList(d);for(let i=Math.max(0,from);i<l.length;i++)if(openIdx(d,l[i].id)>=0)return i;for(let i=0;i<Math.min(from,l.length);i++)if(openIdx(d,l[i].id)>=0)return i;return -1}
function tally(d){let done=0,total=0;exList(d).forEach(x=>(d.sets[x.id]||[]).forEach(s=>{total++;if(s.done)done++}));return {done,total}}
const restMs=d=>d.rest?(d.paused?d.rest.left:d.rest.end-Date.now()):0;
function startRest(sec,kind='set'){const d=S.draft;if(!d)return;lastCue=-1;d.rest={end:Date.now()+sec*1000,total:sec,kind,left:sec*1000}}
function stopRest(){if(S.draft)S.draft.rest=null;$('#rest').hidden=true}
function endRest(auto){
  const d=S.draft;if(!d||!d.rest)return;
  d.rest=null;save();
  if(auto){beep();toast('REST OVER. BACK TO WORK.')}
  if(S.tab==='today'){keepScroll(render);const a=$('#actSet');a&&a.scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'})}
  else $('#rest').hidden=true;
}
function adjustRest(sec){
  const d=S.draft;if(!d||!d.rest)return;
  if(d.paused)d.rest.left=Math.max(1000,d.rest.left+sec*1000);
  else d.rest.end=Math.max(Date.now()+1000,d.rest.end+sec*1000);
  d.rest.total=Math.max(d.rest.total,Math.ceil(restMs(d)/1000));save();tick();
}
function setPause(on){
  const d=S.draft;if(!d||d.paused===on)return;const now=Date.now();
  if(on){d.paused=true;d.pauseT0=now;if(d.rest)d.rest.left=Math.max(0,d.rest.end-now)}
  else{const gap=now-d.pauseT0;d.pausedMs=(d.pausedMs||0)+gap;d.paused=false;if(d.rest)d.rest.end=now+(d.rest.left||0);if(d.hold)d.hold.t0+=gap}
  save();keepScroll(render);toast(on?'SESSION PAUSED':'BACK TO WORK.');
}
function prepActive(d){
  const l=exList(d);if(d.cx<0||d.cx>=l.length)return;
  const x=l[d.cx],i=openIdx(d,x.id);if(i<0)return;
  const s=d.sets[x.id][i],last=lastSets(x.id);let ch=false;
  if(s.r===''){const t=EX[x.id].t;s.r=String(t==='run'||t==='walk'?x.lo:((last&&last[i]&&last[i].r)||x.lo));ch=true}
  if(ch)save();
}
function completeSet(id,i){
  const d=S.draft,l=exList(d),xi=l.findIndex(x=>x.id===id),x=l[xi],s=d.sets[id][i],e=EX[id];
  if(!(+s.r>0)){toast(e.t==='bw'?'ENTER REPS FIRST':'ENTER SECONDS FIRST',true);return false}
  s.done=true;slash();
  if(prEligible(id)){
    const prev=bestR(id),v=+s.r;
    const others=d.sets[id].filter(o=>o!==s&&o.done).map(o=>+o.r);
    if(prev!==null&&v>prev&&(!others.length||v>Math.max(...others)))prfx(true,e.n);
  }
  const ni=openIdx(d,id);
  if(ni>=0){d.cx=xi;if(x.rest)startRest(x.rest,'set')}
  else{
    const nx=nextOpenEx(d,xi+1);
    if(nx<0){d.cx=l.length;d.rest=null;toast('ALL SETS DONE. LOG IT.')}
    else{d.cx=nx;const rs=Math.max(x.rest,l[nx].rest);if(rs)startRest(rs,'trans')}
  }
  return true;
}
function tick(){
  const d=S.draft;if(!d)return;
  const st=$('#sessT');if(st)st.textContent=fmt(elapsed(d));
  if(d.rest){
    const ms=restMs(d),left=Math.ceil(ms/1000);
    if(!d.paused&&ms<=0){endRest(true);return}
    const txt=fmt(left);
    document.querySelectorAll('[data-rest-t]').forEach(el=>{if(el.textContent!==txt)el.textContent=txt});
    const ring=$('#restRing');if(ring)ring.style.strokeDashoffset=String(RING*(1-Math.max(0,ms)/(d.rest.total*1000)));
    $('#rest').classList.toggle('low',left<=5);const rp=$('#restPanel');rp&&rp.classList.toggle('low',left<=5);
    if(!d.paused&&left<=3&&left!==lastCue){lastCue=left;cue()}
  }
  if(d.hold&&!d.paused){
    const s=Math.floor((Date.now()-d.hold.t0)/1000),el=$('#holdT');if(el)el.textContent=fmt(s);
    const x=exList(d).find(x=>x.id===d.hold.id);
    if(x&&(s===x.lo||s===x.hi)&&d.hold.cued!==s){
      d.hold.cued=s;beep();
      const tp=EX[x.id].t,top=x.hi>x.lo&&s===x.hi;
      const msg=tp==='hold'?(top?'TOP OF RANGE. STOP WHEN READY.':'TARGET HIT. HOLD ON.')
        :tp==='run'?'TARGET HIT. FINISH YOUR INTERVAL.'
        :tp==='mob'?(top?'TOP OF RANGE. STOP WHEN READY.':x.per?'TARGET HIT. SWITCH SIDES.':'TARGET HIT. HOLD ON.')
        :'TARGET HIT.';
      toast(msg);
    }
  }
}
setInterval(tick,250);
let wake=null,wakeBusy=false;
async function syncWake(){
  const want=!!(S.draft&&!S.draft.paused&&!document.hidden);
  if(wakeBusy||!('wakeLock' in navigator))return;wakeBusy=true;
  try{if(want&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}else if(!want&&wake){await wake.release();wake=null}}catch(e){wake=null}
  wakeBusy=false;
}

/* ---------- FX ---------- */
const RM=window.matchMedia('(prefers-reduced-motion: reduce)');
let tt;function toast(m,red){const t=$('#toast');t.textContent=m;t.classList.toggle('red',!!red);t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2400)}
function fxEl(cls,ms){const d=document.createElement('div');d.className=cls;d.setAttribute('aria-hidden','true');document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}
function slash(){if(!RM.matches)fxEl('slash',360)}
function prfx(withToast=true,name=''){
  if(!RM.matches){fxEl('strobe',520);document.body.classList.remove('shake');void document.body.offsetWidth;document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),420)}
  navigator.vibrate&&navigator.vibrate([40,30,40,30,90]);
  if(withToast)toast('NEW PR — '+name.toUpperCase(),true);
}

/* ---------- MODAL ---------- */
let lastFocus=null;
function showModal(html){lastFocus=document.activeElement;$('#modalIn').innerHTML=html;$('#modal').hidden=false;const b=$('#modal button');b&&b.focus()}
function closeModal(){$('#modal').hidden=true;$('#modalIn').innerHTML='';lastFocus&&lastFocus.focus&&lastFocus.focus()}

/* ---------- SHARED PIECES ---------- */
function streakTile(st){
  const cls=st.cur>0?'':st.broken?'broken':'cold';
  const msg=st.broken&&st.cur===0?'YOU MISSED ONE. CORRECT IT.':st.cur>0?'STREAK INTACT.':'START THE CHAIN.';
  return `<div class="sk ${cls}">${ICON.flame}<div><b>${st.cur}</b><span>STREAK · BEST ${st.best}</span><em>${msg}</em></div></div>`;
}
function weekTile(ws){
  const full=ws.total>0&&ws.done>=ws.total;
  return `<div class="sk ${ws.missed?'broken':''}">${ICON.shield(full)}<div><b>${ws.done}/${ws.total}</b><span>THIS WEEK</span><em>${full?'SHIELD UP.':ws.missed?'GAP IN THE WALL.':'HOLD THE LINE.'}</em></div></div>`;
}
function phaseCard(ph,w,compact){
  const pct=Math.min(100,Math.max(0,(w-1)/12*100+(w>=1&&w<=12?100/12*((wd(today())+1)/7):0)));
  if(!ph)return `<div class="card flat"><div class="phase"><div><div class="kick">${w<1?'PRE-PROTOCOL':'TWELVE WEEKS COMPLETE'}</div><h3>${w<1?'STAND BY':'MAINTAIN &amp; KEEP MOVING'}</h3></div><span class="pill mute">${w<1?'PRE':'WK '+w}</span></div>
    <p class="mute" style="margin-top:6px">${w<1?'Protocol begins '+shortDate(S.start)+'.':'Protocol complete. Keep the rotation going, or reconfigure in SYSTEM for a new 12-week cycle.'}</p>${w>12?`<div class="bar"><i style="width:100%"></i></div>`:''}</div>`;
  return `<div class="card ${ph.k===3?'red':''}"><div class="phase"><div><div class="kick">PHASE ${ph.k} · ${ph.w} · ${ph.tag}</div><h3>${ph.n}</h3></div><span class="pill ${ph.k===3?'red':''}">WK ${w}/12</span></div>
    ${compact?'':`<ul class="rules">${ph.rules.map(r=>`<li>${r}</li>`).join('')}</ul>`}
    <div class="row" style="margin-top:10px">${ph.tech.map(k=>watch(TECH[k][1],TECH[k][0],false,ph.k===3?'red':'')).join('')}</div>
    <div class="bar ${ph.k===3?'red':''}"><i style="width:${pct}%"></i></div></div>`;
}
function warmCard(d){
  const c=d?d.warm.filter(Boolean).length:0;
  return `<div class="card flat"><div class="row between"><h3>WARM-UP · 5 MIN${d?' · '+c+'/'+WARM.length:''}</h3>${watch(WARM_Q,'WARM-UP ROUTINE',false,'big')}</div>
    <p class="mute" style="font-size:15px;margin:4px 0 6px">Before every session. March, swing the joints, wake up the ankles.</p>
    ${WARM.map((x,i)=>`<div class="wu">${d?`<button class="chk" data-warm="${i}" aria-pressed="${!!d.warm[i]}"><span class="box"></span><span class="t"><span>${i+1}. ${esc(x.n)}</span><small>${x.d}</small></span></button>`
      :`<div class="chk" style="cursor:default"><span class="t"><span>${i+1}. ${esc(x.n)}</span><small>${x.d}</small></span></div>`}${watch(x.q,'FORM')}</div>`).join('')}
    <p class="note y"><b>EVERY SESSION</b> 5 min warm-up, 20 min main work, 5 min cool-down. The cool-down checklist opens after the last set.</p></div>`;
}
function coolCard(d){
  const c=d?d.cool.filter(Boolean).length:0;
  return `<div class="card flat"><div class="row between"><h3>COOL-DOWN · 5 MIN${d?' · '+c+'/'+COOL.length:''}</h3>${watch(COOL_Q,'COOL-DOWN ROUTINE',false,'big')}</div>
    <p class="mute" style="font-size:15px;margin:4px 0 6px">Hold each for 30–45 seconds per side: hip flexors, hamstrings, calves, chest, and child’s pose.</p>
    ${COOL.map((x,i)=>`<div class="wu">${d?`<button class="chk" data-cool="${i}" aria-pressed="${!!d.cool[i]}"><span class="box"></span><span class="t"><span>${i+1}. ${esc(x.n)}</span><small>${x.d}</small></span></button>`
      :`<div class="chk" style="cursor:default"><span class="t"><span>${i+1}. ${esc(x.n)}</span><small>${x.d}</small></span></div>`}${watch(x.q,'FORM')}</div>`).join('')}
    <p class="note y"><b>5 + 20 + 5</b> Hold each stretch for 30–45 seconds per side. Breathe slowly.</p></div>`;
}
function testTable(){
  const w=Math.max(1,weekOf(today()));
  const cur=w<=1?1:w<=4?4:w<=8?8:12;
  return `<div class="card flat tw"><table><tr><th>TEST</th>${TEST_WEEKS.map(x=>`<th class="${x===cur?'red-t':''}">WEEK ${x}</th>`).join('')}</tr>
    ${TESTS.map(([k,n])=>`<tr><td>${n}</td>${TEST_WEEKS.map(x=>`<td><input class="tinp" inputmode="decimal" data-test="${x}:${k}" aria-label="${n}, week ${x}" value="${esc(S.tests[x]&&S.tests[x][k]!=null?S.tests[x][k]:'')}"></td>`).join('')}</tr>`).join('')}
  </table></div>`;
}

/* ---------- VIEWS ---------- */
function hud(){
  const w=weekOf(today()),st=streaks(),ws=weekStat(sched().cw);
  $('#hud').innerHTML=`<div>WEEK<b>${w<1?'—':w>12?'12+':w}</b></div><div class="${st.broken&&!st.cur?'bad':''}">STREAK<b>${ICON.flame}${st.cur}</b></div><div class="${ws.missed?'bad':''}">DONE<b>${ws.done}/${ws.total}</b></div>`;
}
const pageHead=(art,kick,title,sub)=>`<header class="ph ph-${art}"><div class="ph-in">${kick?`<div class="kick">${kick}</div>`:''}<h2>${title}</h2>${sub?`<p class="ph-sub">${sub}</p>`:''}</div></header>`;
function vToday(){
  if(S.draft)return vSession();
  const t=today(),w=weekOf(t),ph=phaseOfWeek(w),f=focus(),st=streaks(),ws=weekStat(sched().cw);
  let h=pageHead('throne',pd(t).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}).toUpperCase(),
    t<S.start?'PROTOCOL BEGINS IN '+dayDiff(t,S.start)+' DAY'+(dayDiff(t,S.start)>1?'S':''):'THE WORK DOESN&apos;T WAIT.','NO EQUIPMENT. NO SHORTCUTS. ONLY THE BODY.');
  h+=`<div class="cols"><div class="col-a"><div class="streak">${streakTile(st)}${weekTile(ws)}</div>`;
  const hero=(slot,kick,cls,btn)=>{const list=listFor(slot.key,slot.w||weekNum(S.start,slot.date)),wk=W[slot.key],n=list.reduce((a,x)=>a+x.sets,0),rounds=list.some(x=>x.sets>1)&&list.every(x=>['run','walk'].includes(EX[x.id].t));return `<div class="card hero ${cls}"><div class="kick">${kick}</div><h3 class="hero-t">${wk.name}</h3>
    <div class="spec">${wk.sub} · ${shortDate(slot.date)} · ${list.length} MOVE${list.length===1?'':'S'} · ${n} ${rounds?'ROUNDS':n===1?'SET':'SETS'}</div>
    <ul class="exl">${list.map(x=>`<li><span class="nm">${esc(EX[x.id].n)}<small>${repTxt(x)}${restLabel(x)?' · '+restLabel(x):''}</small></span>${watch(EX[x.id].q,'FORM')}</li>`).join('')}</ul>
    <p class="guide-note mono">GUIDED · 5 MIN WARM-UP · 20 MIN WORK · 5 MIN COOL-DOWN</p>
    <button class="btn xl block ${cls==='red'?'red':''}" style="margin-top:12px" data-start="${slot.key}">${btn}</button></div>`};
  if(f.ts&&f.ts.st==='today')h+=hero(f.ts,'TODAY · SCHEDULED','', 'ENGAGE »');
  else if(f.missed.length)h+=`<div class="hazard red"></div>`+hero(f.missed[0],'YOU MISSED ONE. CORRECT IT. · MAKE-UP','red','CORRECT IT »');
  else if(f.ts&&f.ts.st==='done')h+=`<div class="card hero"><div class="tape">SESSION COMPLETE.</div><p style="margin-top:10px">${W[f.ts.key].name} is logged. Recover. Eat. Sleep.</p>${f.next?`<p class="kick" style="margin-top:8px">NEXT · ${shortDate(f.next.date)} · ${W[f.next.key].sub}</p>`:''}</div>`;
  else if(t>=S.start||f.next)h+=`<div class="card hero flat"><div class="tape ghost">REST DAY</div><p style="margin-top:10px">${wd(t)===6?'Rest or easy walk. No session scheduled.':'No session scheduled. A rest day never breaks the streak.'}</p>${f.next?`<p class="kick" style="margin-top:8px">NEXT · ${shortDate(f.next.date)} · ${W[f.next.key].sub} — ${W[f.next.key].name}</p>`:''}</div>`;
  const wn=Math.max(1,w),keys=weekKeys(wn),pp=phaseOfWeek(wn);
  h+=`<div class="sect"><div class="kick">OFF-SCRIPT · PICK ANY SESSION · ${weekRule(wn)||(pp?'PHASE '+pp.k+' · '+pp.name:'HOME PLAN')}</div><div class="pick">`;
  const tk=f.ts&&f.ts.st==='today'?f.ts.key:null,nk=tk||(f.missed[0]&&f.missed[0].key)||(f.next&&f.next.key);
  keys.forEach(k=>{const nx=nk===k,v=W[k];h+=`<button data-start="${k}" class="${nx?'next':''}"><div><small>${v.sub}${nx?(k===tk?' · TODAY':' · UP NEXT'):''}</small><b>${v.name}</b></div><span class="go">ENGAGE »</span></button>`});
  h+=`</div></div></div><div class="col-b">`+phaseCard(ph,w);
  const last=S.logs[S.logs.length-1];
  if(last)h+=`<div class="card flat"><div class="kick">LAST SESSION</div><div class="row between"><b class="disp-b">${W[last.key].name}</b><span class="mono mute">${last.date} · ${fmt(last.dur)}</span></div></div>`;
  h+=`<div class="hazard"></div>`+warmCard(null)+`</div></div>`;
  return h;
}
const stepper=(id,i,f,label,val,step,ph)=>`<div class="stp"><label class="lbl" for="st-${id}-${i}-${f}">${label}</label><div class="stp-r"><button data-step="${id}:${i}:${f}:${-step}" aria-label="Decrease ${label.toLowerCase()} by ${step}">−</button><input id="st-${id}-${i}-${f}" inputmode="numeric" data-ex="${id}" data-i="${i}" data-f="${f}" value="${esc(val)}" placeholder="${esc(ph||'')}"><button data-step="${id}:${i}:${f}:${step}" aria-label="Increase ${label.toLowerCase()} by ${step}">+</button></div></div>`;
function vSession(){
  const d=S.draft,wk=W[d.key],ph=PH(d.ph),w=weekOf(d.date),l=exList(d),n=l.length;
  prepActive(d);
  const tl=tally(d),pct=tl.total?Math.round(tl.done/tl.total*100):0;
  let h=`<div class="kick">${d.key==='FX'?'ALL 12 WEEKS · FLEXIBILITY DAY':wk.sub+(ph?' · '+ph.tag:'')} · GUIDED SESSION</div><h2 class="sname">${wk.name}</h2>`;
  h+=`<section class="sbar ${d.paused?'paused':''}" aria-label="Session controls">
    <div class="clock"><span class="kick">${d.paused?'PAUSED':'SESSION CLOCK'}</span><span class="timer" id="sessT">${fmt(elapsed(d))}</span></div>
    <div class="sbar-c">
      <button class="btn ${d.paused?'':'ghost'} sm" data-act="${d.paused?'resume':'pause'}">${d.paused?ICON.play+'RESUME':ICON.pause+'PAUSE'}</button>
      <button class="btn ghost sm" data-act="end">${ICON.stop}END</button>
    </div>
    <div class="sprog" role="progressbar" aria-label="Sets completed" aria-valuemin="0" aria-valuemax="${tl.total}" aria-valuenow="${tl.done}">
      ${l.map((x,xi)=>{const a=d.sets[x.id]||[],dn=a.filter(s=>s.done).length;return `<i class="${xi===d.cx?'cur':''}" style="flex:${a.length||1}"><b style="width:${a.length?dn/a.length*100:0}%"></b></i>`}).join('')}
    </div>
    <div class="sprog-t mono">${tl.done}/${tl.total} ${tl.total===1?'SET':'SETS'} · ${pct}%</div>
  </section>`;
  h+=`<div class="scols"><div class="smain">`;
  if(d.paused)h+=`<section class="pausep" role="status"><div class="tape ghost">PAUSED</div><p>Session clock and rest countdown are frozen. Nothing is lost.</p><button class="btn xl block" data-act="resume">${ICON.play}RESUME</button></section>`;
  if(d.rest)h+=restPanel(d);
  if(d.cx<0)h+=warmStage(d);
  else if(d.cx>=n)h+=summaryStage(d);
  else h+=exStage(d,d.cx,w);
  h+=`</div><aside class="sside" aria-label="Session overview">${mapCard(d)}`;
  if(d.key==='FX')h+=`<div class="card"><div class="kick">FLEXIBILITY DAY · ALL 12 WEEKS</div><ul class="rules"><li>After the warm-up, do 2 rounds, holding each for 45 seconds per side.</li><li>Deep squat, couch stretch, seated forward fold, pigeon pose, side lunge stretch, downward dog, and upper-back rotations.</li><li>Rest 15 seconds between holds. Breathe slowly.</li></ul><div class="row" style="margin-top:8px">${watch(TECH.mobility[1],TECH.mobility[0],false)}</div></div>`;
  else if(ph)h+=`<div class="card ${ph.k===3?'red':''}"><div class="kick">PHASE ${ph.k} DIRECTIVES · ${ph.n}</div><ul class="rules">${ph.rules.map(r=>`<li>${r}</li>`).join('')}</ul><div class="row" style="margin-top:8px">${ph.tech.map(k=>watch(TECH[k][1],TECH[k][0],false,ph.k===3?'red':'')).join('')}</div></div>`;
  h+=`<p class="mono mute fine">${REST_NOTE}</p>`;
  h+=`<button class="btn block" data-act="finish">COMPLETE SESSION</button><button class="btn ghost block sm" style="margin-top:8px" data-act="abort">ABORT</button></aside></div>`;
  return h;
}
function restPanel(d){
  const l=exList(d),ms=Math.max(0,restMs(d)),k=d.rest.kind;
  const cur=d.cx>=0&&d.cx<l.length?l[d.cx]:null,ct=cur?EX[cur.id].t:'';
  const K={set:ct==='run'?'WALK REST':ct==='mob'?'SWITCH':'REST',trans:'TRANSITION'}[k]||'REST';
  const sub={set:ct==='run'?'Walk easy. Let your breathing settle.':ct==='mob'?'Release. Switch sides and reset.':'Recover. Breathe. Next set.',trans:'Move to the next exercise. Get set.'}[k]||'';
  let nx='';
  if(cur){const x=cur,i=openIdx(d,x.id);if(i>=0){const tot=d.sets[x.id].length;
    nx=`<div class="nextup"><span class="kick">UP NEXT</span><b>${esc(EX[x.id].n)}</b><span class="mono">SET ${i+1} / ${tot} · TARGET ${targetTxt(x)}</span></div>`}}
  return `<section class="restp ${k} ${ct==='run'||ct==='mob'?'trans':''}" id="restPanel" role="timer" aria-label="${K} countdown">
    <div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="88"/><circle id="restRing" class="arc" cx="100" cy="100" r="88" style="stroke-dasharray:${RING};stroke-dashoffset:${RING*(1-ms/(d.rest.total*1000))}"/></svg>
      <div class="ring-c"><span class="kick">${K}</span><b data-rest-t>${fmt(Math.ceil(ms/1000))}</b><span class="mono mute">OF ${fmt(d.rest.total)}</span></div></div>
    <div class="restp-r"><p class="restp-sub">${sub}</p>${nx}
      <div class="row"><button class="btn ghost sm" data-act="rest-sub" aria-label="Remove 15 seconds">−15</button><button class="btn ghost sm" data-act="rest-add" aria-label="Add 15 seconds">+15</button><button class="btn sm" data-act="rest-skip">SKIP REST »</button></div>
      <p class="mono mute fine">${d.paused?'PAUSED':'AUTO-ADVANCES WHEN THE TIMER HITS ZERO.'}</p></div>
  </section>`;
}
function warmStage(d){
  const c=d.warm.filter(Boolean).length;
  return `<div class="stage-k kick">STAGE 00 · PRIME THE BODY</div>${warmCard(d)}
    <button class="btn xl block" data-act="warm-go">${c===WARM.length?'BEGIN WORKING SETS »':c?'CONTINUE TO WORKING SETS »':'SKIP WARM-UP · BEGIN »'}</button>`;
}
function exStage(d,xi,w){
  const l=exList(d),n=l.length,x=l[xi],e=EX[x.id],sets=d.sets[x.id]||[],last=lastSets(x.id),p=prog(x),ai=openIdx(d,x.id),name=e.n;
  const timed=timedType(e.t),unit=timed?'SECONDS':'REPS',step=timed?5:1;
  let h=`<section class="card exc ${d.rest?'resting':''}" aria-labelledby="exn"><div class="exc-top"><span class="exno" aria-hidden="true">${pad(xi+1)}<small>/${pad(n)}</small></span>
    <div class="exc-t"><div class="kick">EXERCISE ${xi+1} OF ${n} · ${TYPE[e.t]}</div><h3 id="exn">${esc(name.toUpperCase())}</h3><div class="spec">${repTxt(x)}${restLabel(x)?' · '+restLabel(x):''}</div></div></div>
    <div class="row">${watch(e.q,'WATCH FORM DEMO',true,'big')}</div>`;
  if(e.t==='bw'&&x.hi>x.lo)h+=`<div class="tgt">TARGET RANGE · ${x.lo}–${x.hi} REPS${x.per?' / '+x.per.toUpperCase():''} · ADD 2 REPS WHEN ALL REPS FEEL EASY</div>`;
  if(p)h+=`<div class="prog ${p.state}">${p.txt}</div>`;
  if(x.note)h+=`<p class="note y"><b>NOTE</b> ${esc(x.note)}</p>`;
  if(d.ph===2&&e.t==='bw'&&xi===0)h+=`<div class="note y"><b>PROGRESS</b> When all reps feel easy with good form, add 2 reps. ${watch(TECH.addreps[1],TECH.addreps[0],false)}</div>`;
  if(d.ph===3&&d.key!=='FX'&&xi===0)h+=`<div class="note"><b>QUALITY</b> Every jump fast and high — stop the set when you slow down. ${watch(TECH.quality[1],TECH.quality[0],false,'red')}</div>`;
  if(ai>=0){
    const s=sets[ai],tot=sets.length,pv=last&&last[ai];
    const held=d.hold&&d.hold.id===x.id&&d.hold.i===ai;
    h+=`<div class="act" id="actSet"><div class="act-h"><b>SET ${ai+1} <small>OF ${tot}</small></b><span class="mono">TARGET ${targetTxt(x)}</span></div>
      <div class="steps">${stepper(x.id,ai,'r',unit,s.r,step,x.lo===x.hi?String(x.lo):x.lo+'–'+x.hi)}</div>
      ${pv?`<p class="prev-big mono">LAST TIME · ${pv.r} ${timed?'SEC':'REPS'}</p>`:''}
      ${timed?(held?`<div class="hold on"><span class="kick">${TIME_ACTIVE[e.t]}</span><b id="holdT">${fmt((Date.now()-d.hold.t0)/1000)}</b><button class="btn red" data-act="hold-stop">STOP · LOG ${TIME_LABEL[e.t]}</button></div>`
        :`<button class="btn ghost block" data-act="hold-start" data-hold="${x.id}:${ai}" ${d.paused?'disabled':''}>${ICON.play}START ${TIME_LABEL[e.t]} TIMER</button>`):''}
      <button class="btn xl block" data-done="${x.id}:${ai}" ${d.paused||held?'disabled':''}>COMPLETE SET</button></div>`;
  }else{
    const nx=nextOpenEx(d,xi+1);
    h+=`<div class="act clear" id="actSet"><div class="tape">EXERCISE CLEARED.</div><p class="mute" style="margin:10px 0">Every set logged. Edit below or move on.</p><button class="btn block" data-goex="${nx<0?n:nx}">${nx<0?'FINISH LINE »':'NEXT EXERCISE »'}</button></div>`;
  }
  h+=`<div class="kick" style="margin-top:16px">SET LOG · EDIT ANY SET</div><div class="sets"><span class="hd">#</span><span class="hd">${timed?'SEC':'REPS'}</span><span class="hd">DONE</span>`;
  sets.forEach((s,i)=>{
    const pv=last&&last[i],lbl='Set '+(i+1);
    h+=`<span class="n ${i===ai?'cur':''}" aria-hidden="true">${i+1}</span>
      <input id="lg-${x.id}-${i}-r" aria-label="${lbl} ${timed?'seconds':'reps'}" inputmode="numeric" data-ex="${x.id}" data-i="${i}" data-f="r" value="${esc(s.r)}" placeholder="${esc(x.lo===x.hi?String(x.lo):x.lo+'–'+x.hi)}">
      <button class="done ${s.done?'on':''}" data-done="${x.id}:${i}" aria-pressed="${!!s.done}" aria-label="Mark ${lbl.toLowerCase()} done" ${d.paused&&!s.done?'disabled':''}>${s.done?'✓':'SET'}</button>`;
    if(pv)h+=`<span class="prev">LAST: ${pv.r} ${timed?'SEC':'REPS'}</span>`;
  });
  h+=`</div><div class="exnav"><button class="btn ghost sm" data-goex="${xi-1}">‹ ${xi?'PREV MOVE':'WARM-UP'}</button><button class="btn ghost sm" data-goex="${xi+1}">${xi+1<n?'NEXT MOVE':'FINISH'} ›</button></div></section>`;
  return h;
}
function summaryStage(d){
  const tl=tally(d),l=exList(d);
  return `<section class="card summ"><div class="summ-art" aria-hidden="true"></div><div class="summ-in"><div class="tape red">${tl.done===tl.total?'ALL SETS COMPLETE':'FINISH LINE'}</div>
    <h3 class="hero-t">${tl.done===tl.total?'THE BODY DID THE WORK.':'SETS STILL OPEN.'}</h3>
    <p class="mono mute">${fmt(elapsed(d))} · ${tl.done}/${tl.total} ${tl.total===1?'SET':'SETS'} · 5 + 20 + 5</p>
    <ul class="exl">${l.map((x,xi)=>{const a=(d.sets[x.id]||[]).filter(s=>s.done),e=EX[x.id];return `<li><span class="nm">${esc(e.n)}<small>${a.length?a.map(s=>s.r).join(' / ')+' '+(e.t==='bw'?'REPS':'SEC'):'NO SETS LOGGED'}</small></span><button class="chip" data-goex="${xi}">EDIT</button></li>`}).join('')}</ul>
    </div></section>
    <div class="stage-k kick" style="margin-top:16px">STAGE COOL-DOWN · 5 MIN</div>${coolCard(d)}
    <button class="btn xl block" style="margin-top:12px" data-act="finish">LOG SESSION »</button>`;
}
function mapCard(d){
  const l=exList(d),wc=d.warm.filter(Boolean).length;
  return `<div class="card flat map"><div class="kick">SESSION MAP · TAP TO JUMP</div><ol class="smap">
    <li><button data-goex="-1" class="${d.cx<0?'cur':''} ${wc===WARM.length?'ok':''}" ${d.cx<0?'aria-current="step"':''}><span class="no">00</span><span class="nm">WARM-UP<small>${wc}/${WARM.length} DRILLS</small></span></button></li>
    ${l.map((x,xi)=>{const a=d.sets[x.id]||[],dn=a.filter(s=>s.done).length;return `<li><button data-goex="${xi}" class="${xi===d.cx?'cur':''} ${a.length&&dn===a.length?'ok':''}" ${xi===d.cx?'aria-current="step"':''}><span class="no">${pad(xi+1)}</span><span class="nm">${esc(EX[x.id].n)}<small>${dn}/${a.length} ${a.length===1?'SET':'SETS'}${restLabel(x)?' · '+restLabel(x):''}</small></span><span class="pips" aria-hidden="true">${a.map(s=>`<i class="${s.done?'on':''}"></i>`).join('')}</span></button></li>`}).join('')}
    <li><button data-goex="${l.length}" class="${d.cx>=l.length?'cur':''}" ${d.cx>=l.length?'aria-current="step"':''}><span class="no">✓</span><span class="nm">FINISH LINE<small>COOL-DOWN &amp; LOG</small></span></button></li>
  </ol></div>`;
}
function vCal(){
  const sc=sched(),t=sc.t,st=streaks(),ws=weekStat(sc.cw),f=focus();
  const nextD=f.next&&f.next.date;
  let h=pageHead('legion','SCHEDULE · STREAKS · MAKE-UPS','THE GRID','');
  h+=`<div class="cols"><div class="col-a"><div class="streak">${streakTile(st)}${weekTile(ws)}</div>`;
  h+=`<div class="calbar"><div class="seg" role="group" aria-label="Calendar view"><button data-calmode="month" aria-pressed="${S.calMode!=='week'}">MONTH</button><button data-calmode="week" aria-pressed="${S.calMode==='week'}">WEEK</button></div>`;
  const cell=(d,outside)=>{
    const s=sc.byDate[d],ex=(sc.logsByDate[d]||[]).some(i=>sc.extras.has(i)),sel=(S.calSel||t)===d;
    const lab=`${shortDate(d)}${s?': '+W[s.key].name+' — '+({done:'complete',missed:'missed',today:'today',up:'scheduled'})[s.st]:': rest day'}${ex?', extra session logged':''}`;
    return `<button class="cd ${s?'st-'+s.st:''} ${d===t?'is-today':''} ${d===nextD?'is-next':''} ${outside?'out':''} ${sel?'sel':''}" data-day="${d}" aria-label="${lab}" aria-pressed="${sel}"><span class="dn">${+d.slice(8)}</span>${s?`<span class="ck">${SHORT[s.key]}</span>`:''}${ex?'<i class="xd"></i>':''}</button>`;
  };
  let side='';
  if(S.calMode==='week'){
    const m=S.calW||mondayOf(t),pw=weekOf(m),wst=weekStat(pw),ph=phaseOfWeek(pw),wr=weekRule(pw);
    h+=`<div class="nav"><button data-calnav="-1" aria-label="Previous week">‹</button><span>${pw>=1?'WEEK '+pw:'PRE'}</span><button data-calnav="1" aria-label="Next week">›</button></div></div>`;
    h+=`<div class="row between"><span class="kick">${shortDate(m)} – ${shortDate(addDays(m,6))}</span><span class="pill ${wst.missed?'red':''}">${wst.done}/${wst.total} COMPLETE</span></div>`;
    h+=`<p class="mono mute" style="font-size:11px;margin-top:6px">${ph?'PHASE '+ph.k+' · '+ph.name+' · '+ph.tag:'POST-PROTOCOL'}</p>${wr?`<p class="mono y" style="font-size:11px">${wr}</p>`:''}`;
    for(let i=0;i<7;i++){
      const d=addDays(m,i),s=sc.byDate[d],logs=sc.logsByDate[d]||[];
      const can=s&&s.st!=='done'&&(s.st==='today'||(s.st==='missed'&&s.w===sc.cw));
      h+=`<div class="wkrow ${s?'st-'+s.st:'rest'}"><div class="d">${DN[i]}<small>${+d.slice(8)} ${pd(d).toLocaleDateString('en-GB',{month:'short'}).toUpperCase()}</small></div>
        <div class="w"><b>${s?W[s.key].name:'REST'}</b><span class="kick">${s?({done:s.makeup?'COMPLETE · MADE UP':'COMPLETE',missed:'MISSED',today:'TODAY',up:d===nextD?'NEXT UP':'SCHEDULED'})[s.st]+' · '+W[s.key].sub:'RECOVERY · STREAK SAFE'}${logs.filter(i=>sc.extras.has(i)).length?' · + EXTRA':''}</span></div>
        ${can?`<button class="btn sm ${s.st==='missed'?'red':''}" data-start="${s.key}">${s.st==='missed'?'CORRECT':'ENGAGE'}</button>`:s&&s.st==='done'?'<span class="pill">✓</span>':''}</div>`;
    }
  }else{
    const ym=S.calM||t.slice(0,7),first=ym+'-01',dim=new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
    const gs=mondayOf(first),ge=addDays(mondayOf(addDays(first,dim-1)),6);
    h+=`<div class="nav"><button data-calnav="-1" aria-label="Previous month">‹</button><span>${pd(first).toLocaleDateString('en-GB',{month:'short',year:'numeric'}).toUpperCase()}</span><button data-calnav="1" aria-label="Next month">›</button></div></div>`;
    h+=`<div class="cal">${DN.map(x=>`<div class="dh" aria-hidden="true">${x}</div>`).join('')}`;
    for(let d=gs;d<=ge;d=addDays(d,1))h+=cell(d,d.slice(0,7)!==ym);
    h+=`</div>`;
    h+=`<div class="legend"><span><i class="lg-done"></i>COMPLETE</span><span><i class="lg-miss"></i>MISSED</span><span><i class="lg-today"></i>TODAY</span><span><i class="lg-up"></i>SCHEDULED</span><span><i class="lg-x"></i>EXTRA</span></div>`;
    side=dayDetail(S.calSel||t);
  }
  const cw=sc.cw,last=Math.max(12,cw);
  h+=`</div><div class="col-b">${side}<div class="sect"><div class="kick">WEEKLY CONSISTENCY</div><div class="wks">`;
  for(let w=1;w<=last;w++){const s=weekStat(w),fut=w>cw;h+=`<div class="wk ${fut?'fut':s.total&&s.done>=s.total?'full':s.missed?'miss':''} ${w===cw?'cur':''}"><small>W${w}${w<=12?'':'+'}</small><b>${s.done}/${s.total}</b></div>`}
  h+=`</div></div></div></div>`;
  return h;
}
function dayDetail(d){
  const sc=sched(),s=sc.byDate[d],logs=sc.logsByDate[d]||[],w=weekOf(d),ph=phaseOfWeek(w);
  let h=`<div class="card ${s&&s.st==='missed'?'red':'flat'}"><div class="row between"><h3>${shortDate(d)}</h3><span class="pill mute">${w>=1?'WK '+w+(ph?' · P'+ph.k:''):'PRE'}</span></div>`;
  if(s){
    h+=`<p style="margin-top:6px"><b class="y">${W[s.key].name}</b></p><p class="kick" style="margin-top:4px">${W[s.key].sub} · ${({done:s.makeup?'COMPLETE · MADE UP ON '+S.logs[s.log].date:'COMPLETE',missed:'MISSED — YOU MISSED ONE. CORRECT IT.',today:'TODAY',up:'SCHEDULED'})[s.st]}</p>`;
    if(s.st==='today'||(s.st==='missed'&&s.w===sc.cw))h+=`<button class="btn sm ${s.st==='missed'?'red':''}" style="margin-top:10px" data-start="${s.key}">${s.st==='missed'?'CORRECT IT »':'ENGAGE »'}</button>`;
  }else h+=`<p class="mute" style="margin-top:6px">Rest or easy walk. The streak holds.</p>`;
  logs.forEach(i=>{const l=S.logs[i];h+=`<div class="mono mute" style="font-size:12px;margin-top:10px;line-height:1.7"><span class="y">${W[l.key].name}${sc.extras.has(i)?' · EXTRA':''} · ${fmt(l.dur)}</span><br>${Object.entries(l.sets).map(([id,a])=>setLine(id,a)).join('<br>')}</div>`});
  return h+`</div>`;
}
function planBlocks(p){
  const items=p.k===1?[
    {d:'MON',k:'LJ1'},{d:'TUE',k:'UC1'},{d:'WED',k:'ER1A',tag:'WEEKS 1–2'},{d:'WED',k:'ER1B',tag:'WEEKS 3–4'},{d:'THU',k:'FP1'},{d:'SAT',k:'WALK',tag:'WEEKS 1–2 · JUST WALK'},{d:'SAT',k:'SP1',tag:'FROM WEEK 3'}
  ]:p.k===2?[
    {d:'MON',k:'LJ2'},{d:'TUE',k:'UC2'},{d:'WED',k:'ER2'},{d:'THU',k:'FP2'},{d:'SAT',k:'SP2'}
  ]:[
    {d:'MON',k:'LJ3'},{d:'TUE',k:'UC3'},{d:'WED',k:'ER3'},{d:'THU',k:'FP3'},{d:'SAT',k:'SP3'}
  ];
  return `<div class="cols even">${items.map(it=>{const v=W[it.k];return `<div class="card flat"><div class="row between"><div class="kick">${it.d}${it.tag?' · '+it.tag:''}</div><span class="pill mute">${v.sub}</span></div><h3 style="color:var(--ink);margin:2px 0 6px">${v.name}</h3>
    <ul class="exl">${v.ex.map(x=>`<li><span class="nm">${esc(EX[x.id].n)}<small>${repTxt(x)}${restLabel(x)?' · '+restLabel(x):''}${x.note?' · '+esc(x.note):''}</small></span>${watch(EX[x.id].q,'FORM')}</li>`).join('')}</ul></div>`}).join('')}</div>`;
}
function vPlan(){
  const w=weekOf(today()),tw=wd(today());
  let h=pageHead('peace','12 WEEKS · 3 PHASES · 30 MIN A DAY','THE PROTOCOL','NO EQUIPMENT. NO SHORTCUTS. ONLY THE BODY.');
  h+=`<div class="cols"><div class="col-a"><div class="card"><div class="kick">1 · HOW IT WORKS</div><h3 style="margin:4px 0 6px">30 MINUTES A DAY. NO EQUIPMENT.</h3><p class="mute" style="font-size:16px">Built up from zero. Every session is <b class="y">5 min warm-up, 20 min main work, 5 min cool-down</b>. Three 4-week phases: build the base, get stronger, then get explosive.</p><ul class="rules">${GOAL.map(([a,b])=>`<li><b class="y">${a}</b> — ${b}</li>`).join('')}</ul></div></div>
    <div class="col-b"><div class="kick">2 · THE WEEK</div><div class="card flat"><div class="tw"><table><tr><th>DAY</th><th>FOCUS</th></tr>${wkSchedule.map(([d,f],i)=>`<tr><td class="n${tw===i&&w>=1?' cur':''}">${d}</td><td${tw===i&&w>=1?' class="y"':''}>${f}</td></tr>`).join('')}</table></div>
      <p class="note"><b>WEEKS 1–2</b> Only 2 sets of each exercise — and just walk on Saturday.</p><p class="note y"><b>WEEKS 4 &amp; 8</b> Take one set off everything so your body can recover.</p></div></div></div>`;
  h+=`<div class="hazard"></div><div class="kick">3 · WARM-UP &amp; COOL-DOWN</div><div class="cols even">${warmCard(null)}${coolCard(null)}</div>`;
  h+=`<div class="hazard"></div><div class="kick">4 · THE THREE PHASES</div><div class="grid3">`;
  PHASES.forEach(p=>{h+=`<div class="card ${p.k===3?'red':''}"><div class="phase"><div><div class="kick">PHASE ${p.k} · ${p.w} · ${p.tag}</div><h3>${p.n}</h3><p class="mono mute" style="font-size:11px;margin-top:2px">${p.full.toUpperCase()}</p></div>${w>=p.from&&w<=p.to?'<span class="pill">ACTIVE</span>':''}</div>
    <ul class="rules">${p.rules.map(r=>`<li>${r}</li>`).join('')}</ul><div class="row" style="margin-top:8px">${p.tech.map(k=>watch(TECH[k][1],TECH[k][0],false,p.k===3?'red':'')).join('')}</div></div>`});
  h+=`</div>`;
  PHASES.forEach(p=>{
    h+=`<div class="hazard"></div><div class="row between"><div><div class="kick">PHASE ${p.k} · ${p.w} · ${p.tag}</div><h3>${p.full.toUpperCase()}</h3></div>${w>=p.from&&w<=p.to?'<span class="pill">ACTIVE</span>':''}</div>
      <p class="mono mute" style="font-size:11px">${p.k===1?'WEEKS 1–2: 2 SETS ONLY · SATURDAY IS A WALK · WEEK 4: ONE SET OFF EVERYTHING.':p.k===2?'REST 60–75 SEC · WEEK 8: ONE SET OFF EVERYTHING.':'REST 60–90 SEC · STOP THE SET WHEN YOU SLOW DOWN. RUN SPEED DAYS OUTSIDE ON FLAT GROUND IF YOU CAN.'}</p>`;
    h+=planBlocks(p);
  });
  h+=`<div class="hazard"></div><div class="kick">5 · FLEXIBILITY DAY · ALL 12 WEEKS</div><div class="card"><div class="row between"><div><div class="kick">FRI · AFTER THE WARM-UP</div><h3>2 ROUNDS · 45 SEC PER SIDE</h3></div><span class="pill">FRIDAY</span></div>
    <ul class="exl">${W.FX.ex.map(x=>`<li><span class="nm">${esc(EX[x.id].n)}<small>${repTxt(x)}${restLabel(x)?' · '+restLabel(x):''}</small></span>${watch(EX[x.id].q,'FORM')}</li>`).join('')}</ul>
    <p class="note y"><b>FLEXIBILITY DAY</b> After the warm-up, do 2 rounds, holding each for 45 seconds per side.</p></div>`;
  h+=`<div class="hazard"></div><div class="kick">6 · SAFETY &amp; PROGRESS</div><div class="cols"><div class="col-a"><div class="card flat"><ul class="rules">
    <li>Land quietly with knees soft and tracking over your toes.</li>
    <li>Muscle soreness is normal. Sharp pain, or pain in the knees, shins or ankles that lasts, means stop jumping and get it checked.</li>
    <li>Stop and see a doctor if you get chest pain, fainting or unusual breathlessness.</li>
    <li>When all reps feel easy with good form, <b class="y">add 2 reps</b>.</li>
    <li>Test yourself at the end of weeks <b class="y">1, 4, 8 and 12</b>, and write down the results.</li></ul>
    <div class="row" style="margin-top:8px">${watch(TECH.land[1],TECH.land[0],false)}${watch(TECH.safety[1],TECH.safety[0],false)}</div></div></div>
    <div class="col-b"><div class="kick">TEST YOURSELF · END OF WEEKS 1, 4, 8 &amp; 12</div>${testTable()}</div></div>`;
  h+=`<div class="hazard"></div><div class="kick">7 · FOOD &amp; RECOVERY</div><div class="card flat"><ul class="rules">
    <li><b class="y">You can’t burn fat from one spot;</b> it comes off as your overall eating and training improve.</li>
    <li><b class="y">Eat protein at every meal:</b> eggs, shiro, misir, kik, chickpeas, meat, milk or ayib.</li>
    <li>Add vegetables, keep injera and bread portions moderate, and cut back on sugary drinks and fried snacks.</li>
    <li>Drink water through the day and sleep <b class="y">7–9 hours</b>.</li></ul>
    <button class="btn sm" style="margin-top:10px" data-tab="fuel">OPEN FUEL »</button></div>`;
  return h;
}
function vProgress(){
  const st=streaks(),ws=weekStat(sched().cw),w=Math.max(1,weekOf(today()));
  const due=TEST_WEEKS.includes(w),next=w<=1?1:w<=4?4:w<=8?8:12;
  let h=pageHead('record','TESTS · BEST SETS · HISTORY','THE RECORD','');
  h+=`<div class="stats"><div class="stat"><b>${S.logs.length}</b><span>SESSIONS</span></div><div class="stat"><b>${ws.done}/${ws.total}</b><span>THIS WEEK</span></div><div class="stat"><b>${st.cur} / ${st.best}</b><span>STREAK / BEST</span></div><div class="stat"><b>${S.bw.length?S.bw[S.bw.length-1].kg:'—'}</b><span>BODYWEIGHT KG</span></div></div>`;
  h+=`<div class="sect"><div class="row between"><div class="kick">TEST RESULTS · END OF WEEKS 1, 4, 8 &amp; 12</div><span class="pill ${due?'red':''}">${due?'TEST WEEK · WEEK '+w:'NEXT TEST · END OF WEEK '+next}</span></div>${testTable()}<p class="mono mute" style="font-size:11px;margin-top:6px">TEST YOURSELF AT THE END OF WEEKS 1, 4, 8 AND 12 — BROAD JUMP · PUSH-UPS IN A ROW · PLANK · 10 MIN DISTANCE · TOE TOUCH</p></div>`;
  const ids=[...new Set(S.logs.flatMap(l=>Object.keys(l.sets)))].filter(id=>EX[id]&&(EX[id].t==='bw'||EX[id].t==='hold'));
  h+=`<div class="cols"><div class="col-a">`;
  if(!ids.length)h+=`<div class="card flat" style="margin-top:14px"><p class="mute">No data. Complete a session and your best-set curve shows up here.</p></div>`;
  else{
    if(!ids.includes(S.chartEx))S.chartEx=ids[0];
    h+=`<div class="kick" style="margin-top:18px">BEST SET OVER TIME</div><div class="tabsel">${ids.map(id=>`<button class="chip" aria-pressed="${id===S.chartEx}" data-chart="${id}">${esc(EX[id].n.toUpperCase())}</button>`).join('')}</div><canvas id="cv" role="img" aria-label="Best set chart for ${esc(EX[S.chartEx].n)}"></canvas>`;
    const all=S.logs.flatMap(l=>l.sets[S.chartEx]||[]);
    if(all.length){const best=all.reduce((a,b)=>b.r>a.r?b:a);h+=`<p class="mono mute" style="font-size:12px;margin-top:6px">BEST SET: ${best.r} ${EX[S.chartEx].t==='bw'?'REPS':'SECONDS'}</p>`}
  }
  if(S.bw.length>1)h+=`<div class="kick" style="margin-top:18px">BODYWEIGHT</div><canvas id="cvb" role="img" aria-label="Bodyweight chart"></canvas>`;
  h+=`</div><div class="col-b"><div class="hazard mob"></div><h3>HISTORY</h3>`;
  if(!S.logs.length)h+=`<p class="mute">Empty.</p>`;
  [...S.logs].reverse().slice(0,40).forEach((l,ri)=>{
    const idx=S.logs.length-1-ri;
    h+=`<div class="card flat"><div class="row between"><b style="font-family:var(--disp);font-size:22px;letter-spacing:.08em;font-weight:400">${W[l.key].name}</b><span class="mono mute" style="font-size:12px">${l.date} · ${fmt(l.dur)}</span></div>
    <div class="mono mute" style="font-size:12px;margin-top:6px;line-height:1.7">${Object.entries(l.sets).map(([id,a])=>setLine(id,a)).join('<br>')}</div>
    <button class="chip" style="margin-top:8px" data-del="${idx}">DELETE</button></div>`;
  });
  return h+`</div></div>`;
}
function vFuel(){
  const t=today(),D=S.daily[t]||{habits:{}},hb=k=>!!(D.habits&&D.habits[k]),done=HABITS.filter(x=>hb(x.k)).length;
  let h=pageHead('flags','PROTEIN · VEGETABLES · WATER · SLEEP','FUEL','You can’t burn fat from one spot; it comes off as your overall eating and training improve.');
  h+=`<div class="cols"><div class="col-a"><div class="card"><div class="row between"><div><div class="kick">TODAY'S HABITS</div><h3>${done}/${HABITS.length} LOCKED IN</h3></div><span class="pill ${done===HABITS.length?'':'mute'}">${done===HABITS.length?'FULL HOUSE':'KEEP GOING'}</span></div>
    ${HABITS.map(x=>`<div class="wu"><button class="chk" data-habit="${x.k}" aria-pressed="${hb(x.k)}"><span class="box"></span><span class="t"><span>${x.n}</span><small>${x.d}</small></span></button></div>`).join('')}
    <div class="bar"><i style="width:${done/HABITS.length*100}%"></i></div></div></div>
    <div class="col-b"><div class="card flat"><div class="kick">FOOD &amp; RECOVERY</div><ul class="rules" style="margin-top:6px">
      <li><b class="y">Protein at every meal:</b> eggs, shiro, misir, kik, chickpeas, meat, milk or ayib.</li>
      <li>Add vegetables, keep injera and bread portions moderate, and cut back on sugary drinks and fried snacks.</li>
      <li>Drink water through the day and sleep <b class="y">7–9 hours</b>.</li>
      <li>You can’t burn fat from one spot; it comes off as your overall eating and training improve.</li></ul></div>
      <div class="card flat"><div class="kick">BODYWEIGHT</div><div class="row" style="margin-top:8px"><div class="field" style="flex:1;margin:0"><label for="bwi" class="sr-only">Bodyweight in kg</label><input inputmode="decimal" id="bwi" placeholder="kg"></div><button class="btn" data-act="bw-save">LOG</button></div>
      ${S.bw.length?(()=>{const f=S.bw[0].kg,l=S.bw[S.bw.length-1].kg;return `<p class="mono mute" style="margin-top:8px;font-size:12px">FIRST ${f} → NOW ${l} · Δ ${(l-f>0?'+':'')+(l-f).toFixed(1)} KG</p>`})():''}</div></div></div>`;
  return h;
}
function vSystem(){
  const cw=Math.max(1,weekOf(today())),ph=phaseOfWeek(cw),keys=weekKeys(cw),wr=weekRule(cw);
  return pageHead('roster','SETUP · SCHEDULE · DATA','SYSTEM','')+`<div class="grid2c">
  <div class="card"><h3>PROTOCOL SETUP</h3><ul class="rules"><li>Plan: <b class="y">12-week home athletic plan</b> — 30 minutes a day, no equipment.</li><li>Schedule: <b class="y">MON–SAT · 6 SESSIONS · SUNDAY REST OR EASY WALK</b></li><li>Start: <b class="y">${shortDate(S.start)}</b> · Week 1 begins ${shortDate(mondayOf(S.start))}</li><li>Current phase: <b class="y">${ph?'Phase '+ph.k+' · '+ph.n:'Post-protocol'}</b></li></ul>
    <button class="btn sm" style="margin-top:10px" data-act="setup">RECONFIGURE</button><p class="mono mute" style="font-size:11px;margin-top:8px">Changing the start date regenerates the schedule. Every logged session stays in your history.</p></div>
  <div class="card flat"><h3>THIS WEEK</h3><p class="mono mute" style="font-size:11px;margin-top:4px">${ph?'PHASE '+ph.k+' · '+ph.w+' · '+ph.tag:'POST-PROTOCOL'}</p>
    <ul class="rules" style="margin-top:6px">${keys.map((k,i)=>`<li><b class="y">${DN[i]}</b> — ${W[k].name} <span class="mono mute">(${W[k].sub})</span></li>`).join('')}<li><b class="y">SUN</b> — Rest or easy walk</li></ul>
    ${wr?`<p class="note" style="margin-top:8px"><b>THIS WEEK</b> ${wr}</p>`:''}</div>
  <div class="card flat"><h3>DATA</h3><p class="mute">Everything lives in this browser only. Export a backup before clearing site data or switching devices.</p><div class="row" style="margin-top:10px"><button class="btn sm" data-act="export">EXPORT</button><label class="btn ghost sm" style="cursor:pointer">IMPORT<input type="file" id="imp" accept="application/json" hidden></label></div></div>
  <div class="card flat"><h3>OFFLINE</h3><p class="mute">Add to your home screen — the app works with no signal once loaded. Form videos need a connection.</p></div>
  <div class="card red"><h3 class="red-t">WIPE EVERYTHING</h3><button class="btn red sm" data-act="wipe" style="margin-top:8px">ERASE ALL DATA</button></div></div>
  <p class="mono mute" style="font-size:11px;line-height:1.8;text-align:center;margin-top:20px">DOMINUS NULL · NULLROIDS · ONE LEGION. ONE VISION.<br>NIGHTSHIFT · HOME ATHLETIC PROTOCOL · NO EQUIPMENT. NO SHORTCUTS. ONLY THE BODY.</p>`;
}

/* ---------- ONBOARDING ---------- */
let OB=null;
function openSetup(first){
  OB=first?{start:today(),bw:'',first:true}:{start:S.start,bw:S.bw.length?String(S.bw[S.bw.length-1].kg):(S.bwStart?String(S.bwStart):''),first:false};
  renderOB();
}
function renderOB(){
  const el=$('#ob');
  if(!OB){el.hidden=true;el.innerHTML='';document.body.style.overflow='';return}
  let n=0,first=[];
  if(DATE_RE.test(OB.start))for(let w=1;w<=12;w++){const g=genWeek(OB.start,w);n+=g.length;if(w===1)first=g}
  el.innerHTML=`<div class="ob-in">
    <div class="ob-hero" aria-hidden="true"><div><span class="kick">NULLROIDS · ONE LEGION. ONE VISION.</span><b>DOMINUS NULL</b><em>THE ARCHITECT OF PEACE</em></div></div>
    <p class="ob-quote">“Not through endless war, but through lasting peace — that is true power.”</p>
    <div class="brand"><svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="nmark2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4cc9ff"/><stop offset=".55" stop-color="#6c8cff"/><stop offset="1" stop-color="#a56bff"/></linearGradient></defs><g transform="matrix(1 0 -0.16 1 2.6 0)"><path d="M5 27V5h5.4L21 20.5V5h5v22h-5.4L10 11.5V27Z" fill="url(#nmark2)"/></g></svg><div><div class="tape">${OB.first?'INITIATION':'RECONFIGURE'}</div></div></div>
    <h2 id="ob-title" style="margin-top:18px">30 MINUTES A DAY. NO EQUIPMENT. BUILT UP FROM ZERO.</h2>
    <p class="mute">Twelve weeks. Three phases. Six days a week. Configure the protocol.</p>
    <div class="hazard"></div>
    <div class="q"><span>01</span>START DATE</div>
    <div class="field"><label for="obstart">WEEK 1 = THE MON–SUN WEEK CONTAINING THIS DATE</label><input type="date" id="obstart" value="${esc(OB.start)}"></div>
    <div class="q"><span>02</span>THE WEEK</div>
    <div class="card flat"><div class="tw"><table><tr><th>DAY</th><th>FOCUS</th></tr>${wkSchedule.map(([d,f])=>`<tr><td class="n">${d}</td><td>${f}</td></tr>`).join('')}</table></div>
      <p class="mono mute" style="font-size:11px;margin-top:6px">5 MIN WARM-UP · 20 MIN MAIN WORK · 5 MIN COOL-DOWN · WEEKS 1–2: 2 SETS ONLY</p></div>
    <div class="q"><span>03</span>CURRENT BODYWEIGHT <small style="font-size:12px;letter-spacing:.1em;color:var(--mute)">(OPTIONAL)</small></div>
    <div class="field"><label for="obbw">KG — USED ONLY FOR THE BODYWEIGHT TRACKER</label><input id="obbw" inputmode="decimal" value="${esc(OB.bw)}" placeholder="optional"></div>
    <div class="card flat"><div class="kick">GENERATED SCHEDULE</div><p class="mono" style="font-size:13px;margin-top:4px">${first.length?`${n} SESSIONS · 12 WEEKS · 3 PHASES<br><span class="mute">FIRST: ${first.slice(0,3).map(s=>shortDate(s.date)+' '+W[s.key].name).join(' · ')}</span>`:'—'}</p></div>
    <button class="btn xl block" data-act="ob-go">${OB.first?'INITIATE PROTOCOL':'SAVE PROTOCOL'}</button>
    ${OB.first?'':'<button class="btn ghost block" style="margin-top:10px" data-act="ob-cancel">CANCEL</button>'}
  </div>`;
  el.hidden=false;document.body.style.overflow='hidden';
}
function applySetup(){
  if(!DATE_RE.test(OB.start)){toast('SET A START DATE',true);return}
  const bws=String(OB.bw??'').trim(),bw=bws===''?null:parseFloat(bws);
  if(bw!==null&&!(bw>20&&bw<300)){toast('INVALID BODYWEIGHT',true);return}
  const first=!S.onboarded;
  S.start=OB.start;
  if(first&&bw!==null)S.bwStart=bw;
  if(bw!==null){const last=S.bw[S.bw.length-1],t=today();if(!last||last.kg!==bw){S.bw=S.bw.filter(x=>x.date!==t);S.bw.push({date:t,kg:bw});S.bw.sort((a,b)=>a.date<b.date?-1:1)}}
  S.onboarded=true;OB=null;S.tab='today';save();renderOB();render();window.scrollTo({top:0});
  toast(first?'PROTOCOL ARMED.':'PROTOCOL UPDATED.');
}

/* ---------- CHARTS ---------- */
function line(cv,pts){
  const dpr=window.devicePixelRatio||1,Wd=cv.clientWidth,H=cv.clientHeight;cv.width=Wd*dpr;cv.height=H*dpr;
  const c=cv.getContext('2d');c.scale(dpr,dpr);
  if(!pts.length)return;
  const ys=pts.map(p=>p.y);let lo=Math.min(...ys),hi=Math.max(...ys);if(lo===hi){lo-=1;hi+=1}const pr=(hi-lo)*.15;lo-=pr;hi+=pr;
  const dec=pts.every(p=>Number.isInteger(p.y))?0:1;
  const L=40,R=14,T=14,B=24,Xp=i=>pts.length===1?(L+(Wd-L-R)/2):L+i*(Wd-L-R)/(pts.length-1),Y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
  c.strokeStyle='#263269';c.fillStyle='#8a94c5';c.font='10px ui-monospace,monospace';c.lineWidth=1;
  for(let i=0;i<=3;i++){const v=lo+(hi-lo)*i/3,y=Y(v);c.beginPath();c.moveTo(L,y);c.lineTo(Wd-R,y);c.stroke();c.fillText(v.toFixed(dec),2,y+3)}
  const g=c.createLinearGradient(0,T,0,H-B);g.addColorStop(0,'rgba(123,92,255,.36)');g.addColorStop(1,'rgba(123,92,255,0)');
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(Xp(i),Y(p.y)):c.moveTo(Xp(i),Y(p.y)));
  c.lineTo(Xp(pts.length-1),H-B);c.lineTo(Xp(0),H-B);c.closePath();c.fillStyle=g;c.fill();
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(Xp(i),Y(p.y)):c.moveTo(Xp(i),Y(p.y)));
  c.strokeStyle='#3fb6ff';c.lineWidth=2.5;c.shadowColor='#3fb6ff';c.shadowBlur=8;c.stroke();c.shadowBlur=0;
  pts.forEach((p,i)=>{c.fillStyle='#05060f';c.strokeStyle='#eef2ff';c.lineWidth=2;c.beginPath();c.arc(Xp(i),Y(p.y),4,0,7);c.fill();c.stroke()});
  c.fillStyle='#8a94c5';c.textAlign='center';
  [0,pts.length-1].forEach(i=>c.fillText(pts[i].x.slice(5),Math.min(Math.max(Xp(i),L+12),Wd-R-12),H-6));
}
function drawCharts(){
  const cv=$('#cv');
  if(cv&&S.chartEx&&EX[S.chartEx]){
    const pts=S.logs.filter(l=>(l.sets[S.chartEx]||[]).length).map(l=>({x:l.date,y:Math.max(...l.sets[S.chartEx].map(s=>s.r))}));
    line(cv,pts);
  }
  const b=$('#cvb');if(b)line(b,S.bw.map(x=>({x:x.date,y:x.kg})));
}

/* ---------- RENDER ---------- */
const V={today:vToday,cal:vCal,plan:vPlan,progress:vProgress,fuel:vFuel,system:vSystem};
function render(){
  hud();
  document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.tab===S.tab;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('.sysbtn').classList.toggle('on',S.tab==='system');
  const ae=document.activeElement,fid=ae&&ae.tagName==='INPUT'&&ae.id?ae.id:null;
  const live=!!S.draft&&S.tab==='today';
  const v=$('#view');v.className='view'+(live?' live':'');v.innerHTML=V[S.tab]();
  $('#tabs [data-tab="today"]').classList.toggle('live',!!S.draft);
  document.body.classList.toggle('in-session',live);
  $('#rest').hidden=!(S.draft&&S.draft.rest&&S.tab!=='today');
  if(fid){const el=document.getElementById(fid);el&&el.focus({preventScroll:true})}
  syncWake();tick();
  requestAnimationFrame(drawCharts);
}
const keepScroll=fn=>{const y=window.scrollY;fn();window.scrollTo(0,y)};

/* ---------- EVENTS ---------- */
document.addEventListener('click',e=>{
  if(e.target.closest('a'))return;
  if(e.target.id==='modal'){closeModal();return}
  const t=e.target.closest('button,label');if(!t)return;
  const ds=t.dataset;
  if(S.draft||ds.start)audio();
  if(ds.tab){S.tab=ds.tab;save();render();window.scrollTo(0,0);return}
  if(ds.start){
    if(S.draft&&!confirm('A session is in progress. Discard it and start '+W[ds.start].name+'?'))return;
    startSession(ds.start);return}
  if(ds.warm!==undefined&&S.draft){const i=+ds.warm;S.draft.warm[i]=!S.draft.warm[i];save();keepScroll(render);return}
  if(ds.cool!==undefined&&S.draft){const i=+ds.cool;S.draft.cool[i]=!S.draft.cool[i];save();keepScroll(render);return}
  if(ds.habit){const t0=today(),D=S.daily[t0]||(S.daily[t0]={habits:{}});D.habits=D.habits||{};D.habits[ds.habit]=!D.habits[ds.habit];save();keepScroll(render);return}
  if(ds.done&&S.draft){
    const [id,i]=ds.done.split(':'),s=S.draft.sets[id][+i];
    let started=false;
    if(!s.done){if(!completeSet(id,+i))return;started=!!S.draft.rest}
    else s.done=false;
    save();keepScroll(render);
    if(started){const rp=$('#restPanel');rp&&rp.scrollIntoView({block:'start',behavior:RM.matches?'auto':'smooth'})}
    else if(S.draft.cx>=exList(S.draft).length)window.scrollTo({top:0,behavior:RM.matches?'auto':'smooth'});
    return
  }
  if(ds.step&&S.draft){
    const [id,i,f,dv]=ds.step.split(':'),s=S.draft.sets[id][+i];
    const v=Math.max(0,(parseFloat(s[f])||0)+ +dv);
    s[f]=String(Math.round(v));save();keepScroll(render);
    const el=document.getElementById(`st-${id}-${i}-${f}`);el&&el.parentElement.querySelector(`[data-step="${ds.step}"]`)?.focus({preventScroll:true});
    return
  }
  if(ds.goex!==undefined&&S.draft){
    const n=exList(S.draft).length;S.draft.cx=Math.max(-1,Math.min(n,+ds.goex));if(S.draft.cx>=n)S.draft.rest=null;S.draft.hold=null;save();render();
    const sb=$('.sbar');sb&&window.scrollTo({top:Math.max(0,sb.getBoundingClientRect().top+window.scrollY-80),behavior:RM.matches?'auto':'smooth'});return
  }
  if(ds.chart){S.chartEx=ds.chart;save();keepScroll(render);return}
  if(ds.del){if(confirm('Delete this session?')){S.logs.splice(+ds.del,1);save();keepScroll(render)}return}
  if(ds.calmode){S.calMode=ds.calmode;save();render();return}
  if(ds.calnav){
    const n=+ds.calnav;
    if(S.calMode==='week')S.calW=addDays(S.calW||mondayOf(today()),7*n);
    else{const ym=S.calM||today().slice(0,7),d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+n,1);S.calM=ymd(d).slice(0,7)}
    save();keepScroll(render);return
  }
  if(ds.day){S.calSel=ds.day;save();keepScroll(render);return}
  switch(ds.act){
    case 'rest-add':adjustRest(15);break;
    case 'rest-sub':adjustRest(-15);break;
    case 'rest-skip':if(S.draft&&S.draft.rest)endRest(false);break;
    case 'pause':setPause(true);break;
    case 'resume':setPause(false);break;
    case 'warm-go':if(S.draft){const nx=nextOpenEx(S.draft,0);S.draft.cx=nx<0?exList(S.draft).length:nx;save();render();window.scrollTo(0,0)}break;
    case 'hold-start':if(S.draft&&ds.hold){const [id,i]=ds.hold.split(':');S.draft.hold={id,i:+i,t0:Date.now()};save();keepScroll(render)}break;
    case 'hold-stop':if(S.draft&&S.draft.hold){const h=S.draft.hold,sec=Math.floor((Date.now()-h.t0)/1000);S.draft.hold=null;
      if(sec>0){S.draft.sets[h.id][h.i].r=String(sec);completeSet(h.id,h.i)}save();keepScroll(render);const rp=$('#restPanel');rp&&rp.scrollIntoView({block:'start'})}break;
    case 'end':if(S.draft){const tl=tally(S.draft);showModal(`<div class="tape red">END SESSION</div><h2 id="modal-title" class="big">STAND DOWN?</h2>
      <p class="mute">${tl.done}/${tl.total} sets complete · ${fmt(elapsed(S.draft))} on the clock.</p>
      <button class="btn block xl" data-act="finish" style="margin-top:16px" ${tl.done?'':'disabled'}>SAVE &amp; END</button>
      <button class="btn red block" data-act="discard" style="margin-top:10px">DISCARD SESSION</button>
      <button class="btn ghost block" data-act="close-modal" style="margin-top:10px">KEEP TRAINING</button>`)}break;
    case 'discard':S.draft=null;stopRest();closeModal();save();render();toast('SESSION DISCARDED');break;
    case 'abort':if(confirm('Abort session? Progress is discarded.')){S.draft=null;stopRest();save();render()}break;
    case 'finish':finishSession();break;
    case 'close-modal':closeModal();break;
    case 'setup':if(S.draft){toast('FINISH OR ABORT THE SESSION FIRST',true);break}openSetup(false);break;
    case 'ob-go':applySetup();break;
    case 'ob-cancel':OB=null;renderOB();break;
    case 'bw-save':{
      const v=parseFloat($('#bwi').value);if(!(v>20&&v<300)){toast('INVALID WEIGHT',true);break}
      const t0=today();S.bw=S.bw.filter(x=>x.date!==t0);S.bw.push({date:t0,kg:v});S.bw.sort((a,b)=>a.date<b.date?-1:1);save();keepScroll(render);toast('LOGGED');break}
    case 'export':{
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));
      a.download=`nightshift-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}
    case 'wipe':if(confirm('Erase ALL data? This cannot be undone.')){S=def();stopRest();save();render();openSetup(true)}break;
  }
});
document.addEventListener('input',e=>{
  const i=e.target;
  if(i.dataset.test){
    const [tw,k]=i.dataset.test.split(':');const v=parseFloat(i.value);
    if(!S.tests[tw])S.tests[tw]={};S.tests[tw][k]=isFinite(v)&&v>=0?v:null;save();return}
  if(i.dataset.ex&&S.draft){
    const {ex,f}=i.dataset;S.draft.sets[ex][+i.dataset.i][f]=i.value;save();
    document.querySelectorAll(`input[data-ex="${ex}"][data-i="${i.dataset.i}"][data-f="${f}"]`).forEach(o=>{if(o!==i)o.value=i.value});return}
  if(OB&&i.id==='obbw')OB.bw=i.value;
});
document.addEventListener('change',e=>{
  const i=e.target;
  if(OB&&i.id==='obstart'){OB.start=i.value;renderOB();return}
  if(i.id==='imp'&&i.files[0]){
    const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.logs))throw 0;S=clean(d,true);save();render();toast('IMPORTED')}catch(x){toast('BAD FILE',true)}};r.readAsText(i.files[0]);
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modal').hidden)closeModal();else if(OB&&!OB.first){OB=null;renderOB()}}});
window.addEventListener('resize',()=>requestAnimationFrame(drawCharts));
document.addEventListener('visibilitychange',()=>{syncWake();if(document.hidden)return;if(!S.draft)render();else tick()});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

render();
if(!S.onboarded)openSetup(true);
})();
