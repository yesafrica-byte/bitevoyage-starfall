(function(root,factory){let api=factory();if(typeof module==='object')module.exports=api;else root.StarfallArt=api})(globalThis,function(){
const ENGINE=typeof module==='object'?require('./engine'):globalThis.Starfall,CRYSTALS=ENGINE.CRYSTALS;const W=480,H=640,colors=['#aa9bff','#ffae64','#65e4dd','#ef83be','#b6dcff'];
function rand(n){return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}}
function path(c,pts,fill,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.2;c.stroke()}}
const LABEL_FONT='bold 15px "Noto Sans CJK KR", "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
function crystalIcon(c,key){
 c.strokeStyle='#102437';c.fillStyle='#102437';c.lineWidth=1.9;c.lineCap='round';c.lineJoin='round';
 const line=(pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 switch(key){
  case 'power':line([[0,6],[0,-6]]);line([[-4,-2],[0,-6],[4,-2]]);break;
  case 'rapid':line([[-6,-4],[-2,0],[-6,4]]);line([[0,-4],[4,0],[0,4]]);break;
  case 'spread':line([[0,6],[0,0],[-5,-6]]);line([[0,0],[5,-6]]);line([[-6,-2],[-5,-6],[-1,-5]]);line([[1,-5],[5,-6],[6,-2]]);break;
  case 'shield':line([[0,-7],[-6,-4],[-5,2],[0,7],[5,2],[6,-4],[0,-7]]);break;
  case 'drone':path(c,[[0,-7],[2,-2],[7,0],[2,2],[0,7],[-2,2],[-7,0],[-2,-2]],'#102437');break;
  case 'homing':c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.stroke();line([[-8,0],[-4,0]]);line([[4,0],[8,0]]);line([[0,-8],[0,-4]]);line([[0,4],[0,8]]);break;
  case 'pierce':line([[-7,0],[6,0]]);line([[1,-5],[6,0],[1,5]]);line([[-3,-5],[-3,5]]);break;
  case 'magnet':c.beginPath();c.moveTo(-5,5);c.lineTo(-5,-1);c.arc(0,-1,5,Math.PI,0);c.lineTo(5,5);c.stroke();line([[-7,3],[-3,3]]);line([[3,3],[7,3]]);break;
  default:line([[-5,0],[5,0]]);line([[0,-5],[0,5]]);
 }
}
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function makeSprite(factory,k){let a=factory(192,192),c=a.getContext('2d');c.translate(96,96);let player=['nova','swift','aegis'].includes(k),boss=k.startsWith('boss'),n=boss?+k.slice(4):0,color=player?({nova:'#72f4ec',swift:'#c1a8ff',aegis:'#ffcd85'}[k]):boss?colors[n]:({wing:'#ff9479',orb:'#f2bf79',brute:'#af9cff'}[k]||'#f5a673');let hull=c.createLinearGradient(-58,-65,58,60);hull.addColorStop(0,'#e3f4ff');hull.addColorStop(.28,'#688da7');hull.addColorStop(.62,'#253d58');hull.addColorStop(1,'#0e2036');let dark='#14283e',edge=color,wing=player?(k==='swift'?66:k==='aegis'?60:52):boss?74:k==='brute'?62:48;
glow(c,0,0,85,color+'30');
if(player){path(c,[[0,-76],[-19,-32],[-wing,34],[-wing+4,53],[-23,40],[-12,62],[0,43],[12,62],[23,40],[wing-4,53],[wing,34],[19,-32]],hull,edge);path(c,[[0,-69],[-13,-8],[-9,35],[0,54],[9,35],[13,-8]],'#99bbd1',edge);for(let m of [-1,1]){path(c,[[m*22,-15],[m*(wing-5),36],[m*24,25]],dark);path(c,[[m*28,22],[m*45,39],[m*28,37]],color);path(c,[[m*14,40],[m*9,59],[m*4,42]],color)}}
else{let tip=boss?67:54;path(c,[[0,tip],[-20,30],[-wing,18],[-wing+6,-25],[-34,-(n%2?60:42)],[-12,-22],[0,-(n%3?56:66)],[12,-22],[34,-(n%2?60:42)],[wing-6,-25],[wing,18],[20,30]],hull,edge);for(let m of [-1,1]){path(c,[[m*16,10],[m*wing,12],[m*45,-24],[m*23,-32]],dark);path(c,[[m*24,11],[m*(wing-7),7],[m*37,-1]],color);if(boss)path(c,[[m*32,-38],[m*54,-50],[m*62,-23]],color,edge)}}
let g=c.createRadialGradient(-4,-7,1,0,0,boss?23:17);g.addColorStop(0,'#fff');g.addColorStop(.35,color);g.addColorStop(1,'#16384f');c.fillStyle=g;c.beginPath();c.ellipse(0,0,boss?20:12,boss?25:20,0,0,Math.PI*2);c.fill();c.strokeStyle=color;c.stroke();return a}
function create(canvas,factory){factory=factory||((w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a});let c=canvas.getContext('2d'),bg=factory(W,H),b=bg.getContext('2d'),r=rand(81277),stars=Array.from({length:145},()=>({x:r()*W,y:r()*H,z:.2+r()*.8})),sprites={};for(const k of ['nova','swift','aegis','wing','orb','brute',...colors.map((_,i)=>'boss'+i)])sprites[k]=makeSprite(factory,k);
const highlights={};for(const k of ['wing','orb','brute',...colors.map((_,i)=>'boss'+i)]){let a=factory(192,192),x=a.getContext('2d');x.drawImage(sprites[k],0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff5d4';x.fillRect(0,0,192,192);x.globalCompositeOperation='source-over';highlights[k]=a}
let grad=b.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#0b223c');grad.addColorStop(.45,'#090e23');grad.addColorStop(1,'#10182e');b.fillStyle=grad;b.fillRect(0,0,W,H);for(let i=0;i<24;i++)glow(b,r()*W,r()*H,70+r()*160,i%3===0?'#2d7eb01a':i%3===1?'#7557c01a':'#1e8b8c12');
function sprite(k,x,y,size){c.drawImage(sprites[k],x-size/2,y-size/2,size,size)}
function paintHazard(s,low,t,front){
 const h=s.hazard;if(!h||s.phase!=='play')return;const e=s.enemies.find(e=>e.id===h.owner&&!e.dead);if(!e)return;
 const warning=h.phase==='warn',color=warning?'#ffb081':'#ff6a70';
 if(!front){
  c.save();c.lineWidth=1.8;
  if(h.xs.length){for(const x of h.xs){let l=x-h.width/2;
    if(warning){c.fillStyle='#f26b5430';c.fillRect(l,48,h.width,H-48);c.strokeStyle='#ffb081';c.setLineDash([7,5]);c.strokeRect(l,48,h.width,H-48);c.setLineDash([]);c.fillStyle='#ffcb98';c.fillRect(l,48,h.width*Math.max(0,1-h.left/h.total),4);}
    else{c.fillStyle='#ff5c7645';c.fillRect(l-5,48,h.width+10,H-48);c.fillStyle='#ff6579b8';c.fillRect(l,48,h.width,H-48);c.fillStyle='#ffc6b4c4';c.fillRect(x-h.width*.19,48,h.width*.38,H-48);c.fillStyle='#fff9e7';c.fillRect(x-3,48,6,H-48);}
  }}else if(warning){c.strokeStyle=color;c.globalAlpha=.72;c.setLineDash([5,6]);if(h.type==='fan'||h.type==='seeker'){const angles=h.type==='fan'?[-.6,0,.6]:[-.38,.38];for(const a of angles){c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(h.angle+a)*680,e.y+Math.sin(h.angle+a)*680);c.stroke()}}else{c.beginPath();c.arc(e.x,e.y,58+5*Math.sin(t*5),0,Math.PI*2);c.stroke()}c.setLineDash([]);}
  c.restore();
 }else if(warning){c.save();c.font='bold 15px "Noto Sans CJK KR", "Malgun Gothic", sans-serif';c.textAlign='center';let msg=(h.rage?'위험 · ':'경고 · ')+ENGINE.HAZARD_NAMES[h.type]+' '+Math.max(0,h.left).toFixed(1)+'초';let w=Math.min(350,c.measureText(msg).width+20);c.fillStyle='#230e18e8';c.fillRect(W/2-w/2,45,w,25);c.strokeStyle='#ff9e7e';c.strokeRect(W/2-w/2,45,w,25);c.fillStyle='#ffddbc';c.fillText(msg,W/2,62);c.restore();}
}
function draw(s,low=false,t=s.time){c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.drawImage(bg,0,0);for(let i=0;i<(low?65:stars.length);i++){let a=stars[i],y=(a.y+t*(13+a.z*32))%H;c.fillStyle='rgba(195,224,255,'+(a.z*.64)+')';c.fillRect(a.x,y,1+a.z*.9,1+a.z*1.8)}
paintHazard(s,low,t,false);
// Trace each shot in its actual direction, behind the hulls; the impact is drawn last.
for(const b of s.shots){
 const speed=Math.hypot(b.vx,b.vy)||1,dx=b.vx/speed,dy=b.vy/speed,color=b.kind==='seek'?'#e4bbff':b.kind==='drone'?'#72efbf':'#90fff2',len=b.kind==='seek'?17:b.kind==='drone'?10:13;
 c.lineCap='round';if(!low){c.strokeStyle=color+'40';c.lineWidth=5;c.beginPath();c.moveTo(b.x-dx*(len+4),b.y-dy*(len+4));c.lineTo(b.x,b.y);c.stroke()}
 c.strokeStyle=color;c.lineWidth=b.kind==='seek'?3.6:2.6;c.beginPath();c.moveTo(b.x-dx*len,b.y-dy*len);c.lineTo(b.x,b.y);c.stroke();
 c.strokeStyle='#f8ffff';c.lineWidth=1.4;c.beginPath();c.moveTo(b.x-dx*4,b.y-dy*4);c.lineTo(b.x,b.y);c.stroke();c.lineCap='butt';
 if(!low&&b.kind==='seek'){c.fillStyle='#e6bcff';c.beginPath();c.arc(b.x,b.y,2.8,0,Math.PI*2);c.fill()}
}
for(const e of s.enemies){if(e.dead)continue;let boss=e.kind==='boss',k=boss?'boss'+e.variant:e.kind,size=boss?145:e.r*3.3;
 const stage=boss?ENGINE.bossStage(s,e):0;
 if(stage===3&&!low)glow(c,e.x,e.y,68,'#ff4f6348');
 sprite(k,e.x,e.y,size);
 if(stage>=2){
  c.save();const color=stage===3?'#ff746f':'#ffd18a',r=stage===3?51:46,rot=t*.7;
  if(stage===3&&!low)glow(c,e.x,e.y,36,'#ff5e6b66');
  c.strokeStyle=color;c.lineWidth=stage===3?2.4:1.6;c.globalAlpha=stage===3?.80:.64;
  for(let j=0;j<3;j++){let a=rot+j*Math.PI*2/3;c.beginPath();c.arc(e.x,e.y,r,a,a+.69);c.stroke()}
  if(stage===3){c.globalAlpha=.66;c.strokeStyle='#ffc3a1';c.lineWidth=1.8;c.beginPath();c.ellipse(e.x,e.y,16,21,0,0,Math.PI*2);c.stroke()}
  c.restore();
 }
 if(e.hitFlash>0){c.globalAlpha=Math.min(.60,e.hitFlash/.11*.65);c.drawImage(highlights[k],e.x-size/2,e.y-size/2,size,size);c.globalAlpha=1}
 let hp=e.hp/e.maxHp;
 if(hp<.42){let wobble=Math.sin(t*23+e.id),sx=e.x+e.r*.45,sy=e.y-e.r*.28;
 c.lineWidth=1.5;c.strokeStyle='#ffc18b';c.beginPath();c.moveTo(sx-3,sy+2);c.lineTo(sx+wobble*4,sy-4);c.lineTo(sx+4,sy+3);c.stroke();
 if(!low){c.fillStyle='#edb1a42c';c.beginPath();c.arc(sx+wobble*2,sy-5-Math.sin(t*4)*4,boss?8:4,0,Math.PI*2);c.fill()}
 }
 if(!boss&&e.maxHp>4){c.fillStyle='#071321';c.fillRect(e.x-13,e.y+e.r+4,26,3);c.fillStyle=hp<.3?'#ff7e6e':'#f8bb87';c.fillRect(e.x-13,e.y+e.r+4,26*Math.max(0,hp),3)}
}
// Normal XP stays tiny. Only one rare item can be on the field, and it has a readable label.
for(const a of s.items){if(a.reward)continue;c.save();c.translate(a.x,a.y);c.rotate(t*2);path(c,[[0,-5],[5,0],[0,5],[-5,0]],'#88f3d3','#d4fff5');c.restore()}
for(const a of s.items){if(!a.reward)continue;const d=CRYSTALS[a.reward],x=a.x,y=a.y; if(!d)continue;
 c.save();c.translate(x,y);if(!low)glow(c,0,0,22,d.color+'44');
 c.strokeStyle=d.color+'a0';c.lineWidth=1.4;c.beginPath();c.arc(0,0,15+Math.sin(t*3)*1.1,0,Math.PI*2);c.stroke();
 path(c,[[0,-12],[12,0],[0,12],[-12,0]],d.color,'#fff4cf');
 path(c,[[0,-12],[0,0],[-12,0]],'#ffffff55');path(c,[[0,0],[12,0],[0,12]],'#15243833');
 crystalIcon(c,a.reward);c.restore();
 c.save();c.textAlign='center';c.font=LABEL_FONT;const label=d.label+(a.reward==='bonus'?' +500':' +1');const tx=Math.max(40,Math.min(W-40,x)),ty=Math.min(H-8,y+32);c.lineWidth=3;c.strokeStyle='#07121f';c.strokeText(label,tx,ty);c.fillStyle=d.color;c.fillText(label,tx,ty);c.restore();
}
for(const b of s.hostile){if(b.kind==='seeker'){c.save();c.strokeStyle='#f7a2fa';c.lineWidth=1.7;c.beginPath();c.arc(b.x,b.y,b.r+3,0,Math.PI*2);c.stroke();c.restore();}c.beginPath();c.arc(b.x,b.y,b.r+1,0,Math.PI*2);c.fillStyle=b.kind==='seeker'?'#e19bff':'#fa765d';c.fill();c.beginPath();c.arc(b.x,b.y,b.r*.5,0,Math.PI*2);c.fillStyle='#fff1cb';c.fill()}
let p=s.player;if(p.inv===0||Math.floor(t*15)%2===0){if(!low)glow(c,p.x,p.y+17,24,'#5eeaff70');path(c,[[p.x-5,p.y+14],[p.x,p.y+34+Math.sin(t*40)*5],[p.x+5,p.y+14]],'#9eedff');sprite(s.ship,p.x,p.y,64);if(p.shield){c.beginPath();c.arc(p.x,p.y,26,0,Math.PI*2);c.strokeStyle='#73efe37a';c.lineWidth=1.8;c.stroke()}}
for(let i=0;i<(s.drones||[]).length;i++){
 const a=s.drones[i],speed=Math.hypot(a.vx,a.vy),heading=speed>18?Math.atan2(a.vy,a.vx):a.aim,color=i>=2?'#bba6ff':'#70f7db';
 if(!low&&speed>25){c.strokeStyle=color+'70';c.lineWidth=2;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(a.x-Math.cos(heading)*19,a.y-Math.sin(heading)*19);c.stroke()}
 c.save();c.translate(a.x,a.y);c.rotate(a.aim+Math.PI/2);sprite(i>=2?'swift':'nova',0,0,28);c.restore();
 if(a.role==='guard'){c.strokeStyle='#8dffdfbb';c.lineWidth=1.1;c.beginPath();c.arc(a.x,a.y,12,0,Math.PI*2);c.stroke()}
}
for(const f of s.fx){c.globalAlpha=Math.max(0,f.life/f.max);let v=1-f.life/f.max;c.strokeStyle=f.color;
 if(f.kind==='bossPhase'||f.kind==='bossDefeat'){
  const x=f.x,y=f.y,fade=1-v,defeat=f.kind==='bossDefeat',r=defeat?19+v*115:30+v*45;
  c.save();c.globalAlpha=fade*.85;
  if(!low&&defeat)glow(c,x,y,65+v*35,'#ffb77475');
  c.strokeStyle=f.color;c.lineWidth=defeat?3.3:2.5;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
  if(defeat){
   c.strokeStyle='#ffdba2';c.lineWidth=2;c.beginPath();c.arc(x,y,Math.max(4,r*.67),0,Math.PI*2);c.stroke();
   c.globalAlpha=fade*.85;c.fillStyle='#fff2c4';c.beginPath();c.arc(x,y,7+16*fade,0,Math.PI*2);c.fill();
   const n=low?6:16;
   for(let j=0;j<n;j++){let a=f.seed+j*Math.PI*2/n,dist=(.39+.57*((j*5)%7)/6)*r,px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist;
    c.save();c.translate(px,py);c.rotate(a+v*2);c.fillStyle=j%3===0?'#fff0c9':j%3===1?f.color:'#ff956d';c.fillRect(-3,-1.3,5+3*fade,2.6);c.restore();}
  }
  c.restore();c.globalAlpha=1;continue;
 }
 if(f.kind==='laserHit'){
 const x=f.x,y=f.y,r=20+v*25,fade=1-v;
 c.save();c.globalAlpha=fade;c.lineWidth=low?2:3;c.strokeStyle='#ff746e';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
 c.fillStyle='rgba(255,76,81,'+(.18*fade)+')';c.beginPath();c.arc(x,y,24,0,Math.PI*2);c.fill();
 c.strokeStyle='#fff1ca';c.lineWidth=1.8;
 const n=low?4:8;
 for(let j=0;j<n;j++){const a=j*Math.PI*2/n+.24,dx=Math.cos(a),dy=Math.sin(a),b=.35*(j%2?1:-1);
  c.beginPath();c.moveTo(x+dx*14,y+dy*14);c.lineTo(x+dx*r*.62-dy*7*b,y+dy*r*.62+dx*7*b);
  c.lineTo(x+dx*r*.79+dy*9*b,y+dy*r*.79-dx*9*b);c.lineTo(x+dx*(r+9),y+dy*(r+9));c.stroke();}
 if(!low){c.fillStyle='#fff1da';for(let j=0;j<6;j++){const a=j*Math.PI/3+.15;c.fillRect(x+Math.cos(a)*(r+5)-1,y+Math.sin(a)*(r+5)-1,2,2)}}
 const label=f.lifeLost?'기체 -1':'보호막 -'+f.loss;
 c.globalAlpha=Math.min(1,fade*2.5);c.font='bold 16px "Noto Sans CJK KR","Malgun Gothic",sans-serif';c.textAlign='center';
 const tx=Math.max(58,Math.min(W-58,x)),ty=y<140?y+54+v*10:y-40-v*10,w=Math.max(78,c.measureText(label).width+16);
 c.fillStyle='#25101ce8';c.fillRect(tx-w/2,ty-17,w,24);c.strokeStyle='#ff8c7b';c.lineWidth=1;c.strokeRect(tx-w/2,ty-17,w,24);c.fillStyle='#ffe0cc';c.fillText(label,tx,ty);
 c.restore();c.globalAlpha=1;continue;
 }
 if(f.kind==='impact'){let x=f.x,y=f.y,r=2+v*f.size;
 c.fillStyle='#fff7d7';c.beginPath();c.arc(x,y,Math.max(1.1,3.5*(1-v)),0,Math.PI*2);c.fill();
 c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
 for(let j=0;j<(low?3:6);j++){let a=f.seed+j*Math.PI*2/(low?3:6);c.beginPath();c.moveTo(x+Math.cos(a)*r*.42,y+Math.sin(a)*r*.42);c.lineTo(x+Math.cos(a)*r*1.23,y+Math.sin(a)*r*1.23);c.stroke()}
 c.globalAlpha=1;continue}
 c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,4+v*f.size,0,Math.PI*2);c.stroke();if(!low){for(let j=0;j<7;j++){let a=f.seed+j*.897;c.fillStyle=f.color;let x=f.x+Math.cos(a)*v*f.size,y=f.y+Math.sin(a)*v*f.size;c.save();c.translate(x,y);c.rotate(a+v*2);c.fillRect(-2,-1,f.size>30?7:4,2.5);c.restore()}}c.globalAlpha=1}
let boss=s.enemies.find(e=>e.kind==='boss');if(boss){
 const stage=ENGINE.bossStage(s,boss),color=stage===3?'#ff746f':stage===2?'#ffd18a':boss.hp<boss.maxHp*.5?'#ff9b80':colors[boss.variant];
 c.fillStyle='#06121de6';c.fillRect(48,12,384,29);c.fillStyle='#31425c';c.fillRect(63,31,354,4);
 c.fillStyle=color;c.fillRect(63,31,354*Math.max(0,boss.hp/boss.maxHp),4);
 c.font='bold 12px sans-serif';
 if(stage){c.textAlign='left';c.fillText(ENGINE.BOSSES[boss.variant].name,63,25);
  c.textAlign='right';c.font='bold 12px "Noto Sans CJK KR","Malgun Gothic",sans-serif';c.fillText(['','1 · 일반','2 · 강화','3 · 폭주'][stage],417,25);
  c.fillStyle='#dbe8ed99';for(const f of [.3,.6])c.fillRect(63+354*f-1,30,2,6)
 }else{c.textAlign='center';c.fillText(ENGINE.BOSSES[boss.variant].name,W/2,25)}
}
if(s.boost&&s.phase==='play'&&s.time-s.boost.at>=0&&s.time-s.boost.at<1.05){
 const b=s.boost,d=CRYSTALS[b.key],age=s.time-b.at,MAXED=b.key!=='bonus'&&b.level>0&&b.level===ENGINE.UPGRADES[b.key].max;
 if(d){const label=b.key==='bonus'?'보너스 +500점':d.label+' +1'+(MAXED?' · MAX':'');
 let x=Math.max(72,Math.min(W-72,p.x)),y=p.y<150?p.y+58:p.y-49; y+=p.y<150?age*7:-age*7;
 c.save();c.globalAlpha=Math.min(1,(1.05-age)/.22);c.font=LABEL_FONT;c.textAlign='center';let w=Math.min(142,c.measureText(label).width+20);
 c.fillStyle='#071725dd';c.fillRect(x-w/2,y-17,w,24);c.strokeStyle=d.color+'99';c.lineWidth=1;c.strokeRect(x-w/2,y-17,w,24);c.fillStyle=d.color;c.fillText(label,x,y);c.restore();}
}
if(s.noticeT>0&&s.phase==='play'&&s.hazard?.phase!=='warn'){
 if(s.notice.startsWith('레이저 피격')){
  c.save();c.font='bold 15px "Noto Sans CJK KR","Malgun Gothic",sans-serif';c.textAlign='center';const w=Math.min(350,c.measureText(s.notice).width+22);
  c.fillStyle='#260f1de8';c.fillRect(W/2-w/2,45,w,25);c.strokeStyle='#ff8775';c.lineWidth=1;c.strokeRect(W/2-w/2,45,w,25);c.fillStyle='#ffe1ce';c.fillText(s.notice,W/2,63);c.restore();
 }else{c.fillStyle='#d5f9f0';c.textAlign='center';c.font='bold 15px sans-serif';c.fillText(s.notice,W/2,64)}
}
paintHazard(s,low,t,true);
}
return {draw,sprites}}
return {create,makeSprite};
});
