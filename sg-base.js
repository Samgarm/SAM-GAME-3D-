
/* ===== Sylva — L'Écho des Racines — construit par Samuel ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mulberry(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};

/* ---------- Entrées : joystick tactile, boutons, clavier ---------- */
const inp={mx:0,my:0,down:{},press:{},rel:{},t:{},joy:null};
function bDown(b){if(!inp.down[b]){inp.down[b]=true;inp.press[b]=true;inp.t[b]=0}}
function bUp(b){if(inp.down[b]){inp.down[b]=false;inp.rel[b]=true}}
function initInput(){
 $$('[data-b]').forEach(el=>{const b=el.dataset.b;
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture&&el.setPointerCapture(e.pointerId);bDown(b);el.classList.add('on');AU.init()});
  const up=e=>{bUp(b);el.classList.remove('on')};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up)});
 const joy=$('#joy'),knob=$('#knob');let pid=null,cx=0,cy=0;
 const mv=e=>{let dx=e.clientX-cx,dy=e.clientY-cy;const r=46,l=Math.hypot(dx,dy);if(l>r){dx*=r/l;dy*=r/l}knob.style.transform=`translate(${dx}px,${dy}px)`;const m=Math.min(1,l/r);inp.mx=m<.15?0:dx/(l||1)*m;inp.my=m<.15?0:dy/(l||1)*m};
 joy.addEventListener('pointerdown',e=>{e.preventDefault();AU.init();pid=e.pointerId;joy.setPointerCapture(pid);const b=joy.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2;mv(e)});
 joy.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});
 const end=e=>{if(e.pointerId===pid){pid=null;inp.mx=inp.my=0;knob.style.transform=''}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 const K={KeyJ:'atk',Space:'atk',KeyK:'dodge',ShiftLeft:'dodge',KeyL:'guard',ControlLeft:'guard',Digit1:'s1',Digit2:'s2',Digit3:'s3',Digit4:'s4',KeyQ:'potion',KeyE:'act',KeyT:'lock',Escape:'menu',KeyM:'menu'};
 const mk={};const upd=()=>{let x=0,y=0;if(mk.l)x--;if(mk.r)x++;if(mk.u)y--;if(mk.d)y++;const l=Math.hypot(x,y)||1;if(!joyActive())inp.mx=x/l,inp.my=y/l};
 const joyActive=()=>pid!==null;
 const MV={KeyA:'l',KeyQ_:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'u',KeyZ:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d'};
 addEventListener('keydown',e=>{if(e.repeat)return;if(MV[e.code]){mk[MV[e.code]]=1;upd()}const b=K[e.code];if(b){bDown(b);AU.init()}});
 addEventListener('keyup',e=>{if(MV[e.code]){mk[MV[e.code]]=0;upd()}const b=K[e.code];if(b)bUp(b)});
 document.addEventListener('contextmenu',e=>e.preventDefault());
}
function inpEnd(dt){inp.press={};inp.rel={};for(const b in inp.down)if(inp.down[b])inp.t[b]+=dt}

/* ---------- Son : tout est synthétisé (aucun fichier) ---------- */
const AU={ctx:null,on:true,vol:.7,rainG:null,windG:null,mus:null,
 init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=this.on?this.vol:0;this.master.connect(this.ctx.destination);
  const nb=this.ctx.createBuffer(1,this.ctx.sampleRate*2,this.ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
  const mkN=(f,q,t)=>{const s=this.ctx.createBufferSource();s.buffer=nb;s.loop=true;const fl=this.ctx.createBiquadFilter();fl.type=t;fl.frequency.value=f;fl.Q.value=q;const g=this.ctx.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(this.master);s.start();return g};
  this.rainG=mkN(2800,.4,'highpass');this.windG=mkN(500,.8,'bandpass');this.musT=setInterval(()=>this.music(),650)}catch(e){}},
 set(on){this.on=on;if(this.master)this.master.gain.value=on?this.vol:0},
 tone(f,d,type='sine',v=.2,slide=0,delay=0){if(!this.ctx||!this.on)return;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+.02)},
 noise(d,v=.2,f=1200,type='lowpass',delay=0,sweep=0){if(!this.ctx||!this.on)return;const t=this.ctx.currentTime+delay,s=this.ctx.createBufferSource();s.buffer=this.nb;const fl=this.ctx.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(sweep)fl.frequency.exponentialRampToValueAtTime(Math.max(40,f+sweep),t+d);const g=this.ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(this.master);s.start(t,Math.random());s.stop(t+d+.05)},
 sfx(n){if(!this.ctx)return;switch(n){
  case'swing':this.noise(.14,.12,1800,'bandpass',0,-900);break;
  case'hit':this.noise(.1,.25,900,'lowpass');this.tone(120,.12,'square',.12,-60);break;
  case'crit':this.noise(.16,.3,1400,'lowpass');this.tone(220,.2,'sawtooth',.14,-120);this.tone(660,.1,'triangle',.1,300);break;
  case'hurt':this.tone(180,.22,'sawtooth',.18,-100);this.noise(.12,.18,600);break;
  case'parry':this.tone(1200,.12,'triangle',.18,600);this.tone(1800,.18,'sine',.1,-400,.03);break;
  case'dodge':this.noise(.2,.1,900,'bandpass',0,600);break;
  case'coin':this.tone(988,.08,'square',.08);this.tone(1318,.14,'square',.08,0,.07);break;
  case'pick':this.tone(660,.1,'triangle',.12,300);break;
  case'ui':this.tone(520,.06,'triangle',.08);break;
  case'level':[523,659,784,1046].forEach((f,i)=>this.tone(f,.3,'triangle',.14,0,i*.09));break;
  case'fire':this.noise(.4,.22,1500,'lowpass',0,-1000);this.tone(180,.3,'sawtooth',.08,-60);break;
  case'ice':this.tone(1400,.25,'triangle',.1,-800);this.tone(2000,.18,'sine',.08,-1200,.04);break;
  case'zap':this.noise(.22,.25,3000,'highpass');this.tone(90,.25,'square',.1,200);break;
  case'wind':this.noise(.45,.16,700,'bandpass',0,900);break;
  case'water':this.tone(400,.3,'sine',.14,300);this.noise(.3,.12,1200,'lowpass',0,-500);break;
  case'leaf':this.tone(520,.2,'triangle',.1,200);this.noise(.2,.08,2200,'highpass');break;
  case'dragon':this.tone(70,.6,'sawtooth',.2,-20);this.noise(.6,.25,900,'lowpass',0,-600);break;
  case'heal':[523,659,880].forEach((f,i)=>this.tone(f,.25,'sine',.1,0,i*.08));break;
  case'boom':this.noise(.5,.35,400,'lowpass',0,-250);this.tone(60,.5,'sine',.3,-30);break;
  case'thunder':this.noise(2.2,.5,300,'lowpass',0,-200);this.tone(45,2,'sine',.35,-10);break;
  case'roar':this.tone(80,.9,'sawtooth',.25,-40);this.noise(.8,.2,500,'lowpass');break}},
 weather(rain,wind){if(!this.ctx)return;const t=this.ctx.currentTime;this.rainG.gain.linearRampToValueAtTime(this.on?rain*.18:0,t+1);this.windG.gain.linearRampToValueAtTime(this.on?wind*.08:0,t+1)},
 music(){if(!this.ctx||!this.on||!this.mood)return;const sc=this.mood;this.step=(this.step||0)+1;if(this.step%4===1){const r=sc[0]*(this.step%16<8?1:.75);[1,1.5,2].forEach(m=>this.tone(r*m,2.4,'sine',.035))}if(Math.random()<.65){const n=pick(sc)*(Math.random()<.3?2:1);this.tone(n,1.1,'triangle',.05,0)}},
};
/* ---------- Sauvegarde ---------- */
const SAVE={key:'samgame.v2',
 save(){try{localStorage.setItem(this.key,JSON.stringify(G.sv))}catch(e){}},
 load(){try{const s=localStorage.getItem(this.key);return s?JSON.parse(s):null}catch(e){return null}},
 clear(){try{localStorage.removeItem(this.key)}catch(e){}}};

/* ===== DONNÉES : éléments, classes, compétences, objets, ennemis, quêtes, zones ===== */
const EL={forest:{n:'Forêt',ic:'🌿',col:'#4fd36a'},fire:{n:'Feu',ic:'🔥',col:'#ff7a2f'},thunder:{n:'Foudre',ic:'⚡',col:'#ffe14a'},wind:{n:'Vent',ic:'🌪️',col:'#9be8d8'},water:{n:'Eau',ic:'💧',col:'#4aa8ff'},ice:{n:'Glace',ic:'❄️',col:'#bfeaff'},dragon:{n:'Dragon',ic:'🐉',col:'#ff4a6a'},dark:{n:'Ombre',ic:'🌑',col:'#a070e0'},none:{n:'Neutre',ic:'⚪',col:'#ddd'}};
const ADV={fire:['forest','ice'],water:['fire','dragon'],forest:['water','thunder'],thunder:['water','wind'],wind:['forest','dark'],ice:['wind','dragon'],dragon:['ice','dark'],dark:['forest','thunder']};
const elMult=(a,d)=>(ADV[a]||[]).includes(d)?1.45:(ADV[d]||[]).includes(a)?.75:1;

/* ---- Compétences (4 par classe) ---- */
const SK={
 f1:{n:'Lames de feuilles',ic:'🍃',el:'forest',lv:1,mp:9,cd:1.3,type:'proj',dmg:.8,cnt:3,spread:.32,spd:560,rng:360,rad:9,sfx:'leaf',d:'Trois feuilles tranchantes.'},
 f2:{n:'Ronces vivantes',ic:'🌿',el:'forest',lv:4,mp:20,cd:6,type:'aoe',at:'target',r:100,dmg:1.5,delay:.4,st:['poison',4],st2:['slow',3],sfx:'leaf',d:'Des ronces jaillissent, ralentissent et empoisonnent.'},
 f3:{n:'Souffle de sève',ic:'💚',el:'forest',lv:8,mp:26,cd:12,type:'heal',amt:.4,regen:6,sfx:'heal',d:'Soigne et régénère la vie.'},
 f4:{n:'Éveil du Gardien',ic:'🌳',el:'forest',lv:12,mp:55,cd:26,type:'aoe',at:'self',r:200,dmg:3.4,delay:.5,st:['root',2.5],sfx:'boom',ult:1,d:'Des racines géantes écrasent tout autour.'},
 r1:{n:'Boule de feu',ic:'🔥',el:'fire',lv:1,mp:10,cd:1.5,type:'proj',dmg:1.5,cnt:1,spread:0,spd:480,rng:420,rad:14,boom:55,st:['burn',3],sfx:'fire',d:'Explose à l’impact et enflamme.'},
 r2:{n:'Mur de flammes',ic:'🧱',el:'fire',lv:4,mp:20,cd:6,type:'aoe',at:'target',r:90,dmg:1.3,delay:.3,st:['burn',5],dur:3,sfx:'fire',d:'Un brasier qui brûle longtemps.'},
 r3:{n:'Pas de braise',ic:'💨',el:'fire',lv:8,mp:22,cd:8,type:'dash',dist:230,dmg:1.8,st:['burn',3],sfx:'fire',d:'Fonce en laissant une traînée de feu.'},
 r4:{n:'Nova ardente',ic:'☄️',el:'fire',lv:12,mp:55,cd:26,type:'aoe',at:'self',r:210,dmg:4,delay:.45,st:['burn',5],sfx:'boom',ult:1,d:'Une explosion de feu géante.'},
 t1:{n:'Éclair',ic:'⚡',el:'thunder',lv:1,mp:9,cd:1.2,type:'chain',dmg:1.2,jumps:3,rng:230,sfx:'zap',d:'Saute d’ennemi en ennemi.'},
 t2:{n:'Pas de foudre',ic:'🌩️',el:'thunder',lv:4,mp:18,cd:5,type:'dash',dist:280,dmg:1.5,st:['stun',1],sfx:'zap',d:'Traverse les ennemis à la vitesse de l’éclair.'},
 t3:{n:'Orage',ic:'⛈️',el:'thunder',lv:8,mp:28,cd:9,type:'aoe',at:'target',r:110,dmg:1.2,delay:.2,hits:4,st:['stun',.6],sfx:'zap',d:'Une pluie d’éclairs sur une zone.'},
 t4:{n:'Colère du ciel',ic:'🌩',el:'thunder',lv:12,mp:55,cd:26,type:'storm',dmg:2.2,hits:9,r:260,sfx:'zap',ult:1,d:'Neuf éclairs s’abattent autour de toi.'},
 v1:{n:'Lame de vent',ic:'🌀',el:'wind',lv:1,mp:9,cd:1.2,type:'proj',dmg:.9,cnt:1,spread:0,spd:640,rng:480,rad:16,pierce:5,sfx:'wind',d:'Perce plusieurs ennemis.'},
 v2:{n:'Bourrasque',ic:'💨',el:'wind',lv:4,mp:18,cd:6,type:'aoe',at:'self',r:140,dmg:1,delay:.1,kb:260,sfx:'wind',d:'Repousse tous les ennemis proches.'},
 v3:{n:'Pas du vent',ic:'🏃',el:'wind',lv:8,mp:20,cd:7,type:'dash',dist:340,dmg:1.2,buff:['haste',4,.4],sfx:'wind',d:'Bond rapide + vitesse.'},
 v4:{n:'Tornade',ic:'🌪️',el:'wind',lv:12,mp:55,cd:26,type:'aoe',at:'target',r:150,dmg:.7,delay:.2,hits:10,pull:1,sfx:'wind',ult:1,d:'Une tornade aspire et déchire.'},
 w1:{n:'Jet d’eau',ic:'💧',el:'water',lv:1,mp:9,cd:1.3,type:'proj',dmg:1,cnt:1,spread:0,spd:520,rng:400,rad:13,st:['slow',2],sfx:'water',d:'Ralentit la cible.'},
 w2:{n:'Bulle protectrice',ic:'🫧',el:'water',lv:4,mp:20,cd:8,type:'heal',amt:.22,shield:.3,sfx:'water',d:'Soigne un peu et crée un bouclier.'},
 w3:{n:'Vague',ic:'🌊',el:'water',lv:8,mp:24,cd:7,type:'cone',r:200,arc:1.5,dmg:1.6,kb:200,sfx:'water',d:'Une vague repousse devant toi.'},
 w4:{n:'Tsunami',ic:'🌊',el:'water',lv:12,mp:55,cd:26,type:'aoe',at:'self',r:230,dmg:3.2,delay:.5,kb:300,st:['slow',4],sfx:'water',ult:1,d:'Un raz-de-marée.'},
 i1:{n:'Éclat de glace',ic:'🧊',el:'ice',lv:1,mp:10,cd:1.4,type:'proj',dmg:1.15,cnt:1,spread:0,spd:540,rng:400,rad:12,st:['freeze',1.2],chance:.35,st2:['slow',2],sfx:'ice',d:'Peut geler la cible.'},
 i2:{n:'Sol gelé',ic:'❄️',el:'ice',lv:4,mp:20,cd:7,type:'aoe',at:'target',r:110,dmg:1,delay:.3,st:['freeze',1.8],sfx:'ice',d:'Fige les ennemis sur place.'},
 i3:{n:'Armure de givre',ic:'🛡️',el:'ice',lv:8,mp:24,cd:12,type:'heal',amt:.1,shield:.4,buff:['defup',8,.4],sfx:'ice',d:'Bouclier + défense accrue.'},
 i4:{n:'Blizzard',ic:'🌨️',el:'ice',lv:12,mp:55,cd:26,type:'aoe',at:'self',r:240,dmg:.6,delay:.2,hits:12,st:['freeze',1.4],sfx:'ice',ult:1,d:'Une tempête de glace.'},
 d1:{n:'Souffle draconique',ic:'🐲',el:'dragon',lv:1,mp:12,cd:2.2,type:'cone',r:190,arc:.8,dmg:1.9,st:['burn',3],sfx:'dragon',d:'Un souffle de feu en cône.'},
 d2:{n:'Griffes de dragon',ic:'🦖',el:'dragon',lv:4,mp:18,cd:5,type:'dash',dist:240,dmg:2,sfx:'dragon',d:'Une charge griffue.'},
 d3:{n:'Écailles ardentes',ic:'🔰',el:'dragon',lv:8,mp:24,cd:14,type:'buff',buff:['defup',9,.45],buff2:['atkup',9,.25],sfx:'dragon',d:'Défense et force accrues.'},
 d4:{n:'Éveil du dragon',ic:'🐉',el:'dragon',lv:12,mp:55,cd:30,type:'aoe',at:'self',r:230,dmg:3.8,delay:.5,buff:['atkup',12,.5],buff2:['haste',12,.3],sfx:'dragon',ult:1,d:'Transformation : force et vitesse accrues.'}
};
/* ---- Classes : équilibrées, chacune forte à sa façon ---- */
const CLASSES={
 forest:{n:'Forêt',ic:'🌿',col:'#4fd36a',col2:'#2a8a3c',hair:'#6b4a2a',eye:'#3fb04a',outfit:'#3d8f4a',desc:'Résistante. Régénère sa vie très vite, soigne, piège et empoisonne.',adv:['Régénération de vie ×2','Défense +15 %','Soins puissants'],cost:'Dégâts −5 %',hp:1.15,mp:1,atk:.95,def:1.15,spd:1,crit:.05,rHp:2,rMp:1,sk:['f1','f2','f3','f4']},
 fire:{n:'Feu',ic:'🔥',col:'#ff7a2f',col2:'#c43a12',hair:'#c83a1a',eye:'#ff9a2a',outfit:'#c04a22',desc:'Les plus gros dégâts. Brûle et explose, mais fragile.',adv:['Dégâts +20 %','Brûlures puissantes','Explosions de zone'],cost:'Vie −15 %, défense −10 %',hp:.85,mp:1,atk:1.2,def:.9,spd:1,crit:.08,rHp:1,rMp:1,sk:['r1','r2','r3','r4']},
 thunder:{n:'Foudre',ic:'⚡',col:'#ffe14a',col2:'#c9a010',hair:'#ffd23a',eye:'#ffe14a',outfit:'#d6b22a',desc:'Rapide comme l’éclair. Étourdit et enchaîne les ennemis.',adv:['Vitesse +15 %','Étourdissements','Frappe en chaîne'],cost:'Vie −10 %, défense −5 %',hp:.9,mp:1,atk:1.05,def:.95,spd:1.15,crit:.1,rHp:1,rMp:1.1,sk:['t1','t2','t3','t4']},
 wind:{n:'Vent',ic:'🌪️',col:'#9be8d8',col2:'#3aa898',hair:'#7ad8c8',eye:'#5fe0c8',outfit:'#4cb8a8',desc:'Insaisissable. Esquive longue, repousse et perce.',adv:['Esquives plus longues','Coups critiques +10 %','Mobilité'],cost:'Dégâts −8 %, vie −5 %',hp:.95,mp:1,atk:.92,def:1,spd:1.2,crit:.15,rHp:1,rMp:1,sk:['v1','v2','v3','v4']},
 water:{n:'Eau',ic:'💧',col:'#4aa8ff',col2:'#2a6ad0',hair:'#3a8ae0',eye:'#4aa8ff',outfit:'#3a78d0',desc:'Maîtresse du mana. Soigne, ralentit, protège.',adv:['Mana ×1,5 et recharge ×2','Boucliers','Ralentissements'],cost:'Dégâts −8 %',hp:1,mp:1.5,atk:.92,def:1,spd:1,crit:.05,rHp:1.2,rMp:2,sk:['w1','w2','w3','w4']},
 ice:{n:'Glace',ic:'❄️',col:'#bfeaff',col2:'#6ab0d8',hair:'#d8f2ff',eye:'#8ad8ff',outfit:'#8ac8e8',desc:'Contrôle total. Gèle, ralentit, encaisse les coups.',adv:['Gel des ennemis','Défense +20 %','Armure de givre'],cost:'Vitesse −10 %, dégâts −5 %',hp:1.1,mp:1,atk:.95,def:1.2,spd:.9,crit:.05,rHp:1,rMp:1,sk:['i1','i2','i3','i4']},
 dragon:{n:'Dragon',ic:'🐉',col:'#ff4a6a',col2:'#a01a3a',hair:'#3a2a4a',eye:'#ff4a6a',outfit:'#a02a4a',desc:'Rare et polyvalente. Bonne partout, souffle et transformation.',adv:['Bonne en tout (+5 %)','Souffle draconique','Éveil du dragon'],cost:'Mana −10 %, pas de spécialité',hp:1.05,mp:.9,atk:1.05,def:1.05,spd:1.05,crit:.07,rHp:1.1,rMp:1,sk:['d1','d2','d3','d4']}
};
/* ---- Techniques générales débloquées avec le niveau ---- */
const TECH=[
 {lv:1,id:'dodge',n:'Esquive roulée',d:'Roule pour éviter les coups (invulnérable un court instant).'},
 {lv:3,id:'charge',n:'Coup chargé',d:'Maintiens ATTAQUE puis relâche : frappe lourde en zone.'},
 {lv:5,id:'riposte',n:'Riposte',d:'Une parade parfaite déclenche une contre-attaque.'},
 {lv:7,id:'star',n:'Troisième frappe étoile',d:'Le 3e coup du combo lance une onde tranchante.'},
 {lv:9,id:'guard2',n:'Garde active',d:'La garde coûte moins d’endurance.'},
 {lv:11,id:'dodgeatk',n:'Esquive offensive',d:'Attaquer juste après une esquive = coup bondissant.'},
 {lv:14,id:'mastery',n:'Maîtrise élémentaire',d:'+20 % de dégâts élémentaires.'},
 {lv:17,id:'fam2',n:'Deuxième familier',d:'Un second familier t’accompagne.'},
 {lv:20,id:'awaken',n:'Éveil',d:'Toutes les compétences se rechargent 15 % plus vite.'},
 {lv:25,id:'ult',n:'Maître de ta classe',d:'Compétence ultime : coût en mana −20 %.'}];

