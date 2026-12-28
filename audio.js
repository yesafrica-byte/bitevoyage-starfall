/* Original procedural soundtrack and synthesized game feedback. No fetched assets. */
(function(root,factory){if(typeof module==='object')module.exports=factory;else root.StarfallAudio=factory})(globalThis,function(AudioCtor){
'use strict';let ctx=null,fxBus=null,musicBus=null,enabled=true,fxOn=true,musicOn=true,fxVolume=.55,musicVolume=.27,next=0,step=0,playing=false,voices=new Set(),musicVoices=new Set(),lastShot=-10,lastHit=-10,noise=null;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),midi=n=>440*Math.pow(2,(n-69)/12);
function gain(bus,val){if(bus)bus.gain.setTargetAtTime(val,ctx.currentTime,.025)}
function config(p={}){enabled=p.sound!==false;fxOn=p.effects!==false;musicOn=p.music!==false;fxVolume=clamp(Number(p.sfxVolume??55)||0,0,100)/100;musicVolume=clamp(Number(p.musicVolume??27)||0,0,100)/100;if(ctx){gain(fxBus,enabled&&fxOn?fxVolume:0);gain(musicBus,enabled&&musicOn&&playing?musicVolume:0);if(!enabled||!musicOn)stopMusic()}}
function unlock(){if(!enabled||!AudioCtor)return;try{if(!ctx){ctx=new AudioCtor();fxBus=ctx.createGain();musicBus=ctx.createGain();fxBus.connect(ctx.destination);musicBus.connect(ctx.destination);config({sound:enabled,effects:fxOn,music:musicOn,sfxVolume:fxVolume*100,musicVolume:musicVolume*100})}if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}}
function track(source,g,music){let rec={source,g};voices.add(rec);if(music)musicVoices.add(rec);source.onended=()=>{voices.delete(rec);musicVoices.delete(rec);try{source.disconnect();g.disconnect()}catch{}};return rec}
function note(freq,endFreq,dur,amp,type='sine',delay=0,bus=fxBus){if(!ctx||ctx.state!=='running'||voices.size>=48||!bus)return;try{let n=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(15,freq),n);o.frequency.exponentialRampToValueAtTime(Math.max(15,endFreq),n+dur*.9);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(bus);track(o,g,bus===musicBus);o.start(n);o.stop(n+dur+.015)}catch{}}
function rumble(dur=.23,amp=.11,cut=450){if(!ctx||ctx.state!=='running'||voices.size>=46)return;try{if(!noise){let count=Math.floor(ctx.sampleRate*.45);noise=ctx.createBuffer(1,count,ctx.sampleRate);let data=noise.getChannelData(0),v=0;for(let i=0;i<count;i++){v=.55*v+(Math.random()*2-1)*.45;data[i]=v}}let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),n=ctx.currentTime;src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(cut,n);filter.frequency.exponentialRampToValueAtTime(80,n+dur);g.gain.setValueAtTime(amp,n);g.gain.exponentialRampToValueAtTime(.0001,n+dur);src.connect(filter);filter.connect(g);g.connect(fxBus);let rec=track(src,g,false),cleanup=src.onended;src.onended=()=>{cleanup();try{filter.disconnect()}catch{}};src.start(n);src.stop(n+dur)}catch{}}
function effect(type,arg=0){if(!enabled||!fxOn||!ctx||ctx.state!=='running')return;switch(type){
case 'shot':if(ctx.currentTime-lastShot<.11)return;lastShot=ctx.currentTime;note(580+Math.min(arg,5)*40,240,.065,.025,'triangle');break;
case 'warning':note(520,740,.14,.047,'triangle');note(520,740,.14,.047,'triangle',.22);break;
case 'special':note(150,54,.32,.075,'sawtooth');rumble(.2,.075,700);break;
case 'crystal':note(1080,1510,.11,.045,'sine');note(1470,1960,.17,.043,'triangle',.075);note(2300,1650,.13,.025,'sine',.16);break;
case 'hit':if(ctx.currentTime-lastHit<.10)return;lastHit=ctx.currentTime;note(950,410,.055,.035,'triangle');break;
case 'kill':note(360+Math.min(20,arg)*22,110,.105,.075,'triangle');note(110,57,.12,.038,'sine');break;
case 'laserHit':note(260,72,.20,.09,'triangle');note(1900,470,.12,.065,'sawtooth',.015);rumble(.23,arg>=2?.15:.10,1800);break;
case 'shield':note(760,280,.13,.065,'sine');note(310,540,.11,.035,'triangle',.03);break;
case 'life':rumble(.25,.17,500);note(145,38,.28,.12,'triangle');break;
case 'pulse':rumble(.32,.18,800);note(95,360,.29,.095,'sine');note(780,220,.24,.065,'triangle',.04);break;
case 'bossPhase':note(arg===3?145:235,85,.19,.07,'triangle');note(arg===3?420:620,180,.17,.045,'sawtooth',.045);break;
case 'boss':note(96,66,.4,.1,'triangle');note(132,98,.37,.08,'triangle',.23);note(160,95,.35,.08,'sine',.45);break;
case 'bosskill':rumble(.36,.23,550);note(160,37,.38,.16,'triangle');[0,4,7,12].forEach((x,i)=>note(midi(60+x),midi(60+x),.22,.045,'sine',.10+i*.10));break;
case 'upgrade':case 'level':case 'start':[0,4,7,12].forEach((x,i)=>note(midi((type==='start'?57:60)+x),midi((type==='start'?57:60)+x),.155,.045,'triangle',i*.065));break;
case 'sector':[0,7,12].forEach((x,i)=>note(midi(55+x),midi(55+x),.16,.035,'sine',i*.07));break;
case 'clear':[0,4,7,12,16,19].forEach((x,i)=>note(midi(55+x),midi(55+x),.28,.05,'triangle',i*.10));break;
case 'over':[0,-3,-7].forEach((x,i)=>note(midi(52+x),midi(52+x),.22,.055,'triangle',i*.12));break;
}}
function stopMusic(){playing=false;next=0;if(ctx){gain(musicBus,0);for(let rec of musicVoices){try{rec.source.stop(ctx.currentTime+.015)}catch{}}}}
/* Original 32-step ambient synth sequence; scheduling horizon deliberately short. */
const roots=[45,41,48,43],motif=[0,7,12,7,3,10,7,12];
function tick(active,boss=false){if(!ctx||ctx.state!=='running'||!enabled||!musicOn||!active||musicVolume===0){if(playing)stopMusic();return}let now=ctx.currentTime;if(!playing){playing=true;next=now+.03;step=0;gain(musicBus,musicVolume)}if(next<now-.15)next=now+.03;let max=0;while(next<now+.16&&max++<4){let root=roots[Math.floor(step/8)%4],beat=step%8,d=Math.max(0,next-now),speed=boss?.19:.235;if(beat===0||beat===4)note(midi(root),midi(root),speed*1.7,.10,'sine',d,musicBus);let n=root+12+motif[beat];note(midi(n),midi(n),speed*.83,.049,'triangle',d,musicBus);if(beat%2===0)note(midi(root+24+motif[(beat+2)%8]),midi(root+24+motif[(beat+2)%8]),speed*.65,.018,'sine',d,musicBus);step=(step+1)%32;next+=speed}}
function halt(){stopMusic();if(ctx){for(let rec of voices){try{rec.source.stop(ctx.currentTime+.015)}catch{}}}}
return{config,unlock,effect,tick,halt};
});
