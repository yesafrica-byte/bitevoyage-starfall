(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Starfall=api})(globalThis,function(){
'use strict';
const W=480,H=640,STEP=1/60,MAX={enemies:44,shots:160,hostile:180,items:60,fx:80,drones:4},VERSION=1;
const MODES={classic:{name:'클래식',description:'12개 섹터 · 거대 보스 4회',limit:12},endless:{name:'인피니티',description:'끝없는 편대 · 최고 점수'},survival:{name:'서바이벌',description:'180초 생존 · 탄막 회피'},boss:{name:'보스 러시',description:'5종 수호자 연속 도전',limit:5},zen:{name:'힐링',description:'실패 없는 편안한 비행'}};
const DIFF={easy:{name:'초보',hp:1,speed:.82,fire:.75,lives:5},normal:{name:'중수',hp:1.2,speed:1,fire:1,lives:3},hard:{name:'고수',hp:1.42,speed:1.18,fire:1.25,lives:2}};
const SHIPS={nova:{name:'NOVA',desc:'균형형 · 기본 기체',speed:335,damage:1,armor:0,cost:0,color:'#66f0ef'},swift:{name:'VEGA',desc:'고속형 · 기동력 증가',speed:440,damage:.90,armor:0,cost:100,color:'#bb9cff'},aegis:{name:'AEGIS',desc:'중장갑 · 추가 보호막',speed:280,damage:1.16,armor:1,cost:250,color:'#ffd18a'}};
const BOSSES=[{name:'HELIX WARDEN',sub:'나선의 수호자',color:'#a499ff',kind:0},{name:'EMBER CROWN',sub:'별빛 용광로',color:'#ffb46f',kind:1},{name:'TIDAL ORACLE',sub:'중력의 파수꾼',color:'#70e1df',kind:2},{name:'ONYX MIRAGE',sub:'검은 성운',color:'#f07db9',kind:3},{name:'ZENITH PRIME',sub:'최종 경계',color:'#c9e7ff',kind:4}];
const UPGRADES={power:{name:'공격력 강화',desc:'공격력 +25%',max:5},rapid:{name:'연사 속도',desc:'연사 속도 증가',max:4},spread:{name:'확산 사격',desc:'측면 에너지탄 추가',max:3},shield:{name:'보호막 강화',desc:'최대 보호막 +1 · 최대 2칸 회복',max:3},drone:{name:'지원 드론',desc:'최대 4기 · 3호 좌측 / 4호 우측 방어 및 추격',max:4},homing:{name:'유도탄',desc:'적을 추적하는 보조탄',max:3},pierce:{name:'관통탄',desc:'추가 관통 횟수 +1',max:2},magnet:{name:'자석 수집',desc:'아이템 자동 흡수 범위 확장',max:3}};
// Distinct color AND short label/symbol keep the rare crystal readable without clutter.
const CRYSTALS={power:{label:'공격력',color:'#ffb184',symbol:'↑'},rapid:{label:'연사',color:'#f8c96a',symbol:'»'},spread:{label:'확산',color:'#8bedff',symbol:'↗'},shield:{label:'보호막',color:'#80b6ff',symbol:'⬡'},drone:{label:'드론',color:'#c4a7ff',symbol:'✦'},homing:{label:'유도탄',color:'#f3a4da',symbol:'◎'},pierce:{label:'관통탄',color:'#e4ecff',symbol:'➤'},magnet:{label:'자석',color:'#8df1b0',symbol:'∩'},bonus:{label:'보너스',color:'#ffd985',symbol:'+'}};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),finite=x=>Number.isFinite(x),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function hash(str){let h=2166136261;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
const today=(now=Date.now())=>new Date(now+32400000).toISOString().slice(0,10);
function rnd(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function money(n){return Math.max(0,Math.min(1000000000,Math.floor(Number(n)||0)))}
function profile(raw={}){raw=raw&&typeof raw==='object'?raw:{};let owned=['nova'];if(Array.isArray(raw.owned))for(const k of ['swift','aegis'])if(raw.owned.includes(k))owned.push(k);return {v:1,credits:money(raw.credits),owned,ship:owned.includes(raw.ship)?raw.ship:'nova',tech:{power:clamp(money(raw.tech?.power),0,3),guard:clamp(money(raw.tech?.guard),0,3),pulse:clamp(money(raw.tech?.pulse),0,3)},records:raw.records&&typeof raw.records==='object'&&!Array.isArray(raw.records)?Object.fromEntries(Object.entries(raw.records).filter(([k,v])=>/^(classic|endless|survival|boss|zen|daily)\|(easy|normal|hard|\d{4}-\d{2}-\d{2})$/.test(k)&&v&&typeof v==='object').slice(-100).map(([k,v])=>[k,{best:money(v.best),wave:money(v.wave),runs:money(v.runs),wins:money(v.wins),combo:money(v.combo)}])):{},completed:Array.isArray(raw.completed)?raw.completed.filter(x=>typeof x==='string').slice(-100):[],totalRuns:money(raw.totalRuns),totalKills:money(raw.totalKills),totalWins:money(raw.totalWins)}}
function buy(p,key){if(SHIPS[key]){if(p.owned.includes(key)){p.ship=key;return true}if(p.credits<SHIPS[key].cost)return false;p.credits-=SHIPS[key].cost;p.owned.push(key);p.ship=key;return true}if(!Object.hasOwn(p.tech,key))return false;let lv=p.tech[key],cost=80*(lv+1);if(lv>=3||p.credits<cost)return false;p.credits-=cost;p.tech[key]++;return true}
function create(o={}){
 let mode=MODES[o.mode]?o.mode:'classic',diff=DIFF[o.diff]?o.diff:'easy',daily=typeof o.daily==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(o.daily)?o.daily:'',p=profile(o.profile);
 if(daily){mode='classic';diff='normal'}
 let ship=daily?'nova':p.ship,tech=daily?{power:0,guard:0,pulse:0}:p.tech,seed=daily?hash('STARFALL|'+daily):((Number(o.seed)>>>0)||hash(Date.now()+'|'+mode+'|'+Math.random()));
 return {v:VERSION,id:typeof o.id==='string'?o.id:seed.toString(36)+'-'+Date.now().toString(36),seed,rng:seed,mode,diff,daily,ship,tech:{...tech},phase:'ready',time:0,wave:1,waveTime:0,spawnLeft:0,spawnClock:0,intermission:0,bossIndex:0,nextEnemyId:1,score:0,kills:0,combo:0,maxCombo:0,comboClock:0,xp:0,level:1,need:16,credits:0,lives:DIFF[diff].lives,player:{x:W/2,y:H-86,tx:W/2,ty:H-86,r:10,shield:1+SHIPS[ship].armor+tech.guard,inv:0,fire:0,drone:0,seek:0,pulse:35+tech.pulse*10},upgrades:Object.fromEntries(Object.keys(UPGRADES).map(k=>[k,0])),choices:[],enemies:[],shots:[],hostile:[],items:[],fx:[],drones:[],crystals:0,boost:null,hazard:null,shotsFired:0,hits:0,notice:'',noticeT:0}
}
function emit(a,o,max){if(a.length>=max)return false;a.push(o);return true}
function announce(s,text){s.notice=text;s.noticeT=2}
function burst(s,x,y,color='#9affea',big=false){emit(s.fx,{x,y,color,life:big?.8:.35,max:big?.8:.35,size:big?65:23,seed:rnd(s)*6.283},MAX.fx)}
function start(s){if(s.phase!=='ready')return false;s.phase='play';beginWave(s);return true}
function maxShield(s){return 1+SHIPS[s.ship].armor+s.tech.guard+s.upgrades.shield}
// Late-game scaling is capped; early classic, daily and healing keep their original balance.
function late(s){return !s.daily&&(s.mode==='endless'&&s.wave>=20||s.mode==='survival'&&s.wave>=12)}
function specialEnabled(s){return !s.daily&&s.mode!=='zen'&&(s.mode==='boss'||s.mode==='classic'&&s.wave>=6||s.mode==='endless'&&s.wave>=8||s.mode==='survival'&&s.wave>=8)}
// V1.4: fixed sector scaling, not dependent on player upgrades. Timed survival,
 // daily/healing and first boss of classic/endless/boss rush keep their old balance.
function ascension(s){return !s.daily&&(s.mode==='endless'&&s.wave>=8||s.mode==='classic'&&s.wave>=6||s.mode==='boss'&&s.wave>=2)}
function legacyBossHP(s,diff=s.diff){const base=(58+s.wave*14)*(s.mode==='boss'?1.15:1)*DIFF[diff].hp;
 if(late(s))return Math.round(Math.min(820,Math.min(540,base)+Math.max(0,Math.min(190,(s.wave-18)*4))*(diff==='easy'?.8:diff==='hard'?1.25:1)));
 return Math.min(540,Math.round(base*(s.mode==='boss'?1.12:1)));
}
function endlessBonus(w){
 const anchors=[[8,12],[12,40],[16,88],[20,100],[40,150],[80,158]];
 for(let i=1;i<anchors.length;i++){const [a,x]=anchors[i-1],[b,y]=anchors[i];if(w<=b)return Math.round(x+(y-x)*(w-a)/(b-a))}
 return 158;
}
function bossHP(s){
 const old=legacyBossHP(s);if(!ascension(s))return old;
 const weight=s.diff==='easy'?1:s.diff==='normal'?.60:.35;
 if(s.mode==='endless'){
  const bonus=endlessBonus(s.wave),easy=legacyBossHP(s,'easy')+bonus;
  // Preserve monotonic HP across difficulties even once the old HP curve flattens.
  const normal=Math.max(legacyBossHP(s,'normal')+Math.round(bonus*.60),easy+10);
  return s.diff==='easy'?easy:s.diff==='normal'?normal:Math.max(old+Math.round(bonus*.35),normal+10);
 }
 const rate=s.mode==='classic'?Math.min(.16,.055+(s.wave-6)*.0175):Math.min(.16,.075+(s.wave-2)*.025);
 return Math.round(old*(1+rate*weight));
}
function bossStage(s,e){
 if(!e||e.kind!=='boss'||!ascension(s))return 0;
 const f=e.hp/e.maxHp;return f<=.30?3:f<=.60?2:1;
}
function bossInterval(s,e){
 const stage=bossStage(s,e),base=e.hp<e.maxHp*.5?.77:1.1;
 // Middle phase adds existing denser patterns, not extra projectile families.
 // High difficulties already have fast cadence; phase 3 only modestly shortens it.
 const cadence=stage===3?(s.diff==='easy'?.70:s.diff==='normal'?.74:.76):stage===2?Math.min(base,.87):base;
 return Math.max(.38,cadence/DIFF[s.diff].fire);
}
function beginWave(s){
 s.waveTime=0;s.spawnClock=.45;s.intermission=0;s.hostile=[];s.shots=[];s.hazard=null;
 let boss=s.mode==='boss'||(s.mode==='classic'&&(s.wave%3===0||s.daily&&s.wave===6))||(s.mode==='endless'||s.mode==='zen')&&s.wave%4===0||s.mode==='survival'&&s.wave%4===0;
 if(boss){const k=s.mode==='boss'?(s.wave-1)%5:(s.bossIndex++)%5;let hp=bossHP(s);s.enemies.push({id:s.nextEnemyId++,kind:'boss',variant:k,x:W/2,y:-88,baseX:W/2,baseY:125,r:43,hp,maxHp:hp,age:0,fire:1.2,phase:0,seed:rnd(s)*6.283});s.spawnLeft=0;announce(s,'경계 수호자 · '+BOSSES[k].name)}
 else{s.spawnLeft=Math.min(24,9+s.wave*2+(s.mode==='survival'?4:0));announce(s,'SECTOR '+String(s.wave).padStart(2,'0'))}
}
function setTarget(s,x,y){if(!finite(x)||!finite(y))return;s.player.tx=clamp(x,18,W-18);s.player.ty=clamp(y,66,H-22)}
function spawn(s){let pattern=(s.wave-1)%5,idx=s.spawnLeft,k=rnd(s),kind=k>.83?'brute':k>.49?'orb':'wing',x=pattern===0?60+(idx%7)*60:pattern===1?(idx%2?65:W-65):pattern===2?50+rnd(s)*(W-100):pattern===3?W/2+Math.sin(idx*.93)*165:45+rnd(s)*(W-90);let y=-24-rnd(s)*35,hp=Math.round((kind==='brute'?9:kind==='orb'?4:2)*DIFF[s.diff].hp*(1+Math.min(s.wave,40)*.065)*(late(s)?1+Math.min(s.diff==='easy'?.08:.14,(s.wave-16)*.003):1));emit(s.enemies,{id:s.nextEnemyId++,kind,x,y,baseX:x,baseY:78+(idx%4)*40,r:kind==='brute'?19:kind==='orb'?14:12,hp,maxHp:hp,age:0,fire:1.1+rnd(s)*1.1,seed:rnd(s)*6.28,pattern},MAX.enemies)}
function fire(s,e,a,speed,r=4){emit(s.hostile,{x:e.x,y:e.y+e.r*.55,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r,ttl:7},MAX.hostile)}
function targeted(s,e,count,spread,speed){let a=Math.atan2(s.player.y-e.y,s.player.x-e.x);for(let i=0;i<count;i++)fire(s,e,a+(i-(count-1)/2)*spread,speed,4)}
function bossFire(s,e){let d=DIFF[s.diff],k=e.variant,phase=(bossStage(s,e)>=2||e.hp<e.maxHp*.5)?1:0,v=(115+Math.min(s.wave,24)*2)*d.speed;const t=e.age;
 if(k===0){for(let i=0;i<(phase?12:8);i++)fire(s,e,t*.55+i*Math.PI*2/(phase?12:8),v,4);targeted(s,e,3,.19,v*1.4)}
 if(k===1){for(let i=0;i<7;i++)fire(s,e,Math.PI*.16+i*Math.PI*.112,v*1.35,5);if(phase)targeted(s,e,5,.16,v)}
 if(k===2){for(let i=0;i<(phase?4:3);i++){let a=Math.PI/2+(i-1.5)*.25+Math.sin(t*.8)*.3;fire(s,e,a,v*1.4,5)}targeted(s,e,1,.1,v*1.7)}
 if(k===3){for(let i=0;i<8;i++)fire(s,e,i*Math.PI/4-t*.64,v*(i%2?1:1.35),4);if(phase)targeted(s,e,3,.28,v*1.5)}
 if(k===4){targeted(s,e,phase?7:5,.18,v*1.3);for(let i=0;i<8;i++)fire(s,e,i*Math.PI/4+t*.7,v,4)}
}
const HAZARD_NAMES={spiral:'나선 탄막',laser:'궤도 레이저',fan:'집중 부채꼴',seeker:'유도 에너지탄',twin:'쌍열 레이저'};
function prepareHazard(s,e){
 const count=e.specialCount||0; e.specialCount=count+1;
 const type=(count%2===1&&e.variant!==1&&e.variant!==4)?'laser':['spiral','laser','fan','seeker','twin'][e.variant];
 const rage=e.hp/e.maxHp<=.30;
 const warn=s.diff==='easy'?1.65:s.diff==='normal'?1.45:1.25, width=s.diff==='easy'?40:s.diff==='normal'?46:52;
 const x=clamp(s.player.x,width/2+4,W-width/2-4),xs=type==='twin'?[x,clamp(x+(x<W/2?130:-130),width/2+4,W-width/2-4)]:type==='laser'?[x]:[];
 const angle=Math.atan2(s.player.y-e.y,s.player.x-e.x);
 s.hazard={owner:e.id,seq:e.specialCount,type,phase:'warn',left:warn,total:warn,xs,width,angle,hit:false,rage};
 // Cooldown starts only after this pattern finishes. No simultaneous special hazards.
 e.specialClock=late(s)?(rage?5.1:6.4)+(s.diff==='easy'?.9:s.diff==='hard'?-.6:0):(rage?5.2:6.2);
 if(ascension(s)&&rage)e.specialClock=Math.max(4.1,e.specialClock-(s.diff==='easy'?.55:s.diff==='normal'?.30:.10));
}
function fireSpecial(s,e,h){
 const speed=DIFF[s.diff].speed;
 if(h.type==='spiral'){for(let i=0;i<12;i++)fire(s,e,h.angle+i*Math.PI/6,140*speed,4);for(let i=0;i<8;i++)fire(s,e,h.angle+Math.PI/8+i*Math.PI/4,98*speed,4);}
 if(h.type==='fan'){for(let i=-4;i<=4;i++)fire(s,e,h.angle+i*.15,178*speed,4);}
 if(h.type==='seeker'){for(let i of [-1,1]){let a=h.angle+i*.38;emit(s.hostile,{x:e.x+i*14,y:e.y+e.r*.5,vx:Math.cos(a)*124*speed,vy:Math.sin(a)*124*speed,r:6,ttl:5,seekT:1.45,kind:'seeker'},MAX.hostile)}}
}
function updateHazard(s,dt){
 const e=s.enemies.find(e=>e.kind==='boss'&&!e.dead&&e.y>=100);
 if(!e||!specialEnabled(s)||s.phase!=='play'){s.hazard=null;return}
 if(s.hazard&&s.hazard.owner!==e.id)s.hazard=null;
 if(!s.hazard){if(!finite(e.specialClock))e.specialClock=ascension(s)?(s.diff==='easy'?1.45:s.diff==='normal'?1.80:2.00):(late(s)?2.2:2.8);
    e.specialClock-=dt;if(e.specialClock<=0)prepareHazard(s,e);return;}
 const h=s.hazard;h.left-=dt;
 if(h.phase==='warn'&&h.left<=0){h.phase='fire';h.total=h.xs.length?.60:.32;h.left=h.total;fireSpecial(s,e,h)}
 if(h.phase==='fire'){
   // Locked columns are not projectiles, so supporting drones cannot erase them.
   if(h.left>0&&h.xs.length&&!h.hit&&h.xs.some(x=>Math.abs(s.player.x-x)<h.width/2+s.player.r)&&s.phase==='play'&&s.player.inv<=0){h.hit=true;hitPlayer(s,'laser');}
   if(h.left<=0||s.phase!=='play'){s.hazard=null;e.fire=Math.max(.55,e.fire)}
 }
}
function playerShot(s,x,y,vx,vy,damage,kind='beam',pierce=0){if(emit(s.shots,{x,y,vx,vy,damage,r:kind==='seek'?5:4,kind,pierce,ttl:2.8,last:-1,hitIds:[]},MAX.shots))s.shotsFired++}
function shoot(s){let p=s.player,u=s.upgrades,damage=SHIPS[s.ship].damage*(1+s.tech.power*.13+u.power*.25);playerShot(s,p.x,p.y-17,0,-580,damage,'beam',u.pierce);for(let i=1;i<=u.spread;i++){let v=64*i;playerShot(s,p.x-9,p.y-10,-v,-530,damage*.73,'beam',u.pierce);playerShot(s,p.x+9,p.y-10,v,-530,damage*.73,'beam',u.pierce)}}
function choices(s){let pool=Object.keys(UPGRADES).filter(k=>s.upgrades[k]<UPGRADES[k].max),choices=[];while(pool.length&&choices.length<3)choices.push(pool.splice(Math.floor(rnd(s)*pool.length),1)[0]);return choices}
function levelUp(s){if(s.phase!=='play'||s.xp<s.need)return;s.xp-=s.need;s.level++;s.need=Math.min(150,Math.round(s.need*1.23+3));s.choices=choices(s);if(s.choices.length)s.phase='upgrade';else{s.player.pulse=Math.min(100,s.player.pulse+25);announce(s,'최대 강화 · 펄스 충전')}}
function gainUpgrade(s,key,source){
 if(!Object.hasOwn(UPGRADES,key)||s.upgrades[key]>=UPGRADES[key].max)return false;
 s.upgrades[key]++;if(key==='drone')syncDrones(s);if(key==='shield')s.player.shield=Math.min(maxShield(s),s.player.shield+2);
 s.boost={key,level:s.upgrades[key],at:s.time,source};refreshCrystals(s);return true;
}
function upgrade(s,key){if(s.phase!=='upgrade'||!s.choices.includes(key)||!gainUpgrade(s,key,'level'))return false;s.choices=[];s.phase='play';levelUp(s);return true}
function refreshCrystals(s){
 // A crystal that becomes obsolete due to a level-up changes appearance AND reward before pickup.
 for(const item of s.items)if(item.reward&&item.reward!=='bonus'&&s.upgrades[item.reward]>=UPGRADES[item.reward].max)item.reward='bonus';
}
function dropCrystal(s,e){
 // Use an independent deterministic hash: no extra calls to the original gameplay RNG.
 if(s.items.length>=MAX.items||s.items.some(a=>a.reward&&!a.dead))return;
 if(e.kind==='boss'&&((s.daily&&s.wave>=6)||(s.mode==='classic'&&s.wave>=12)||(s.mode==='boss'&&s.wave>=5)))return;
 const h=hash([s.seed,e.id,'crystal-v120'].join('|'));
 if(e.kind!=='boss'&&(h%1000)>=(e.kind==='brute'?55:30))return;
 const pool=Object.keys(UPGRADES).filter(k=>s.upgrades[k]<UPGRADES[k].max);
 const reward=pool.length?pool[hash(h+'|type')%pool.length]:'bonus';
 emit(s.items,{x:clamp(e.x,17,W-17),y:clamp(e.y+14,42,H-26),v:0,age:0,reward},MAX.items);
}
function collectCrystal(s,item){
 if(s.phase!=='play')return;let key=item.reward;
 if(key!=='bonus'&&!gainUpgrade(s,key,'crystal'))key='bonus';
 if(key==='bonus'){s.score+=500;s.boost={key,level:500,at:s.time,source:'crystal'};}
 s.crystals++; // Count only collected rare crystals, never ordinary XP or expired specials.
 impact(s,s.player.x,s.player.y,CRYSTALS[key].color,true);
}
// Transient, capped VFX; never persisted or used as damage state.
function laserImpact(s,loss,lifeLost=false){
 const p=s.player,span=.68;
 if(s.fx.length>=MAX.fx){const i=s.fx.findIndex(f=>f.kind==='impact');s.fx.splice(i<0?0:i,1)}
 s.fx.push({kind:'laserHit',x:p.x,y:p.y,color:'#ff746e',life:span,max:span,size:42,seed:0,loss,lifeLost});
 announce(s,lifeLost?'레이저 피격 · 기체 -1':'레이저 피격 · 보호막 -'+loss);
}
function hitPlayer(s,source='normal'){
 let p=s.player;if(p.inv>0)return;
 if(s.mode==='zen'){p.inv=1.1;burst(s,p.x,p.y,'#8ffff1');return}
 const laser=source==='laser';
 if(p.shield>0){
  // No overflow into a life: even 1 remaining shield absorbs this entire hit.
  const loss=Math.min(p.shield,laser&&s.diff!=='easy'?2:1);
  p.shield-=loss;p.inv=1.25;
  if(laser){rnd(s); /* Retain the legacy shield-burst RNG advance. */ laserImpact(s,loss)}else{announce(s,'보호막 충격');burst(s,p.x,p.y,'#77f2ef')}
  return;
 }
 s.lives--;s.combo=0;p.inv=2;s.hostile=[];burst(s,p.x,p.y,'#ffb184',true);
 if(s.lives<=0)s.phase='over';else{s.player.shield=1;announce(s,'기체 회복 · '+s.lives+'기 남음')}
 if(laser)laserImpact(s,1,true);
}
function bossFX(s,e,kind,stage=0){
 const life=kind==='bossDefeat'?1.18:.62;
 if(s.fx.length>=MAX.fx){const i=s.fx.findIndex(f=>f.kind==='impact'||f.kind==='bossPhase');s.fx.splice(i<0?0:i,1)}
 s.fx.push({kind,x:e.x,y:e.y,stage,color:kind==='bossDefeat'?BOSSES[e.variant].color:stage===3?'#ff746f':'#ffd18a',life,max:life,size:kind==='bossDefeat'?125:64,seed:e.id*.71});
}
function kill(s,e){if(e.dead)return;e.dead=true;s.kills++;s.combo=s.comboClock>0?s.combo+1:1;s.comboClock=2.6;s.maxCombo=Math.max(s.maxCombo,s.combo);let base=e.kind==='boss'?1200:e.kind==='brute'?110:65;s.score+=Math.round(base*(1+Math.min(20,s.combo)*.06));s.credits+=e.kind==='boss'?22:1;s.player.pulse=Math.min(100,s.player.pulse+(e.kind==='boss'?25:4));if(e.kind==='boss'&&ascension(s)){rnd(s);bossFX(s,e,'bossDefeat')}else burst(s,e.x,e.y,e.kind==='boss'?BOSSES[e.variant].color:'#74edda',e.kind==='boss');let n=e.kind==='boss'?8:e.kind==='brute'?3:1;for(let i=0;i<n;i++)emit(s.items,{x:e.x+(rnd(s)-.5)*28,y:e.y+(rnd(s)-.5)*15,v:e.kind==='boss'?5:3,age:0},MAX.items);dropCrystal(s,e);if(e.kind==='boss'){s.hostile=[];s.hazard=null;if(!late(s)||s.diff==='easy')s.player.shield=Math.min(maxShield(s),s.player.shield+1);announce(s,'수호자 격파!')}}
function impact(s,x,y,color='#ffe5aa',big=false){
 // Cosmetic particles never consume the gameplay RNG. Reserve 20 FX slots for explosions.
 if(s.fx.length>=MAX.fx-20)return;
 const life=big?.26:.19;
 emit(s.fx,{kind:'impact',x,y,color,life,max:life,size:big?24:14,seed:(Math.sin(x*12.9898+y*78.233+s.time*5)*43758.5453)%6.283},MAX.fx);
}
function damage(s,e,n,point){if(e.dead)return;const was=bossStage(s,e);e.hp-=n;s.hits++;e.hitFlash=.11;
 if(point){let dx=point.x-e.x,dy=point.y-e.y,d=Math.hypot(dx,dy)||1,r=Math.min(d,e.r*.93);impact(s,e.x+dx/d*r,e.y+dy/d*r,point.kind==='drone'?'#83ffdc':point.kind==='seek'?'#e2b8ff':'#fff0b7',e.kind==='boss')}
 if(e.hp<=0)kill(s,e);else if(was&&bossStage(s,e)>was)bossFX(s,e,'bossPhase',bossStage(s,e))
}
// Return the earliest point of contact along this frame's projectile segment.
function segmentHit(x,y,ex,ey,cx,cy,r){
 const dx=ex-x,dy=ey-y,ox=x-cx,oy=y-cy,A=dx*dx+dy*dy,C=ox*ox+oy*oy-r*r;
 if(C<=0)return 0;if(A<1e-12)return null;const B=ox*dx+oy*dy,D=B*B-A*C;if(D<0)return null;
 const t=(-B-Math.sqrt(D))/A;return t>=0&&t<=1?t:null;
}
const DRONE_SLOTS=[[-31,7],[31,7],[-46,41],[46,41]];
function syncDrones(s){
 if(!Array.isArray(s.drones))s.drones=[];
 const n=clamp(s.upgrades.drone||0,0,4),p=s.player;
 s.drones.length=Math.min(n,s.drones.length);
 for(let i=s.drones.length;i<n;i++){
  const slot=DRONE_SLOTS[i];s.drones.push({x:clamp(p.x+slot[0],12,W-12),y:clamp(p.y+slot[1],15,H-14),vx:0,vy:0,aim:-Math.PI/2,fire:.1+i*.09,target:-1,role:'escort'});
 }
}
function updateDrones(s,dt){
 syncDrones(s);const p=s.player,assigned=new Set(),claimed=new Set();
 for(let i=0;i<s.drones.length;i++){
   const a=s.drones[i],support=i>=2,side=i%2?1:-1,slot=DRONE_SLOTS[i],reach=support?170:120;
   let tx=p.x+slot[0]+Math.sin(s.time*3+i)*4,ty=p.y+slot[1]+Math.cos(s.time*3+i)*3;
   let target=null,priority=-Infinity,orb=null,closest=150;
   if(support){for(const b of s.hostile){if(b.dead||claimed.has(b)||side*(b.x-p.x)<-8)continue;const n=distance(b,p);
     // Only a nearby incoming game projectile, and only the support wing, can be intercepted.
     if(n<closest&&(p.x-b.x)*b.vx+(p.y-b.y)*b.vy>0){closest=n;orb=b}
   }}
   if(orb)claimed.add(orb);
   if(!orb){for(const e of s.enemies){if(e.dead||e.y<0||e.y>H+15||support&&side*(e.x-p.x)<-12)continue;let range=distance(e,p);if(range>(support?255:220))continue;
     let rank=190-distance(e,a)*.55+(e.id===a.target?18:0)+(e.x-p.x)*side*.12+(support&&e.y>p.y-75?34:0)-(assigned.has(e.id)?80:0);
     if(rank>priority){target=e;priority=rank;}
   }}
   if(orb){tx=orb.x;ty=orb.y;a.role='guard';a.target=-1;a.aim=Math.atan2(orb.y-a.y,orb.x-a.x)}
   else if(target){assigned.add(target.id);a.target=target.id;a.role='pursuit';const ang=Math.atan2(target.y-p.y,target.x-p.x);
     tx=target.x-Math.cos(ang)*34+side*16;ty=target.y-Math.sin(ang)*34;
   }else{a.target=-1;a.role=distance(a,{x:tx,y:ty})>18?'return':'escort';}
   let dx=tx-p.x,dy=ty-p.y,n=Math.hypot(dx,dy);if(n>reach){tx=p.x+dx/n*reach;ty=p.y+dy/n*reach}
   if(support)tx=side<0?Math.min(tx,p.x-12):Math.max(tx,p.x+12);
   tx=clamp(tx,12,W-12);ty=clamp(ty,15,H-14);dx=tx-a.x;dy=ty-a.y;n=Math.hypot(dx,dy);let speed=Math.min(support?292:265,n*7),f=Math.min(1,dt*11);
   a.vx+=(n?dx/n*speed-a.vx:-a.vx)*f;a.vy+=(n?dy/n*speed-a.vy:-a.vy)*f;
   a.x=clamp(a.x+a.vx*dt,12,W-12);a.y=clamp(a.y+a.vy*dt,15,H-14);
   // Prevent the wing from being left behind during a fast player movement.
   dx=a.x-p.x;dy=a.y-p.y;n=Math.hypot(dx,dy);if(n>reach+18){a.x=p.x+dx/n*(reach+18);a.y=p.y+dy/n*(reach+18)}
   if(support){let lane=side<0?Math.max(12,p.x-12):Math.min(W-12,p.x+12);if(side*(a.x-lane)<0){a.x=lane;if(side*a.vx<0)a.vx=0}}
   a.x=clamp(a.x,12,W-12);a.y=clamp(a.y,15,H-14);
   if(target)a.aim=Math.atan2(target.y-a.y,target.x-a.x);
   else if(orb)a.aim=Math.atan2(orb.y-a.y,orb.x-a.x);
   else a.aim=-Math.PI/2;
   a.fire=Math.max(0,a.fire-dt);
   if(orb&&!orb.dead&&distance(a,orb)<27&&a.fire<=0){orb.dead=true;impact(s,orb.x,orb.y,'#8ffff1');a.fire=1.05;}
   else if(target&&!target.dead&&a.fire<=0){playerShot(s,a.x+Math.cos(a.aim)*9,a.y+Math.sin(a.aim)*9,Math.cos(a.aim)*455,Math.sin(a.aim)*455,support?.67:.76,'drone',0);a.fire=support?.54:.45;}
   else if(!target&&!orb&&s.enemies.some(e=>!e.dead&&e.y<a.y)&&a.fire<=0){playerShot(s,a.x,a.y-9,0,-475,.65,'drone',0);a.fire=support?.62:.5;}
 }
}
function pulse(s){if(s.phase!=='play'||s.player.pulse<100)return false;s.player.pulse=0;s.player.inv=Math.max(s.player.inv,1.2);s.hostile=[];if(s.hazard){let e=s.enemies.find(e=>e.id===s.hazard.owner);if(e)e.specialClock=Math.max(3,e.specialClock||0);s.hazard=null;}for(const e of s.enemies)damage(s,e,e.kind==='boss'?16:12);burst(s,W/2,H*.58,'#81fff1',true);announce(s,'NOVA PULSE · 탄막 소거');return true}
function finishWave(s){if(s.phase!=='play')return;let win=(s.daily&&s.wave>=6)||(s.mode==='classic'&&s.wave>=12)||(s.mode==='boss'&&s.wave>=5);if(win){s.phase='clear';s.score+=500+s.lives*100;return}s.wave++;s.hazard=null;s.player.pulse=Math.min(100,s.player.pulse+12);if(!late(s)||s.diff!=='hard'||s.wave%2===0)s.player.shield=Math.min(maxShield(s),s.player.shield+1);s.intermission=1.25;s.spawnLeft=0;s.hostile=[];if(!s.fx.some(f=>f.kind==='bossDefeat'))announce(s,'SECTOR '+s.wave+' 준비')}
function step(s,dt=STEP){
 if(s.phase!=='play')return;dt=clamp(finite(dt)?dt:STEP,0,.05);let p=s.player,u=s.upgrades,d=DIFF[s.diff];s.time+=dt;s.waveTime+=dt;s.noticeT=Math.max(0,s.noticeT-dt);s.comboClock=Math.max(0,s.comboClock-dt);if(!s.comboClock)s.combo=0;p.inv=Math.max(0,p.inv-dt);p.pulse=Math.min(100,p.pulse+dt*(1.45+s.tech.pulse*.32));let dx=p.tx-p.x,dy=p.ty-p.y,dist=Math.hypot(dx,dy),max=SHIPS[s.ship].speed*dt;if(dist>0){const f=Math.min(1,max/dist);p.x+=dx*f;p.y+=dy*f}
 if(s.intermission>0){s.intermission-=dt;if(s.intermission<=0)beginWave(s)}
 else if(s.spawnLeft>0){s.spawnClock-=dt;if(s.spawnClock<=0){spawn(s);s.spawnLeft--;s.spawnClock=Math.max(.18,.66-Math.min(s.wave,30)*.012)/d.fire}}
 p.fire-=dt;if(p.fire<=0){shoot(s);p.fire=Math.max(.085,.245-u.rapid*.032)}
 p.drone=0;
 p.seek-=dt;if(u.homing>0&&p.seek<=0){playerShot(s,p.x,p.y-10,0,-350,.95+u.homing*.45,'seek',0);p.seek=Math.max(.25,.87-u.homing*.16)}
 for(const e of s.enemies){if(e.dead)continue;e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.age+=dt;let speed=d.speed;if(e.kind==='boss'){e.y=Math.min(117,e.y+dt*83);e.x=W/2+Math.sin(e.age*(e.variant===3?.95:.62))*((e.variant===1)?95:124);if(e.y>=100&&!s.hazard){e.fire-=dt;if(e.fire<=0){bossFire(s,e);e.fire=bossInterval(s,e)}}}else{
 let target=e.baseY;e.y+=dt*(e.kind==='brute'?69:95)*speed;if(e.age<2.5)e.y=Math.min(target,e.y);if(e.age>=2.5)e.y+=dt*22*speed;
 e.x=clamp(e.baseX+Math.sin(e.age*(e.pattern===1?1.6:1.05)+e.seed)*(e.pattern===2?48:30),e.r,W-e.r);if(e.y>H+30){e.dead=true;continue}
 e.fire-=dt;if(e.y>24&&e.y<H-75&&e.fire<=0){targeted(s,e,e.kind==='brute'?3:1,.22,(e.kind==='orb'?178:147)*speed);e.fire=(e.kind==='brute'?1.8:2.7)/d.fire}
 if(distance(e,p)<e.r+p.r){hitPlayer(s);e.dead=true}
 }}
 updateDrones(s,dt);
 for(const b of s.shots){
  if(b.dead)continue;b.ttl-=dt;if(b.ttl<=0){b.dead=true;continue}
  if(b.kind==='seek'){let target=null,near=780;for(const e of s.enemies){if(e.dead)continue;let n=distance(e,b);if(n<near){near=n;target=e}}if(target){let a=Math.atan2(target.y-b.y,target.x-b.x);b.vx+=(Math.cos(a)*420-b.vx)*Math.min(1,dt*6);b.vy+=(Math.sin(a)*420-b.vy)*Math.min(1,dt*6)}}
  const x=b.x,y=b.y,ex=x+b.vx*dt,ey=y+b.vy*dt;let contacts=[];
  if(!Array.isArray(b.hitIds))b.hitIds=b.last>=0?[b.last]:[];
  for(const e of s.enemies){if(e.dead||b.hitIds.includes(e.id))continue;let t=segmentHit(x,y,ex,ey,e.x,e.y,e.r+b.r);if(t!==null)contacts.push({t,e})}
  contacts.sort((a,z)=>a.t-z.t||a.e.id-z.e.id);
  for(const {t,e} of contacts){if(e.dead)continue;const point={x:x+(ex-x)*t,y:y+(ey-y)*t,kind:b.kind};damage(s,e,b.damage,point);b.last=e.id;b.hitIds.push(e.id);if(b.pierce>0)b.pierce--;else{b.x=point.x;b.y=point.y;b.dead=true;break}}
  if(!b.dead){b.x=ex;b.y=ey;if(b.x<-20||b.x>W+20||b.y<-25||b.y>H+25)b.dead=true}
 }
 updateHazard(s,dt);
 for(const b of s.hostile){if(b.dead)continue;if(b.kind==='seeker'&&b.seekT>0){b.seekT=Math.max(0,b.seekT-dt);let a=Math.atan2(b.vy,b.vx),goal=Math.atan2(p.y-b.y,p.x-b.x),turn=Math.atan2(Math.sin(goal-a),Math.cos(goal-a)),v=Math.hypot(b.vx,b.vy);a+=clamp(turn,-dt*1.6,dt*1.6);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;}b.x+=b.vx*dt;b.y+=b.vy*dt;b.ttl-=dt;if(b.ttl<=0||b.x<-24||b.x>W+24||b.y<-30||b.y>H+25){b.dead=true;continue}if(distance(b,p)<b.r+p.r){b.dead=true;hitPlayer(s)}}
 for(const item of s.items){
  item.age+=dt;let rare=!!item.reward,n=distance(item,p),r=92+u.magnet*62;
  // Rare rewards must actually be collected; no automatic upgrade on expiry.
  if(n<r||!rare&&item.age>4.5){let a=Math.atan2(p.y-item.y,p.x-item.x),v=200+u.magnet*30,travel=Math.min(n,v*dt);item.x+=Math.cos(a)*travel;item.y+=Math.sin(a)*travel}else item.y+=(rare?27:38)*dt;
  if(distance(item,p)<(rare?22:20)&&s.phase==='play'){item.dead=true;if(rare)collectCrystal(s,item);else s.xp+=item.v}
  else if(item.age> (rare?14:10)||item.y>H+20){item.dead=true;if(!rare)s.xp+=Math.floor(item.v/2)}
 }
 for(const f of s.fx)f.life-=dt;s.enemies=s.enemies.filter(x=>!x.dead);s.shots=s.shots.filter(x=>!x.dead);s.hostile=s.hostile.filter(x=>!x.dead);s.items=s.items.filter(x=>!x.dead);s.fx=s.fx.filter(x=>x.life>0);
 if(s.phase!=='play'){s.hazard=null;return}if(s.mode==='survival'&&s.time>=180){s.phase='clear';s.hazard=null;s.score+=1000;return}levelUp(s);if(s.phase==='play'&&!s.intermission&&!s.spawnLeft&&!s.enemies.length)finishWave(s)
}
function snapshot(s){return JSON.parse(JSON.stringify({...s,fx:[]}))}
function restore(raw){try{
 if(!raw||raw.v!==1||!MODES[raw.mode]||!DIFF[raw.diff]||!SHIPS[raw.ship]||!['ready','play','upgrade','clear','over'].includes(raw.phase)||!Number.isInteger(raw.wave)||raw.wave<1||raw.wave>100000||typeof raw.id!=='string'||raw.id.length>80)return null;
 const s=JSON.parse(JSON.stringify(raw));if(!('crystals' in s))s.crystals=0;if(!('boost' in s))s.boost=null;if(!('hazard' in s))s.hazard=null;
 if(!Number.isSafeInteger(s.crystals)||s.crystals<0||s.crystals>1e9)return null;
 if(s.boost!==null){const b=s.boost;if(!b||!Object.hasOwn(CRYSTALS,b.key)||!['level','crystal'].includes(b.source)||!finite(b.at)||!Number.isInteger(b.level)||b.level<0||b.level>(b.key==='bonus'?500:UPGRADES[b.key].max))return null}
 if(!('drones' in s))s.drones=[];if(!Number.isInteger(s.seed)||s.seed<1||s.seed>4294967295||!Number.isInteger(s.rng)||s.rng<1||s.rng>4294967295)return null;for(const n of ['time','waveTime','spawnLeft','spawnClock','intermission','bossIndex','nextEnemyId','score','kills','combo','maxCombo','comboClock','xp','level','need','credits','lives','noticeT','shotsFired','hits'])if(!finite(s[n])||Math.abs(s[n])>1e9)return null;
 if(s.time<0||s.score<0||s.level<1||s.lives<0||s.need<1||s.spawnLeft<0||s.spawnLeft>24)return null;
 if(!s.player||!['x','y','tx','ty','r','shield','inv','fire','drone','seek','pulse'].every(k=>finite(s.player[k])&&Math.abs(s.player[k])<100000)||s.player.x<0||s.player.x>W||s.player.y<0||s.player.y>H||s.player.pulse<0||s.player.pulse>100)return null;
 for(const [k,cap] of Object.entries(MAX)){if(!Array.isArray(s[k])||s[k].length>cap||!s[k].every(x=>x&&finite(x.x)&&finite(x.y)&&Math.abs(x.x)<3000&&Math.abs(x.y)<3000))return null}
 if(!s.enemies.every(e=>['wing','orb','brute','boss'].includes(e.kind)&&['hp','maxHp','r','age','fire','seed','baseX','baseY'].every(k=>finite(e[k]))&&Number.isInteger(e.id)&&e.hp>0&&e.maxHp>=e.hp&&e.r>0&&(e.kind!=='boss'||Number.isInteger(e.variant)&&BOSSES[e.variant])))return null;
 if(!s.shots.every(b=>['beam','drone','seek'].includes(b.kind)&&['vx','vy','damage','r','ttl','pierce','last'].every(k=>finite(b[k])))||!s.hostile.every(b=>['vx','vy','r','ttl'].every(k=>finite(b[k])))||!s.items.every(b=>finite(b.v)&&b.v>=0&&finite(b.age)&&b.age>=0&&(!Object.hasOwn(b,'reward')||Object.hasOwn(CRYSTALS,b.reward)&&b.v===0))||s.items.filter(b=>b.reward).length>1)return null;
 if(!s.upgrades||!Object.keys(UPGRADES).every(k=>Number.isInteger(s.upgrades[k])&&s.upgrades[k]>=0&&s.upgrades[k]<=UPGRADES[k].max)||!s.tech||!['power','guard','pulse'].every(k=>Number.isInteger(s.tech[k])&&s.tech[k]>=0&&s.tech[k]<=3))return null;
 if(!Array.isArray(s.choices)||s.choices.length>3||!s.choices.every(k=>UPGRADES[k]&&s.upgrades[k]<UPGRADES[k].max)||s.phase==='upgrade'&&!s.choices.length)return null;
 if(s.daily&&(!/^\d{4}-\d{2}-\d{2}$/.test(s.daily)||s.mode!=='classic'||s.diff!=='normal'||s.ship!=='nova'||Object.values(s.tech).some(x=>x)))return null;
 if(!s.drones.every(a=>['x','y','vx','vy','aim','fire'].every(k=>finite(a[k])&&Math.abs(a[k])<3000)&&a.x>=0&&a.x<=W&&a.y>=0&&a.y<=H&&Number.isInteger(a.target)&&['escort','pursuit','guard','return'].includes(a.role)))return null;
 for(const b of s.shots){if(!('hitIds' in b))b.hitIds=b.last>=0?[b.last]:[];if(!Array.isArray(b.hitIds)||b.hitIds.length>3||!b.hitIds.every(Number.isSafeInteger)||new Set(b.hitIds).size!==b.hitIds.length)return null;}
 for(const e of s.enemies)if('hitFlash' in e&&(!finite(e.hitFlash)||e.hitFlash<0||e.hitFlash>.11))return null;
 if(s.hazard!==null){let h=s.hazard,owner=s.enemies.find(e=>e.id===h?.owner&&e.kind==='boss');
 if(!owner||!specialEnabled(s)||!Object.hasOwn(HAZARD_NAMES,h.type)||!['warn','fire'].includes(h.phase)||!Number.isSafeInteger(h.seq)||h.seq<1||!finite(h.left)||!finite(h.total)||h.left<=0||h.left>h.total+.0001||h.total>2||!finite(h.width)||h.width<36||h.width>54||!finite(h.angle)||Math.abs(h.angle)>Math.PI||typeof h.hit!=='boolean'||typeof h.rage!=='boolean'||!Array.isArray(h.xs)||h.xs.length!==(h.type==='twin'?2:h.type==='laser'?1:0)||!h.xs.every(x=>finite(x)&&x>=0&&x<=W))return null;
 }
 if(!s.enemies.every(e=>(e.specialClock===undefined||finite(e.specialClock)&&e.specialClock>=0&&e.specialClock<=10)&&(e.specialCount===undefined||Number.isSafeInteger(e.specialCount)&&e.specialCount>=0&&e.specialCount<=1000000)))return null;
 if(!s.hostile.every(b=>b.kind===undefined||b.kind==='seeker'&&finite(b.seekT)&&b.seekT>=0&&b.seekT<=1.45))return null;
 syncDrones(s);refreshCrystals(s);s.fx=[];return s
 }catch{return null}}
function record(p,s){if(!['clear','over'].includes(s.phase)||p.completed.includes(s.id))return false; if(s.time<1)return false;let k=s.daily?'daily|'+s.daily:s.mode+'|'+s.diff,r=p.records[k]||{best:0,wave:0,runs:0,wins:0,combo:0};r.best=Math.max(r.best,s.score);r.wave=Math.max(r.wave,s.wave);r.combo=Math.max(r.combo,s.maxCombo);r.runs++;if(s.phase==='clear'){r.wins++;p.totalWins++}p.records[k]=r;p.totalRuns++;p.totalKills+=s.kills;p.credits=money(p.credits+Math.min(400,s.credits+(s.phase==='clear'?30:0)));p.completed.push(s.id);p.completed=p.completed.slice(-100);return true}
return {W,H,STEP,MAX,MODES,DIFF,SHIPS,BOSSES,UPGRADES,CRYSTALS,HAZARD_NAMES,bossStage,clamp,hash,today,profile,buy,create,start,step,setTarget,upgrade,pulse,snapshot,restore,record,maxShield};
});