/* ---- Objets ---- */
const IT={
 hp1:{n:'Potion de vie',ic:'🧪',t:'potion',price:30,heal:.4,d:'Rend 40 % de vie.'},hp2:{n:'Grande potion de vie',ic:'🧪',t:'potion',price:90,heal:.8,d:'Rend 80 % de vie.'},
 mp1:{n:'Potion de mana',ic:'💙',t:'potion',price:30,mana:.5,d:'Rend 50 % de mana.'},mp2:{n:'Grande potion de mana',ic:'💙',t:'potion',price:90,mana:1,d:'Rend tout le mana.'},
 st1:{n:'Tonique',ic:'💚',t:'potion',price:40,st:1,d:'Rend toute l’endurance.'},elix:{n:'Élixir de Sam Game',ic:'✨',t:'potion',price:300,heal:1,mana:1,st:1,d:'Rend tout : vie, mana, endurance.'},
 pain:{n:'Pain de voyage',ic:'🍞',t:'potion',price:12,heal:.15,d:'Rend 15 % de vie.'},
 herbe:{n:'Herbe lumineuse',ic:'🌱',t:'mat',price:8},seve:{n:'Sève pure',ic:'💧',t:'mat',price:25},gelee:{n:'Gelée corrompue',ic:'🟣',t:'mat',price:6},croc:{n:'Croc corrompu',ic:'🦷',t:'mat',price:12},
 ecorce:{n:'Écorce ancienne',ic:'🪵',t:'mat',price:14},minerai:{n:'Minerai de sylve',ic:'⛏️',t:'mat',price:30},cristal:{n:'Cristal d’esprit',ic:'💎',t:'mat',price:60},
 spore:{n:'Spore brillante',ic:'🍄',t:'mat',price:10},essence:{n:'Essence de brume',ic:'🌫️',t:'mat',price:22},pierre:{n:'Éclat runique',ic:'🪨',t:'mat',price:28},coeur:{n:'Cœur de racine',ic:'🌳',t:'mat',price:150},
 /* armes : type = forme d'attaque */
 rootblade:{n:'Lame des Racines',ic:'🗡️',t:'weapon',wt:'sword',atk:14,price:0,form:true,d:'Arme ancienne qui évolue.'},
 sw1:{n:'Épée de fer',ic:'🗡️',t:'weapon',wt:'sword',atk:15,price:120},sw2:{n:'Lame d’acier',ic:'🗡️',t:'weapon',wt:'sword',atk:27,price:380},sw3:{n:'Lame lunaire',ic:'🗡️',t:'weapon',wt:'sword',atk:42,price:950},
 sp1:{n:'Lance de chasse',ic:'🔱',t:'weapon',wt:'spear',atk:14,price:110,d:'Longue portée.'},sp2:{n:'Lance de frêne',ic:'🔱',t:'weapon',wt:'spear',atk:26,price:370},sp3:{n:'Lance royale',ic:'🔱',t:'weapon',wt:'spear',atk:41,price:920},
 ax1:{n:'Hache de bûcheron',ic:'🪓',t:'weapon',wt:'axe',atk:18,price:130,d:'Lente mais puissante.'},ax2:{n:'Hache de guerre',ic:'🪓',t:'weapon',wt:'axe',atk:32,price:430},ax3:{n:'Hache du titan',ic:'🪓',t:'weapon',wt:'axe',atk:48,price:980},
 bw1:{n:'Arc court',ic:'🏹',t:'weapon',wt:'bow',atk:12,price:100,d:'Attaque à distance.'},bw2:{n:'Arc sylvestre',ic:'🏹',t:'weapon',wt:'bow',atk:24,price:350},bw3:{n:'Arc des esprits',ic:'🏹',t:'weapon',wt:'bow',atk:38,price:900},
 cl1:{n:'Griffes de fer',ic:'🪝',t:'weapon',wt:'claw',atk:11,price:100,d:'Très rapides.'},cl2:{n:'Griffes de sève',ic:'🪝',t:'weapon',wt:'claw',atk:22,price:330},cl3:{n:'Griffes d’ombre',ic:'🪝',t:'weapon',wt:'claw',atk:36,price:880},
 ar0:{n:'Tunique de lin',ic:'👕',t:'armor',def:2,price:0},ar1:{n:'Armure de cuir',ic:'🥋',t:'armor',def:7,hp:20,price:110},ar2:{n:'Cotte de mailles',ic:'🛡️',t:'armor',def:14,hp:50,price:350},ar3:{n:'Armure runique',ic:'🛡️',t:'armor',def:24,hp:90,price:850},
 ta1:{n:'Talisman de vie',ic:'📿',t:'tali',hp:60,price:150},ta2:{n:'Talisman de mana',ic:'📿',t:'tali',mp:40,price:150},ta3:{n:'Talisman d’endurance',ic:'📿',t:'tali',st:40,price:150},ta4:{n:'Talisman du chasseur',ic:'📿',t:'tali',crit:.08,price:260},ta5:{n:'Talisman de vent',ic:'📿',t:'tali',spd:.08,price:260},ta6:{n:'Relique de sanctuaire',ic:'🔮',t:'tali',hp:80,mp:50,atk:6,price:0,d:'Récompense de boss.'},
 egg:{n:'Œuf mystérieux',ic:'🥚',t:'key',price:0},lettre:{n:'Lettre scellée',ic:'✉️',t:'key',price:0}
};
/* formes de la Lame des Racines */
const FORMS=[
 {n:'Lame des Racines',col:'#c8b27a',glow:null,atk:0,need:null,d:'La lame ancienne, endormie.'},
 {n:'Lame Sylve',col:'#7ae06a',glow:'#58d84a',atk:12,need:{minerai:3,seve:2,sanct:1},d:'Couverte de mousse vivante. +vitesse d’attaque.',spec:'sylve'},
 {n:'Lame Corrompue',col:'#b070f0',glow:'#9a50e0',atk:20,need:{coeur:1,croc:5,sanct:2},d:'Fissures violettes : vole un peu de vie.',spec:'corr',from:1},
 {n:'Lame Céleste',col:'#ffe9a0',glow:'#fff0b0',atk:20,need:{cristal:3,essence:3,sanct:2},d:'Cristaux lumineux : +mana à chaque coup.',spec:'cel',from:1}];
/* armes secondaires : paramètres d'attaque */
const WT={sword:{rng:62,arc:2.0,cd:.34,dmg:1,combo:3},spear:{rng:92,arc:.7,cd:.42,dmg:1.05,combo:2},axe:{rng:64,arc:2.4,cd:.62,dmg:1.55,combo:2},bow:{rng:380,arc:0,cd:.42,dmg:.95,combo:1},claw:{rng:44,arc:2.6,cd:.2,dmg:.5,combo:4}};
/* ---- Familiers ---- */
const FAMS={
 lueur:{n:'Lueur',ic:'✨',el:'none',col:'#fff2a0',price:250,ab:'Soigne 6 % de vie toutes les 10 s, révèle les secrets.',kind:'heal',desc:'Petit esprit de la forêt.'},
 louveteau:{n:'Louveteau',ic:'🐺',el:'dark',col:'#8a8aa0',price:400,ab:'Mord les ennemis proches.',kind:'melee',desc:'Fidèle et vif.'},
 renard:{n:'Renardeau de feu',ic:'🦊',el:'fire',col:'#ff8a3a',price:600,ab:'Crache de petites boules de feu.',kind:'shoot',desc:'Rusé et brûlant.'},
 aiglon:{n:'Aiglon du vent',ic:'🦅',el:'wind',col:'#cfeeff',price:600,ab:'Attire le butin et frappe de loin.',kind:'magnet',desc:'Ramasse le butin pour toi.'},
 grenouille:{n:'Grenouille d’eau',ic:'🐸',el:'water',col:'#58c0ff',price:550,ab:'Bulles qui soignent 5 % de vie.',kind:'heal',desc:'Calme et apaisante.'},
 yeti:{n:'Petit yéti',ic:'⛄',el:'ice',col:'#e0f4ff',price:700,ab:'Ralentit les ennemis.',kind:'slow',desc:'Câlin et glacé.'},
 chat:{n:'Chat-éclair',ic:'🐱',el:'thunder',col:'#ffe14a',price:750,ab:'Étourdit les ennemis.',kind:'zap',desc:'Rapide comme la foudre.'},
 dragonnet:{n:'Dragonnet',ic:'🐲',el:'dragon',col:'#ff5a7a',price:1200,ab:'Souffle de feu puissant.',kind:'breath',desc:'Le plus rare.'}
};
/* ---- Ennemis ---- */
const EN={
 slime:{n:'Slime corrompu',hp:42,atk:8,spd:62,xp:11,g:[3,7],el:'dark',r:15,pat:'jump',col:'#8a3fd0',dr:[['gelee',.55],['herbe',.12],['hp1',.05]]},
 wolf:{n:'Loup corrompu',hp:72,atk:12,spd:135,xp:19,g:[6,11],el:'dark',r:17,pat:'charge',col:'#6c6c78',dr:[['croc',.5],['pain',.15]]},
 sprout:{n:'Rejeton d’arbre',hp:95,atk:13,spd:52,xp:22,g:[7,13],el:'forest',r:19,pat:'slam',col:'#5a8a3a',dr:[['ecorce',.5],['seve',.18]]},
 bandit:{n:'Bandit des bois',hp:64,atk:11,spd:95,xp:24,g:[11,20],el:'none',r:16,pat:'shoot',col:'#a8603a',dr:[['pain',.3],['hp1',.12],['ar1',.015]]},
 shroom:{n:'Champignon vif',hp:38,atk:16,spd:80,xp:16,g:[4,9],el:'forest',r:14,pat:'boom',col:'#e0508a',dr:[['spore',.7]]},
 alpha:{n:'Loup alpha',hp:240,atk:20,spd:150,xp:90,g:[40,70],el:'dark',r:24,pat:'charge',col:'#3a2a4a',elite:1,dr:[['croc',1],['cristal',.3],['ta4',.08]]},
 toad:{n:'Crapaud toxique',hp:110,atk:17,spd:70,xp:30,g:[10,18],el:'water',r:19,pat:'jump',col:'#5a9a6a',dr:[['essence',.45],['herbe',.2]]},
 wisp:{n:'Feu follet',hp:70,atk:16,spd:100,xp:32,g:[12,20],el:'fire',r:13,pat:'shoot',col:'#7affd0',fly:1,dr:[['essence',.5],['mp1',.12]]},
 mudgolem:{n:'Golem de vase',hp:210,atk:24,spd:48,xp:52,g:[20,34],el:'water',r:26,pat:'slam',col:'#6a5a3a',dr:[['seve',.5],['minerai',.2]]},
 mbandit:{n:'Pilleur des marais',hp:100,atk:19,spd:100,xp:36,g:[16,26],el:'none',r:16,pat:'shoot',col:'#6a7a3a',dr:[['hp1',.2],['sw1',.02],['ar2',.015]]},
 ghost:{n:'Spectre',hp:105,atk:25,spd:90,xp:46,g:[18,30],el:'dark',r:15,pat:'shoot',col:'#a8b8ff',fly:1,dr:[['pierre',.5],['cristal',.12]]},
 stonegolem:{n:'Golem de pierre',hp:320,atk:34,spd:46,xp:75,g:[30,50],el:'none',r:28,pat:'slam',col:'#7a7a88',dr:[['pierre',.7],['minerai',.3]]},
 knight:{n:'Chevalier déchu',hp:210,atk:32,spd:105,xp:70,g:[28,46],el:'dark',r:18,pat:'charge',col:'#4a4a6a',dr:[['pierre',.4],['sw2',.03],['ar3',.015],['elix',.04]]},
 gargoyle:{n:'Gargouille',hp:170,atk:30,spd:130,xp:60,g:[24,40],el:'dark',r:18,pat:'charge',col:'#5a5a6a',fly:1,dr:[['pierre',.5],['cristal',.2]]}
};
const BOSS={
 oak:{n:'Gardien-Chêne',hp:1100,atk:24,spd:60,xp:600,g:[250,300],el:'forest',r:52,col:'#4a7a2a',pats:['slam','rootring','summon','spin'],drops:['coeur','ta6'],sprout:'sprout',zone:'clairiere'},
 marsh:{n:'Mère des Brumes',hp:1900,atk:34,spd:70,xp:1100,g:[500,600],el:'water',r:50,col:'#3a7a8a',pats:['sweep','fan','summon','fogburst'],drops:['coeur','cristal','ta6'],sprout:'wisp',zone:'marais'},
 heart:{n:'Gardien Ancien',hp:3000,atk:46,spd:75,xp:2200,g:[900,1000],el:'dark',r:56,col:'#6a2a8a',pats:['slam','fan','summon','rootring','spin'],drops:['coeur','elix','ta6'],sprout:'ghost',zone:'ruines'}
};
/* ---- Personnages non joueurs ---- */
const NPC={
 mira:{n:'Doyenne Mira',role:'Cheffe du village',col:'#d8d8f0',hair:'#e8e8e8',shop:null,lines:['La corruption avance, Samuel… Les racines du monde ont besoin de toi.']},
 brann:{n:'Brann',role:'Forgeron',col:'#c0603a',hair:'#3a2a1a',shop:'forge',lines:['Une bonne lame sauve plus de vies que mille mots.']},
 lys:{n:'Lys',role:'Alchimiste',col:'#7a58c8',hair:'#e8a8d8',shop:'alchi',lines:['Herbes, sèves et potions : tout se transforme, tout se soigne.']},
 tomi:{n:'Tomi',role:'Éleveur de familiers',col:'#58a858',hair:'#d89a4a',shop:'eleveur',lines:['Un familier, c’est un ami qui ne te laisse jamais tomber !']},
 odo:{n:'Odo',role:'Marchand',col:'#d89a2a',hair:'#8a5a2a',shop:'marchand',lines:['Je vends, j’achète, je ne juge pas. Que désires-tu ?']}
};
const SHOPS={
 forge:{n:'Forge de Brann',stock:['sw1','sw2','sw3','sp1','sp2','sp3','ax1','ax2','ax3','bw1','bw2','bw3','cl1','cl2','cl3','ar1','ar2','ar3'],forge:true},
 alchi:{n:'Alchimie de Lys',stock:['hp1','hp2','mp1','mp2','st1','elix','pain','herbe','seve']},
 eleveur:{n:'Élevage de Tomi',fam:['lueur','louveteau','renard','aiglon','grenouille','yeti','chat','dragonnet']},
 marchand:{n:'Chez Odo',stock:['ta1','ta2','ta3','ta4','ta5','hp1','mp1','pain']}
};
/* ---- Quêtes ---- */
const QUESTS=[
 {id:'q1',n:'Les premières ronces',giver:'mira',zone:'clairiere',d:'Les slimes corrompus envahissent la Clairière. Élimine-en 5.',steps:[{t:'kill',k:'slime',n:5}],rw:{gold:60,xp:70,items:{hp1:2}},say:'Merci, gardien. Tu es bien le fils des bois.'},
 {id:'q2',n:'Herbes lumineuses',giver:'lys',zone:'clairiere',d:'Lys a besoin de 5 herbes lumineuses (elles brillent dans la forêt).',steps:[{t:'collect',item:'herbe',n:5}],rw:{gold:70,xp:80,items:{mp1:2,hp1:1}},say:'Magnifiques ! Prends ces potions.'},
 {id:'q3',n:'Chasse aux loups',giver:'tomi',zone:'clairiere',d:'Des loups corrompus rôdent. Tue-en 6 et je t’offre un familier.',steps:[{t:'kill',k:'wolf',n:6}],rw:{gold:100,xp:130,fam:'louveteau'},say:'Voici Louveteau, il t’adorera !'},
 {id:'q4',n:'Le minerai de Brann',giver:'brann',zone:'clairiere',d:'Rapporte 3 minerais de sylve (veines brillantes dans la forêt) à Brann.',steps:[{t:'collect',item:'minerai',n:3}],rw:{gold:120,xp:140,items:{sw1:1}},say:'Du beau travail. Cette épée est pour toi.'},
 {id:'q5',n:'Le Gardien corrompu',giver:'mira',zone:'clairiere',d:'Purifie le sanctuaire à l’est : vaincs le Gardien-Chêne.',steps:[{t:'boss',k:'oak'}],rw:{gold:300,xp:400,items:{elix:1}},say:'Le sanctuaire respire de nouveau ! Le Marais t’attend.',req:'q1'},
 {id:'q6',n:'Une lueur dans la nuit',giver:'tomi',zone:'clairiere',d:'Une petite lueur danse près d’un vieux chêne. Trouve-la.',steps:[{t:'find',k:'lueur'}],rw:{gold:50,xp:90,fam:'lueur'},say:'Une Lueur sauvage ! Elle t’a choisi.'},
 {id:'q7',n:'Brumes tenaces',giver:'mira',zone:'marais',d:'Au Marais, élimine 8 crapauds toxiques et rapporte 4 essences de brume.',steps:[{t:'kill',k:'toad',n:8},{t:'collect',item:'essence',n:4}],rw:{gold:260,xp:420,items:{hp2:2}},say:'Le marais respire mieux.',req:'q5'},
 {id:'q8',n:'La Mère des Brumes',giver:'mira',zone:'marais',d:'Vaincs la Mère des Brumes dans son sanctuaire.',steps:[{t:'boss',k:'marsh'}],rw:{gold:600,xp:900,items:{elix:2}},say:'Deux sanctuaires purifiés ! Salazar t’appelle.',req:'q7'},
 {id:'q9',n:'Les échos de Salazar',giver:'mira',zone:'ruines',d:'Dans les ruines, élimine 10 spectres.',steps:[{t:'kill',k:'ghost',n:10}],rw:{gold:500,xp:1000,items:{hp2:3}},say:'Les échos s’apaisent.',req:'q8'},
 {id:'q10',n:'Le Gardien Ancien',giver:'mira',zone:'ruines',d:'Vaincs le Gardien Ancien et rends la vie à la forêt.',steps:[{t:'boss',k:'heart'}],rw:{gold:1500,xp:3000,items:{elix:3}},say:'La forêt est sauvée. Merci, Samuel, gardien des bois.',req:'q9'}
];
/* ---- Zones ---- */
const ZONES={
 clairiere:{n:'Plaine de l’Aube',w:3400,h:2400,tier:1,g:['#58b84a','#4aa43e','#6cc858','#3d8f36'],path:'#cfa86e',tree:['#2f8f3a','#46b04a','#2a7a3a','#58c050'],trunk:'#7a5430',cor:'#7a3fb0',mood:[196,220,262,294,392],rain:.25,
  spawn:[['slime',26],['wolf',13],['sprout',11],['bandit',9],['shroom',8]],elite:['alpha',2],boss:'oak',village:[620,1200],arena:[2900,1200,300],portalTo:'marais',portalAt:[3300,1200],start:[560,1260]},
 marais:{n:'Forêt des Brumes',w:3200,h:2300,tier:2,g:['#4a7a58','#3f6e4e','#5a8a66','#36604a'],path:'#8a7a58',tree:['#2a5a48','#34705a','#2a4a3a','#3f8068'],trunk:'#4a3a2a',cor:'#5a3a8a',mood:[174,196,233,262,349],rain:.5,fog:.5,water:true,
  spawn:[['toad',22],['wisp',14],['mudgolem',8],['mbandit',12]],boss:'marsh',arena:[2750,1150,300],portalTo:'ruines',portalAt:[3100,1150],portalBack:[110,1150],start:[220,1150]},
 ruines:{n:'Monts de Salazar',w:2800,h:2100,tier:3,g:['#6a6a78','#5e5e6e','#76768a','#545466'],path:'#8a8a9a',tree:['#4a5a4a','#3a4a3a','#566a56','#445444'],trunk:'#4a4040',cor:'#6a2a8a',mood:[147,165,196,220,294],rain:.3,fog:.25,stone:true,
  spawn:[['ghost',22],['stonegolem',10],['knight',11],['gargoyle',10]],boss:'heart',arena:[2350,1050,300],portalBack:[110,1050],start:[220,1050]}
};

/* ===== DONNÉES V2 : archétypes, passifs, compétences renforcées, objets rares, histoire ===== */
const RAR={rare:{n:'Rare',col:'#5ab8ff'},epic:{n:'Épique',col:'#c070ff'},unique:{n:'Unique',col:'#ffb030'},legendary:{n:'Légendaire',col:'#ffb52e'},mythic:{n:'Mythique',col:'#e18cff'}};
const ARCH={
 guerrier:{n:'Guerrier',wt:'sword',alt:['axe'],hp:1.22,mp:.85,atk:1.05,def:1.2,spd:.95,crit:0,rHp:1.2,rMp:.9,sk:['g1','g2'],desc:'Épée ou hache. Encaisse et frappe fort au corps à corps.',adv:['Vie +22 %, défense +20 %','Dégâts +10 % à l’épée et à la hache','Posture : parade plus facile'],ic:'sword'},
 archer:{n:'Archer',wt:'bow',alt:[],hp:.92,mp:1,atk:1.1,def:.85,spd:1.1,crit:.1,rHp:1,rMp:1,sk:['a1','a2'],desc:'Arc. Attaque de loin, critiques fréquents.',adv:['Attaques à distance (portée 380)','Critiques +10 %','Vitesse +10 %'],ic:'bow'},
 mage:{n:'Mage',wt:'staff',alt:[],hp:.85,mp:1.5,atk:1.12,def:.8,spd:1,crit:.04,rHp:1,rMp:1.7,sk:['m1','m2'],desc:'Bâton. Les attaques de base portent ton élément.',adv:['Mana +50 %, recharge ×1,7','Attaques de base élémentaires','Dégâts élémentaires +10 %'],ic:'staff'},
 assassin:{n:'Assassin',wt:'claw',alt:[],hp:.9,mp:1,atk:1,def:.9,spd:1.25,crit:.15,rHp:1,rMp:1.1,sk:['s1x','s2x'],desc:'Griffes. Très rapide, enchaîne les coups.',adv:['Vitesse +25 %','Critiques +15 %','Attaques très rapides'],ic:'claw'},
 lancier:{n:'Lancier',wt:'spear',alt:[],hp:1.05,mp:1,atk:1.1,def:1.05,spd:1,crit:.05,rHp:1,rMp:1,sk:['l1','l2'],desc:'Lance. Longue portée, percutant contre les gros ennemis.',adv:['Portée de lance','Dégâts +12 % contre élites et boss','Charges perforantes'],ic:'spear'}};
/* compétences d'archétype (élément = ton élément principal) */
Object.assign(SK,{
 g1:{n:'Entaille tournoyante',ic:'a',el:'own',lv:6,mp:16,cd:5,type:'aoe',at:'self',r:115,dmg:1.9,delay:.15,kb:140,sfx:'boom',d:'Un tour complet de lame qui repousse tout autour.'},
 g2:{n:'Cri de guerre',ic:'a',el:'own',lv:15,mp:30,cd:20,type:'buff',buff:['atkup',10,.35],buff2:['defup',10,.35],sfx:'roar',d:'Rugis : force et défense accrues 10 s.'},
 a1:{n:'Tir multiple',ic:'a',el:'own',lv:6,mp:16,cd:5,type:'proj',dmg:.9,cnt:5,spread:.2,spd:640,rng:420,rad:7,sfx:'swing',d:'Cinq flèches en éventail.'},
 a2:{n:'Pluie de flèches',ic:'a',el:'own',lv:15,mp:34,cd:14,type:'aoe',at:'target',r:130,dmg:.7,delay:.3,hits:8,sfx:'swing',d:'Une volée de flèches s’abat sur la zone.'},
 m1:{n:'Barrière arcanique',ic:'a',el:'own',lv:6,mp:22,cd:14,type:'heal',amt:.12,shield:.5,sfx:'heal',d:'Un grand bouclier de mana.'},
 m2:{n:'Météore',ic:'a',el:'own',lv:15,mp:50,cd:18,type:'aoe',at:'target',r:150,dmg:4.2,delay:.9,kb:200,sfx:'boom',d:'Un météore frappe la cible après un court délai.'},
 s1x:{n:'Pas fantôme',ic:'a',el:'own',lv:6,mp:16,cd:5,type:'dash',dist:320,dmg:2.2,sfx:'dodge',d:'Tu traverses tes ennemis en les tailladant.'},
 s2x:{n:'Danse des lames',ic:'a',el:'own',lv:15,mp:32,cd:12,type:'aoe',at:'self',r:105,dmg:.65,delay:.1,hits:7,iv:.1,sfx:'swing',d:'Sept entailles éclair autour de toi.'},
 l1:{n:'Charge perforante',ic:'a',el:'own',lv:6,mp:16,cd:5,type:'dash',dist:300,dmg:2.3,sfx:'swing',d:'Fonce en transperçant.'},
 l2:{n:'Tourbillon de lance',ic:'a',el:'own',lv:15,mp:32,cd:12,type:'aoe',at:'self',r:135,dmg:.8,delay:.1,hits:5,iv:.14,kb:80,sfx:'swing',d:'Une lance qui tourne, cinq coups.'}});
/* compétences élémentaires plus puissantes et plus distinctes */
Object.assign(SK,{
 t1:{...SK.t1,n:'Éclair fulgurant',jumps:4,dmg:1.35,d:'Un éclair qui saute sur 4 ennemis.'},
 t2:{...SK.t2,n:'Foudroiement',dist:340,dmg:2.1,st:['stun',1.3],d:'Tu deviens l’éclair : tu traverses, tu étourdis.'},
 t3:{n:'Rugissement du dragon de foudre',ic:'a',el:'thunder',lv:8,mp:30,cd:9,type:'cone',r:310,arc:.6,dmg:3.1,kb:120,st:['stun',1],sfx:'zap',d:'Un rayon de foudre dévastateur devant toi.'},
 t4:{n:'Éveil : Dieu de la foudre',ic:'a',el:'thunder',lv:12,mp:60,cd:30,type:'storm',dmg:2.6,hits:12,r:300,sfx:'zap',ult:1,d:'12 foudres du ciel. Tu deviens la foudre : vitesse +30 %, dégâts +30 %, chaque coup libère un éclair.'},
 r4:{...SK.r4,n:'Éveil : Seigneur des flammes',d:'Explosion géante. Ton corps s’embrase : dégâts +30 %, aura brûlante qui consume les ennemis proches.'},
 v4:{...SK.v4,n:'Éveil : Seigneur des tempêtes',d:'Tornade géante. Vitesse +30 %, chaque troisième coup lance une lame de vent.'},
 w4:{...SK.w4,n:'Éveil : Raz-de-marée',d:'Raz-de-marée. Tu soignes tes alliés et toi en continu pendant l’éveil.'},
 i4:{...SK.i4,n:'Éveil : Reine du givre',d:'Blizzard. Tes coups gèlent plus facilement, ennemis gelés : +50 % de dégâts.'},
 f4:{...SK.f4,n:'Éveil : Esprit de la forêt',d:'Racines géantes. Épines qui blessent ceux qui te frappent, régénération accrue.'},
 d4:{...SK.d4,n:'Éveil : Dragon ancestral',d:'Transformation. Vol de vie accru, force et vitesse en hausse.'}});
Object.assign(CLASSES.thunder,{desc:'Rapide, agile, frappe dure — le guerrier de l’orage.',adv:['Vitesse +15 %, attaques plus rapides','25 % de chance : un éclair rebondit sur 2 ennemis','Éveil : Dieu de la foudre'],cost:'Vie −10 %, défense −5 %'});
Object.assign(CLASSES.fire,{adv:['Dégâts +20 %','Les brûlures se propagent aux ennemis proches','Éveil : aura de flammes'],desc:'Les plus gros dégâts. Tout brûle autour de toi.'});
Object.assign(CLASSES.wind,{adv:['Attaques et esquives plus rapides','Critiques +10 %','3ᵉ coup : lame de vent'],desc:'Insaisissable. Esquive longue, rafales tranchantes.'});
Object.assign(CLASSES.water,{adv:['Mana ×1,5','Régénère ta vie tant que tu as du mana','Boucliers et soins'],desc:'Maîtresse du mana, soigne et protège.'});
Object.assign(CLASSES.ice,{adv:['Ennemis gelés : +50 % de dégâts','Défense +20 %','Armure de givre'],desc:'Contrôle total : gèle, ralentit, encaisse.'});
Object.assign(CLASSES.forest,{adv:['Épines : renvoie des dégâts','Régénération ×2, défense +15 %','Soins puissants'],desc:'Résistante, épineuse, soigne et piège.'});
Object.assign(CLASSES.dragon,{adv:['Vol de vie 5 %','+10 % de dégâts sous 50 % de vie','Souffle draconique'],desc:'Polyvalente, féroce, se nourrit du combat.'});
const HYB={'fire+thunder':'Seigneur de l’Orage Ardent','ice+water':'Maître des Marées Gelées','forest+water':'Druide des Sources','dragon+fire':'Dragon Flamboyant','dragon+thunder':'Dragon de Foudre','ice+wind':'Tempête de Givre','forest+wind':'Gardien des Vents','dragon+water':'Léviathan','dragon+ice':'Dragon des Glaces','fire+wind':'Tempête Ardente','thunder+wind':'Roi des Orages','fire+forest':'Brasier Sylvestre','forest+thunder':'Chêne Foudroyant','ice+thunder':'Foudre Glaciale','fire+water':'Vapeur Ardente','forest+ice':'Gardien du Givre','dragon+forest':'Dragon Sylvestre','dragon+wind':'Dragon des Cieux','fire+ice':'Équilibre Absolu','thunder+water':'Orage Marin','water+wind':'Seigneur des Brumes'};
const hybName=(a,b)=>HYB[[a,b].sort().join('+')]||'Maître double';
/* ---- Objets : bâtons + rares / épiques / uniques ---- */
const _it=(n,t,o)=>Object.assign({n,t,ic:'?',price:0},o);
Object.assign(IT,{
 stf1:_it('Bâton de noisetier','weapon',{wt:'staff',atk:13,price:100,d:'Attaques à distance, élémentaires.'}),stf2:_it('Bâton de sève','weapon',{wt:'staff',atk:25,price:360}),stf3:_it('Bâton d’astre','weapon',{wt:'staff',atk:40,price:920}),
 rw1:_it('Lame d’aube','weapon',{wt:'sword',atk:31,crit:.05,r:'rare',price:420}),rw2:_it('Arc de brume','weapon',{wt:'bow',atk:30,spd:.05,r:'rare',price:420}),rw3:_it('Bâton des marées','weapon',{wt:'staff',atk:29,mp:40,r:'rare',price:420}),rw4:_it('Lance des cimes','weapon',{wt:'spear',atk:31,hp:40,r:'rare',price:420}),rw5:_it('Griffes de nuit','weapon',{wt:'claw',atk:26,crit:.08,spd:.05,r:'rare',price:420}),
 ra1:_it('Cuirasse d’écorce vive','armor',{def:18,hp:70,r:'rare',price:500}),rt1:_it('Amulette du chasseur','tali',{crit:.07,atk:4,r:'rare',price:300}),
 ew1:_it('Tranchant du Tonnerre','weapon',{wt:'sword',atk:48,crit:.09,r:'epic',price:1100}),ew2:_it('Arc de la Tempête','weapon',{wt:'bow',atk:46,crit:.1,r:'epic',price:1100}),ew3:_it('Bâton de l’Éveil','weapon',{wt:'staff',atk:46,mp:70,r:'epic',price:1100}),ew4:_it('Lance du Dragon','weapon',{wt:'spear',atk:48,hp:80,r:'epic',price:1100}),ew5:_it('Crocs de Fenrir','weapon',{wt:'claw',atk:42,spd:.1,crit:.1,r:'epic',price:1100}),
 ea1:_it('Armure du Gardien déchu','armor',{def:32,hp:150,r:'epic',price:1300}),et1:_it('Anneau du chasseur d’âmes','tali',{crit:.12,atk:9,r:'epic',price:900}),et2:_it('Pendentif d’éther','tali',{mp:90,hp:60,r:'epic',price:900}),
 uw1:_it('Épée de Salazar','weapon',{wt:'sword',atk:72,crit:.1,hp:100,r:'unique',d:'Forgée par le premier joueur de Sam Game.'}),uw2:_it('Arc de l’Écho','weapon',{wt:'bow',atk:68,crit:.14,spd:.08,r:'unique',d:'Chaque flèche porte un écho.'}),uw3:_it('Bâton du Cœur-Racine','weapon',{wt:'staff',atk:68,mp:140,r:'unique',d:'Il bat comme un cœur.'}),uw4:_it('Lance de Sylva','weapon',{wt:'spear',atk:72,hp:140,r:'unique',d:'L’esprit de la forêt y dort.'}),uw5:_it('Griffes du Premier Souffle','weapon',{wt:'claw',atk:62,spd:.14,crit:.16,r:'unique'}),
 ua1:_it('Armure du Roi des Racines','armor',{def:50,hp:280,r:'unique'}),ut1:_it('Couronne de l’Écho','tali',{atk:20,crit:.1,mp:80,hp:100,r:'unique',d:'Elle murmure ton nom.'}),ut2:_it('Larme de Salazar','tali',{hp:200,mp:100,spd:.08,r:'unique'}),
 elixx:_it('Fruit de Sylva','potion',{heal:1,mana:1,st:1,r:'epic',price:400,d:'Rend tout, un fruit rare.'})});
IT.rootblade.n='Arme des Racines';
const WPNSET={sword:['rw1','ew1','uw1'],bow:['rw2','ew2','uw2'],staff:['rw3','ew3','uw3'],spear:['rw4','ew4','uw4'],claw:['rw5','ew5','uw5'],axe:['rw1','ew1','uw1']};
const RARE_GEAR=['ra1','rt1','ea1','et1','et2'];
WT.staff={rng:340,arc:0,cd:.5,dmg:1,combo:1};SHOPS.forge.stock.push('stf1','stf2','stf3');
/* ---- Histoire ---- */
const CINE=[
 {t:'Mercredi soir. Samuel termine sa journée, fatigué, et ouvre enfin le jeu dont tout le monde parle : « Sam Game ». Le premier jeu à immersion totale.',bg:'room'},
 {t:'Il enfile le casque. Le monde se dissout. Une barre de chargement… 100 %. Une voix douce : « Bienvenue, joueur. »',bg:'load'},
 {t:'Il cherche le bouton de déconnexion. Il n’existe plus. Il cherche son corps. Il n’y a que le noir, et un battement lointain, comme un cœur sous la terre.',bg:'dark'},
 {t:'« Réveille-toi, Gardien. » La forêt de Sylva s’éveille devant lui. Les racines du monde meurent, rongées par un mal venu de ses ruines.',bg:'forest'},
 {t:'Les habitants croient que tu es leur sauveur. Toi, tu veux seulement rentrer chez toi. Mais une chose est sûre : tout ici semble bien trop réel.',bg:'forest2'}];
const STORY={
 oak:[['mira','Le Gardien-Chêne ne criait pas de rage… il pleurait. Quelque chose lui a arraché son cœur de lumière.'],['mira','Samuel… sur son tronc, il y avait un nom gravé : « BETA-001 ». Ce n’est pas un nom d’ici. Tu le connais ?']],
 marsh:[['mira','La Mère des Brumes m’a parlé avant de s’éteindre : « Il est enfermé depuis dix ans. Il a créé les Fragments pour qu’on le libère. »'],['mira','Il parlait de Salazar. Le premier joueur de ton monde, Samuel. Celui qui n’est jamais sorti.']],
 heart:[['echo','Merci… Samuel. Dix ans que j’attendais quelqu’un qui m’écoute plutôt qu’il ne me fuie.'],['echo','Je suis l’Écho de Salazar. Le jeu t’a enfermé pour que quelqu’un finisse ce que j’ai commencé : réparer les Racines.'],['mira','Le bouton de déconnexion est revenu. Mais Sylva a encore des terres au-delà des Ruines… et d’autres Fragments dorment ailleurs.'],['echo','Reste, ou pars. La porte est ouverte. Mais si tu pars, qui protégera ceux qui t’ont appelé Gardien ?']]};
const NPC_STORY=['Samuel','le Gardien'];

/* ===== GAME : état, monde, combat, compétences, IA, familiers, quêtes ===== */
const G={sv:null,p:null,z:null,zk:null,ents:[],proj:[],tele:[],aoes:[],fx:[],txt:[],slash:[],bolts:[],pk:[],obs:[],grid:new Map(),decor:[],npcs:[],chests:[],spots:[],water:[],haz:[],fents:[],t:0,hitstop:0,shake:0,lock:null,near:null,wx:{k:'clear',t:30,fl:0,bt:0,pend:[]},paused:true,boss:null,resp:[],mode:'title',st:null,cam:{x:0,y:0,s:1},msgT:0,combatT:0,qCheck:0,saveT:0,flash:0};
const TM={hp:[1,2.2,4.2],atk:[1,2.1,3.8],xp:[1,2.4,5],g:[1,2,3.5]};
const xpNext=l=>30+l*l*9,MAXLV=30;
const newSave=(cls,name,arch,look)=>({v:2,cls,arch:arch||'guerrier',el2:null,load:null,look:look||{hair:null,skin:null},tut:0,diff:1,name:name||'Samuel',lvl:1,xp:0,gold:50,sp:0,inv:{hp1:3,mp1:1,pain:2},wpn:'rootblade',form:0,forms:[0],up:{},armor:'ar0',tali:[null,null],fams:{},act:[],skr:{},q:{},bosses:{},sanct:0,chests:{},found:{},zone:'clairiere',px:ZONES.clairiere.start[0],py:ZONES.clairiere.start[1],time:.42,played:0,opt:{sound:true,shake:true},seen:{}});
/* ---------- Inventaire ---------- */
const cnt=id=>G.sv.inv[id]||0;
function addItem(id,n=1){const s=G.sv;s.inv[id]=(s.inv[id]||0)+n;if(s.inv[id]<=0)delete s.inv[id];qUpdate()}
function useful(id){return true}
/* ---------- Stats ---------- */
function hasEl(x){const s=G.sv;return s.cls===x||s.el2===x}
function recalc(){const s=G.sv,c=CLASSES[s.cls],a=ARCH[s.arch||'guerrier'],l=s.lvl,w=IT[s.wpn],ar=IT[s.armor],soft=m=>1+(m-1)*.6;
 const wtype=s.wpn==='rootblade'?a.wt:w.wt;
 let hp=(100+18*l)*soft(c.hp)*a.hp+(ar.hp||0)+(w.hp||0),mp=(60+6*l)*soft(c.mp)*a.mp+(w.mp||0),def=(4+2*l)*soft(c.def)*a.def+(ar.def||0),spd=215*soft(c.spd)*a.spd*(1+(w.spd||0)),crit=.05+c.crit*.6+a.crit+(w.crit||0),stm=100,atkB=(10+3*l)*soft(c.atk)*a.atk;
 let wa=((w.atk||0)+(s.wpn==='rootblade'?FORMS[s.form].atk:0))*(1+.08*(s.up[s.wpn]||0));if(wtype===a.wt||a.alt.includes(wtype))wa*=1.1;
 s.tali.forEach(t=>{if(!t)return;const i=IT[t];hp+=i.hp||0;mp+=i.mp||0;stm+=i.st||0;crit+=i.crit||0;spd*=1+(i.spd||0);atkB+=i.atk||0});
 G.st={hp:Math.round(hp),mp:Math.round(mp),atk:atkB+wa,def,spd,crit,stm,wt:wtype,wa,c,a,spec:s.wpn==='rootblade'?FORMS[s.form].spec:null};
 const P=G.p;if(P){P.hp=Math.min(P.hp,G.st.hp);P.mp=Math.min(P.mp,G.st.mp);P.st=Math.min(P.st,G.st.stm)}}
function skillPool(){const s=G.sv,r=[...CLASSES[s.cls].sk];if(s.el2){r.push(...CLASSES[s.el2].sk);r.push('fusion')}r.push(...ARCH[s.arch].sk);return r}
function loadout(){const s=G.sv;if(!s.load||s.load.length<4)s.load=CLASSES[s.cls].sk.slice();return s.load}
function ensureFusion(){const s=G.sv;if(s.el2)SK.fusion={n:'Fusion : '+hybName(s.cls,s.el2),ic:'a',el:s.cls,el2:s.el2,lv:15,mp:48,cd:10,type:'proj',dmg:3.4,cnt:1,spread:0,spd:520,rng:520,rad:20,pierce:6,boom:95,sfx:'boom',d:'Tes deux éléments fusionnent : le meilleur des deux s’applique, avec explosion.'}}
function awakenAffinity(el2){const s=G.sv;if(s.lvl<15||s.el2||el2===s.cls||!CLASSES[el2])return false;s.el2=el2;ensureFusion();hudMsg('Classe éveillée : '+hybName(s.cls,el2)+' !',true);AU.sfx('level');recalc();hudUpdateAll();SAVE.save();return true}

const hasT=id=>CLASSES&&G.sv.lvl>=(TECH.find(t=>t.id===id)||{lv:99}).lv;
const skRank=id=>G.sv.skr[id]||1;
/* ---------- Monde ---------- */
function gridAdd(o){const k=(o.x>>8)+','+(o.y>>8);let a=G.grid.get(k);if(!a)G.grid.set(k,a=[]);a.push(o)}
function obsNear(x,y){const r=[],cx=x>>8,cy=y>>8;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=G.grid.get((cx+i)+','+(cy+j));if(a)for(const o of a)r.push(o)}return r}
function blocked(x,y,r){for(const o of obsNear(x,y)){if(o.hw!==undefined){if(x>o.x-o.hw-r&&x<o.x+o.hw+r&&y>o.y-26-r&&y<o.y+r)return true}else if(o.r&&Math.hypot(x-o.x,y-o.y)<o.r+r)return true}return false}
function resolve(e,r){const z=G.z;e.x=clamp(e.x,36,z.w-36);e.y=clamp(e.y,50,z.h-30);for(const o of obsNear(e.x,e.y)){if(o.hw!==undefined){const l=o.x-o.hw,rr=o.x+o.hw,t=o.y-26,b=o.y;const cx=clamp(e.x,l,rr),cy=clamp(e.y,t,b);let dx=e.x-cx,dy=e.y-cy,d=Math.hypot(dx,dy);if(d<r){if(d<.01){dy=1;d=1}e.x=cx+dx/d*r;e.y=cy+dy/d*r}}
  else if(o.r){const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+r&&d>.001){const k=(o.r+r)/d;e.x=o.x+dx*k;e.y=o.y+dy*k}}}}
function hashS(s){let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return h}
function freeSpot(rng,z,minD,avoid,tries=60){for(let i=0;i<tries;i++){const x=200+rng()*(z.w-400),y=200+rng()*(z.h-400);if(blocked(x,y,22))continue;let ok=true;for(const a of avoid)if(Math.hypot(x-a[0],y-a[1])<a[2]){ok=false;break}if(ok)return[x,y]}return null}
function makeEnemy(type,x,y,tier,opt={}){const d=opt.boss?BOSS[type]:EN[type],t=tier-1,el=opt.elite?2.6:1;
 const e={type,x,y,hx:x,hy:y,boss:!!opt.boss,elite:!!opt.elite,hp:0,mhp:Math.round(d.hp*TM.hp[t]*el*(opt.boss?1:1)),atk:d.atk*TM.atk[t]*(opt.elite?1.4:1),spd:d.spd,r:d.r*(opt.elite?1.25:1),el:d.el,fx:1,ph:rnd(6),state:'idle',tm:rnd(1,2),st:{},fi:0,pat:d.pat||'slam',fly:d.fly,xp:Math.round(d.xp*TM.xp[t]*(opt.elite?1.5:1)),g:[Math.round(d.g[0]*TM.g[t]),Math.round(d.g[1]*TM.g[t])],tier,flash:0,wind:0,windMax:1,mv:false,alpha:1,dead:false,aggro:false,cdAtk:rnd(.5,1.5),dx:0,dy:0};
 if(!opt.boss&&!opt.elite&&(opt.rare||Math.random()<.03)){e.rare=true;e.mhp=Math.round(e.mhp*2.6);e.atk*=1.3;e.r*=1.15;e.xp*=3}
 e.mhp=Math.round(e.mhp*(G.sv&&G.sv.diff>1?1.1:1));e.hp=e.mhp;if(opt.boss){e.state='sleep';e.phase=1;e.pats=d.pats;e.last='';e.minions=[]}return e}
function loadZone(key,px,py){const s=G.sv,z=ZONES[key],rng=mulberry(hashS(key));G.zk=key;G.z=z;s.zone=key;G.grid=new Map();G.obs=[];G.decor=[];G.npcs=[];G.chests=[];G.spots=[];G.water=[];G.haz=[];G.ents=[];G.proj=[];G.tele=[];G.aoes=[];G.pk=[];G.fx=[];G.txt=[];G.slash=[];G.bolts=[];G.resp=[];G.lock=null;G.boss=null;G.fents=[];G.portals=[];

 const avoid=[[z.start[0],z.start[1],220]];if(z.village)avoid.push([z.village[0],z.village[1],420]);if(z.arena)avoid.push([z.arena[0],z.arena[1],z.arena[2]+60]);if(z.portalAt)avoid.push([z.portalAt[0],z.portalAt[1],150]);if(z.portalBack)avoid.push([z.portalBack[0],z.portalBack[1],150]);
 /* chemins */
 const A=z.start,B=z.arena||[z.w-200,z.h/2];z.pts=[];const n=9;for(let i=0;i<=n;i++){const t=i/n;z.pts.push([lerp(A[0],B[0],t)+Math.sin(t*5+z.w)*90,lerp(A[1],B[1],t)+Math.cos(t*4+z.h)*110])}
 const onPath=(x,y)=>{for(let i=0;i<z.pts.length-1;i++){const a=z.pts[i],b=z.pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;let t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1);if(Math.hypot(x-(a[0]+dx*t),y-(a[1]+dy*t))<70)return true}return false};
 /* bordures */
 const wi=WORLD.indexOf(key),hasW=wi>0,hasE=wi>=0&&wi<WORLD.length-1;
 for(let x=20;x<z.w;x+=70+rng()*40){for(const y of [10+rng()*30,z.h-10-rng()*30]){addDecor('tree',x,y,rng)}}
 for(let y=60;y<z.h-40;y+=70+rng()*40){if(Math.abs(y-z.h/2)<330)continue;for(const x of [10+rng()*30,z.w-10-rng()*30]){addDecor('tree',x,y,rng)}}
 if(!hasW)for(let y=z.h/2-330;y<z.h/2+330;y+=70+rng()*40)addDecor('tree',10+rng()*30,y,rng);if(!hasE)for(let y=z.h/2-330;y<z.h/2+330;y+=70+rng()*40)addDecor('tree',z.w-10-rng()*30,y,rng);
 /* village */
 if(z.village){const [vx,vy]=z.village;[[-200,-110,0],[-30,-170,1],[190,-120,2],[-210,140,1],[210,150,0]].forEach(h=>{const o={k:'house',v:h[2],x:vx+h[0],y:vy+h[1],hw:50};G.decor.push(o);gridAdd(o)});
  const np=z.vnpc?z.vnpc.map(n=>[n[0],vx+n[1],vy+n[2]]):[['mira',vx,vy-20],['brann',vx-110,vy+70],['lys',vx+110,vy+60],['tomi',vx-60,vy+170],['odo',vx+70,vy+175]];np.forEach(n=>G.npcs.push({id:n[0],x:n[1],y:n[2],ph:rnd(6)}));
  G.spots.push({k:'fountain',x:vx,y:vy+40})}
 /* arène + portails */
 if(z.arena){const [ax,ay,ar]=z.arena;G.spots.push({k:'altar',x:ax,y:ay+ar*.55});
  for(let i=0;i<14;i++){const a=i/14*TAU;const o={k:z.stone?'stone':'rock',v:i%3,x:ax+Math.cos(a)*(ar+80),y:ay+Math.sin(a)*(ar+80),r:z.stone?14:18};if(Math.abs(angDiff(a,Math.PI))<.5)continue;G.decor.push(o);gridAdd(o)}}
 if(z.portalAt&&G.sv.bosses[z.boss]){}
 /* décors aléatoires */
 const nT=Math.round(z.w*z.h/42000);for(let i=0;i<nT;i++){const p=freeSpot(rng,z,0,avoid,8);if(!p||onPath(p[0],p[1]))continue;addDecor(rng()<.82||z.stone?(z.stone&&rng()<.5?'stone':'tree'):'rock',p[0],p[1],rng)}
 for(let i=0;i<nT*.9;i++){const x=100+rng()*(z.w-200),y=100+rng()*(z.h-200);G.decor.push({k:'bush',v:i%4,x,y})}
 for(let i=0;i<30;i++){const x=100+rng()*(z.w-200),y=100+rng()*(z.h-200);G.decor.push({k:'shroom',x,y,ph:rng()*6})}
 if(z.water)for(let i=0;i<14;i++){const p=freeSpot(rng,z,0,avoid,10);if(p)G.water.push({x:p[0],y:p[1],rx:60+rng()*70,ry:30+rng()*40})}
 /* ennemis */
 z.spawn.forEach(([t,n])=>{for(let i=0;i<n;i++){const p=freeSpot(rng,z,0,avoid);if(p)G.ents.push(makeEnemy(t,p[0],p[1],z.tier))}});
 if(z.elite){for(let i=0;i<z.elite[1];i++){const p=freeSpot(rng,z,0,avoid);if(p)G.ents.push(makeEnemy(z.elite[0],p[0],p[1],z.tier,{elite:true}))}}
 if(z.boss&&!G.sv.bosses[z.boss]){const b=makeEnemy(z.boss,z.arena[0],z.arena[1],z.tier,{boss:true});G.ents.push(b);G.boss=b}
 /* hazards (ronces corrompues) */
 if(!G.sv.bosses[z.boss])for(let i=0;i<10;i++){const p=freeSpot(rng,z,0,avoid);if(p)G.haz.push({x:p[0],y:p[1],r:48+rng()*28})}
 /* ressources & coffres */
 let ni=0;const node=(item,n)=>{for(let i=0;i<n;i++){const p=freeSpot(rng,z,0,avoid);if(p)G.pk.push({kind:'node',item,x:p[0],y:p[1],ph:rng()*6})}};
 if(key==='clairiere'){node('herbe',14);node('minerai',6);node('spore',6)}else if(key==='marais'){node('herbe',8);node('essence',8);node('spore',8);node('seve',4)}else{node('pierre',8);node('minerai',6);node('cristal',3)}
 const pool=key==='clairiere'?['hp1','mp1','sw1','ar1','ta1','ta2']:key==='marais'?['hp2','mp2','sp2','ar2','ta4','ta5','cl2']:['elix','sw3','ar3','ta4','bw3','ax3'];
 for(let i=0;i<6;i++){const p=freeSpot(rng,z,0,avoid);if(p){const id=key+i;G.chests.push({id,x:p[0],y:p[1],item:pool[i%pool.length],g:ri(30,80)*z.tier,open:!!G.sv.chests[id]})}}
 if(key==='clairiere'&&!(G.sv.fams.lueur)&&!(G.sv.found.lueur)){G.spots.push({k:'lueur',x:1500,y:560})}
 G.sv.px=px!==undefined?px:G.sv.px;G.sv.py=py!==undefined?py:G.sv.py;
 const P=G.p;P.x=G.sv.px;P.y=G.sv.py;resolve(P,10);G.cam.x=P.x;G.cam.y=P.y;spawnFams();AU.mood=z.mood;if(AU.ctx)AU.weather(0,0);G.wx={k:z.rain>.4&&Math.random()<.4?'rain':'clear',t:rnd(40,90),fl:0,bt:rnd(5,9),pend:[]};
 hudZone();buildWorld3D(z);buildZoneDyn();SY.camT.set(P.x,hAt(P.x,P.y),P.y)}
function addDecor(k,x,y,rng){const z=G.z;if(k==='tree'){const v=(rng()*5)|0,o={k:'tree',v,x,y,r:11};G.decor.push(o);gridAdd(o)}else if(k==='rock'){const o={k:'rock',v:(rng()*3)|0,x,y,r:16};G.decor.push(o);gridAdd(o)}else{const o={k:'stone',v:(rng()*4)|0,x,y,r:13};G.decor.push(o);gridAdd(o)}}
/* ---------- Joueur ---------- */
function newPlayer(){return {x:0,y:0,face:0,fdir:1,hp:1,mp:1,st:100,state:'free',stT:0,combo:0,comboT:0,cd:[0,0,0,0],buf:{},inv:0,gt:0,stDelay:0,lastHit:0,dash:null,mvT:0,dodgeT:0,charging:false,chT:0,hurt:0,wa:.5,moving:false,potCd:0,regenT:0,alive:true,shield:0}}
function startGame(sv,fresh){G.sv=sv;G.p=newPlayer();if(!sv.arch)sv.arch='guerrier';if(!sv.look)sv.look={hair:null,skin:null};if(sv.tut===undefined)sv.tut=0;if(!sv.diff)sv.diff=1;if(!sv.seen)sv.seen={};ensureFusion();recalc();const P=G.p;P.hp=G.st.hp;P.mp=G.st.mp;P.st=G.st.stm;G.mode='play';G.paused=false;loadZone(sv.zone,sv.px,sv.py);qUpdate();if(fresh){hudMsg('Bienvenue dans Sam Game… va parler à la Doyenne Mira, au centre du village.')}hudUpdateAll()}
function aliveEnemies(){return G.ents.filter(e=>!e.dead&&e.state!=='sleep')}
function nearestEnemy(rng,pref){const P=G.p;let b=null,bd=rng;for(const e of G.ents){if(e.dead||e.state==='sleep'||e.state==='intro')continue;const d=dist(P,e)-e.r;if(d<bd){bd=d;b=e}}return b}
function aimDir(rng=240){const P=G.p;if(G.lock&&!G.lock.dead)return ang(P,G.lock);const t=nearestEnemy(rng);if(t)return ang(P,t);if(inp.mx||inp.my)return Math.atan2(inp.my,inp.mx);return P.face}
function aimPos(rng){const P=G.p;if(G.lock&&!G.lock.dead)return{x:G.lock.x,y:G.lock.y};const t=nearestEnemy(rng);if(t)return{x:t.x,y:t.y};const a=P.face;return{x:P.x+Math.cos(a)*130,y:P.y+Math.sin(a)*130}}
function spark(x,y,col,n=8,spd=120,life=.5,size=3,grav=0){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(.3,1)*spd;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,life:life*rnd(.6,1),max:life,col,sz:size*rnd(.6,1.2),g:grav,k:'c'})}}
function ring(x,y,r,col,life=.5){G.fx.push({x,y,vx:0,vy:0,life,max:life,col,sz:r,k:'ring',g:0})}
function ftxt(x,y,s,col='#fff',sz=15){G.txt.push({x:x+rnd(-8,8),y:y-26,s,col,sz,t:0,life:.9})}
function addXp(n){const s=G.sv;if(s.lvl>=MAXLV)return;s.xp+=n;let up=false;while(s.xp>=xpNext(s.lvl)&&s.lvl<MAXLV){s.xp-=xpNext(s.lvl);s.lvl++;s.sp++;up=true;const c=CLASSES[s.cls];recalc();G.p.hp=G.st.hp;G.p.mp=G.st.mp;G.p.st=G.st.stm;
  const msgs=['Niveau '+s.lvl+' !'];skillPool().forEach(k=>{if(SK[k]&&SK[k].lv===s.lvl)msgs.push('Nouvelle compétence : '+SK[k].n+(ARCH[s.arch].sk.includes(k)?' (équipe-la dans Compétences)':''))});if(s.lvl===15&&!s.el2)msgs.push('Parle à Mira : seconde affinité !');TECH.forEach(t=>{if(t.lv===s.lvl)msgs.push('Technique : '+t.n)});if(s.lvl===10)msgs.push('Tes familiers peuvent évoluer !');
  msgs.forEach((m,i)=>setTimeout(()=>hudMsg(m,i===0),i*900));AU.sfx('level');ring(G.p.x,G.p.y,90,'#ffe9a0',.9);spark(G.p.x,G.p.y-10,'#ffe9a0',30,200,1)}
 if(up){if(hasT('fam2'))spawnFams();hudUpdateAll()}}
function gainGold(n){G.sv.gold+=n;hudGold()}
function spawnFams(){G.fents=G.sv.act.slice(0,hasT('fam2')?2:1).map((id,i)=>({id,x:G.p.x-20*(i+1),y:G.p.y+10,cd:rnd(1,3),ph:rnd(6),fxd:1}))}
function famLvl(id){return (G.sv.fams[id]||{lv:1}).lv}
function famGain(n){for(const id of G.sv.act){const f=G.sv.fams[id];if(!f||f.lv>=15)continue;f.xp+=n;const need=20+f.lv*18;if(f.xp>=need){f.xp-=need;f.lv++;hudMsg(FAMS[id].n+' passe niveau '+f.lv+(f.lv===10?' — il évolue !':'')+' !');AU.sfx('pick')}}}
/* ---------- Dégâts ---------- */
function hitFx(e,col,crit){spark(e.x,e.y-e.r,col||'#fff',crit?14:7,crit?190:120,.4,crit?3.5:2.6)}
function dmgEnemy(e,amt,el,o={}){if(e.dead||e.state==='sleep')return 0;let m=elMult(el||'none',e.el);if(o.el2)m=Math.max(m,elMult(o.el2,e.el));const crit=o.crit!==undefined?o.crit:Math.random()<G.st.crit;let d=amt*m*(crit?1.6:1)*(e.st.stun>0||e.st.freeze>0?1.15:1)*(1+rnd(-.06,.06));
 if(el&&el!=='none'&&hasT('mastery'))d*=1.2;{const s=G.sv,P=G.p;if(P.buf.awaken)d*=1.3;if(hasEl('ice')&&e.st.freeze>0)d*=1.5;if(hasEl('dragon')&&P.hp<G.st.hp*.5)d*=1.1;if(s.arch==='mage'&&el&&el!=='none')d*=1.1;if(s.arch==='lancier'&&(e.boss||e.elite||e.rare))d*=1.12;d/=1+(s.diff-1)*.8}if(G.wx.k!=='clear'){if(el==='thunder')d*=1.15;if(el==='fire')d*=.9}
 d=Math.max(1,Math.round(d));e.hp-=d;e.flash=.12;e.aggro=true;if(e.state==='idle'||e.state==='sleep')e.state='chase';
 ftxt(e.x,e.y-e.r*1.2,(crit?'✦':'')+d,m>1?'#ffd84a':m<1?'#9ab':crit?'#ff9a3a':'#fff',crit?20:m>1?17:15);hitFx(e,EL[el||'none'].col,crit);
 if(o.kb&&!e.boss){const a=ang(G.p,e);e.dx=Math.cos(a)*o.kb;e.dy=Math.sin(a)*o.kb}
 if(o.src!=='dot'){AU.sfx(crit?'crit':'hit');if(!o.nohs)G.hitstop=crit?.07:.04;if(G.sv.opt.shake&&crit)G.shake=Math.max(G.shake,4)}
 if(o.st)for(let i=0;i<o.st.length;i+=2)applySt(e,o.st[i],o.st[i+1]);
 if(hasEl('dragon')&&o.src!=='dot'){healP(d*(G.p.buf.awaken?.1:.05),true)}if(o.melee&&!o.noarc&&hasEl('thunder')&&(G.p.buf.awaken||Math.random()<.25)){const ts=G.ents.filter(q=>!q.dead&&q!==e&&q.state!=='sleep'&&dist(q,e)<170).slice(0,2);ts.forEach(q=>{G.bolts.push({pts:jag(e.x,e.y-14,q.x,q.y-14),t:0,col:'#ffe14a'});dmgEnemy(q,G.st.atk*.35,'thunder',{noarc:true,nohs:true,crit:false})})}const sp=G.st.spec;if(o.melee){if(sp==='corr')healP(d*.04,true);if(sp==='cel')G.p.mp=Math.min(G.st.mp,G.p.mp+3)}
 if(e.hp<=0)killEnemy(e);return d}
function applySt(e,k,t){if(e.dead)return;if(k==='freeze'){if(e.fi>0)k='slow';else if(e.boss){k='slow';t=2}}if(k==='stun'&&e.boss)t*=.35;if(k==='root'&&e.boss)t*=.4;e.st[k]=Math.max(e.st[k]||0,t);if(k==='freeze')e.fi=t+3;e.sc=(e.sc||0)}
function healP(n,quiet){const P=G.p;n=Math.round(n);if(n<=0)return;P.hp=Math.min(G.st.hp,P.hp+n);if(!quiet)ftxt(P.x,P.y-10,'+'+n,'#6aff8a')}
function killEnemy(e){e.dead=true;G.sv.stats=G.sv.stats||{k:0};G.sv.stats.k++;spark(e.x,e.y-e.r,EL[e.el].col,18,170,.7,3);ring(e.x,e.y,e.r*2,EL[e.el].col,.45);AU.sfx(e.boss?'boom':'hit');
 if(G.lock===e)G.lock=null;
 if(e.boss){onBossDead(e);return}
 if(e.exploded){return}
 addXp(e.xp);famGain(Math.ceil(e.xp/3));if(e.minion){return}
 const d=EN[e.type],g=ri(e.g[0],e.g[1]);dropRare(e);for(let i=0;i<Math.min(5,1+g/12|0);i++)G.pk.push({kind:'gold',n:Math.ceil(g/Math.min(5,1+g/12|0)),x:e.x,y:e.y,vx:rnd(-70,70),vy:rnd(-70,70),t:0});
 d.dr.forEach(([id,p])=>{if(Math.random()<p)G.pk.push({kind:'item',item:id,n:1,x:e.x,y:e.y,vx:rnd(-60,60),vy:rnd(-60,60),t:0})});
 qKill(e.type);G.resp.push({type:e.type,x:e.hx,y:e.hy,t:e.elite?240:55,tier:e.tier,elite:e.elite})}
function onBossDead(e){const s=G.sv,d=BOSS[e.type];s.bosses[e.type]=true;s.sanct++;G.boss=null;addXp(e.xp);gainGold(ri(d.g[0],d.g[1]));famGain(e.xp/4);G.hitstop=.3;G.shake=14;G.flash=1;AU.sfx('boom');
 for(let i=0;i<30;i++)spark(e.x,e.y-e.r,pick(['#ffe9a0','#9affc0','#fff']),1,300,1.5,5);
 bossLoot(e.type).concat(d.drops).forEach(id=>G.pk.push({kind:'item',item:id,n:1,x:e.x,y:e.y,vx:rnd(-80,80),vy:rnd(-80,80),t:0}));
 G.haz.length=0;G.ents.forEach(m=>{if(m.minion&&!m.dead){m.dead=true;spark(m.x,m.y,'#fff',8)}});
 qBoss(e.type);if(STORY[e.type])setTimeout(()=>showStory(STORY[e.type]),2600);hudMsg(e.type==='heart'?'La forêt est sauvée !':'Sanctuaire purifié !',true);hudBoss();SAVE.save();
 if(e.type==='heart')setTimeout(()=>showEnding(),3500)}
function parryWin(){return (G.sv.arch==='guerrier'?.32:.22)+(hasT('guard2')?.04:0)}
function dmgPlayer(amt,src,o={}){const P=G.p;amt*=G.sv.diff||1;if(!P.alive||P.inv>0||P.state==='dodge'&&P.stT<.3)return false;
 if(P.state==='guard'&&src){const a=ang(P,src);if(Math.abs(angDiff(P.face,a))<1.7){
   if(P.gt<parryWin()){AU.sfx('parry');spark(P.x+Math.cos(P.face)*16,P.y-14,'#fff',16,200,.4,3);ring(P.x,P.y,40,'#fff',.3);ftxt(P.x,P.y-20,'PARADE !','#fff',18);G.hitstop=.12;P.st=Math.min(G.st.stm,P.st+25);P.inv=.35;
    if(src.hp!==undefined&&!src.dead){applySt(src,'stun',src.boss?1.2:2);if(hasT('riposte')){dmgEnemy(src,G.st.atk*2.2,'none',{crit:true,kb:120,melee:1});ftxt(src.x,src.y-30,'RIPOSTE','#ffd84a',17)}}return false}
   const cost=amt*(hasT('guard2')?.35:.6);if(P.st>=cost){P.st-=cost;P.stDelay=.8;AU.sfx('parry');spark(P.x+Math.cos(P.face)*16,P.y-14,'#9bf',7,100,.3);ftxt(P.x,P.y-20,'Bloqué','#9bf',13);P.inv=.15;if(o.kb)pushP(src,o.kb*.3);return false}
   else{P.st=0;P.state='free';ftxt(P.x,P.y-20,'Garde brisée','#f96',14);amt*=.9}}}
 const def=G.st.def*(P.buf.defup?1+P.buf.defup.v:1);let d=amt*60/(60+def);if(P.shield>0){const a=Math.min(P.shield,d);P.shield-=a;d-=a}d=Math.max(0,Math.round(d));
 P.hp-=d;if(d>0&&hasEl('forest')&&src&&src.hp!==undefined&&!src.dead)dmgEnemy(src,G.st.def*1.1+G.st.atk*.25,'forest',{nohs:true,crit:false,src:'dot'});P.inv=.55;P.hurt=.25;P.lastHit=0;G.combatT=6;if(d>0){ftxt(P.x,P.y-12,'-'+d,'#ff5a5a',17);AU.sfx('hurt');spark(P.x,P.y-14,'#ff6a6a',8,120,.4);if(G.sv.opt.shake)G.shake=Math.max(G.shake,6);G.hitstop=.05}
 if(src&&o.kb)pushP(src,o.kb);if(P.state==='atk'||P.state==='cast'||P.charging)if(d>G.st.hp*.12){P.state='free';P.charging=false}
 if(P.hp<=0)playerDie();return true}
function pushP(src,k){const P=G.p,a=ang(src,P);P.kx=Math.cos(a)*k;P.ky=Math.sin(a)*k}
function playerDie(){const P=G.p;P.alive=false;P.hp=0;P.state='dead';G.combatT=0;const lost=Math.floor(G.sv.gold*.1);G.sv.gold-=lost;AU.sfx('roar');showDeath(lost)}
function respawn(){const P=G.p,z=G.z;P.alive=true;P.state='free';P.hp=G.st.hp;P.mp=G.st.mp;P.st=G.st.stm;P.inv=2;P.buf={};P.shield=0;P.x=z.start[0];P.y=z.start[1];if(G.boss&&G.boss.state!=='sleep'){const b=G.boss;b.state='sleep';b.hp=b.mhp;b.phase=1;b.enr=false;G.ents.forEach(m=>{if(m.minion)m.dead=true});G.tele.length=0;G.proj.length=0;hudBoss()}G.ents.forEach(e=>{if(!e.boss&&!e.dead){e.aggro=false;e.state='idle'}});G.cam.x=P.x;G.cam.y=P.y;hudUpdateAll();SAVE.save()}
/* ---------- Attaques du joueur ---------- */
function curWeaponLook(){const s=G.sv,w=IT[s.wpn];if(s.wpn==='rootblade'){const f=FORMS[s.form];return{t:G.st.wt,col:f.col,glow:f.glow||elCol(s.cls),len:28}}const tier=w.atk>34?'#ffe9a0':w.atk>20?'#bfe0ff':'#d0d0d8';return{t:w.wt,col:w.r?RAR[w.r].col:tier,glow:w.r?RAR[w.r].col:w.atk>34?'#ffe9a0':null,len:w.wt==='spear'?34:w.wt==='axe'?26:24}}
function canAct(){const P=G.p;return P.alive&&(P.state==='free'||P.state==='move')}
function startAtk(){const P=G.p,wt=WT[G.st.wt];if(!P.alive)return;if(P.state==='guard')return;
 if(!(P.state==='free'||(P.state==='atk'&&P.stT>P.atkDur*.6&&P.combo<wt.combo)||(P.state==='dodge'&&P.stT>.12&&hasT('dodgeatk'))))return;
 const fromDodge=P.state==='dodge';P.face=aimDir(wt.rng+120);P.fdir=Math.cos(P.face)>=0?1:-1;
 if(P.state==='atk'&&P.comboT>0)P.combo++;else P.combo=0;if(P.combo>=wt.combo)P.combo=0;
 P.state='atk';P.stT=0;P.hitDone=false;P.fromDodge=fromDodge;P.atkDur=wt.cd/(G.st.spec==='sylve'?1.18:1)/(P.buf.haste?1.25:1)/(hasEl('thunder')?1.15:1)/(hasEl('wind')?1.12:1)/(P.buf.awaken?1.25:1);P.comboT=P.atkDur+.5;P.st=Math.max(0,P.st-4);P.stDelay=.5;AU.sfx('swing');
 P.lunge=wt.rng>200?0:(fromDodge?260:90)}
function doHit(){const P=G.p,wt=WT[G.st.wt],last=P.combo===wt.combo-1&&wt.combo>1;const el=G.st.c===undefined?'none':'none';let mult=wt.dmg*(1+P.combo*.12)*(last?1.45:1)*(P.fromDodge?1.5:1)*(P.buf.atkup?1+P.buf.atkup.v:1);const base=G.st.atk*mult;
 const a=P.face;G.combatT=6;
 if(G.st.wt==='bow'||G.st.wt==='staff'){const stf=G.st.wt==='staff',pel=stf?G.sv.cls:'none';spawnProj({x:P.x,y:P.y-14,a,spd:stf?560:720,life:stf?.62:.6,dmg:base,el:pel,el2:stf?G.sv.el2:null,rad:stf?9:6,own:'p',col:stf?elCol(pel):'#fff',arrow:!stf,basic:1,melee:1});return}
 G.slash.push({x:P.x,y:P.y-12,a,r:wt.rng*(last?1.2:1),arc:Math.min(wt.arc*(last?1.15:1),3.0),t:0,dur:.22,col:G.sv.wpn==='rootblade'?FORMS[G.sv.form].glow||'#fff':'#fff',combo:P.combo,spear:G.st.wt==='spear'});
 let any=false;for(const e of G.ents){if(e.dead||e.state==='sleep')continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>wt.rng+e.r+6)continue;if(wt.arc<2.5&&Math.abs(angDiff(a,Math.atan2(dy,dx)))>wt.arc/2+.25&&d>e.r+14)continue;
  any=true;dmgEnemy(e,base,'none',{kb:last?160:70,melee:1,nohs:false})}
 if(last&&(hasT('star')||hasEl('wind'))){spawnProj({x:P.x,y:P.y-12,a,spd:420,life:.7,dmg:base*.9,el:'none',rad:12,own:'p',col:'#bff',pierce:9,wave:1})}
 if(!any){}}
function startCharge(){const P=G.p;if(!hasT('charge')||P.state!=='free'||!P.alive)return;P.charging=true;P.chT=0}
function releaseCharge(){const P=G.p;if(!P.charging)return;P.charging=false;if(P.chT<.7){return}
 P.state='atk';P.stT=0;P.atkDur=.5;P.heavy=true;P.hitDone=true;P.st=Math.max(0,P.st-15);P.face=aimDir(160);G.combatT=6;AU.sfx('boom');G.shake=Math.max(G.shake,5);
 const r=105;ring(P.x,P.y,r,'#ffe9a0',.4);G.slash.push({x:P.x,y:P.y-12,a:P.face,r:r,arc:6.28,t:0,dur:.3,col:'#ffe9a0',combo:3});
 for(const e of G.ents){if(e.dead||e.state==='sleep')continue;if(dist(P,e)<r+e.r)dmgEnemy(e,G.st.atk*2.6,'none',{kb:260,melee:1,crit:true})}}
function startDodge(){const P=G.p;if(!hasT('dodge')){if(!P.dodgeHint){P.dodgeHint=1;hudMsg('L’esquive s’apprend au niveau 2.')}return}
 if(!P.alive||P.st<18||!(P.state==='free'||(P.state==='atk'&&P.stT>.1)||P.state==='guard'))return;
 const a=(inp.mx||inp.my)?Math.atan2(inp.my,inp.mx):P.face+Math.PI;P.dodgeA=a;P.state='dodge';P.stT=0;P.st-=18;P.stDelay=.7;P.charging=false;P.inv=0;AU.sfx('dodge');spark(P.x,P.y,'#fff',6,60,.3,2)}
function startGuard(){const P=G.p;if(!P.alive)return;if(P.state==='free'){P.state='guard';P.gt=0;P.stT=0}}
/* ---------- Projectiles ---------- */
function spawnProj(o){o.x=o.x;o.vx=Math.cos(o.a)*o.spd;o.vy=Math.sin(o.a)*o.spd;o.t=0;o.hit=new Set();G.proj.push(o)}
function elCol(el){return EL[el]?EL[el].col:'#fff'}
function aoeDmg(x,y,r,dmg,el,o={}){let hit=0;for(const e of G.ents){if(e.dead||e.state==='sleep')continue;if(Math.hypot(e.x-x,e.y-y)<r+e.r){hit++;dmgEnemy(e,dmg,el,{kb:o.kb,st:o.st,nohs:true,crit:false,el2:o.el2})}}
 if(el==='fire'||el==='dragon'){for(let i=G.haz.length-1;i>=0;i--){const h=G.haz[i];if(Math.hypot(h.x-x,h.y-y)<r+h.r){spark(h.x,h.y,'#ff8a2a',16,120,.6);G.haz.splice(i,1);ftxt(h.x,h.y,'Brûlé !','#ff9a3a',13)}}}return hit}
function skillDmg(k,sk){const rk=skRank(k);return G.st.atk*sk.dmg*(1+.12*(rk-1))*(G.p.buf.atkup?1+G.p.buf.atkup.v:1)}
function castSkill(slot){const P=G.p,s=G.sv,k=loadout()[slot],sk0=SK[k];if(!sk0)return;const sel=sk0.el==='own'?s.cls:sk0.el,sk=sel===sk0.el?sk0:{...sk0,el:sel};if(!P.alive||!(P.state==='free'||(P.state==='atk'&&P.stT>.1)))return;
 if(s.lvl<sk.lv){hudMsg('Débloquée au niveau '+sk.lv);return}if(P.cd[slot]>0)return;const cost=Math.round(sk.mp*(sk.ult&&hasT('ult')?.8:1));if(P.mp<cost){ftxt(P.x,P.y-10,'Mana !','#58f',14);return}
 P.mp-=cost;P.cd[slot]=sk.cd*(1-.04*(skRank(k)-1))*(hasT('awaken')?.85:1);P.cdMax=P.cdMax||[];P.cdMax[slot]=P.cd[slot];P.state='cast';P.stT=0;P.castDur=sk.type==='dash'?.05:.28;P.charging=false;G.combatT=6;P.mpDelay=1;
 const a=aimDir(sk.rng||320),tp=aimPos(sk.rng||320);P.face=a;P.fdir=Math.cos(a)>=0?1:-1;AU.sfx(sk.sfx);const dmg=skillDmg(k,sk);const EL2=sk.el2||null;
 const stl=[];if(sk.st&&(!sk.chance||Math.random()<sk.chance))stl.push(sk.st[0],sk.st[1]);if(sk.st2)stl.push(sk.st2[0],sk.st2[1]);
 switch(sk.type){
 case'proj':{for(let i=0;i<sk.cnt;i++){const off=sk.cnt>1?(i-(sk.cnt-1)/2)*sk.spread:0;spawnProj({x:P.x+Math.cos(a)*14,y:P.y-14,a:a+off,spd:sk.spd,life:sk.rng/sk.spd,dmg:dmg,el:sk.el,el2:EL2,rad:sk.rad,own:'p',col:elCol(sk.el),pierce:sk.pierce||0,boom:sk.boom,st:stl,big:sk.rad>12,sk:k})}break}
 case'aoe':{const at=sk.at==='self'?{x:P.x,y:P.y}:tp;G.aoes.push({el2:EL2,x:at.x,y:at.y,r:sk.r,t:-sk.delay,dmg:dmg*(sk.hits?1:1),el:sk.el,st:stl,kb:sk.kb,n:sk.hits||1,iv:sk.dur?.5:(sk.iv||.18),done:0,pull:sk.pull,own:'p',ult:sk.ult,dur:sk.dur,wall:!!sk.dur,k});if(sk.dur){G.aoes[G.aoes.length-1].n=Math.round(sk.dur/.5);G.aoes[G.aoes.length-1].dmg=dmg*.45}
  if(sk.buff){addBuff(sk.buff[0],sk.buff[1],sk.buff[2])}if(sk.buff2){addBuff(sk.buff2[0],sk.buff2[1],sk.buff2[2])}break}
 case'dash':{P.dash={a,dist:sk.dist,t:0,dur:.22,dmg,el:sk.el,st:stl,hit:new Set(),trail:sk.el};P.inv=.3;P.state='dash';P.stT=0;if(sk.buff)addBuff(sk.buff[0],sk.buff[1],sk.buff[2]);break}
 case'heal':{healP(G.sv.lvl*0+G.st.hp*sk.amt);if(sk.regen)P.buf.regen={t:sk.regen,v:G.st.hp*.04};if(sk.shield)P.shield=Math.max(P.shield,G.st.hp*sk.shield);if(sk.buff)addBuff(sk.buff[0],sk.buff[1],sk.buff[2]);ring(P.x,P.y,60,elCol(sk.el),.6);spark(P.x,P.y-14,elCol(sk.el),20,100,.9,3,-40);break}
 case'buff':{addBuff(sk.buff[0],sk.buff[1],sk.buff[2]);if(sk.buff2)addBuff(sk.buff2[0],sk.buff2[1],sk.buff2[2]);ring(P.x,P.y,50,elCol(sk.el),.6);spark(P.x,P.y-14,elCol(sk.el),20,140,.7,3);break}
 case'chain':{let cur=nearestEnemy(sk.rng+30)||null;const seen=new Set();let from={x:P.x,y:P.y-14};let i=0;const jumps=sk.jumps+(skRank(k)>3?1:0);while(cur&&i<jumps){seen.add(cur);const tgt=cur,fr=from,del=i*.09;G.aoes.push({x:tgt.x,y:tgt.y,r:12,t:-del-.02,dmg:dmg*(1-i*.12),el:sk.el,st:[],n:1,iv:0,done:0,own:'p',bolt:fr,single:tgt});from={x:cur.x,y:cur.y-14};let nx=null,nd=sk.rng;for(const e of G.ents){if(e.dead||e.state==='sleep'||seen.has(e))continue;const d=dist(cur,e);if(d<nd){nd=d;nx=e}}cur=nx;i++}
  if(!i){G.bolts.push({pts:[[P.x,P.y-14],[P.x+Math.cos(a)*120,P.y-14+Math.sin(a)*120]],t:0,col:'#ffe14a'})}break}
 case'cone':{ring(P.x+Math.cos(a)*40,P.y,40,elCol(sk.el),.3);for(let i=0;i<40;i++){const aa=a+rnd(-sk.arc/2,sk.arc/2),sp2=rnd(120,sk.r*1.6);G.fx.push({x:P.x+Math.cos(a)*14,y:P.y-14,vx:Math.cos(aa)*sp2,vy:Math.sin(aa)*sp2,life:.45,max:.45,col:elCol(sk.el),sz:rnd(3,7),g:0,k:'c'})}if(sk.el==='thunder'){for(let i=0;i<6;i++){const aa=a+rnd(-sk.arc/2,sk.arc/2);G.bolts.push({pts:jag(P.x,P.y-14,P.x+Math.cos(aa)*sk.r,P.y-14+Math.sin(aa)*sk.r),t:-i*.02,col:'#fff6a0',big:1})}G.shake=Math.max(G.shake,6)}
  for(const e of G.ents){if(e.dead||e.state==='sleep')continue;const dd=dist(P,e);if(dd<sk.r+e.r&&Math.abs(angDiff(a,ang(P,e)))<sk.arc/2+.2)dmgEnemy(e,dmg,sk.el,{kb:sk.kb,st:stl,nohs:true,crit:false})}break}
 case'storm':{const en=G.ents.filter(e=>!e.dead&&e.state!=='sleep'&&dist(P,e)<sk.r+60);for(let i=0;i<sk.hits;i++){const tg=en.length?en[i%en.length]:null;const x=tg?tg.x+rnd(-20,20):P.x+rnd(-sk.r,sk.r),y=tg?tg.y+rnd(-20,20):P.y+rnd(-sk.r,sk.r);G.aoes.push({x,y,r:46,t:-.12*i-.2,dmg,el:'thunder',st:['stun',.5],n:1,iv:0,done:0,own:'p',sky:1})}break}}
 if(sk.ult){addBuff('awaken',12,.3);ring(P.x,P.y,120,elCol(sk.el),.8);spark(P.x,P.y-14,elCol(sk.el),36,260,1,4);G.shake=Math.max(G.shake,6);hudMsg(sk.n.split(':')[0]+' !',true)}
 hudCd()}
function addBuff(k,t,v){const P=G.p;P.buf[k]={t,v};hudBuffs()}
function usePotion(){const P=G.p,s=G.sv;if(!P.alive||P.potCd>0)return;const lowH=P.hp/G.st.hp,lowM=P.mp/G.st.mp;let ids;if(lowH<.7||lowM>=.5)ids=['pain','hp1','hp2'];else ids=['mp1','mp2'];if(lowH<.7&&lowM<.35)ids=['hp1','hp2','pain','mp1','mp2'];
 let id=null;if(lowH<.7)id=['hp2','hp1','pain'].find(i=>cnt(i)>0);if(!id&&lowM<.5)id=['mp2','mp1'].find(i=>cnt(i)>0);if(!id&&G.sv.inv.st1&&P.st<40)id='st1';if(!id&&lowH<1)id=['pain','hp1','hp2'].find(i=>cnt(i)>0);if(!id){ftxt(P.x,P.y-10,'Rien à utiliser','#aaa',13);return}useItem(id)}
function useItem(id){const P=G.p,it=IT[id];if(!it||cnt(id)<1||!P.alive)return false;if(it.t==='potion'){
  if(it.heal)healP(G.st.hp*it.heal);if(it.mana){P.mp=Math.min(G.st.mp,P.mp+G.st.mp*it.mana);ftxt(P.x,P.y-24,'+Mana','#6aa8ff',13)}if(it.st)P.st=G.st.stm;
  addItem(id,-1);P.potCd=.8;AU.sfx('heal');spark(P.x,P.y-14,it.mana?'#6aa8ff':'#6aff8a',12,90,.6,3,-30);hudUpdateAll();return true}return false}
/* ---------- Statuts ---------- */
function tickStatus(e,dt){const s=e.st;for(const k in s){if(s[k]<=0)continue;s[k]-=dt;if(k==='burn'||k==='poison'){e.dotT=(e.dotT||0)+dt;if(e.dotT>=.5){e.dotT=0;if(k==='burn'&&hasEl('fire')){for(const q of G.ents)if(q!==e&&!q.dead&&!(q.st.burn>0)&&q.state!=='sleep'&&Math.hypot(q.x-e.x,q.y-e.y)<85)applySt(q,'burn',2.5)}dmgEnemy(e,G.st.atk*(k==='burn'?.18:.13),k==='burn'?'fire':'forest',{src:'dot',crit:false})}}}
 if(e.fi>0)e.fi-=dt}
/* ---------- Boucle joueur ---------- */
function updatePlayer(dt){const P=G.p,s=G.sv;if(!P.alive)return;
 P.stT+=dt;P.inv=Math.max(0,P.inv-dt);P.hurt=Math.max(0,P.hurt-dt);P.comboT=Math.max(0,P.comboT-dt);P.potCd=Math.max(0,P.potCd-dt);P.lastHit+=dt;G.combatT=Math.max(0,G.combatT-dt);
 for(let i=0;i<4;i++)if(P.cd[i]>0)P.cd[i]=Math.max(0,P.cd[i]-dt);
 for(const k in P.buf){P.buf[k].t-=dt;if(P.buf[k].t<=0){delete P.buf[k];hudBuffs()}}
 /* régénérations automatiques : vie, mana, endurance */
 const c=G.st.c,out=G.combatT<=0;if(P.regenT===undefined)P.regenT=0;
 P.hp=Math.min(G.st.hp,P.hp+G.st.hp*.006*c.rHp*(out?3.2:1)*dt+(P.buf.regen?P.buf.regen.v*dt:0));
 P.mp=Math.min(G.st.mp,P.mp+G.st.mp*.032*c.rMp*(out?1.4:1)*dt);
 P.stDelay-=dt;if(P.stDelay<=0&&P.state!=='guard')P.st=Math.min(G.st.stm,P.st+34*dt);
 /* entrées */
 if(inp.press.atk){if(P.state==='free'||P.state==='atk'||P.state==='dodge')startAtk()}
 if(inp.down.atk&&P.state==='free'&&inp.t.atk>.5&&!P.charging&&P.stT>.1)startCharge();
 if(P.charging){P.chT+=dt;if(!inp.down.atk)releaseCharge()}
 if(inp.press.dodge)startDodge();
 if(inp.down.guard&&P.state==='free')startGuard();
 if(P.state==='guard'){P.gt+=dt;if(!inp.down.guard)P.state='free'}
 for(let i=0;i<4;i++)if(inp.press['s'+(i+1)])castSkill(i);
 if(inp.press.potion)usePotion();
 if(inp.press.lock)toggleLock();
 if(inp.press.act)interact();
 /* mouvement */
 let mx=inp.mx,my=inp.my,ml=Math.hypot(mx,my),sp=G.st.spd*(P.run?1.28:1)*(P.buf.haste?1+P.buf.haste.v:1)*(P.buf.awaken?1.25:1);awakeTick(dt);
 for(const w of G.water)if(((P.x-w.x)/w.rx)**2+((P.y-w.y)/w.ry)**2<1){sp*=.7;break}
 let vx=0,vy=0;
 switch(P.state){
  case'free':case'move':{if(ml>.05){vx=mx*sp;vy=my*sp;P.face=Math.atan2(my,mx);P.fdir=mx>=.01?1:mx<=-.01?-1:P.fdir;P.moving=true}else P.moving=false;if(P.charging){vx*=.3;vy*=.3}break}
  case'guard':{vx=mx*sp*.35;vy=my*sp*.35;P.moving=ml>.05;if(G.lock&&!G.lock.dead)P.face=ang(P,G.lock);else if(ml>.05)P.face=Math.atan2(my,mx);break}
  case'atk':{P.moving=false;const t=P.stT/P.atkDur;if(!P.hitDone&&t>=.35){P.hitDone=true;doHit()}if(P.lunge&&t<.4){vx=Math.cos(P.face)*P.lunge;vy=Math.sin(P.face)*P.lunge}
   P.wa=P.heavy?lerp(-1.8,1.4,Math.min(1,t*2)):lerp(-1.3,1.3,Math.min(1,t*1.6))*(P.combo%2?-1:1);
   if(P.stT>=P.atkDur){P.state='free';P.heavy=false}break}
  case'dodge':{const d=P.stT/(.36*(G.sv.cls==='wind'?1.2:1));const spd=430*(G.sv.cls==='wind'?1.25:1)*(1-d*.5);vx=Math.cos(P.dodgeA)*spd;vy=Math.sin(P.dodgeA)*spd;P.moving=true;P.roll=P.stT*18;if(P.stT<.32)P.inv=Math.max(P.inv,.05);if(Math.random()<.5)G.fx.push({x:P.x,y:P.y-6,vx:0,vy:0,life:.25,max:.25,col:'rgba(255,255,255,.5)',sz:6,k:'c',g:0});if(P.stT>=.36*(G.sv.cls==='wind'?1.2:1)){P.state='free';P.roll=0}break}
  case'cast':{P.moving=false;vx=mx*sp*.3;vy=my*sp*.3;P.wa=-.4+P.stT*3;if(P.stT>=P.castDur)P.state='free';break}
  case'dash':{const D=P.dash;if(!D){P.state='free';break}const step=D.dist/D.dur*dt;D.t+=dt;const nx=P.x+Math.cos(D.a)*step,ny=P.y+Math.sin(D.a)*step;if(!blocked(nx,ny,9)){P.x=nx;P.y=ny}
   for(const e of G.ents){if(e.dead||e.state==='sleep'||D.hit.has(e))continue;if(dist(P,e)<e.r+22){D.hit.add(e);dmgEnemy(e,D.dmg,D.el,{kb:140,st:D.st,nohs:true,crit:false})}}
   G.fx.push({x:P.x,y:P.y-8,vx:rnd(-20,20),vy:rnd(-20,20),life:.35,max:.35,col:elCol(D.el),sz:8,k:'g',g:0});if(D.t>=D.dur){P.state='free';P.dash=null}break}}
 if(P.kx||P.ky){vx+=P.kx;vy+=P.ky;P.kx*=Math.pow(.001,dt);P.ky*=Math.pow(.001,dt);if(Math.abs(P.kx)+Math.abs(P.ky)<5)P.kx=P.ky=0}
 P.x+=vx*dt;P.y+=vy*dt;resolve(P,9);P.walk=(P.walk||0)+(P.moving?dt:0);
 if(P.state!=='dodge')P.roll=0;
 /* checks */
 if(G.lock&&(G.lock.dead||dist(P,G.lock)>520)){G.lock=null;hudLock()}
}
function awakeTick(dt){const P=G.p;if(hasEl('water')&&P.mp>G.st.mp*.4)P.hp=Math.min(G.st.hp,P.hp+G.st.hp*.01*dt);
 if(!P.buf.awaken)return;const col=elCol(G.sv.cls);if(Math.random()<.7)G.fx.push({x:P.x+rnd(-12,12),y:P.y-rnd(0,34),vx:rnd(-20,20),vy:-rnd(30,90),life:.5,max:.5,col,sz:rnd(2,4),g:0,k:'c'});
 P.auT=(P.auT||0)-dt;if(P.auT>0)return;P.auT=.5;
 if(hasEl('fire'))aoeDmg(P.x,P.y,80,G.st.atk*.4,'fire',{st:['burn',2]});
 if(hasEl('thunder')){const t=nearestEnemy(220);if(t){G.bolts.push({pts:jag(P.x,P.y-14,t.x,t.y-14),t:0,col:'#fff6a0'});dmgEnemy(t,G.st.atk*.6,'thunder',{noarc:true,nohs:true,crit:false})}}
 if(hasEl('water'))healP(G.st.hp*.015,true);if(hasEl('forest'))healP(G.st.hp*.01,true);
 if(hasEl('ice'))for(const e of G.ents)if(!e.dead&&e.state!=='sleep'&&dist(e,P)<130)applySt(e,'slow',1);
 if(hasEl('wind')){const t=nearestEnemy(260);if(t)spawnProj({x:P.x,y:P.y-14,a:ang(P,t),spd:600,life:.5,dmg:G.st.atk*.6,el:'wind',rad:12,own:'p',col:'#9be8d8',pierce:4})}}
function toggleLock(){if(G.lock){G.lock=null;AU.sfx('ui');hudLock();return}const t=nearestEnemy(420);if(t){G.lock=t;AU.sfx('ui')}else ftxt(G.p.x,G.p.y-20,'Aucune cible','#aaa',13);hudLock()}
/* ---------- Mise à jour des projectiles, zones, effets ---------- */
function updateProj(dt){for(let i=G.proj.length-1;i>=0;i--){const p=G.proj[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;let dead=p.t>=p.life;
  if(!dead&&blocked(p.x,p.y,2)&&!p.fly){dead=true;if(p.boom)boomAt(p)}
  if(!dead){if(p.own==='p'){for(const e of G.ents){if(e.dead||e.state==='sleep'||p.hit.has(e))continue;if(dist(p,e)<e.r+p.rad){p.hit.add(e);dmgEnemy(e,p.dmg,p.el,{kb:90,st:p.st,melee:p.melee,nohs:!p.arrow,el2:p.el2,crit:(p.arrow||p.basic)?undefined:false});if(p.boom)boomAt(p);if(!(p.pierce>0)||p.hit.size>p.pierce){dead=true;break}}}}
   else{const P=G.p;if(P.alive&&dist(p,{x:P.x,y:P.y-12})<p.rad+11){if(dmgPlayer(p.dmg,{x:p.x-p.vx,y:p.y-p.vy},{kb:60})!==undefined)dead=true}}}
  if(Math.random()<.6)G.fx.push({x:p.x,y:p.y,vx:rnd(-15,15),vy:rnd(-15,15),life:.3,max:.3,col:p.col||'#fff',sz:p.rad*.5,k:p.arrow?'c':'g',g:0});
  if(dead){if(p.own==='p'&&p.life&&!p.arrow)spark(p.x,p.y,p.col,5,60,.3,2);G.proj.splice(i,1)}}}
function boomAt(p){ring(p.x,p.y,p.boom,'#ff8a2a',.35);spark(p.x,p.y,'#ff9a3a',14,160,.5,4);AU.sfx('boom');aoeDmg(p.x,p.y,p.boom,p.dmg*.6,p.el,{st:p.st,el2:p.el2})}
function updateAoes(dt){for(let i=G.aoes.length-1;i>=0;i--){const a=G.aoes[i];a.t+=dt;if(a.t<0)continue;
  if(a.bolt&&!a.bd){a.bd=true;G.bolts.push({pts:jag(a.bolt.x,a.bolt.y,a.x,a.y-14),t:0,col:'#ffe14a'});AU.sfx('zap')}
  if(a.sky&&!a.bd){a.bd=true;G.bolts.push({pts:jag(a.x+rnd(-30,30),a.y-300,a.x,a.y),t:0,col:'#fff6a0'});G.shake=Math.max(G.shake,3);AU.sfx('zap')}
  const due=a.done===0?0:a.done*a.iv;if(a.t>=due&&a.done<a.n){a.done++;if(a.single){if(!a.single.dead)dmgEnemy(a.single,a.dmg,a.el,{st:a.st,nohs:true,crit:false})}else{
    if(a.pull)for(const e of G.ents){if(!e.dead&&!e.boss&&Math.hypot(e.x-a.x,e.y-a.y)<a.r*1.6){const an=Math.atan2(a.y-e.y,a.x-e.x);e.dx+=Math.cos(an)*180;e.dy+=Math.sin(an)*180}}
    aoeDmg(a.x,a.y,a.r,a.dmg,a.el,{kb:a.kb,st:a.st,el2:a.el2});ring(a.x,a.y,a.r,elCol(a.el),.35);spark(a.x,a.y,elCol(a.el),a.ult?24:10,a.r*1.8,.5,a.ult?5:3);if(a.ult){G.shake=Math.max(G.shake,8);if(a.done===1)G.flash=.6}
    if(a.el==='fire'&&a.wall)for(let j=0;j<6;j++)G.fx.push({x:a.x+rnd(-a.r,a.r),y:a.y+rnd(-8,8),vx:0,vy:-60,life:.6,max:.6,col:'#ff8a2a',sz:7,k:'g',g:0})}}
  if(a.done>=a.n&&a.t>a.n*a.iv+.15)G.aoes.splice(i,1)}}
function jag(x1,y1,x2,y2){const pts=[[x1,y1]],n=7;for(let i=1;i<n;i++){const t=i/n;pts.push([lerp(x1,x2,t)+rnd(-14,14),lerp(y1,y2,t)+rnd(-8,8)])}pts.push([x2,y2]);return pts}
function updateFx(dt){for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;f.vx*=.98;if(f.life<=0)G.fx.splice(i,1)}
 if(G.fx.length>500)G.fx.splice(0,G.fx.length-500);
 for(let i=G.txt.length-1;i>=0;i--){const t=G.txt[i];t.t+=dt;t.y-=28*dt;if(t.t>=t.life)G.txt.splice(i,1)}
 for(let i=G.slash.length-1;i>=0;i--){G.slash[i].t+=dt;if(G.slash[i].t>=G.slash[i].dur)G.slash.splice(i,1)}
 for(let i=G.bolts.length-1;i>=0;i--){G.bolts[i].t+=dt;if(G.bolts[i].t>.25)G.bolts.splice(i,1)}}
/* ---------- Télégraphes ennemis ---------- */
function updateTele(dt){const P=G.p;for(let i=G.tele.length-1;i>=0;i--){const t=G.tele[i];t.t+=dt;if(t.t<t.dur)continue;
  if(t.t<0){continue}
  if(!t.vis||t.kind!=='line'){let hit=false;if(P.alive){const px=P.x,py=P.y;if(t.kind==='circle')hit=Math.hypot(px-t.x,py-t.y)<t.r+8;else if(t.kind==='cone')hit=Math.hypot(px-t.x,py-t.y)<t.r+8&&Math.abs(angDiff(t.a,Math.atan2(py-t.y,px-t.x)))<t.arc/2;else if(t.kind==='ringd'){const d=Math.hypot(px-t.x,py-t.y);hit=d>t.r-30&&d<t.r+30}
    if(hit)dmgPlayer(t.dmg,{x:t.x,y:t.y,hp:undefined},{kb:t.kb||140})}
   spark(t.x,t.y,EL[t.el||'none'].col,t.kind==='circle'?14:8,t.r,.4,4);if(t.kind==='circle'){ring(t.x,t.y,t.r,EL[t.el||'none'].col,.3);if(t.r>70){AU.sfx('boom');if(G.sv.opt.shake)G.shake=Math.max(G.shake,5)}}}
  G.tele.splice(i,1)}}
/* ---------- IA ---------- */
function moveE(e,dx,dy,dt){const nx=e.x+dx*dt,ny=e.y+dy*dt;if(e.fly||!blocked(nx,e.y,e.r*.7))e.x=nx;if(e.fly||!blocked(e.x,ny,e.r*.7))e.y=ny;e.x=clamp(e.x,40,G.z.w-40);e.y=clamp(e.y,60,G.z.h-40)}
function enemyAI(e,dt){const P=G.p;if(e.dead)return;e.flash=Math.max(0,e.flash-dt);tickStatus(e,dt);if(e.dead)return;
 if(e.dx||e.dy){moveE(e,e.dx,e.dy,dt);e.dx*=Math.pow(.0005,dt);e.dy*=Math.pow(.0005,dt);if(Math.abs(e.dx)+Math.abs(e.dy)<4)e.dx=e.dy=0}
 const dP=dist(e,P);e.mv=false;const frozen=e.st.freeze>0||e.st.stun>0;const slow=e.st.slow>0?.5:1;
 if(e.boss)return bossAI(e,dt,dP,frozen,slow);
 if(frozen)return;
 if(dP>1100&&!e.aggro)return;
 if(e.state==='idle'){e.tm-=dt;if(dP<250&&P.alive){e.state='chase';e.aggro=true}else{if(e.tm<=0){e.tm=rnd(1.5,3.5);const a=rnd(TAU);e.wx=e.hx+Math.cos(a)*rnd(40,110);e.wy=e.hy+Math.sin(a)*rnd(40,110)}
  if(e.wx!==undefined&&Math.hypot(e.wx-e.x,e.wy-e.y)>8){const a=Math.atan2(e.wy-e.y,e.wx-e.x);moveE(e,Math.cos(a)*e.spd*.35*slow,Math.sin(a)*e.spd*.35*slow,dt);e.mv=true;e.fx=Math.cos(a)>=0?1:-1}}return}
 if(!P.alive){e.state='idle';e.aggro=false;return}
 if(Math.hypot(e.x-e.hx,e.y-e.hy)>750||dP>800){e.state='back'}
 if(e.state==='back'){const a=Math.atan2(e.hy-e.y,e.hx-e.x);moveE(e,Math.cos(a)*e.spd*slow,Math.sin(a)*e.spd*slow,dt);e.mv=true;e.hp=Math.min(e.mhp,e.hp+e.mhp*.2*dt);if(Math.hypot(e.hx-e.x,e.hy-e.y)<20){e.state='idle';e.aggro=false}return}
 e.cdAtk-=dt;const a=ang(e,P);if(e.state==='chase'){e.fx=Math.cos(a)>=0?1:-1;const rstop=e.pat==='shoot'?170:e.r+14;const rng={jump:90,charge:230,slam:e.r+56,shoot:260,boom:e.r+40}[e.pat]||70;
  if(e.pat==='shoot'&&dP<130){const b=a+Math.PI;moveE(e,Math.cos(b)*e.spd*.8*slow,Math.sin(b)*e.spd*.8*slow,dt);e.mv=true}
  else if(dP>rstop&&!(e.st.root>0)){moveE(e,Math.cos(a)*e.spd*slow,Math.sin(a)*e.spd*slow,dt);e.mv=true}
  if(dP<rng&&e.cdAtk<=0){e.state='wind';e.wind=e.windMax=e.pat==='charge'?.6:e.pat==='boom'?.7:e.pat==='slam'?.8:.55;e.tm=0;e.atkA=a;e.tx=P.x;e.ty=P.y;
   if(e.pat==='slam')G.tele.push({kind:'circle',x:e.x+Math.cos(a)*(e.r+20),y:e.y+Math.sin(a)*(e.r+20),r:e.r+34,t:0,dur:e.windMax,dmg:e.atk*1.3,el:e.el,kb:180});
   if(e.pat==='charge')G.tele.push({kind:'line',vis:1,x:e.x,y:e.y,a,r:210,t:0,dur:e.windMax,dmg:0,el:e.el,owner:e});
   if(e.pat==='jump')G.tele.push({kind:'circle',x:P.x,y:P.y,r:36,t:0,dur:e.windMax,dmg:e.atk,el:e.el});}}
 else if(e.state==='wind'){e.wind-=dt;if(e.pat==='shoot'||e.pat==='boom'||e.pat==='jump')e.fx=Math.cos(ang(e,P))>=0?1:-1;
  if(e.wind<=0){if(e.pat==='shoot'){const aa=ang(e,P);const pr={x:e.x,y:e.y-14,a:aa,spd:230,life:2.2,dmg:e.atk,el:e.el,rad:7,own:'e',col:EL[e.el].col,fly:1};spawnProj(pr);if(e.elite||e.type==='ghost'){[.25,-.25].forEach(o=>spawnProj({x:e.x,y:e.y-14,a:aa+o,spd:230,life:2.2,dmg:e.atk*.7,el:e.el,rad:7,own:'e',col:EL[e.el].col,fly:1}))}e.state='rec';e.tm=.6;e.cdAtk=rnd(1.2,2)}
   else if(e.pat==='charge'){e.state='dash';e.tm=.38}else if(e.pat==='boom'){explodeShroom(e)}else if(e.pat==='slam'){e.state='rec';e.tm=.7;e.cdAtk=rnd(1.2,2)}else if(e.pat==='jump'){e.state='jmp';e.tm=.35;e.jx=(e.tx-e.x)/.35;e.jy=(e.ty-e.y)/.35}}}
 else if(e.state==='dash'){e.tm-=dt;moveE(e,Math.cos(e.atkA)*e.spd*3.3,Math.sin(e.atkA)*e.spd*3.3,dt);e.mv=true;if(P.alive&&dist(e,P)<e.r+14&&!e.hitP){e.hitP=true;dmgPlayer(e.atk*1.2,e,{kb:200})}if(e.tm<=0){e.state='rec';e.tm=.7;e.hitP=false;e.cdAtk=rnd(1.2,2.2)}}
 else if(e.state==='jmp'){e.tm-=dt;moveE(e,e.jx,e.jy,dt);e.jump=Math.sin((1-e.tm/.35)*Math.PI)*26;if(e.tm<=0){e.jump=0;e.state='rec';e.tm=.55;e.cdAtk=rnd(1,1.8)}}
 else if(e.state==='rec'){e.tm-=dt;if(e.tm<=0)e.state='chase'}}
function explodeShroom(e){e.exploded=true;e.dead=true;ring(e.x,e.y,75,'#ff4a6a',.4);spark(e.x,e.y,'#ff6a9a',20,200,.6,4);AU.sfx('boom');if(dist(e,G.p)<75+10)dmgPlayer(e.atk*1.5,e,{kb:200});G.resp.push({type:e.type,x:e.hx,y:e.hy,t:45,tier:e.tier})}
function bossAI(e,dt,dP,frozen,slow){const P=G.p;
 if(e.state==='sleep'){e.fx=1;if(dP<430&&P.alive){e.state='intro';e.tm=1.6;AU.sfx('roar');G.shake=10;hudBoss();hudMsg(BOSS[e.type].n,true);G.lock=e}return}
 if(!P.alive)return;
 if(e.state==='intro'){e.tm-=dt;e.alpha=1;if(e.tm<=0){e.state='chase';e.cdAtk=1}return}
 const f=e.hp/e.mhp,ph=f<.33?3:f<.66?2:1;if(ph!==e.phase){e.phase=ph;e.enr=ph===3;AU.sfx('roar');G.shake=10;spark(e.x,e.y-e.r,'#ff6a6a',20,200,.8,5);bossSummon(e,2);hudMsg(ph===3?BOSS[e.type].n+' est enragé !':'Le gardien se déchaîne !')}
 if(frozen)return;e.fx=P.x>=e.x?1:-1;const a=ang(e,P);
 if(e.spin>0){e.spin-=dt;moveE(e,Math.cos(a)*e.spd*1.5*slow,Math.sin(a)*e.spd*1.5*slow,dt);e.mv=true;e.spt=(e.spt||0)-dt;if(e.spt<=0){e.spt=.45;ring(e.x,e.y,e.r+50,EL[e.el].col,.3);if(dP<e.r+55)dmgPlayer(e.atk*.8,e,{kb:230})}e.rot=(e.rot||0)+dt*10;return}
 e.cdAtk-=dt;
 if(e.state==='chase'){if(dP>e.r+90&&!(e.st.root>0)){moveE(e,Math.cos(a)*e.spd*(e.enr?1.3:1)*slow,Math.sin(a)*e.spd*(e.enr?1.3:1)*slow,dt);e.mv=true}
  if(e.cdAtk<=0){let pats=e.pats.filter(p=>p!==e.last);if(ph===1)pats=pats.filter(p=>p!=='spin'&&p!=='fogburst'||Math.random()<.3);let k=pick(pats);if(k==='summon'&&G.ents.filter(m=>m.minion&&!m.dead).length>=3)k=pick(pats.filter(p=>p!=='summon')||['slam']);e.last=k;bossAtk(e,k,a,ph)}}
 else if(e.state==='wind'){e.wind-=dt;if(e.wind<=0){e.state='chase';e.cdAtk=(ph===1?1.9:ph===2?1.4:1)*rnd(.8,1.2);if(e.fireFan){const n=ph===3?11:7;for(let i=0;i<n;i++)spawnProj({x:e.x,y:e.y-e.r,a:ang(e,P)+(i-(n-1)/2)*(1.5/n),spd:250,life:2.8,dmg:e.atk*.55,el:e.el,rad:9,own:'e',col:EL[e.el].col,fly:1});AU.sfx(e.el==='water'?'water':'dragon');e.fireFan=false}}}}
function bossAtk(e,k,a,ph){const P=G.p,m=e.enr?1.2:1,L=(d)=>e.windMax=e.wind=d;e.state='wind';e.tm=0;
 switch(k){
 case'slam':L(.95);G.tele.push({kind:'circle',x:P.x,y:P.y,r:105,t:0,dur:.95,dmg:e.atk*1.7*m,el:e.el,kb:240});if(ph>=2)G.tele.push({kind:'circle',x:P.x+rnd(-140,140),y:P.y+rnd(-140,140),r:90,t:-.3,dur:.7,dmg:e.atk*1.5*m,el:e.el});break;
 case'rootring':L(.8);for(let i=0;i<(ph===3?8:5);i++)G.tele.push({kind:'circle',x:P.x+rnd(-200,200),y:P.y+rnd(-200,200),r:60,t:-i*.12,dur:.9,dmg:e.atk*1.1*m,el:e.el});G.tele.push({kind:'circle',x:P.x,y:P.y,r:60,t:0,dur:.9,dmg:e.atk*1.1*m,el:e.el});break;
 case'summon':L(1.1);bossSummon(e,ph===1?2:3);AU.sfx('roar');break;
 case'spin':L(.7);e.spin=2.4;e.spt=.4;break;
 case'sweep':L(.9);G.tele.push({kind:'cone',x:e.x,y:e.y,a:ang(e,P),r:230,arc:1.7,t:0,dur:.9,dmg:e.atk*1.8*m,el:e.el,kb:220});break;
 case'fan':L(.8);e.fireFan=true;break;
 case'fogburst':L(1.3);G.tele.push({kind:'circle',x:e.x,y:e.y,r:240,t:0,dur:1.3,dmg:e.atk*2*m,el:e.el,kb:260});break}}
function bossSummon(e,n){const d=BOSS[e.type];for(let i=0;i<n;i++){if(G.ents.filter(x=>x.minion&&!x.dead).length>=4)break;const a=rnd(TAU),x=e.x+Math.cos(a)*(e.r+60),y=e.y+Math.sin(a)*(e.r+60);const m=makeEnemy(d.sprout,x,y,e.tier);m.minion=true;m.state='chase';m.aggro=true;m.xp=Math.round(m.xp*.3);G.ents.push(m);spark(x,y,'#b080ff',12,100,.5,3)}}
/* ---------- Familiers ---------- */
function updateFams(dt){const P=G.p;G.fents.forEach((f,i)=>{const d=FAMS[f.id],lv=famLvl(f.id),tx=P.x-34*(i+1)*(P.fdir||1)*.9,ty=P.y+10+i*16;const dd=Math.hypot(tx-f.x,ty-f.y);if(dd>12){const sp=Math.min(260,dd*3);f.x+=(tx-f.x)/dd*sp*dt;f.y+=(ty-f.y)/dd*sp*dt;f.fxd=tx>f.x?1:-1}if(dd>400){f.x=tx;f.y=ty}f.cd-=dt;const dm=G.st.atk*.32*(1+.12*(lv-1))*(lv>=10?1.3:1);
  const near=(rg)=>{let b=null,bd=rg;for(const e of G.ents){if(e.dead||e.state==='sleep')continue;const q=dist(f,e);if(q<bd){bd=q;b=e}}return b};
  switch(d.kind){
  case'heal':if(f.cd<=0){f.cd=d.n==='Lueur'?10:9;if(P.hp<G.st.hp){healP(G.st.hp*(f.id==='lueur'?.06:.05)*(1+(lv-1)*.04));spark(P.x,P.y-14,d.col,10,60,.6,3,-30)}}break;
  case'melee':if(f.cd<=0){const t=near(150);if(t){f.cd=1.1;f.x+=(t.x-f.x)*.7;f.y+=(t.y-f.y)*.7;dmgEnemy(t,dm,d.el,{nohs:true,crit:false,kb:60})}}break;
  case'shoot':if(f.cd<=0){const t=near(300);if(t){f.cd=1.5;spawnProj({x:f.x,y:f.y-10,a:ang(f,t),spd:420,life:.8,dmg:dm,el:d.el,rad:8,own:'p',col:d.col})}}break;
  case'breath':if(f.cd<=0){const t=near(260);if(t){f.cd=2.4;const a=ang(f,t);for(let k=-1;k<=1;k++)spawnProj({x:f.x,y:f.y-10,a:a+k*.22,spd:380,life:.6,dmg:dm*1.2,el:'dragon',rad:10,own:'p',col:d.col,st:['burn',2]})}}break;
  case'zap':if(f.cd<=0){const t=near(260);if(t){f.cd=6;applySt(t,'stun',1.5);G.bolts.push({pts:jag(f.x,f.y-10,t.x,t.y-12),t:0,col:'#ffe14a'});dmgEnemy(t,dm,'thunder',{nohs:true,crit:false})}}break;
  case'slow':{for(const e of G.ents)if(!e.dead&&Math.hypot(e.x-f.x,e.y-f.y)<140&&e.state!=='sleep')e.st.slow=Math.max(e.st.slow||0,.3);if(f.cd<=0){f.cd=3;const t=near(180);if(t)dmgEnemy(t,dm*.8,'ice',{nohs:true,crit:false})}break}
  case'magnet':for(const p of G.pk)if(p.kind!=='node'&&Math.hypot(p.x-f.x,p.y-f.y)<300){const a=Math.atan2(P.y-p.y,P.x-p.x);p.x+=Math.cos(a)*220*dt;p.y+=Math.sin(a)*220*dt}if(f.cd<=0){const t=near(300);if(t){f.cd=2;spawnProj({x:f.x,y:f.y-10,a:ang(f,t),spd:480,life:.7,dmg:dm,el:'wind',rad:8,own:'p',col:d.col})}}break}})}
/* ---------- Butin & interactions ---------- */
function updatePickups(dt){const P=G.p;for(let i=G.pk.length-1;i>=0;i--){const p=G.pk[i];
  if(p.kind==='node'){if(P.alive&&Math.hypot(p.x-P.x,p.y-P.y)<34){G.pk.splice(i,1);addItem(p.item,1);AU.sfx('pick');ftxt(P.x,P.y-10,IT[p.item].n,'#bfe',13);spark(p.x,p.y,'#bfe',10,80,.5,3);hudUpdateAll()}continue}
  p.t+=dt;if(p.vx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9}
  const d=Math.hypot(P.x-p.x,P.y-p.y);if(p.t>.3&&d<110){const a=Math.atan2(P.y-p.y,P.x-p.x),s=260;p.x+=Math.cos(a)*s*dt;p.y+=Math.sin(a)*s*dt}
  if(p.t>.25&&d<26&&P.alive){G.pk.splice(i,1);if(p.kind==='gold'){gainGold(p.n);AU.sfx('coin');ftxt(P.x,P.y-10,'+'+p.n+' or','#ffd84a',14)}else{addItem(p.item,p.n);const rr=IT[p.item].r;AU.sfx(rr?'level':'pick');ftxt(P.x,P.y-10,IT[p.item].n,rr?RAR[rr].col:'#fff',rr?18:14);if(rr)hudMsg('Objet '+RAR[rr].n.toLowerCase()+' : '+IT[p.item].n,rr==='unique');hudUpdateAll()}}}}
function updateNear(){const P=G.p;let best=null,bd=999;const chk=(k,o,r,label)=>{const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<r&&d<bd){bd=d;best={k,o,label}}};
 G.npcs.forEach(n=>chk('npc',n,70,'Parler à '+NPC[n.id].n));G.chests.forEach(c=>{if(!c.open)chk('chest',c,56,'Ouvrir le coffre')});
 G.portals.forEach(p=>chk('portal',p,80,p.key&&!G.sv.bosses[p.key]?'Portail scellé':'Franchir le portail'));
 G.spots.forEach(s=>{if(s.k==='altar')chk('altar',s,90,G.sv.bosses[G.z.boss]?'Se ressourcer au sanctuaire':'Sanctuaire corrompu');if(s.k==='lueur')chk('lueur',s,70,'Approcher la lueur');if(s.k==='fountain')chk('fountain',s,80,'Boire à la fontaine')});
 if(G.near!==best||(best&&G.near&&G.near.label!==best.label)){G.near=best;hudAct()}}
function interact(){const n=G.near,P=G.p;if(!n||!P.alive)return;AU.sfx('ui');switch(n.k){
 case'npc':openDialog(n.o.id);break;
 case'chest':{const c=n.o;c.open=true;G.sv.chests[c.id]=1;gainGold(c.g);addItem(c.item,1);AU.sfx('level');ring(c.x,c.y,50,'#ffd84a',.6);spark(c.x,c.y-10,'#ffd84a',24,160,.8,3);hudMsg('Coffre : '+IT[c.item].ic+' '+IT[c.item].n+' + '+c.g+' 🪙');hudUpdateAll();break}
 case'portal':{const p=n.o;if(p.key&&!G.sv.bosses[p.key]){hudMsg('La corruption scelle ce portail. Purifie le sanctuaire d’abord.');break}
  const to=p.to,z=ZONES[to];const px=p.at==='start'?z.start[0]:z.portalAt?z.portalAt[0]-120:z.w-200,py=p.at==='start'?z.start[1]:z.portalAt?z.portalAt[1]:z.h/2;fadeTo(()=>{loadZone(to,px,py);hudUpdateAll();SAVE.save()});break}
 case'altar':if(G.sv.bosses[G.z.boss]){healP(G.st.hp);P.mp=G.st.mp;P.st=G.st.stm;AU.sfx('heal');ring(P.x,P.y,80,'#9affc0',.8);spark(P.x,P.y,'#9affc0',30,150,1,3,-40);hudMsg('Le sanctuaire te resssource.');SAVE.save()}else hudMsg('Le sanctuaire est corrompu. Vaincs son gardien pour le purifier.');break;
 case'fountain':healP(G.st.hp);P.mp=G.st.mp;P.st=G.st.stm;AU.sfx('heal');ring(P.x,P.y,70,'#9bf',.7);hudMsg('L’eau claire te revigore.');break;
 case'lueur':{G.sv.found.lueur=1;G.spots=G.spots.filter(s=>s.k!=='lueur');qFind('lueur');hudMsg('Une Lueur sauvage te regarde… elle s’approche de toi.');ring(n.o.x,n.o.y,60,'#fff2a0',.8);if(!G.sv.fams.lueur&&!G.sv.q.q6){G.sv.fams.lueur={lv:1,xp:0};if(!G.sv.act.length)G.sv.act.push('lueur');spawnFams()}break}}}
/* ---------- Quêtes ---------- */
const QD=id=>QUESTS.find(q=>q.id===id);
function qAvail(q){const s=G.sv;return!s.q[q.id]&&(!q.req||(s.q[q.req]&&s.q[q.req].s==='done'))}
function qStart(id){const q=QD(id);G.sv.q[id]={s:'act',p:q.steps.map(()=>0)};hudMsg('Nouvelle quête : '+q.n,true);qUpdate();SAVE.save()}
function qStepDone(q,st,i){const e=G.sv.q[q.id];if(st.t==='collect')return cnt(st.item)>=st.n;if(st.t==='kill')return e.p[i]>=st.n;return e.p[i]>=1}
function qUpdate(){const s=G.sv;if(!s)return;for(const q of QUESTS){const e=s.q[q.id];if(!e||e.s==='done')continue;const ok=q.steps.every((st,i)=>qStepDone(q,st,i));if(ok&&e.s==='act'){e.s='ready';hudMsg('Quête accomplie : '+q.n+' — retourne voir '+NPC[q.giver].n,true);AU.sfx('level')}else if(!ok&&e.s==='ready')e.s='act'}hudQuest()}
function qKill(type){for(const q of QUESTS){const e=G.sv.q[q.id];if(!e||e.s!=='act')continue;q.steps.forEach((st,i)=>{if(st.t==='kill'&&st.k===type&&e.p[i]<st.n)e.p[i]++})}qUpdate()}
function qBoss(k){for(const q of QUESTS){const e=G.sv.q[q.id];if(!e||e.s==='done')continue;q.steps.forEach((st,i)=>{if(st.t==='boss'&&st.k===k)e.p[i]=1})}qUpdate()}
function qFind(k){for(const q of QUESTS){const e=G.sv.q[q.id];if(!e||e.s==='done')continue;q.steps.forEach((st,i)=>{if(st.t==='find'&&st.k===k)e.p[i]=1})}qUpdate()}
function qTurnIn(id){const q=QD(id),s=G.sv,e=s.q[id];if(!e||e.s!=='ready')return;q.steps.forEach(st=>{if(st.t==='collect')addItem(st.item,-st.n)});const r=q.rw;if(r.gold)gainGold(r.gold);if(r.xp)addXp(r.xp);for(const k in(r.items||{}))addItem(k,r.items[k]);
 if(r.fam&&!s.fams[r.fam]){s.fams[r.fam]={lv:1,xp:0};if(!s.act.length){s.act.push(r.fam);spawnFams()}hudMsg('Nouveau familier : '+FAMS[r.fam].ic+' '+FAMS[r.fam].n,true)}
 e.s='done';AU.sfx('level');qUpdate();hudUpdateAll();SAVE.save()}
function qCurrent(){const s=G.sv;for(const q of QUESTS){const e=s.q[q.id];if(e&&e.s!=='done')return q}return null}
function qLine(q){const e=G.sv.q[q.id];if(e.s==='ready')return'→ Retourne voir '+NPC[q.giver].n;return q.steps.map((st,i)=>{if(st.t==='kill')return'Vaincre '+EN[st.k].n+' '+Math.min(e.p[i],st.n)+'/'+st.n;if(st.t==='collect')return IT[st.item].n+' '+Math.min(cnt(st.item),st.n)+'/'+st.n;if(st.t==='boss')return'Vaincre '+BOSS[st.k].n+(e.p[i]?' ✔':'');return'Trouver la lueur'+(e.p[i]?' ✔':'')}).join(' · ')}
/* ---------- Commerce & forge ---------- */
function buy(id){const s=G.sv,it=IT[id];if(s.gold<it.price){hudMsg('Pas assez d’or.');return false}s.gold-=it.price;addItem(id,1);AU.sfx('coin');hudUpdateAll();SAVE.save();return true}
function buyFam(id){const s=G.sv,f=FAMS[id];if(s.fams[id]){hudMsg('Tu possèdes déjà ce familier.');return}if(s.gold<f.price){hudMsg('Pas assez d’or.');return}s.gold-=f.price;s.fams[id]={lv:1,xp:0};if(!s.act.length){s.act.push(id);spawnFams()}AU.sfx('level');hudUpdateAll();SAVE.save()}
function sell(id){const it=IT[id];if(!it||!cnt(id)||it.t==='key')return;const v=Math.max(1,Math.floor((it.price||5)*.5));addItem(id,-1);gainGold(v);AU.sfx('coin');hudUpdateAll()}
function equip(id){const s=G.sv,it=IT[id];if(!it||cnt(id)<1)return;if(it.t==='weapon'){addItem(id,-1);addItem(s.wpn,1);s.wpn=id}else if(it.t==='armor'){addItem(id,-1);if(s.armor!=='ar0')addItem(s.armor,1);else addItem('ar0',1);s.armor=id}else if(it.t==='tali'){const sl=s.tali[0]?(s.tali[1]?0:1):0;if(s.tali[sl])addItem(s.tali[sl],1);addItem(id,-1);s.tali[sl]=id}recalc();AU.sfx('ui');hudUpdateAll()}
function unequipTali(i){const s=G.sv;if(s.tali[i]){addItem(s.tali[i],1);s.tali[i]=null;recalc();hudUpdateAll()}}
function upCost(){const s=G.sv,n=(s.up[s.wpn]||0)+1;return{gold:70*n*n,minerai:n}}
function upgradeWeapon(){const s=G.sv,n=s.up[s.wpn]||0;if(n>=5){hudMsg('Arme au maximum.');return}const c=upCost();if(s.gold<c.gold||cnt('minerai')<c.minerai){hudMsg('Il manque de l’or ou du minerai.');return}s.gold-=c.gold;addItem('minerai',-c.minerai);s.up[s.wpn]=n+1;recalc();AU.sfx('level');hudUpdateAll();SAVE.save()}
function evolveBlade(i){const s=G.sv,f=FORMS[i];if(s.forms.includes(i)){s.form=i;if(s.wpn!=='rootblade'){addItem(s.wpn,1);delete s.inv.rootblade;s.wpn='rootblade'}recalc();hudUpdateAll();return}
 if(f.from!==undefined&&!s.forms.includes(f.from)){hudMsg('Évolue d’abord la lame précédente.');return}const n=f.need;if(s.sanct<n.sanct){hudMsg('Il faut purifier '+n.sanct+' sanctuaire(s).');return}for(const k in n)if(k!=='sanct'&&cnt(k)<n[k]){hudMsg('Matériaux manquants.');return}for(const k in n)if(k!=='sanct')addItem(k,-n[k]);
 s.forms.push(i);s.form=i;recalc();AU.sfx('level');hudMsg('La lame évolue : '+f.n+' !',true);hudUpdateAll();SAVE.save()}
function rankUp(k){const s=G.sv,r=skRank(k);if(r>=5||s.sp<r||s.lvl<SK[k].lv)return;s.sp-=r;s.skr[k]=r+1;AU.sfx('level');hudUpdateAll()}

/* ---------- Butin rare ---------- */
function wtItems(){const a=ARCH[G.sv.arch];return WPNSET[a.wt]}
function dropRare(e){const t=e.tier;let rr=.012;if(e.elite)rr=.12;if(e.rare)rr=1;if(Math.random()>rr)return;
 const up=(e.rare||e.elite)&&Math.random()<.035+t*.015;const epic=Math.random()<[.1,.25,.45][t-1]+(e.rare?.15:0);let id;const W=wtItems();
 if(up)id=Math.random()<.6?W[2]:pick(['ua1','ut1','ut2']);else if(Math.random()<.7)id=W[epic?1:0];else id=pick(epic?['ea1','et1','et2']:['ra1','rt1']);
 if(Math.random()<.18)id='elixx';
 G.pk.push({kind:'item',item:id,n:1,x:e.x,y:e.y,vx:rnd(-40,40),vy:rnd(-40,40),t:0,rar:IT[id].r||null});}
function bossLoot(k){const W=wtItems();if(k==='oak')return[W[1]];if(k==='marsh')return['ea1',W[1],'et2'];return[W[2],'ua1','ut1']}

/* ---------- Flèche de quête ---------- */
const ZORD=['clairiere','marais','ruines'];
const WORLD=['collines','clairiere','marais','ruines','givre'];var NPCZONE={mira:'clairiere',brann:'clairiere',lys:'clairiere',tomi:'clairiere',odo:'clairiere',bertha:'clairiere'};const gzOf=id=>NPCZONE[id]||'clairiere';
function toZoneT(zk){const ci=WORLD.indexOf(G.zk),ti=WORLD.indexOf(zk),z=G.z;if(ti<0||ci<0||ti===ci)return null;return ti>ci?{x:z.w-60,y:z.h/2,l:ZONES[zk].n+' →'}:{x:60,y:z.h/2,l:'← '+ZONES[zk].n}}
function npcT(id){const n=G.npcs.find(n=>n.id===id);return n?{x:n.x,y:n.y,l:NPC[id].n}:null}
function questTarget(){const s=G.sv,P=G.p;if(!s||!P)return null;
 let q=QUESTS.find(q=>s.q[q.id]&&s.q[q.id].s==='ready');
 if(q)return G.zk!==gzOf(q.giver)?toZoneT(gzOf(q.giver)):npcT(q.giver);
 q=QUESTS.find(q=>s.q[q.id]&&s.q[q.id].s==='act');
 if(!q){const av=QUESTS.find(q=>qAvail(q));if(!av)return null;return G.zk!==gzOf(av.giver)?toZoneT(gzOf(av.giver)):npcT(av.giver)}
 if(q.zone!==G.zk)return toZoneT(q.zone);
 for(let i=0;i<q.steps.length;i++){const st=q.steps[i];if(qStepDone(q,st,i))continue;
  if(st.t==='kill'){let b=null,bd=1e9;for(const m of G.ents)if(!m.dead&&m.type===st.k&&m.state!=='sleep'){const d=dist(P,m);if(d<bd){bd=d;b=m}}if(b)return{x:b.x,y:b.y,l:EN[st.k].n}}
  else if(st.t==='collect'){let b=null,bd=1e9;for(const p of G.pk)if(p.kind==='node'&&p.item===st.item){const d=dist(P,p);if(d<bd){bd=d;b=p}}if(!b)for(const m of G.ents)if(!m.dead&&EN[m.type]&&EN[m.type].dr&&EN[m.type].dr.some(d=>d[0]===st.item)){const d=dist(P,m);if(d<bd){bd=d;b=m}}if(b)return{x:b.x,y:b.y,l:IT[st.item].n}}
  else if(st.t==='boss'){const b=G.boss;if(b&&!b.dead)return{x:b.x,y:b.y,l:BOSS[st.k].n};const a=G.spots.find(s=>s.k==='altar');return a?{x:a.x,y:a.y,l:'Sanctuaire'}:null}
  else if(st.t==='find'){const sp=G.spots.find(s=>s.k==='lueur');return sp?{x:sp.x,y:sp.y,l:'Lueur'}:null}}
 return null}
