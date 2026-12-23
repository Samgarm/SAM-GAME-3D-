/* ====================================================================
   SAM GAME — sys.js : systèmes liés (armes, âmes, monde, guilde, royaume)
   Construit par Samuel
   ==================================================================== */
(function(){
const DAY=864e5,NOW=()=>Date.now();
const SX=()=>{const s=G.sv;if(!s)return null;if(!s.sx)s.sx={};const x=s.sx;
 x.wx=x.wx||{};x.souls=x.souls||{};x.eqs=x.eqs||[];x.frag=x.frag||0;x.disc=x.disc||{};x.discR=x.discR||{};x.home=x.home||{};x.guild=x.guild||null;
 x.realm=x.realm||{b:{},t:NOW(),stock:0};x.story=x.story||{};x.opt=x.opt||{};x.ally=x.ally||null;x.cont=x.cont||[];x.rest=x.rest||0;x.pw=x.pw||0;return x};
const rf=(a,b)=>a+Math.random()*(b-a),ri2=(a,b)=>Math.floor(rf(a,b+1)),pk=a=>a[Math.floor(Math.random()*a.length)];
const toast=m=>{try{hudMsg(m)}catch(e){}};
const big=m=>{try{hudMsg(m,true)}catch(e){}};
const $$=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('fr-FR');

/* ---------------- ARMES : nouvelles armes par zone + armures typées ---------------- */
const WN={sword:['Lame des brumes','Épée de Salazar','Lame du Roi déchu'],axe:['Hache des marais','Fendeuse de Salazar','Hache du Titan'],spear:['Lance des roseaux','Pique de Salazar','Lance du Dragon'],bow:['Arc des brumes','Arc de Salazar','Arc céleste'],staff:['Bâton des marais','Sceptre de Salazar','Sceptre des âmes'],claw:['Griffes des brumes','Crocs de Salazar','Griffes du néant']};
const WIC={sword:'🗡️',axe:'🪓',spear:'🔱',bow:'🏹',staff:'🪄',claw:'🗡️'};
const WBASE={sword:1,axe:1.12,spear:1.05,bow:.98,staff:.95,claw:.9};
const TIERW=[{atk:62,price:1800,r:'rare'},{atk:92,price:4200,r:'epic'},{atk:135,price:9500,r:'unique'}];
window.NEWW={1:[],2:[],3:[]};
for(const wt in WN){WN[wt].forEach((n,i)=>{const id='fw_'+wt+(i+1);IT[id]={n,ic:WIC[wt],t:'weapon',wt,atk:Math.round(TIERW[i].atk*WBASE[wt]),price:TIERW[i].price,r:TIERW[i].r,tier:i+4,crit:.02*(i+1),d:'Arme de zone : gagne de l’expérience et débloque un pouvoir.'};NEWW[i+1].push(id)})}
/* armures typées */
const ATYPE={lourde:{ic:'🛡️',n:'Lourde',d:'DEF élevée, un peu plus lente'},legere:{ic:'🥋',n:'Légère',d:'Rapide, coups critiques'},mystique:{ic:'🔮',n:'Mystique',d:'Mana et puissance magique'}};
window.NEWA=[];
[['lourde','Plastron des marais',{def:34,hp:130,spd:-.04},1800,'rare'],['legere','Cuir de brume',{def:22,hp:80,spd:.07,crit:.04},1800,'rare'],['mystique','Robe des brumes',{def:18,hp:70,mp:90,atk:8},1800,'rare'],
 ['lourde','Cuirasse de Salazar',{def:52,hp:210,spd:-.05},4200,'epic'],['legere','Cape de l’ombre',{def:34,hp:130,spd:.09,crit:.07},4200,'epic'],['mystique','Manteau runique',{def:28,hp:120,mp:150,atk:16},4200,'epic'],
 ['lourde','Armure du Titan',{def:78,hp:340,spd:-.06},9500,'unique'],['legere','Voile du Vent',{def:50,hp:210,spd:.12,crit:.1},9500,'unique'],['mystique','Habit des Âmes',{def:44,hp:200,mp:240,atk:28},9500,'unique']].forEach((a,i)=>{const id='fa_'+i;IT[id]={n:a[1],ic:ATYPE[a[0]].ic,t:'armor',at:a[0],price:a[3],r:a[4],tier:4+Math.floor(i/3),...a[2],d:'Armure '+ATYPE[a[0]].n.toLowerCase()+' : '+ATYPE[a[0]].d+'.'};NEWA.push(id)});
/* forges dans les nouveaux villages */
SHOPS.forge2={n:'Forge de Gorrik',stock:[...NEWW[1],'fa_0','fa_1','fa_2','sw3','sp3','ax3','bw3','cl3','ar3'],forge:true};
SHOPS.forge3={n:'Forge de Hild',stock:[...NEWW[2],'fa_3','fa_4','fa_5',...NEWW[1]],forge:true};
SHOPS.marchand2={n:'Chez Pip',stock:['ta1','ta2','ta3','ta4','ta5','hp2','mp2','st1','elix','pain']};
SHOPS.marchand3={n:'Armurerie de Salazar',stock:['hp2','mp2','elix','ta4','ta5']};
const _sf=()=>{const x=SX();if(!x)return;const nb=Object.keys(G.sv.bosses||{}).filter(k=>G.sv.bosses[k]).length;
 SHOPS.forge.stock=[...new Set([...SHOPS.forge.stock,...(nb>=1?NEWW[1].slice(0,0):[])])];
 SHOPS.forge3.stock=[...new Set([...NEWW[2],'fa_3','fa_4','fa_5',...(nb>=3?[...NEWW[3],'fa_6','fa_7','fa_8']:[]),...NEWW[1]])]};

/* ---------------- Pouvoirs d'armes ---------------- */
const WPOW={sword:['Entaille spectrale','arc','#9fd0ff'],axe:['Séisme','slam','#ffb060'],spear:['Charge perçante','dash','#ffe28a'],bow:['Pluie de flèches','rain','#b0ffb0'],staff:['Nova arcanique','nova','#e0a0ff'],claw:['Danse des lames','flurry','#ff90b0']};
const wlv=id=>{const x=SX();return(x&&x.wx[id]&&x.wx[id].lv)||1};
const wxpNext=l=>Math.round(45*Math.pow(l,1.55));
const WMAX=30;
function wtype(){const s=G.sv,w=IT[s.wpn];return s.wpn==='rootblade'?ARCH[s.arch||'guerrier'].wt:w.wt}
function wtier(id){const w=IT[id]||{};return w.tier||(w.atk>34?3:w.atk>20?2:1)}
function powInfo(){const s=G.sv,l=wlv(s.wpn),t=wtype(),p=WPOW[t]||WPOW.sword,evo=l>=24?3:l>=16?2:l>=8?1:0;
 return{name:(['','Supérieur · ','Majeur · ','Éveillé · '][evo])+p[0],kind:p[1],col:p[2],lv:l,evo,mp:Math.round(22+l*1.6),cd:Math.max(5,11-l*.22),mult:(1.5+l*.14)*(1+wtier(s.wpn)*.12)*(evo===3?1.8:1)}}
function weaponGain(n){const x=SX(),s=G.sv,id=s.wpn;const w=x.wx[id]=x.wx[id]||{xp:0,lv:1};if(w.lv>=WMAX)return;n*=1+.2*(x.realm.b.forge||0);w.xp+=n;while(w.lv<WMAX&&w.xp>=wxpNext(w.lv)){w.xp-=wxpNext(w.lv);w.lv++;recalc();AU.sfx('level');big((IT[id].n)+' → niveau '+w.lv+' !');const pi=powInfo();if([8,16,24].includes(w.lv))big('Pouvoir amélioré : '+pi.name);ring(G.p.x,G.p.y,90,pi.col,.9);spark(G.p.x,G.p.y,pi.col,26,170,.9,3)}}
function usePower(){if(!G.sv||G.mode!=='play'||G.paused)return;const P=G.p,x=SX(),pi=powInfo();if(!P.alive||P.state==='dodge')return;if(G.mounted)setMount(false);
 if(x.pw>0){toast('Pouvoir en recharge ('+Math.ceil(x.pw)+' s)');return}if(P.mp<pi.mp){toast('Pas assez de mana');return}
 P.mp-=pi.mp;x.pw=pi.cd;P.state='free';const el=G.sv.cls,base=G.st.atk*pi.mult,a=aimDir(300);P.face=a;P.fdir=Math.cos(a)>=0?1:-1;G.shake=Math.max(G.shake,6);AU.sfx('power');
 const R=pi.evo===0?1:pi.evo===1?1.3:pi.evo===2?1.6:2,hit=(e,m=1)=>{if(e.dead||e.state==='sleep')return;dmgEnemy(e,base*m,el,{crit:Math.random()<G.st.crit+.1});if(pi.evo>=1&&!e.boss)e.st.stun=Math.max(e.st.stun||0,.8);if(pi.evo>=2)healP(G.st.hp*.012,true)};
 const near=(cx,cy,r)=>G.ents.filter(e=>!e.dead&&Math.hypot(e.x-cx,e.y-cy)<r+e.r);
 switch(pi.kind){
  case'arc':{for(let i=-3;i<=3;i++){const aa=a+i*.22;for(let d=40;d<260*R;d+=40)spark(P.x+Math.cos(aa)*d,P.y+Math.sin(aa)*d,pi.col,2,40,.4,4)}near(P.x,P.y,260*R).forEach(e=>{if(Math.abs(angDiff(Math.atan2(e.y-P.y,e.x-P.x),a))<1.0)hit(e)});if(pi.evo>=2)setTimeout(()=>near(P.x,P.y,260*R).forEach(e=>hit(e,.6)),260);break}
  case'slam':{ring(P.x,P.y,200*R,pi.col,.7);ring(P.x,P.y,120*R,'#fff',.5);spark(P.x,P.y,pi.col,36,260,.8,4);G.shake=12;near(P.x,P.y,200*R).forEach(e=>{hit(e,1.1);e.st.slow=Math.max(e.st.slow||0,2)});break}
  case'dash':{const L=230*R;for(let i=0;i<8;i++)setTimeout(()=>{if(!P.alive)return;P.x+=Math.cos(a)*L/8;P.y+=Math.sin(a)*L/8;spark(P.x,P.y,pi.col,4,60,.4,4);near(P.x,P.y,50).forEach(e=>{if(!e._pd||G.t-e._pd>.5){e._pd=G.t;hit(e,.9)}})},i*28);P.inv=Math.max(P.inv||0,.35);break}
  case'rain':{const tp=aimPos(420);for(let i=0;i<9+pi.evo*4;i++)setTimeout(()=>{const px=tp.x+rf(-110,110)*R,py=tp.y+rf(-110,110)*R;spark(px,py,pi.col,8,80,.5,3);ring(px,py,28,pi.col,.35);near(px,py,40).forEach(e=>hit(e,.45));AU.sfx('hit')},i*80);break}
  case'nova':{ring(P.x,P.y,240*R,pi.col,.8);ring(P.x,P.y,140*R,'#fff',.5);spark(P.x,P.y,pi.col,44,300,.9,4);near(P.x,P.y,240*R).forEach(e=>hit(e,1));if(pi.evo>=1)healP(G.st.hp*.06,true);break}
  case'flurry':{const t=nearestEnemy(300);const n=5+pi.evo*2;for(let i=0;i<n;i++)setTimeout(()=>{const e=t&&!t.dead?t:nearestEnemy(260);if(e){spark(e.x,e.y,pi.col,6,100,.35,3);hit(e,.4);AU.sfx('hit')}},i*90);P.inv=Math.max(P.inv||0,.5);break}}
 ftxt(P.x,P.y-30,pi.name,pi.col,16);hudUpdateAll()}
window.SAMPOWER=usePower;

/* ---------------- ÂMES ---------------- */
const SRAR={commun:{n:'Commune',col:'#c8d0d8',m:1,xp:1},rare:{n:'Rare',col:'#6ab8ff',m:1.6,xp:1.1},epique:{n:'Épique',col:'#c07aff',m:2.4,xp:1.2},legendaire:{n:'Légendaire',col:'#ffb52e',m:3.6,xp:1.4},mythique:{n:'Mythique',col:'#ff7ae0',m:5.2,xp:1.6}};
const STATN={atk:'Attaque',def:'Défense',hp:'Vie',crit:'Critique',spd:'Vitesse',mp:'Mana',ls:'Vol de vie',xpg:'XP gagnée'};
const STATU={atk:v=>'+'+(v*100).toFixed(1)+' % ATQ',def:v=>'+'+(v*100).toFixed(1)+' % DEF',hp:v=>'+'+(v*100).toFixed(1)+' % PV',crit:v=>'+'+(v*100).toFixed(1)+' % crit',spd:v=>'+'+(v*100).toFixed(1)+' % vitesse',mp:v=>'+'+(v*100).toFixed(1)+' % mana',ls:v=>(v*100).toFixed(1)+' % vol de vie',xpg:v=>'+'+(v*100).toFixed(1)+' % XP'};
const SOULS={
 s_slime:{n:'Âme du Slime',z:'clairiere',r:'commun',st:'hp',b:.04,el:'dark'},s_loup:{n:'Âme du Loup',z:'clairiere',r:'commun',st:'spd',b:.02,el:'forest'},s_bandit:{n:'Âme du Bandit',z:'clairiere',r:'rare',st:'crit',b:.015,el:'dark'},s_alpha:{n:'Âme de l’Alpha',z:'clairiere',r:'rare',st:'atk',b:.04,el:'forest'},
 s_crapaud:{n:'Âme du Crapaud',z:'marais',r:'commun',st:'ls',b:.006,el:'water'},s_feu:{n:'Âme de la Lueur',z:'marais',r:'rare',st:'mp',b:.05,el:'water'},s_golem:{n:'Âme du Golem de boue',z:'marais',r:'epique',st:'def',b:.06,el:'earth'},s_brume:{n:'Âme des Brumes',z:'marais',r:'epique',st:'xpg',b:.05,el:'water'},
 s_spectre:{n:'Âme du Spectre',z:'ruines',r:'rare',st:'crit',b:.02,el:'dark'},s_garg:{n:'Âme de la Gargouille',z:'ruines',r:'epique',st:'def',b:.07,el:'earth'},s_chev:{n:'Âme du Chevalier déchu',z:'ruines',r:'epique',st:'atk',b:.06,el:'dark'},s_tonnerre:{n:'Âme du Tonnerre',z:'ruines',r:'epique',st:'spd',b:.04,el:'thunder'},
 s_chene:{n:'Âme du Gardien-Chêne',z:null,r:'legendaire',st:'hp',b:.08,el:'forest',boss:'oak'},s_mere:{n:'Âme de la Mère des Brumes',z:null,r:'legendaire',st:'ls',b:.012,el:'water',boss:'marsh'},
 s_dragon:{n:'Âme du Gardien Ancien',z:null,r:'mythique',st:'atk',b:.07,el:'dragon',boss:'heart',mult:.30},
 s_roi:{n:'Âme du Roi oublié',z:null,r:'mythique',st:'crit',b:.03,el:'dark',opt:'ruines',mult:.35},s_ours:{n:'Âme de l’Ours ancestral',z:null,r:'legendaire',st:'def',b:.1,el:'forest',opt:'clairiere'},s_hydre:{n:'Âme de l’Hydre de brume',z:null,r:'legendaire',st:'atk',b:.08,el:'water',opt:'marais'}};
const slv=id=>{const x=SX();return(x.souls[id]&&x.souls[id].lv)||0};
const soulVal=id=>{const d=SOULS[id],l=slv(id);return d.b*SRAR[d.r].m*(1+.14*(l-1))};
const soulSlots=()=>3+((SX().realm.b.temple||0)>=3?1:0);
const soulMult=()=>{let m=1;for(const id of SX().eqs){const d=SOULS[id];if(d&&d.mult)m*=1+d.mult*(1+.05*(slv(id)-1))}return m};
const sxpNext=l=>Math.round(30*Math.pow(l,1.45));
function giveSoul(id,quiet){const x=SX(),d=SOULS[id];if(!d)return;if(x.souls[id]){const o=x.souls[id];o.xp+=sxpNext(o.lv)*.6;toast('Âme déjà connue : '+d.n+' gagne de l’expérience');soulLevel(id)}else{x.souls[id]={lv:1,xp:0};if(x.eqs.length<soulSlots())x.eqs.push(id);big('✦ '+SRAR[d.r].n+' : '+d.n);AU.sfx('soul');ring(G.p.x,G.p.y,120,SRAR[d.r].col,1);spark(G.p.x,G.p.y,SRAR[d.r].col,40,200,1.1,4);recalc()}SAVE.save()}
function soulLevel(id){const x=SX(),o=x.souls[id];if(!o)return;while(o.lv<20&&o.xp>=sxpNext(o.lv)){o.xp-=sxpNext(o.lv);o.lv++;big(SOULS[id].n+' → niv. '+o.lv);AU.sfx('level');recalc()}}
function soulGain(n){const x=SX();n*=1+.15*(x.realm.b.temple||0);for(const id of x.eqs){const o=x.souls[id];if(!o||o.lv>=20)continue;o.xp+=n*SRAR[SOULS[id].r].xp;soulLevel(id)}}
function soulFor(zk){const pool=Object.keys(SOULS).filter(k=>SOULS[k].z===zk);const w=pool.map(k=>({k,w:({commun:5,rare:3,epique:1.2})[SOULS[k].r]||1}));let t=w.reduce((a,b)=>a+b.w,0),r=Math.random()*t;for(const o of w){r-=o.w;if(r<=0)return o.k}return pool[0]}
/* zones d'âmes : 3 par région, avec marqueur 3D et ennemis d'élite */
let SZ=[],szGroup=null;
function buildSoulZones(){clearSZ();if(window.OW&&OW.on)return;const z=G.z,rng=mulberry(hashS(G.zk+'soul'));SZ=[];const av=[[z.start[0],z.start[1],300]];if(z.village)av.push([z.village[0],z.village[1],480]);if(z.arena)av.push([z.arena[0],z.arena[1],z.arena[2]+120]);
 for(let i=0;i<3;i++){const p=freeSpot(rng,z,0,av,60);if(!p)continue;SZ.push({x:p[0],y:p[1],r:190,id:i,pulse:rng()*6});av.push([p[0],p[1],380])}
 const tm=ZONES[G.zk].tier;for(const q of SZ){const types=z.spawn.map(s=>s[0]);for(let i=0;i<4;i++){const a=i/4*TAU+rng()*.8,d=60+rng()*80,e=makeEnemy(pk(types),q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,tm,{elite:true});e.soulz=true;e.mhp=Math.round(e.mhp*1.1);e.hp=e.mhp;G.ents.push(e)}}
 try{szGroup=new THREE.Group();const col=SRAR[tm===1?'rare':tm===2?'epique':'legendaire'].col;for(const q of SZ){const g=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});const ring=new THREE.Mesh(new THREE.RingGeometry(q.r-8,q.r,48),mat);ring.rotation.x=-Math.PI/2;g.add(ring);const pil=new THREE.Mesh(new THREE.CylinderGeometry(q.r*.55,q.r*.55,260,24,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));pil.position.y=130;g.add(pil);const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(11,1),new THREE.MeshBasicMaterial({color:col}));orb.position.y=60;g.add(orb);g.userData={orb,ring};g.position.set(q.x,hAt(q.x,q.y)+3,q.y);q.g=g;szGroup.add(g)}R3.scene.add(szGroup)}catch(e){szGroup=null}}
function clearSZ(){if(szGroup){try{R3.scene.remove(szGroup)}catch(e){}szGroup=null}SZ=[]}
function tickSZ(dt){const tm=G.t;for(const q of SZ){if(q.g){q.g.userData.orb.position.y=60+Math.sin(tm*2+q.pulse)*10;q.g.userData.orb.rotation.y+=dt;q.g.userData.ring.rotation.z+=dt*.4}}}
function inSZ(e){return SZ.some(q=>Math.hypot(e.x-q.x,e.y-q.y)<q.r+60)}
/* monstre optionnel (boss secret) */
function spawnOptBoss(){if(window.OW&&OW.on)return;const x=SX(),zk=G.zk;if(!x||x.opt[zk])return;const z=G.z,rng=mulberry(hashS(zk+'opt'));const corner=[[z.w-260,z.h-260],[z.w-260,260],[260,z.h-260]][Math.abs(hashS(zk)|0)%3];const types=z.spawn.map(s=>s[0]);const t=types[types.length-1];
 const e=makeEnemy(t,corner[0],corner[1],z.tier,{elite:true});e.opt=true;e.rare=true;e.mhp=Math.round(e.mhp*5);e.hp=e.mhp;e.atk*=1.35;e.r*=1.7;e.xp*=8;e.state='idle';G.ents.push(e);x.optPos=x.optPos||{};x.optPos[zk]=corner}

/* ---------------- MONDE : villages, PNJ, villageois qui bougent ---------------- */
window.renderParty=function(){SAMSystems.party()};window.renderArmy=function(){SAMSystems.armyMenu()};
const LK=(o)=>Object.assign({hairStyle:'short',weapon:null,scale:1},o);
Object.assign(NPCLOOK,{
 bertha:LK({skin:'#e8b898',hair:'#8a4a2a',hairStyle:'long',outfit:'#c8685a',accent:'#f0e0c0',scale:.98}),
 maelle:LK({skin:'#d8b898',hair:'#4a6a6a',hairStyle:'long',outfit:'#4a8a7a',accent:'#e8e0a0',scale:.98,cape:'#3a6a5a'}),
 gorrik:LK({skin:'#c89870',hair:'#2a2a2a',beard:1,outfit:'#5a6a4a',accent:'#8a7a5a',armor:1,armorCol:'#7a7a6a',weapon:'axe',wcol:'#a8b0b8',scale:1.15}),
 vena:LK({skin:'#e0b890',hair:'#3a5a3a',hairStyle:'long',outfit:'#3a6a4a',accent:'#c8e0a0',weapon:'bow',wcol:'#8a6a3a',hood:'#2a4a32',scale:1}),
 pip:LK({skin:'#e8c098',hair:'#c86a2a',hairStyle:'spiky',outfit:'#6a8ac8',accent:'#ffffff',backpack:1,scale:.9}),
 dorn:LK({skin:'#d0a078',hair:'#8a8a98',beard:1,outfit:'#4a5a88',accent:'#ffd84a',armor:1,armorCol:'#b8c0d0',weapon:'sword',wcol:'#d8e0f0',cape:'#a83a3a',scale:1.14}),
 hild:LK({skin:'#d8a880',hair:'#a84a2a',hairStyle:'long',outfit:'#8a4a3a',accent:'#c8c0b0',armor:1,armorCol:'#8a7a6a',weapon:'axe',wcol:'#c0c4d0',scale:1.05}),
 ilvar:LK({skin:'#e0d0c0',hair:'#f0f0ff',hairStyle:'long',beard:1,outfit:'#5a4a98',accent:'#80f0ff',hat:'#3a2a78',weapon:'staff',glow:0x80f0ff,wcol:'#80f0ff',cape:'#6a5ab8',eye:'#80f0ff',scale:1}),
 ysa:LK({skin:'#c8a080',hair:'#2a1a2a',hairStyle:'long',outfit:'#a85a7a',accent:'#f0d0a0',scale:.97}),
 vil1:LK({skin:'#e8c8a8',hair:'#5a3a2a',outfit:'#9a7a4a',accent:'#e0d0a0',scale:.95}),vil2:LK({skin:'#d8a880',hair:'#1a1a1a',hairStyle:'long',outfit:'#6a8a5a',accent:'#f0e0b0',scale:.93}),
 vil3:LK({skin:'#f0d0b0',hair:'#d8b060',hairStyle:'spiky',outfit:'#7a6a9a',accent:'#ffffff',scale:.85}),vil4:LK({skin:'#b88860',hair:'#2a2020',outfit:'#8a5a4a',accent:'#e8d0a0',beard:1,scale:1.02}),
 vil5:LK({skin:'#e0b898',hair:'#a87a4a',hairStyle:'long',outfit:'#4a7a9a',accent:'#e8f0ff',scale:.96}),vil6:LK({skin:'#d0a888',hair:'#6a4a2a',outfit:'#a89a5a',accent:'#fff0c0',scale:.9})});
const VL=['Les nuits sont plus calmes depuis que tu patrouilles.','On dit que des âmes errantes hantent la lisière…','Ma récolte était belle, avant la corruption.','Le forgeron cherche toujours du minerai.','Tu as l’air fatigué, héros. Repose-toi à l’auberge !','Il paraît qu’un monstre immense dort dans un coin oublié de la carte.','Mon grand-père disait que les âmes des boss rendent plus fort.','Une guilde, ce serait bien pour le village.'];
Object.assign(NPC,{
 bertha:{n:'Bertha',role:'Aubergiste de Valbrume',col:'#c8685a',hair:'#8a4a2a',shop:null,svc:['inn'],lines:['Une chambre chaude et un repas : rien ne vaut ça après un combat.']},
 maelle:{n:'Maëlle',role:'Aubergiste de Brumelac',col:'#4a8a7a',hair:'#4a6a6a',shop:null,svc:['inn'],lines:['Brumelac est humide, mais mes lits sont secs !']},
 gorrik:{n:'Gorrik',role:'Forgeron de Brumelac',col:'#5a6a4a',hair:'#2a2a2a',shop:'forge2',lines:['Ces armes sont forgées avec le métal des marais. Elles apprennent de leur maître.']},
 vena:{n:'Vena',role:'Chasseuse · Tableau des contrats',col:'#3a6a4a',hair:'#3a5a3a',shop:null,svc:['board','souls'],lines:['Des contrats, des proies, des primes. Tu veux du travail ?']},
 pip:{n:'Pip',role:'Marchand ambulant',col:'#6a8ac8',hair:'#c86a2a',shop:'marchand2',lines:['Mon stock change chaque jour. Reviens souvent !']},
 dorn:{n:'Capitaine Dorn',role:'Capitaine de Salazar',col:'#4a5a88',hair:'#8a8a98',shop:null,svc:['realm','ally'],lines:['Un royaume se bâtit avec du fer, de l’or et de la loyauté.']},
 hild:{n:'Hild',role:'Forgeronne de Salazar',col:'#8a4a3a',hair:'#a84a2a',shop:'forge3',lines:['Ici, on forge pour les héros. Montre-moi que tu en es un.']},
 ilvar:{n:'Ilvar',role:'Sage des âmes',col:'#5a4a98',hair:'#f0f0ff',shop:null,svc:['souls'],lines:['Chaque être laisse une âme derrière lui. Peu savent l’écouter.']},
 ysa:{n:'Ysa',role:'Aubergiste de Salazar',col:'#a85a7a',hair:'#2a1a2a',shop:null,svc:['inn'],lines:['Même dans les ruines, un lit reste un lit.']}});
for(let i=1;i<=6;i++)NPC['vil'+i]={n:['Jonas','Mina','Pico','Gaël','Rosa','Tib'][i-1],role:'Villageois',col:'#9a8a6a',hair:'#444',shop:null,wd:1,lines:[VL[(i*3)%VL.length]]};
NPC.mira.svc=['guild','ally','souls','board'];
/* villages supplémentaires */
ZONES.marais.village=[760,1150];ZONES.marais.vname='Brumelac';ZONES.marais.house=1500;
ZONES.marais.vnpc=[['maelle',0,-20],['gorrik',-110,70],['vena',110,60],['pip',-60,170],['vil1',70,175],['vil2',-150,-60],['vil3',150,-70]];
ZONES.ruines.village=[760,1050];ZONES.ruines.vname='Fort-Salazar';ZONES.ruines.house=3000;
ZONES.ruines.vnpc=[['dorn',0,-20],['hild',-110,70],['ilvar',110,60],['ysa',-60,170],['vil4',70,175],['vil5',-150,-60],['vil6',150,-70]];
ZONES.clairiere.vname='Valbrume';ZONES.clairiere.house=600;
ZONES.clairiere.vnpc=[['mira',0,-20],['brann',-110,70],['lys',110,60],['tomi',-60,170],['odo',70,175],['bertha',-160,10],['vil1',150,-70],['vil2',-150,-70],['vil3',20,110]];
/* wander */
function wanderTick(dt){for(const n of G.npcs){if(!NPC[n.id]||!NPC[n.id].wd)continue;if(n.hx===undefined){n.hx=n.x;n.hy=n.y;n.tx=n.x;n.ty=n.y;n.wait=rf(0,3)}
 if(n.wait>0){n.wait-=dt;n.mvv=0;continue}const dx=n.tx-n.x,dy=n.ty-n.y,d=Math.hypot(dx,dy);if(d<8){n.wait=rf(2,7);const a=rf(0,6.28),r=rf(30,150);n.tx=n.hx+Math.cos(a)*r;n.ty=n.hy+Math.sin(a)*r;n.mvv=0;continue}
 if(Math.hypot(G.p.x-n.x,G.p.y-n.y)<110){n.mvv=0;continue}const sp=44*dt;let nx=n.x+dx/d*sp,ny=n.y+dy/d*sp;n.x=nx;n.y=ny;resolve(n,14);n.mvv=1;n.rot=Math.atan2(dy,dx)}}
/* -------- Auberge, maison, repos -------- */
function houseCost(){return ZONES[G.zk].house||800}
function doRest(owned){const x=SX(),P=G.p;fadeTo(()=>{P.hp=G.st.hp;P.mp=G.st.mp;P.st=G.st.stm;try{G.wx.k='clear';G.wx.t=rf(60,120)}catch(e){}x.rest=owned?900:420;x.restBonus=owned?.25:.15;try{(G.sv.act||[]).length&&spawnFams()}catch(e){}hudUpdateAll();SAVE.save();big('Repos complet · +'+Math.round(x.restBonus*100)+' % d’XP pendant '+Math.round(x.rest/60)+' min · Sauvegardé')});ovHide()}
window.SXinn=function(){const x=SX(),s=G.sv,z=G.zk,own=x.home[z];let h=panelHead('Auberge · '+(ZONES[z].vname||''));
 h+='<p>Repose-toi pour reprendre toutes tes forces. La partie est sauvegardée à chaque repos.</p>';
 if(own)h+='<div class="row"><div class="ic">🏠</div><div class="t"><b>Ma maison à '+ZONES[z].vname+'</b><span>Repos gratuit · bonus d’XP +25 % pendant 15 min</span></div><button class="b g" onclick="SXrest(1)">Dormir</button></div>';
 else h+='<div class="row"><div class="ic">🛏️</div><div class="t"><b>Louer une chambre</b><span>40 🪙 · bonus d’XP +15 % pendant 7 min</span></div><button class="b g" '+(s.gold<40?'disabled':'')+' onclick="SXrest(0)">Dormir</button></div><div class="row"><div class="ic">🏠</div><div class="t"><b>Acheter une maison à '+ZONES[z].vname+'</b><span>'+houseCost()+' 🪙 · repos gratuit à vie dans ce village, meilleur bonus</span></div><button class="b g" '+(s.gold<houseCost()?'disabled':'')+' onclick="SXbuyHouse()">Acheter</button></div>';
 h+='<p style="opacity:.7;font-size:11px">Maisons possédées : '+(Object.keys(x.home).filter(k=>x.home[k]).map(k=>ZONES[k].vname).join(', ')||'aucune')+'</p></div></div>';ovShow(h)};
window.SXrest=function(own){const s=G.sv;if(!own){if(s.gold<40)return;s.gold-=40;hudGold()}doRest(!!own)};
window.SXbuyHouse=function(){const s=G.sv,x=SX();if(s.gold<houseCost())return;s.gold-=houseCost();x.home[G.zk]=true;hudGold();AU.sfx('coin');big('Tu possèdes une maison à '+ZONES[G.zk].vname+' !');SAVE.save();SXinn()};
function panelHead(title,tab){return '<div class="panel" style="width:min(94vw,560px)"><h2><span>'+title+'</span><button class="x" onclick="ovHide()">✕</button></h2><div class="body">'}
/* -------- Contrats (tableau) -------- */
const CTYPES=()=>{const o=[];for(const k in ZONES)ZONES[k].spawn.forEach(s=>o.push({k:s[0],z:k}));return o};
function board(){const x=SX(),day=Math.floor(NOW()/DAY);if(!x.board||x.board.day!==day){const rng=mulberry(day*7919+hashS(G.sv.name||'s')),ct=CTYPES(),max=ZORD.indexOf(G.sv.zone||'clairiere');const avail=ct.filter(c=>ZORD.indexOf(c.z)<=Math.max(max,0)+1);const l=[];for(let i=0;i<4;i++){const c=avail[Math.floor(rng()*avail.length)],n=6+Math.floor(rng()*10),t=ZONES[c.z].tier;l.push({id:day+'_'+i,k:c.k,z:c.z,n,p:0,gold:Math.round(n*(14+t*9)*(1+G.sv.lvl*.03)),gx:n*(2+t),xp:Math.round(n*(12+t*14)*(1+G.sv.lvl*.05))})}x.board={day,l}}return x.board}
window.SXboard=function(){const x=SX(),b=board();let h=panelHead('Tableau des contrats');h+='<p>Contrats actifs (max 3). Ils comptent en tuant les monstres demandés. Nouvelle série chaque jour.</p>';
 if(x.cont.length){h+='<h3>En cours</h3>';x.cont.forEach((c,i)=>{const done=c.p>=c.n;h+='<div class="row"><div class="ic">'+(done?'✅':'📜')+'</div><div class="t"><b>'+E(EN[c.k].n)+' ×'+c.n+' · '+E(ZONES[c.z].n)+'</b><span>'+Math.min(c.p,c.n)+' / '+c.n+' · '+c.gold+' 🪙 · '+c.xp+' XP · '+c.gx+' pts de guilde</span></div>'+(done?'<button class="b g" onclick="SXturn('+i+')">Rendre</button>':'<button class="b" onclick="SXdrop('+i+')">Abandonner</button>')+'</div>'})}
 h+='<h3>Disponibles</h3>';const free=b.l.filter(c=>!x.cont.some(a=>a.id===c.id)&&!(x.doneC||{})[c.id]);if(!free.length)h+='<p style="opacity:.7">Plus de contrats aujourd’hui. Reviens demain.</p>';
 free.forEach(c=>{h+='<div class="row"><div class="ic">📜</div><div class="t"><b>'+E(EN[c.k].n)+' ×'+c.n+' · '+E(ZONES[c.z].n)+'</b><span>'+c.gold+' 🪙 · '+c.xp+' XP · '+c.gx+' pts de guilde</span></div><button class="b g" '+(x.cont.length>=3?'disabled':'')+' onclick="SXtake(\''+c.id+'\')">Accepter</button></div>'});ovShow(h+'</div></div>')};
window.SXtake=function(id){const x=SX(),c=board().l.find(c=>c.id===id);if(!c||x.cont.length>=3)return;x.cont.push({...c});SXboard()};
window.SXdrop=function(i){SX().cont.splice(i,1);SXboard()};
window.SXturn=function(i){const x=SX(),c=x.cont[i];if(!c||c.p<c.n)return;x.cont.splice(i,1);x.doneC=x.doneC||{};x.doneC[c.id]=1;gainGold(c.gold);addXp(c.xp);guildXp(c.gx);AU.sfx('level');big('Contrat terminé : +'+c.gold+' 🪙');SAVE.save();SXboard()};
/* -------- Autel des âmes (fragments) -------- */
window.SXsouls=function(){const x=SX();let h=panelHead('Autel des âmes');h+='<p>Les monstres d’élite des <b>zones d’âmes</b> (cercles lumineux au sol) laissent des fragments et parfois une âme. Les boss et les monstres cachés laissent des âmes légendaires et mythiques. Équipe-les dans l’onglet <b>Âmes</b> du menu.</p>';
 h+='<div class="row"><div class="ic">💠</div><div class="t"><b>Fragments d’âme : '+x.frag+'</b><span>10 fragments = 1 âme de la région actuelle</span></div><button class="b g" '+(x.frag<10?'disabled':'')+' onclick="SXfuse()">Fusionner</button></div>';
 const nb=Object.keys(x.souls).length;h+='<p style="opacity:.8">Âmes possédées : '+nb+' / '+Object.keys(SOULS).length+'</p>';h+='<button class="b" onclick="ovHide();openMenu();renderMenu(\'sou\')">Voir mes âmes</button></div></div>';ovShow(h)};
window.SXfuse=function(){const x=SX();if(x.frag<10)return;x.frag-=10;giveSoul(soulFor(G.zk));SXsouls()};

/* ---------------- GUILDE ---------------- */
const gxpNext=l=>Math.round(120*Math.pow(l,1.6));
function guildXp(n){const g=SX().guild;if(!g)return;g.xp+=n;while(g.xp>=gxpNext(g.lv)&&g.lv<20){g.xp-=gxpNext(g.lv);g.lv++;big('La guilde « '+g.name+' » passe niveau '+g.lv+' !');AU.sfx('level');recalc()}}
const glv=()=>{const g=SX().guild;return g?g.lv:0};
const MTYPES=[{n:'Patrouille',ic:'🛡️',base:3,d:1},{n:'Chasse aux monstres',ic:'🐺',base:6,d:2},{n:'Exploration des ruines',ic:'🗺️',base:10,d:2},{n:'Escorte de caravane',ic:'🐴',base:8,d:2},{n:'Expédition dans le marais',ic:'🌫️',base:14,d:3},{n:'Chasse au monstre légendaire',ic:'🐉',base:20,d:4}];
function missions(){const g=SX().guild,day=Math.floor(NOW()/(DAY/4));if(!g.mis||g.misDay!==day){g.misDay=day;const rng=mulberry(day*131+7);g.mis=[];for(let i=0;i<4;i++){const t=MTYPES[Math.floor(rng()*MTYPES.length)];g.mis.push({id:day+'_'+i,t:MTYPES.indexOf(t),d:t.d})}}return g.mis}
const mRew=(m)=>{const t=MTYPES[m.t],L=G.sv.lvl;return{dur:t.base,gold:Math.round(t.base*(30+L*5)*(1+m.d*.2)),gx:t.base*2+m.d*4,xp:Math.round(t.base*(18+L*4))}};
const hAvail=()=>(G.sv.humans||[]);
function returnAway(){const g=SX().guild;if(!g)return;g.away=g.away||[];for(let i=g.away.length-1;i>=0;i--){const a=g.away[i];if(NOW()>=a.until&&!a.done){a.done=true}}}
window.SXfound=function(){const nm=($$('gname').value||'').trim().slice(0,22);const s=G.sv,x=SX();if(!nm){toast('Choisis un nom');return}if(s.gold<500){toast('Il faut 500 🪙');return}s.gold-=500;hudGold();x.guild={name:nm,lv:1,xp:0,away:[],done:0};big('Guilde « '+nm+' » fondée !');AU.sfx('level');SAVE.save();SXguild()};
window.SXguild=function(){const x=SX();if(!x.guild){let h=panelHead('Fonder une guilde');h+='<p>Une guilde te donne des missions pour tes compagnons (même quand tu es occupé), des bonus d’attaque, des remises chez les marchands, et progresse avec tes contrats.</p><div class="aii"><input class="n" id="gname" maxlength="22" placeholder="Nom de ta guilde"><button class="b g" onclick="SXfound()">Fonder · 500 🪙</button></div></div></div>';ovShow(h);return}
 returnAway();const g=x.guild;let h=panelHead('Guilde « '+E(g.name)+' »');const need=gxpNext(g.lv);
 h+='<div class="row"><div class="ic">🏰</div><div class="t"><b>Niveau '+g.lv+'</b><div style="height:8px;background:#0006;border-radius:4px;margin-top:4px"><div style="height:100%;width:'+Math.min(100,g.xp/need*100)+'%;background:#f5d98a;border-radius:4px"></div></div><span>'+Math.round(g.xp)+' / '+need+' pts · +'+Math.min(15,g.lv)+' % ATQ · −'+Math.min(25,g.lv*1.5).toFixed(1)+' % prix en boutique · '+(1+Math.floor(g.lv/3))+' mission(s) en même temps</span></div></div>';
 h+='<h3>Missions de compagnons</h3>';const running=g.away.length,maxm=1+Math.floor(g.lv/3);
 g.away.forEach((a,i)=>{const hm=a.h,rest=Math.max(0,a.until-NOW());h+='<div class="row"><div class="ic">'+MTYPES[a.t].ic+'</div><div class="t"><b>'+E(hm.name)+' · '+MTYPES[a.t].n+'</b><span>'+(rest>0?'Reviendra dans '+Math.ceil(rest/60000)+' min':'Revenu ! À récupérer')+'</span></div>'+(rest>0?'':'<button class="b g" onclick="SXcollect('+i+')">Récupérer</button>')+'</div>'});
 const comps=hAvail();if(!comps.length)h+='<p style="opacity:.75">Recrute des compagnons (menu → Compagnons) pour les envoyer en mission.</p>';
 else missions().forEach(m=>{if(g.away.some(a=>a.mid===m.id))return;const t=MTYPES[m.t],r=mRew(m);h+='<div class="row"><div class="ic">'+t.ic+'</div><div class="t"><b>'+t.n+' '+'★'.repeat(m.d)+'</b><span>'+r.dur+' min · '+r.gold+' 🪙 · '+r.xp+' XP · '+r.gx+' pts</span></div><select id="mh'+m.id+'" style="max-width:96px">'+comps.map(c=>'<option value="'+c.id+'">'+E(c.name)+'</option>').join('')+'</select><button class="b g" '+(running>=maxm?'disabled':'')+' onclick="SXsend(\''+m.id+'\')">Envoyer</button></div>'});
 h+='<p style="opacity:.7;font-size:11px">Le compagnon part vraiment : il ne combat plus avec toi jusqu’à son retour (même si tu fermes le jeu). Taux de réussite selon son niveau, sa loyauté et la difficulté.</p></div></div>';ovShow(h)};
window.SXsend=function(mid){const g=SX().guild,m=missions().find(m=>m.id===mid);const sel=$$('mh'+mid);if(!m||!sel)return;const id=sel.value,s=G.sv,i=(s.humans||[]).findIndex(h=>h.id===id);if(i<0)return;if(g.away.length>=1+Math.floor(g.lv/3))return;const h=s.humans.splice(i,1)[0];const r=mRew(m);g.away.push({h,t:m.t,mid,until:NOW()+r.dur*60000,d:m.d});toast(h.name+' part en mission.');SAVE.save();SXguild()};
window.SXcollect=function(i){const g=SX().guild,a=g.away[i];if(!a||NOW()<a.until)return;const h=a.h,m={t:a.t,d:a.d},r=mRew(m),ch=Math.max(.2,Math.min(.95,.5+(h.level||1)*.04+(h.loyalty||50)/400-a.d*.1));const ok=Math.random()<ch;g.away.splice(i,1);
 if(ok){gainGold(r.gold);addXp(r.xp);guildXp(r.gx);h.xp=(h.xp||0)+r.xp/4;h.loyalty=Math.min(100,(h.loyalty||50)+2);big(h.name+' revient victorieux : +'+r.gold+' 🪙');if(Math.random()<.35){const id=pk(['hp2','mp2','cristal','pierre','minerai']);addItem(id,1);toast('Butin : '+IT[id].n)}}else{h.loyalty=Math.max(0,(h.loyalty||50)-4);guildXp(Math.round(r.gx/3));big(h.name+' revient blessé… la mission a échoué.')}
 if((G.sv.humans||[]).length<4)G.sv.humans.push(h);else{G.sv.humans.push(h);G.sv.humans.splice(0,1);toast('Groupe plein : un compagnon rejoint la réserve')}SAVE.save();SXguild()};

/* ---------------- ALLÉGEANCE & ROYAUME ---------------- */
const ALLY={valbrume:{n:'Royaume de Valbrume',ic:'👑',d:'+8 % PV',hp:.08},salazar:{n:'Ordre de Salazar',ic:'⚔️',d:'+7 % ATQ',atk:.07},brumes:{n:'Clan des Brumes',ic:'🌫️',d:'+5 % crit et +4 % vitesse',crit:.05,spd:.04}};
const armyN=()=>{const a=(G.sv.army)||{};return(a.militia||0)+(a.archer||0)+(a.guard||0)+(a.cavalry||0)};
const BLD={marche:{n:'Marché royal',ic:'💰',base:400,d:l=>'Rapporte '+(60*l)+' 🪙 par heure (stock max 10 h)'},caserne:{n:'Caserne',ic:'🛡️',base:500,d:l=>'+'+(4*l)+' % PV, +'+(3*l)+' % DEF'},temple:{n:'Temple des âmes',ic:'🕯️',base:600,d:l=>'+'+(15*l)+' % d’XP des âmes'+(l>=3?' · 4e emplacement d’âme':'')},academie:{n:'Académie',ic:'📚',base:700,d:l=>'+'+(6*l)+' % d’XP gagnée'},forge:{n:'Forge royale',ic:'🔨',base:600,d:l=>'+'+(20*l)+' % d’XP des armes'}};
const bCost=(k,l)=>Math.round(BLD[k].base*Math.pow(l+1,1.7));
function realmTick(){const x=SX(),r=x.realm,now=NOW(),l=r.b.marche||0;const rate=60*l;r.stock=Math.min(rate*10,(r.stock||0)+(now-r.t)/3600000*rate);r.t=now}
window.SXally=function(){const x=SX();let h=panelHead('Allégeance');h+='<p>Choisis qui tu sers. L’allégeance donne un bonus permanent, renforcé par la taille de ton armée (soldats recrutés dans le menu <b>Armée</b>). Changer coûte 500 🪙.</p>';
 for(const k in ALLY){const a=ALLY[k];h+='<div class="row"><div class="ic">'+a.ic+'</div><div class="t"><b>'+a.n+'</b><span>'+a.d+(x.ally===k?' · ACTUELLE':'')+'</span></div>'+(x.ally===k?'':'<button class="b g" onclick="SXsetAlly(\''+k+'\')">Servir</button>')+'</div>'}
 const s=G.sv;h+='<p style="opacity:.8">Grade : '+E(s.rank||'Aucun')+' · Réputation : '+(s.reputation||0)+' · Armée : '+armyN()+' soldats</p></div></div>';ovShow(h)};
window.SXsetAlly=function(k){const x=SX(),s=G.sv;if(x.ally&&x.ally!==k){if(s.gold<500){toast('Il faut 500 🪙');return}s.gold-=500;hudGold()}x.ally=k;if(!s.oath)try{SAMSystems.oath()}catch(e){}recalc();big('Tu sers désormais : '+ALLY[k].n);SAVE.save();SXally()};
window.SXrealm=function(){const x=SX(),r=x.realm,s=G.sv;realmTick();let h=panelHead('Royaume');
 if(!x.ally){h+='<p>Prête allégeance d’abord (Capitaine Dorn ou Doyenne Mira).</p><button class="b g" onclick="SXally()">Choisir une allégeance</button></div></div>';ovShow(h);return}
 const tot=Object.values(r.b).reduce((a,b)=>a+b,0);h+='<p><b>'+ALLY[x.ally].ic+' '+ALLY[x.ally].n+'</b> · Rang du royaume : '+(tot>=30?'Empire':tot>=18?'Royaume':tot>=8?'Seigneurie':'Domaine')+' (niveau '+tot+')</p>';
 h+='<div class="row"><div class="ic">📦</div><div class="t"><b>Revenus du marché : '+fmt(r.stock)+' 🪙</b><span>S’accumule même quand le jeu est fermé</span></div><button class="b g" '+(r.stock<1?'disabled':'')+' onclick="SXcollectGold()">Collecter</button></div>';
 for(const k in BLD){const l=r.b[k]||0,c=bCost(k,l);h+='<div class="row"><div class="ic">'+BLD[k].ic+'</div><div class="t"><b>'+BLD[k].n+' · niv. '+l+'</b><span>'+(l?BLD[k].d(l):BLD[k].d(1))+'</span></div>'+(l>=10?'<span style="opacity:.6">Max</span>':'<button class="b g" '+(s.gold<c?'disabled':'')+' onclick="SXbuild(\''+k+'\')">'+(l?'Améliorer':'Construire')+' '+fmt(c)+' 🪙</button>')+'</div>'}
 ovShow(h+'</div></div>')};
window.SXcollectGold=function(){const r=SX().realm;realmTick();const g=Math.floor(r.stock);if(g<1)return;r.stock-=g;gainGold(g);AU.sfx('coin');toast('+'+g+' 🪙 du royaume');SAVE.save();SXrealm()};
window.SXbuild=function(k){const x=SX(),r=x.realm,s=G.sv,l=r.b[k]||0,c=bCost(k,l);if(s.gold<c||l>=10)return;s.gold-=c;hudGold();realmTick();r.b[k]=l+1;AU.sfx('level');big(BLD[k].n+' niveau '+(l+1));recalc();SAVE.save();SXrealm()};
/* ---------------- Routage des services d'un PNJ ---------------- */
const SVC={inn:['🛏️','Auberge · se reposer','SXinn'],board:['📜','Tableau des contrats','SXboard'],guild:['🏰','Guilde','SXguild'],ally:['👑','Allégeance','SXally'],realm:['🏯','Royaume','SXrealm'],souls:['💠','Autel des âmes','SXsouls']};
const _od2=openDialog;openDialog=function(id){_od2(id);const n=NPC[id];if(!n||!n.svc)return;const b=document.querySelector('.panel .body');if(!b)return;const w=document.createElement('div');w.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';w.innerHTML=n.svc.map(k=>'<button class="b g" onclick="'+SVC[k][2]+'()">'+SVC[k][0]+' '+SVC[k][1]+'</button>').join('');b.insertBefore(w,b.querySelector('.ai')||null)};
const _vl=openDialog;

/* ---------------- Panneaux du menu ---------------- */
const MT0=MENUT;MENUT=function(){return MT0().concat([['sou','Âmes'],['gui','Guilde'],['rea','Royaume'],['jou','Journal']])};
function mpanel(tab,title,body){return '<div class="panel"><h2><span>'+title+'</span><button class="x" onclick="closeMenu()">✕</button></h2><div class="tabs">'+MENUT().map(t=>'<button class="'+(t[0]===tab?'a':'')+'" onclick="renderMenu(\''+t[0]+'\')">'+t[1]+'</button>').join('')+'<button onclick="renderParty()">Compagnons</button><button onclick="renderArmy()">Armée</button></div><div class="body">'+body+'</div></div>'}
function soulsPanel(){const x=SX();G.menuTab='sou';G.gearView=false;OV().classList.remove('side');recalc();
 let b='<p style="font-size:12px;opacity:.85">Emplacements : '+x.eqs.length+' / '+soulSlots()+' · Multiplicateur mythique : ×'+soulMult().toFixed(2)+' · Fragments : '+x.frag+'</p>';
 const ids=Object.keys(x.souls).sort((a,b)=>Object.keys(SRAR).indexOf(SOULS[b].r)-Object.keys(SRAR).indexOf(SOULS[a].r));
 if(!ids.length)b+='<p>Aucune âme. Va dans un cercle lumineux (zone d’âmes) et bats les monstres d’élite, ou vaincs un boss.</p>';
 ids.forEach(id=>{const d=SOULS[id],o=x.souls[id],r=SRAR[d.r],on=x.eqs.includes(id);b+='<div class="gs"><div class="gi" style="border-color:'+r.col+';color:'+r.col+';font-size:24px">'+(EL[d.el]?EL[d.el].ic:'✦')+'</div><div class="t"><b style="color:'+r.col+'">'+E(d.n)+' · niv. '+o.lv+'</b><span>'+r.n+' · '+STATU[d.st](soulVal(id))+(d.mult?' · dégâts ×'+(1+d.mult*(1+.05*(o.lv-1))).toFixed(2):'')+'</span><div style="height:5px;background:#0006;border-radius:3px"><div style="height:100%;width:'+Math.min(100,o.xp/sxpNext(o.lv)*100)+'%;background:'+r.col+';border-radius:3px"></div></div></div><button class="b '+(on?'':'g')+'" onclick="SXeq(\''+id+'\')">'+(on?'Retirer':'Équiper')+'</button></div>'});
 ovShow(mpanel('sou','Âmes',b))}
window.SXeq=function(id){const x=SX(),i=x.eqs.indexOf(id);if(i>=0)x.eqs.splice(i,1);else{if(x.eqs.length>=soulSlots()){toast('Emplacements pleins');return}x.eqs.push(id)}recalc();hudUpdateAll();soulsPanel()};
function journalPanel(){const x=SX(),s=G.sv;G.menuTab='jou';G.gearView=false;OV().classList.remove('side');let b='<h3>Exploration</h3>';
 for(const k of ZORD){const p=explPct(k);b+='<div class="row"><div class="ic">🗺️</div><div class="t"><b>'+E(ZONES[k].n)+' · '+p+' %</b><div style="height:6px;background:#0006;border-radius:3px"><div style="height:100%;width:'+p+'%;background:#7affb0;border-radius:3px"></div></div><span>Monstre caché : '+(x.opt[k]?'vaincu ✔':(x.discR&&x.discR[k]&&x.discR[k]>=1?'repéré…':'à découvrir'))+'</span></div></div>'}
 const w=s.wpn,wl=wlv(w),wx=x.wx[w]||{xp:0,lv:1},pi=powInfo();b+='<h3>Arme équipée</h3><div class="row"><div class="ic">'+(IT[w].ic||'🗡️')+'</div><div class="t"><b>'+E(IT[w].n)+' · niv. '+wl+(wl>=WMAX?' (max)':'')+'</b><div style="height:6px;background:#0006;border-radius:3px"><div style="height:100%;width:'+(wl>=WMAX?100:Math.min(100,wx.xp/wxpNext(wl)*100))+'%;background:#ffd84a;border-radius:3px"></div></div><span>Pouvoir : '+E(pi.name)+' (bouton ✦, touche F) · '+pi.mp+' mana · recharge '+pi.cd.toFixed(1)+' s · +'+(5*(wl-1))+' % ATQ</span></div></div>';
 b+='<h3>Statistiques</h3><p style="font-size:12px;line-height:1.7">Monstres vaincus : '+((s.stats&&s.stats.k)||0)+'<br>Âmes : '+Object.keys(x.souls).length+' / '+Object.keys(SOULS).length+'<br>Maisons : '+(Object.keys(x.home).filter(k=>x.home[k]).map(k=>ZONES[k].vname).join(', ')||'aucune')+'<br>Contrats actifs : '+x.cont.length+'<br>Guilde : '+(x.guild?E(x.guild.name)+' niv. '+x.guild.lv:'non fondée')+'<br>Allégeance : '+(x.ally?ALLY[x.ally].n:'aucune')+'</p>';
 ovShow(mpanel('jou','Journal',b))}
function explTotal(k){if(window.owTotal&&OW.on)return owTotal(k);const z=ZONES[k];return Math.max(1,(Math.ceil(z.w/200)-2)*(Math.ceil(z.h/200)-2))}
function explPct(k){const x=SX();return Math.min(100,Math.round(Object.keys(x.disc[k]||{}).length/explTotal(k)*100))}
window.explPct=explPct;
const _rm3=renderMenu;renderMenu=function(tab,keep){if(tab==='sou'){soulsPanel();return}if(tab==='jou'){journalPanel();return}if(tab==='gui'){G.menuTab='gui';G.gearView=false;OV().classList.remove('side');SXguild();return}if(tab==='rea'){G.menuTab='rea';G.gearView=false;OV().classList.remove('side');SXrealm();return}_rm3(tab,keep)};
/* infos d'arme dans l'écran d'équipement */
const _gp=gearPanel;gearPanel=function(){_gp();const b=document.querySelector('.panel .body');if(!b)return;const s=G.sv,wl=wlv(s.wpn),wx=SX().wx[s.wpn]||{xp:0},pi=powInfo(),f=b.querySelector('.gs');if(!f)return;
 f.insertAdjacentHTML('afterend','<div class="gs" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between;font-size:12px"><b>Niveau d’arme '+wl+(wl>=WMAX?' (max)':'')+'</b><span style="opacity:.8">'+(wl>=WMAX?'':Math.round(wx.xp)+' / '+wxpNext(wl)+' XP')+'</span></div><div style="height:6px;background:#0006;border-radius:3px;margin:4px 0"><div style="height:100%;width:'+(wl>=WMAX?100:Math.min(100,wx.xp/wxpNext(wl)*100))+'%;background:#ffd84a;border-radius:3px"></div></div><span style="font-size:11px;color:'+pi.col+'">✦ '+E(pi.name)+' — '+pi.mp+' mana · recharge '+pi.cd.toFixed(1)+' s · dégâts ×'+pi.mult.toFixed(1)+'</span><span style="font-size:10.5px;opacity:.7">Niv. 8 : étourdit · Niv. 16 : plus large + soigne · Niv. 24 : éveil de l’arme (dégâts ×1,8)</span></div>')};
/* remise de guilde aux boutiques */
const _os=openShop;openShop=function(id,tab){const d=Math.min(.25,glv()*.015),sv=[];if(d>0&&SHOPS[id]&&SHOPS[id].stock)SHOPS[id].stock.forEach(k=>{if(IT[k]&&IT[k].price){sv.push([k,IT[k].price]);IT[k].price=Math.max(1,Math.round(IT[k].price*(1-d)))}});try{_os(id,tab)}finally{sv.forEach(a=>IT[a[0]].price=a[1])}};
const _bu=buy;buy=function(id){const d=Math.min(.25,glv()*.015),it=IT[id],o=it&&it.price;if(it&&d>0)it.price=Math.max(1,Math.round(o*(1-d)));try{return _bu(id)}finally{if(it)it.price=o}};
/* ---------------- recalc : toutes les sources de puissance ---------------- */
const _rc=recalc;recalc=function(){_rc();const x=SX();if(!x||!G.st)return;const s=G.sv,st=G.st,ar=IT[s.armor]||{};let atk=1,def=1,hp=1,mp=1,crit=0,spd=0,ls=0,xpg=0;
 atk+=.05*(wlv(s.wpn)-1);for(const id of x.eqs){if(!SOULS[id]||!x.souls[id])continue;const v=soulVal(id),k=SOULS[id].st;if(k==='atk')atk+=v;else if(k==='def')def+=v;else if(k==='hp')hp+=v;else if(k==='mp')mp+=v;else if(k==='crit')crit+=v;else if(k==='spd')spd+=v;else if(k==='ls')ls+=v;else if(k==='xpg')xpg+=v}
 const g=glv();atk+=Math.min(.15,g*.01);const b=x.realm.b;hp+=.04*(b.caserne||0);def+=.03*(b.caserne||0);xpg+=.06*(b.academie||0);
 if(x.ally){const a=ALLY[x.ally],f=1+Math.min(1,armyN()/30)*.5;atk+=(a.atk||0)*f;hp+=(a.hp||0)*f;crit+=(a.crit||0)*f;spd+=(a.spd||0)*f}
 crit+=ar.crit||0;spd+=ar.spd||0;st.mp+=ar.mp||0;st.atk+=ar.atk||0;
 const mm=soulMult();st.atk*=atk*mm;st.wa*=atk*mm;st.def*=def;st.hp=Math.round(st.hp*hp);st.mp=Math.round(st.mp*mp);st.crit+=crit;st.spd*=1+spd;G._ls=ls;G._xpg=xpg;
 const P=G.p;if(P){P.hp=Math.min(P.hp,st.hp);P.mp=Math.min(P.mp,st.mp)}};
const _de=dmgEnemy;dmgEnemy=function(e,a,el,o){const d=_de(e,a,el,o);if(d>0&&G._ls&&G.p&&G.p.alive)healP(d*G._ls,true);return d};
const _ax=addXp;addXp=function(n){const x=SX();if(x){n*=1+(G._xpg||0)+(x.rest>0?x.restBonus||0:0)}return _ax(n)};

/* ---------------- Histoire (chapitres, compagnons permanents) ---------------- */
function freeRecruit(id){const s=G.sv,h=(SAMSystems.roster||[]).find(r=>r.id===id);if(!h)return false;s.humans=s.humans||[];if(s.humans.some(x=>x.id===id))return false;if(s.humans.length>=4){toast(h.name+' voudrait te suivre, mais ton groupe est plein.');return false}
 s.humans.push({...h,joined:true,level:Math.max(1,Math.floor(s.lvl/2)),xp:0,cd:1.2,loyalty:70,skin:0xb77d5c,color:({thunder:0x33445f,fire:0x743323,forest:0x31543d,dark:0x342b42,ice:0x668a9b,dragon:0x6d293e})[h.el]||0x354a68,hair:0x29242b});big(h.name+' rejoint ton groupe !');return true}
const NM=()=>G.sv.name||'Samuel';
const CH={
 'boss:oak':{say:()=>[['Tirian','Quelle force… Je cherchais celui qui purifierait ce sanctuaire. '+NM()+', laisse-moi marcher à tes côtés.'],['mira','Tirian est un ancien garde du roi. Il t’a observé depuis la lisière. Fais-lui confiance.']],join:'tirian',title:'Chapitre 1 · Les racines'},
 'boss:marsh':{say:()=>[['Sélène','Les brumes se dissipent… Tu as libéré mon village de leur emprise. Ma magie est tienne.'],['Sélène','Mais la corruption ne vient pas du marais. Elle vient des ruines de Salazar.']],join:'selene',title:'Chapitre 2 · Les brumes'},
 'boss:heart':{say:()=>[['Vargan','Le Gardien Ancien est tombé… Je suis Vargan, dernier chevalier de Salazar. Le royaume t’attendait.'],['Capitaine Dorn','La forêt est sauvée, mais le monde est vaste. Fonde une guilde, bâtis ton royaume, explore chaque recoin. Ton histoire ne fait que commencer.']],join:'vargan',title:'Chapitre 3 · Le cœur de la forêt · fin de l’acte I'}};
function storyOnce(key,tries){const x=SX();if(x.story[key])return;const c=CH[key];if(!c)return;if(OV().classList.contains('on')&&(tries||0)<20){setTimeout(()=>storyOnce(key,(tries||0)+1),2500);return}x.story[key]=1;big(c.title);showStory(c.say());if(c.join)setTimeout(()=>freeRecruit(c.join),600)}
/* chapitre II : quêtes de l'après-histoire */
[{id:'q11',n:'Chroniques de Salazar',giver:'dorn',zone:'ruines',d:'Le fort a besoin de toi : élimine 12 chevaliers déchus et 8 gargouilles.',steps:[{t:'kill',k:'knight',n:12},{t:'kill',k:'gargoyle',n:8}],rw:{gold:1500,xp:3500,items:{elix:2}},say:'Le fort respire de nouveau.',req:'q10'},
 {id:'q12',n:'Le Roi oublié',giver:'dorn',zone:'ruines',d:'Un monstre colossal rôde dans un coin caché des Monts. Détruis 10 golems de pierre et rapporte 6 cristaux.',steps:[{t:'kill',k:'stonegolem',n:10},{t:'collect',item:'cristal',n:6}],rw:{gold:1800,xp:4500,items:{hp2:4}},say:'Cherche-le dans les coins de la carte. Chaque zone cache un monstre légendaire.',req:'q11'},
 {id:'q13',n:'Au-delà des brumes',giver:'vena',zone:'marais',d:'Les marais bougent encore : 12 golems de boue et 14 feux follets.',steps:[{t:'kill',k:'mudgolem',n:12},{t:'kill',k:'wisp',n:14}],rw:{gold:2000,xp:5200,items:{elix:2}},say:'Voilà qui calme les marais.',req:'q12'},
 {id:'q14',n:'La garde de la Plaine',giver:'mira',zone:'clairiere',d:'Des alphas rôdent à nouveau. Tue 3 alphas et 20 loups.',steps:[{t:'kill',k:'alpha',n:3},{t:'kill',k:'wolf',n:20}],rw:{gold:2200,xp:6000,items:{fa_6:1}},say:'Valbrume te doit tout.',req:'q13'},
 {id:'q15',n:'Le dernier serment',giver:'dorn',zone:'ruines',d:'Purge 25 spectres. Ensuite, le royaume est à toi : fonde ta guilde, bâtis, explore, chasse les âmes mythiques.',steps:[{t:'kill',k:'ghost',n:25}],rw:{gold:4000,xp:9000,items:{elix:5,fa_7:1}},say:'Tu es devenu une légende, '+'héros. L’aventure continue.',req:'q14'}].forEach(q=>{if(!QUESTS.find(a=>a.id===q.id))QUESTS.push(q)});
const _qt=qTurnIn;qTurnIn=function(id){const had=G.sv.q[id]&&G.sv.q[id].s==='ready';_qt(id);if(had&&id==='q11')setTimeout(()=>showStory([['Capitaine Dorn','Un royaume a besoin d’un chef. Choisis qui tu sers, bâtis tes fondations… et cherche les âmes mythiques que cachent les coins de la carte.']]),1200)};

/* ---------------- Mort des monstres : XP d'arme/âme, drops, contrats ---------------- */
const MATS={1:['gelee','croc','herbe','spore'],2:['essence','spore','seve','herbe','croc'],3:['pierre','cristal','minerai','essence']};
const drop=(id,e,n=1)=>G.pk.push({kind:'item',item:id,n,x:e.x+rf(-18,18),y:e.y+rf(-18,18),vx:rf(-60,60),vy:rf(-60,60),t:0,rar:IT[id].r||null});
const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);if(was||!G.sv||e.minion||e.exploded)return;const x=SX();
 if(e.boss){weaponGain(e.xp*.5);soulGain(e.xp*.3);return}
 weaponGain(e.xp*.5+3);soulGain(e.xp*.4+2);x.cont.forEach(c=>{if(c.k===e.type)c.p++});guildXp(e.elite?2:.3);
 const t=Math.min(3,e.tier||1);if(Math.random()<.75)drop(pk(MATS[t]),e);if(Math.random()<.07)drop(pk(['hp1','mp1','pain']),e);
 if(t>=2&&Math.random()<(e.elite?.1:.012))drop(pk(NEWW[t-1]),e);
 if(e.soulz||inSZ(e)){x.frag+=e.elite?2:1;ftxt(e.x,e.y-20,'💠 +'+(e.elite?2:1),'#c0a0ff',14);if(e.elite&&Math.random()<.32){const id=soulFor(G.zk);setTimeout(()=>giveSoul(id),500)}}
 if(e.opt){if(e.rk)G.zk=e.rk;x.opt[G.zk]=true;const so=Object.keys(SOULS).find(k=>SOULS[k].opt===G.zk);gainGold(800*G.z.tier);x.frag+=6;drop(pk(NEWW[Math.min(3,G.z.tier)]),e);drop(pk(['elix','elix']),e);big('Monstre légendaire vaincu !');if(so)setTimeout(()=>giveSoul(so),900);G.shake=14}
 if(Math.random()<.02&&x.cont.length===0&&G.sv.lvl>5)toast('Astuce : le tableau des contrats rapporte or, XP et points de guilde.')};
const _bd=onBossDead;onBossDead=function(e){_bd(e);const x=SX();_sf();const so=Object.keys(SOULS).find(k=>SOULS[k].boss===e.type);if(so)setTimeout(()=>giveSoul(so),1400);x.frag+=8;weaponGain(e.xp*.8);recalc();setTimeout(()=>storyOnce('boss:'+e.type),7000)};

/* ---------------- Chargement de zone ---------------- */
const _lz=loadZone;loadZone=function(key,px,py){clearSZ();_lz(key,px,py);try{_sf();buildSoulZones();spawnOptBoss();recalc()}catch(err){console.error(err)}};

/* ---------------- Audio : nouveaux sons, ambiances par région, pas ---------------- */
const _sfx=AU.sfx.bind(AU);AU.sfx=function(n){if(!this.ctx||!this.on){return _sfx(n)}switch(n){
 case'power':this.noise(.4,.28,2400,'bandpass',0,-1800);this.tone(180,.5,'sawtooth',.16,500);this.tone(520,.35,'triangle',.12,700,.05);break;
 case'soul':[523,659,784,1046,1318].forEach((f,i)=>this.tone(f,.5,'sine',.1,0,i*.09));this.noise(.8,.05,5000,'highpass',0,-3000);break;
 case'step':this.noise(.05,.06,({clairiere:900,marais:520,ruines:2200})[G.zk]||900,G.zk==='ruines'?'highpass':'lowpass');break;
 case'growl':this.tone(95,.35,'sawtooth',.14,-30);this.noise(.3,.12,300,'lowpass');break;
 case'roar':this.tone(60,.9,'sawtooth',.22,-20);this.tone(90,.8,'square',.1,-40,.05);this.noise(.9,.25,500,'lowpass',0,-300);break;
 case'door':this.tone(140,.12,'square',.12,-40);this.noise(.2,.1,700,'bandpass');break;
 default:_sfx(n)}};
let ambT=3,stepT=0,musT=4,mi=0,fxT=0,saveT=0,expT=0,znT=0,rel=0;
function ambience(dt){if(!AU.ctx||!AU.on)return;ambT-=dt;const z=G.zk;if(ambT<=0){ambT=rf(2.2,6);if(z==='clairiere'){const f=rf(2200,3400);AU.tone(f,.08,'sine',.05,600);AU.tone(f*1.2,.07,'sine',.04,500,.11);AU.tone(f*.9,.09,'sine',.035,400,.22)}else if(z==='marais'){AU.tone(rf(110,160),.14,'square',.035,40);AU.tone(rf(2800,3600),.05,'sine',.02,0,.2)}else{AU.noise(1.8,.06,rf(300,700),'bandpass',0,-150)}}
 musT-=dt;if(musT<=0){const zz=G.z;if(!zz||!zz.mood){musT=5;return}const sc=zz.mood,tp=z==='clairiere'?.55:z==='marais'?.9:1.2;musT=tp*2.2;const n=sc[(mi++*(z==='ruines'?2:1))%sc.length];const ty=z==='clairiere'?'triangle':z==='marais'?'sine':'sawtooth';AU.tone(n,tp*2.6,ty,z==='ruines'?.022:.03,0);if(mi%4===0)AU.tone(n/2,tp*4,'sine',.04,0)}}
/* ---------------- Boucle système ---------------- */
function wbtn(){if($$('bW'))return;const c=$$('ctl');if(!c)return;const b=document.createElement('div');b.className='btn';b.id='bW';b.innerHTML='<span style="font-size:24px;color:#ffe9a0">✦</span><small>F</small><div class="cd"></div>';b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');AU.init();usePower()});['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')));c.appendChild(b);
 addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&G.mode==='play'&&!G.paused)usePower()});
 const st=document.createElement('style');st.textContent='#bW{right:calc(max(16px,env(safe-area-inset-right)) + 236px);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 70px);width:54px;height:54px;background:radial-gradient(circle at 35% 30%,#7a4ad8,#2a1a58);border:2px solid #e0c8ff;color:#fff}#bW .cd{border-radius:50%}';document.head.appendChild(st)}
const _upd=update;update=function(dt){_upd(dt);if(G.mode!=='play'||!G.sv||!G.p)return;try{sysTick(dt)}catch(err){if(!window.__sxe){window.__sxe=1;console.error(err)}}};
function sysTick(dt){const x=SX(),P=G.p;wbtn();x.pw=Math.max(0,x.pw-dt);if(x.rest>0)x.rest-=dt;
 const cd=document.querySelector('#bW .cd');if(cd){const pi=powInfo();cd.style.height=(x.pw>0?x.pw/pi.cd*100:0)+'%'}
 tickSZ(dt);wanderTick(dt);ambience(dt);
 /* pas */
 if(P.alive&&(inp.mx||inp.my)&&P.state==='free'){stepT-=dt;if(stepT<=0){stepT=P.run?.2:.29;AU.sfx('step')}}
 /* grognements / rugissements */
 for(const e of G.ents){if(e.aggro&&!e._g&&!e.dead&&Math.abs(e.x-P.x)<520&&Math.abs(e.y-P.y)<520){e._g=1;AU.sfx(e.boss?'roar':'growl')}}
 /* particules d'ambiance */
 fxT-=dt;if(fxT<=0){fxT=.22;const col=G.zk==='clairiere'?'#fff3a0':G.zk==='marais'?'#a0ffd0':'#9a98a8';spark(P.x+rf(-300,300),P.y+rf(-200,200),col,1,10,2.2,G.zk==='ruines'?2:2.6,-14)}
 /* exploration */
 expT-=dt;if(expT<=0&&window.OW&&OW.on){expT=.5;owExplore(x,P)}else if(expT<=0){expT=.5;const k=G.zk,cx=Math.floor(P.x/200),cy=Math.floor(P.y/200),z=ZONES[k];if(cx>0&&cy>0&&cx<Math.ceil(z.w/200)-1&&cy<Math.ceil(z.h/200)-1){const d=x.disc[k]=x.disc[k]||{};const key=cx+','+cy;if(!d[key]){d[key]=1;const p=explPct(k),r=x.discR[k]||0;for(const m of [25,50,75,100]){if(p>=m&&r<m){x.discR[k]=m;const g=m*z.tier*14;gainGold(g);addXp(m*z.tier*9);x.frag+=m===100?6:2;big(z.n+' exploré à '+m+' % : +'+g+' 🪙, +'+(m===100?6:2)+' 💠');AU.sfx('level');if(m===100){drop('ta6',{x:P.x,y:P.y})}}}}}}
 /* monstre caché repéré */
 const op=x.optPos&&x.optPos[G.zk];if(op&&!x.opt[G.zk]&&(x.discR2||(x.discR2={}))&&!x.discR2[G.zk]&&Math.hypot(P.x-op[0],P.y-op[1])<650){x.discR2[G.zk]=1;big('Une présence colossale se cache ici…');AU.sfx('roar');G.shake=Math.max(G.shake,8)}
 /* libellé de zone + pourcentage */
 znT-=dt;if(znT<=0){znT=1;const zn=$$('zn');if(zn)zn.textContent=G.z.n+' · '+explPct(G.zk)+' %'}
 /* sauvegarde automatique */
 saveT+=dt;if(saveT>25){saveT=0;G.sv.px=P.x;G.sv.py=P.y;SAVE.save();const e=$$('port');if(e){e.style.boxShadow='0 0 12px #7affb0';setTimeout(()=>e.style.boxShadow='',700)}}}
addEventListener('pagehide',()=>{try{if(G.sv&&G.p&&G.mode==='play'){G.sv.px=G.p.x;G.sv.py=G.p.y;SAVE.save()}}catch(e){}});
/* retour de mission quand le jeu rouvre */
setTimeout(()=>{try{const x=G.sv&&SX();if(x&&x.guild)toast('Les missions de guilde progressent même hors ligne.')}catch(e){}},8000);
window.SAMSYS={giveSoul,souls:SOULS,usePower,SX};

/* ================= MONDE OUVERT : nouvelles régions, traversée sans portail ================= */
ZONES.collines={n:'Collines d’Orélia',w:3200,h:2200,tier:2,mult:1.0,g:['#a8b84a','#98a83e','#b8c858','#889a36'],path:'#d8b878',tree:['#6a9a3a','#8ab04a','#5a8a3a','#a0b84a'],trunk:'#7a5430',cor:'#7a3fb0',mood:[220,247,294,330,392],rain:.15,
 spawn:[['wolf',16],['bandit',14],['sprout',12],['slime',14],['shroom',10]],elite:['alpha',3],village:[720,1100],start:[300,1100],vname:'Orélia',house:2200,vnpc:[['orla',0,-20],['tarn',-110,70],['rowan',110,60],['elowen',-60,170],['vil1',70,175],['vil2',-150,-60],['vil3',150,-70]]};
ZONES.givre={n:'Terres de Givre',w:2900,h:2100,tier:3,mult:1.25,g:['#dfe9f2','#cfdbe8','#eef4fa','#bccbdc'],path:'#aab8c8',tree:['#3a6a62','#4a8078','#2f5a56','#5a948a'],trunk:'#4a4038',cor:'#6a3a9a',mood:[196,233,262,311,392],rain:.4,fog:.2,
 spawn:[['ghost',16],['knight',14],['gargoyle',12],['stonegolem',10]],elite:['knight',3],village:[700,1050],start:[300,1050],vname:'Frimar',house:4500,vnpc:[['frida',0,-20],['bjorn',-110,70],['skadi',110,60],['jarl',-60,170],['vil4',70,175],['vil5',-150,-60],['vil6',150,-70]]};
Object.assign(NPCLOOK,{
 orla:LK({skin:'#e8c0a0',hair:'#c89a3a',hairStyle:'long',outfit:'#c8a050',accent:'#fff0c0',scale:.98}),tarn:LK({skin:'#c89870',hair:'#5a3a1a',beard:1,outfit:'#7a5a3a',accent:'#a88a5a',armor:1,armorCol:'#8a7a5a',weapon:'axe',wcol:'#b0b4c0',scale:1.14}),
 rowan:LK({skin:'#d8a880',hair:'#3a2a1a',outfit:'#5a7a3a',accent:'#e0d0a0',hat:'#6a5a2a',scale:1}),elowen:LK({skin:'#f0d0b8',hair:'#f0d070',hairStyle:'long',outfit:'#e0c070',accent:'#ffffff',hat:'#d8b040',weapon:'staff',glow:0xffe080,wcol:'#ffe080',cape:'#f0d890',eye:'#c89a2a',scale:1.0}),
 frida:LK({skin:'#f0d8c8',hair:'#e0e0f0',hairStyle:'long',outfit:'#6a8ab8',accent:'#f0f8ff',cape:'#4a6a98',scale:.98}),bjorn:LK({skin:'#d8b090',hair:'#c8a060',beard:1,outfit:'#6a7a8a',accent:'#c0d0e0',armor:1,armorCol:'#9aa8b8',weapon:'axe',wcol:'#c0d0e0',scale:1.18}),
 skadi:LK({skin:'#e0c0a0',hair:'#2a3a5a',hairStyle:'long',outfit:'#4a5a8a',accent:'#a0e0ff',hood:'#2a3a5a',weapon:'bow',wcol:'#a0d0e0',scale:1.0}),jarl:LK({skin:'#d0a888',hair:'#d8d8e0',beard:1,outfit:'#3a4a6a',accent:'#ffd84a',armor:1,armorCol:'#b0c0d8',weapon:'sword',wcol:'#d8e8ff',cape:'#2a5a9a',scale:1.15})});
Object.assign(NPC,{
 orla:{n:'Orla',role:'Aubergiste d’Orélia',col:'#c8a050',hair:'#c89a3a',shop:null,svc:['inn'],lines:['Orélia accueille chaque voyageur. Même les plus bruyants.']},
 tarn:{n:'Tarn',role:'Forgeron d’Orélia',col:'#7a5a3a',hair:'#5a3a1a',shop:'forge2',svc:['board'],lines:['Le fer des collines est le meilleur du royaume.']},
 rowan:{n:'Rowan',role:'Maître d’écurie',col:'#5a7a3a',hair:'#3a2a1a',shop:null,svc:['stable'],lines:['Un bon cheval vaut mieux que cent bottes.']},
 elowen:{n:'Reine Elowen',role:'Souveraine d’Orélia',col:'#e0c070',hair:'#f0d070',shop:null,svc:['ally','guild'],lines:['Orélia a toujours besoin de héros. Servirais-tu mon trône ?']},
 frida:{n:'Frida',role:'Aubergiste de Frimar',col:'#6a8ab8',hair:'#e0e0f0',shop:null,svc:['inn'],lines:['Le froid mord, mon feu de cheminée console.']},
 bjorn:{n:'Bjorn',role:'Forgeron de Frimar',col:'#6a7a8a',hair:'#c8a060',shop:'forge3',lines:['Une lame trempée dans la glace ne se brise jamais.']},
 skadi:{n:'Skadi',role:'Maîtresse d’écurie',col:'#4a5a8a',hair:'#2a3a5a',shop:null,svc:['stable','souls'],lines:['Mes chevaux n’ont peur ni du gel ni des spectres.']},
 jarl:{n:'Jarl Hakon',role:'Seigneur de Frimar',col:'#3a4a6a',hair:'#d8d8e0',shop:null,svc:['ally','realm'],lines:['Le Nord ne plie pas. Rejoins-nous.']}});
NPC.tomi.svc=['stable'];NPC.pip.svc=['stable'];NPC.hild.svc=['stable'];NPC.ilvar.svc=NPC.ilvar.svc||['souls'];
['orla','tarn','rowan','elowen'].forEach(k=>NPCZONE[k]='collines');['frida','bjorn','skadi','jarl'].forEach(k=>NPCZONE[k]='givre');['maelle','gorrik','vena','pip'].forEach(k=>NPCZONE[k]='marais');['dorn','hild','ilvar','ysa'].forEach(k=>NPCZONE[k]='ruines');
const REC={collines:8,clairiere:1,marais:9,ruines:17,givre:26};
/* traversée à pied d'une région à l'autre */
G.edgeCd=0;
function edgeTravel(dt){if(window.OW&&OW.on)return;G.edgeCd=Math.max(0,G.edgeCd-dt);if(G.edgeCd>0||G._trav)return;const z=G.z,P=G.p,i=WORLD.indexOf(G.zk);if(i<0||!P.alive||Math.abs(P.y-z.h/2)>340)return;let dir=0;if(P.x>z.w-80&&i<WORLD.length-1)dir=1;else if(P.x<80&&i>0)dir=-1;if(!dir)return;
 const nk=WORLD[i+dir],nz=ZONES[nk],py=clamp(nz.h/2+(P.y-z.h/2),360,nz.h-360),px=dir>0?150:nz.w-150;G._trav=true;G.edgeCd=4;const s=G.sv;
 big((dir>0?'→ ':'← ')+nz.n);if(s.lvl<REC[nk]-6)toast('⚠ Région dangereuse : niveau conseillé '+REC[nk]);
 fadeTo(()=>{loadZone(nk,px,py);const x=SX();x.vis=x.vis||{};x.vis[nk]=1;G._trav=false;G.edgeCd=3;hudUpdateAll();SAVE.save()})}
/* boost de difficulté des régions lointaines */
const _lz2=loadZone;loadZone=function(k,px,py){_lz2(k,px,py);const z=ZONES[k];if(z.mult&&z.mult>1)G.ents.forEach(e=>{if(!e.boss){e.mhp=Math.round(e.mhp*z.mult);e.hp=e.mhp;e.atk*=1+(z.mult-1)*.6}});const x=SX();if(x){x.vis=x.vis||{};x.vis[k]=1}};
/* carte du monde (voyage rapide vers villages visités) */
mapHTML=function(){const s=G.sv,x=SX();let h='<p style="opacity:.85">Le monde est ouvert : marche jusqu’au bord de la région pour passer à la suivante, sans portail. Voyage rapide vers un village déjà visité (hors combat) avec 20 🪙.</p><div class="wmap">';
 WORLD.forEach(k=>{const z=ZONES[k],cur=k===G.zk,vis=x.vis&&x.vis[k]||cur;h+='<div class="wz'+(cur?' cur':'')+(vis?'':' lk')+'"><b>'+z.n+'</b><span>Niveau conseillé '+REC[k]+'+ · '+(vis?explPct(k)+' % exploré':'inconnue')+'</span><span>'+(z.vname?'Village : '+z.vname:'')+(z.boss?' · Gardien : '+BOSS[z.boss].n+(s.bosses[z.boss]?' ✔':''):'')+'</span>'+(vis&&!cur&&z.vname?'<button class="b g" onclick="SXfast(\''+k+'\')">Voyager</button>':cur?'<span>📍 Tu es ici</span>':'')+'</div>'});return h+'</div>'};
window.SXfast=function(k){if(G.combatT>0){toast('Pas en plein combat !');return}const s=G.sv;if(s.gold<20){toast('Il faut 20 🪙');return}s.gold-=20;hudGold();closeMenu();fadeTo(()=>{const z=ZONES[k];loadZone(k,z.village[0],z.village[1]+90);hudUpdateAll();SAVE.save()})};
/* ================= CHEVAUX ================= */
const HORSE=[null,{n:'Poney des collines',m:1.5,price:400,col:0x8a5a32,ic:'🐴'},{n:'Destrier de guerre',m:1.9,price:1800,col:0x2a2a30,ic:'🐎'},{n:'Étalon spectral',m:2.4,price:7000,col:0xdfe8ff,ic:'🦄'}];
SVC.stable=['🐴','Écurie','SXstable'];
window.SXstable=function(){const x=SX(),s=G.sv;let h=panelHead('Écurie');h+='<p>Monte à cheval pour traverser le monde bien plus vite. Bouton 🐴 ou touche H. Attaquer, lancer un pouvoir ou être touché te fait descendre.</p>';
 for(let i=1;i<HORSE.length;i++){const H=HORSE[i],own=x.horse>=i;h+='<div class="row"><div class="ic">'+H.ic+'</div><div class="t"><b>'+H.n+'</b><span>Vitesse ×'+H.m+(own?' · possédé':'')+'</span></div>'+(own?'<span style="opacity:.6">✔</span>':'<button class="b g" '+(s.gold<H.price?'disabled':'')+' onclick="SXbuyHorse('+i+')">'+fmt(H.price)+' 🪙</button>')+'</div>'}
 ovShow(h+'</div></div>')};
window.SXbuyHorse=function(i){const x=SX(),s=G.sv,H=HORSE[i];if(s.gold<H.price||(x.horse||0)>=i)return;s.gold-=H.price;hudGold();x.horse=i;AU.sfx('level');big(H.n+' acquis ! Appuie sur 🐴 pour monter.');SAVE.save();SXstable()};
function setMount(on){const x=SX();if(on&&!(x.horse>0)){toast('Achète un cheval à l’écurie d’un village.');return}if(on&&G.combatT>0){toast('Pas en plein combat !');return}if(!!on===!!G.mounted)return;G.mounted=!!on;recalc();AU.sfx(on?'door':'step');if(on)toast(HORSE[x.horse].n+' : en selle !');const b=$$('bH');if(b)b.classList.toggle('act',!!on)}
window.SXmount=()=>setMount(!G.mounted);
const _rc7=recalc;recalc=function(){_rc7();const x=SX();if(x&&G.st&&G.mounted&&x.horse>0)G.st.spd*=HORSE[x.horse].m};
const _dp=dmgPlayer;dmgPlayer=function(a,s,o){const r=_dp(a,s,o);if(r&&G.mounted)setMount(false);return r};
let horse=null;
function makeHorse(col){const g=new THREE.Group(),M=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.8}),B=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);g.add(m);return m};
 const dk=new THREE.Color(col).multiplyScalar(.6).getHex();B(18,16,46,col,0,26,0);B(10,20,10,col,0,36,22).rotation.x=-.5;B(9,10,18,col,0,44,31);B(10,3,6,dk,0,40,41);B(3,14,3,dk,0,46,18);B(5,18,7,dk,0,28,-26).rotation.x=.5;
 const legs=[];[[-6,17],[6,17],[-6,-17],[6,-17]].forEach(p=>{const l=new THREE.Group();l.position.set(p[0],18,p[1]);const m=new THREE.Mesh(new THREE.BoxGeometry(5,18,5),M(dk));m.position.y=-9;l.add(m);g.add(l);legs.push(l)});g.userData.legs=legs;return g}
window.horseSync=function(dt,tm){const x=G.sv&&G.sv.sx;if(!G.mounted||!x||!x.horse){if(horse)horse.visible=false;return}const P=G.p;if(!horse||horse.userData.t!==x.horse){if(horse)SY.heroGrp.remove(horse);horse=makeHorse(HORSE[x.horse].col);horse.userData.t=x.horse;SY.heroGrp.add(horse)}horse.visible=true;horse.rotation.y=SY.hero.rotation.y;
 const mv=P.moving?1:0,ph=tm*(P.run?16:13);horse.userData.legs.forEach((l,i)=>l.rotation.x=mv*Math.sin(ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.8);horse.position.y=mv*Math.abs(Math.sin(ph))*2.5-1};
function hbtn(){if($$('bH')){$$('bH').style.display=(SX().horse>0)?'flex':'none';return}const c=$$('ctl');if(!c)return;const b=document.createElement('div');b.className='btn';b.id='bH';b.innerHTML='<span style="font-size:24px">🐴</span><small>H</small>';b.style.display='none';b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');AU.init();SXmount()});['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')));c.appendChild(b);addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&G.mode==='play'&&!G.paused)SXmount()});
 const st=document.createElement('style');st.textContent='#bH{left:calc(max(18px,env(safe-area-inset-left)) + 196px);bottom:calc(max(26px,env(safe-area-inset-bottom)) + 104px);width:52px;height:52px;background:radial-gradient(circle at 35% 30%,#a8743a,#3a2410);border:2px solid #ffe0a0;color:#fff;font-size:0}#bH.act{box-shadow:0 0 0 3px #7affb0,0 3px 8px #000a}';document.head.appendChild(st)}
const _upd7=update;update=function(dt){if(G.mounted&&G.mode==='play'&&G.p){const pr=inp.press;if(pr&&(pr.atk||pr.s1||pr.s2||pr.s3||pr.s4||pr.guard||pr.dodge))setMount(false)}_upd7(dt);if(G.mode==='play'&&G.sv&&G.p){try{hbtn();edgeTravel(dt)}catch(e){if(!window.__e7){window.__e7=1;console.error(e)}}}};

/* ================= Gérer le groupe : renvoyer / rappeler un compagnon ================= */
const _rp=window.renderParty;window.renderParty=function(){_rp();const b=document.querySelector('.panel .body');if(!b)return;const x=SX(),hs=G.sv.humans||[],cp=x.camp||[];if(!hs.length&&!cp.length)return;
 let h='<h3 style="margin-top:12px">Gérer le groupe</h3><p style="font-size:11px;opacity:.75">Un compagnon renvoyé cesse de te suivre et attend au campement. Tu peux le rappeler gratuitement quand tu veux (il garde son niveau).</p>';
 hs.forEach(c=>{h+='<div class="row"><div class="ic">🧍</div><div class="t"><b>'+E(c.name)+'</b><span>Niv. '+(c.level||1)+' · Loyauté '+(c.loyalty||0)+'</span></div><button class="b" onclick="SXdismiss(\''+c.id+'\')">Renvoyer</button></div>'});
 cp.forEach(c=>{h+='<div class="row" style="opacity:.85"><div class="ic">⛺</div><div class="t"><b>'+E(c.name)+'</b><span>Au campement</span></div><button class="b g" onclick="SXrecall(\''+c.id+'\')">Rappeler</button></div>'});
 b.insertAdjacentHTML('beforeend',h)};
window.SXdismiss=function(id){const s=G.sv,x=SX(),i=(s.humans||[]).findIndex(c=>c.id===id);if(i<0)return;const c=s.humans.splice(i,1)[0];x.camp=x.camp||[];x.camp.push(c);toast(c.name+' ne te suit plus.');AU.sfx('door');SAVE.save();hudUpdateAll();renderParty()};
window.SXrecall=function(id){const s=G.sv,x=SX(),i=(x.camp||[]).findIndex(c=>c.id===id);if(i<0)return;if((s.humans||[]).length>=4){toast('Ton groupe est plein (4 max).');return}const c=x.camp.splice(i,1)[0];s.humans=s.humans||[];s.humans.push(c);toast(c.name+' te rejoint.');SAVE.save();renderParty()};
window.SAMSYS.freeRecruit=freeRecruit;

})();

/* ====================================================================
   SAM GAME — world.js : MONDE OUVERT continu (chunks, villages, caméra 3e personne)
   Construit par Samuel
   ==================================================================== */
(function(){
const OW=window.OW={on:false,W:14400,H:10800};const W=OW.W,H=OW.H;
const REG=[{k:'clairiere',x:7200,y:7000,w:1.3},{k:'collines',x:3000,y:6600,w:1.1},{k:'marais',x:11400,y:7800,w:1.1},{k:'ruines',x:9400,y:3000,w:1.2},{k:'givre',x:4200,y:2000,w:1.1}];
const VIL=OW.VIL=[{k:'clairiere',n:'Valbrume',x:7200,y:7000},{k:'collines',n:'Orélia',x:3000,y:6400},{k:'marais',n:'Brumelac',x:11400,y:7600},{k:'ruines',n:'Fort-Salazar',x:9200,y:3500},{k:'givre',n:'Frimar',x:4400,y:2300}];
const ARENAS=OW.ARENAS=[{boss:'oak',k:'clairiere',x:9300,y:7300,r:300},{boss:'marsh',k:'marais',x:12400,y:8700,r:300},{boss:'heart',k:'ruines',x:9400,y:2200,r:320}];
const LAKES=[{x:5600,y:7800,r:430},{x:9800,y:8900,r:380},{x:2200,y:7900,r:320},{x:12600,y:6100,r:360},{x:7000,y:4900,r:380},{x:6300,y:3300,r:320},{x:11000,y:4700,r:300}];
const PEAKS=[{x:9400,y:2300,r:950,h:1000},{x:4300,y:1100,r:850,h:800},{x:12600,y:3300,r:750,h:650},{x:1500,y:4700,r:700,h:520},{x:13000,y:9800,r:600,h:420}];
const START=OW.START=[6900,7350];
const AMP={clairiere:46,collines:95,marais:30,ruines:150,givre:130},MAMP={clairiere:30,collines:130,marais:22,ruines:420,givre:360};
const ROADS=[[[7200,7000],[5200,6850],[3000,6400]],[[7200,7000],[8200,7150],[9300,7300],[10600,7750],[11400,7600],[12400,8700]],[[7200,7000],[7500,5400],[8500,4300],[9200,3500],[9400,2300]],[[9200,3500],[7000,3100],[5400,2600],[4400,2300]]];
const SEG=[];ROADS.forEach(r=>{for(let i=0;i<r.length-1;i++)SEG.push([r[i][0],r[i][1],r[i+1][0],r[i+1][1]])});
const hh=(i,j,s)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hh(i,j,s),b=hh(i+1,j,s),c=hh(i,j+1,s),d=hh(i+1,j+1,s);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v};
const fb=(x,y,s,o)=>{let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=vn(x*f,y*f,s+i*17)*a;n+=a;a*=.5;f*=2}return t/n};
OW.vn=vn;OW.fb=fb;OW.hh=hh;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* poids de région (mélange doux des biomes) */
const _w=new Float32Array(5);
function regW(x,y){const wp=(fb(x/1500,y/1500,3,2)-.5)*1900;let m=1e9;const d=[0,0,0,0,0];for(let i=0;i<5;i++){const r=REG[i];d[i]=(Math.hypot(x-r.x,y-r.y)+wp)/r.w;if(d[i]<m)m=d[i]}let t=0;for(let i=0;i<5;i++){_w[i]=Math.exp(-(d[i]-m)/420);t+=_w[i]}for(let i=0;i<5;i++)_w[i]/=t;return _w}
function regionAt(x,y){const w=regW(x,y);let b=0;for(let i=1;i<5;i++)if(w[i]>w[b])b=i;return REG[b].k}
OW.regionAt=regionAt;
/* sites aplatis : villages, arènes, départ */
const FLAT=[...VIL.map(v=>({x:v.x,y:v.y+40,r1:800,r2:1250})),...ARENAS.map(a=>({x:a.x,y:a.y,r1:a.r+120,r2:a.r+520})),{x:START[0],y:START[1],r1:200,r2:420}];
function rawH(x,y){const w=regW(x,y);let amp=0,mm=0;for(let i=0;i<5;i++){amp+=w[i]*AMP[REG[i].k];mm+=w[i]*MAMP[REG[i].k]}
 let h=(fb(x/950,y/950,11,4)-.5)*2*amp+(fb(x/170,y/170,5,2)-.5)*14;const r=1-Math.abs(2*fb(x/1500,y/1500,23,3)-1);h+=r*r*r*mm*(.4+fb(x/2600,y/2600,41,2));
 for(const p of PEAKS){const dx=(x-p.x)/p.r,dy=(y-p.y)/p.r,q=dx*dx+dy*dy;if(q<9)h+=p.h*Math.exp(-q*1.35)}
 const e=Math.min(x,W-x,y,H-y);if(e<800){const t=1-e/800;h+=t*t*(1100+Math.max(0,h))}
 return h}
const FH=FLAT.map(f=>Math.max(3,rawH(f.x,f.y)*.6));
function owH(x,y){let h=rawH(x,y);for(let i=0;i<FLAT.length;i++){const f=FLAT[i],d=Math.hypot(x-f.x,(y-f.y)*1.1);if(d<f.r2){const m=ss(f.r1,f.r2,d);h=FH[i]+(h-FH[i])*m}}
 for(const l of LAKES){const d=Math.hypot(x-l.x,y-l.y);if(d<l.r*1.5){const m=ss(l.r*.45,l.r*1.25,d);h=-18+(h+18)*m}}return h}
OW.H=null;OW.owH=owH;OW.rawH=rawH;OW.LAKES=LAKES;
function distRoad(x,y){let b=1e9;for(const s of SEG){const dx=s[2]-s[0],dy=s[3]-s[1],l2=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-s[0])*dx+(y-s[1])*dy)/l2)),d=Math.hypot(x-(s[0]+dx*t)+Math.sin(t*9+s[0])*18,y-(s[1]+dy*t));if(d<b)b=d}return b}
OW.distRoad=distRoad;
function nearVillage(x,y,r){for(const v of VIL)if(Math.hypot(x-v.x,y-v.y)<r)return v;return null}
OW.nearVillage=nearVillage;

/* ---------------- Palettes ---------------- */
const PAL={};function palOf(k){if(PAL[k])return PAL[k];const z=ZONES[k];return PAL[k]={g:z.g.map(c=>new THREE.Color(c)),path:new THREE.Color(z.path),tree:z.tree.map(c=>new THREE.Color(c)),trunk:z.trunk}}
const STYLE={clairiere:'oak',collines:'gold',marais:'swamp',ruines:'pine',givre:'snow'};
const TREEC={oak:['#4f9a3a','#6cb04a','#3f8a3a','#86bc4a'],gold:['#c8a83a','#e0b84a','#a89a34','#d88a3a'],swamp:['#3a6a4a','#4a7a58','#2f5a48','#5a8a5a'],pine:['#2f6a4a','#3a7a52','#285a42','#477f58'],snow:['#cfe0ec','#e6f0f8','#b8cde0','#a8c8c0']};
/* ---------------- Pools d'instances ---------------- */
const ZEROM=new THREE.Matrix4().makeScale(0,0,0);
class Pool{constructor(g,m,cap,col){this.im=new THREE.InstancedMesh(g,m,cap);this.im.count=0;this.im.frustumCulled=false;this.cap=cap;this.free=[];this.hi=0;this.dirty=false;if(col){this.im.setColorAt(0,new THREE.Color(1,1,1))}OW.world.add(this.im)}
 add(mat,c){let i;if(this.free.length)i=this.free.pop();else if(this.hi<this.cap)i=this.hi++;else return -1;this.im.setMatrixAt(i,mat);if(c)this.im.setColorAt(i,c);if(this.hi>this.im.count)this.im.count=this.hi;this.dirty=true;return i}
 del(i){if(i<0)return;this.im.setMatrixAt(i,ZEROM);this.free.push(i);this.dirty=true}
 flush(){if(!this.dirty)return;this.im.instanceMatrix.needsUpdate=true;if(this.im.instanceColor)this.im.instanceColor.needsUpdate=true;this.dirty=false}}
let POOL={};
function treeGeom(style,v){const r=mulberry(v*91+style.length*7),cs=TREEC[style].map(c=>new THREE.Color(c)),parts=[],trunk=style==='swamp'?'#4a3a2a':style==='snow'?'#6a5a4c':style==='gold'?'#7a5a34':'#6a4a2c';
 if(style==='pine'||style==='snow'){const hh=1+v*.25;parts.push({g:new THREE.CylinderGeometry(3,5,30,5),m:M4(0,15,0),c:trunk,j:.3});for(let k=0;k<4;k++)parts.push({g:new THREE.ConeGeometry((30-k*6)*hh,38,6),m:M4(0,30+k*24,0,0,r()*3),c:cs[(k+v)%4],j:.3,lit:.004})}
 else{const h=46+r()*24;parts.push({g:new THREE.CylinderGeometry(3.2,6.5,h,5),m:M4(0,h/2,0,(r()-.5)*.08,0,(r()-.5)*.08),c:trunk,j:.35});if(style==='swamp'){parts.push({g:new THREE.CylinderGeometry(1.4,2.4,36,4),m:M4(12,h-8,0,0,0,-1.0),c:trunk,j:.3})}const n=style==='swamp'?4:5;for(let k=0;k<n;k++){const a=r()*TAU,rr=k?r()*22:0;parts.push({g:blobG(20+r()*11,k+v*9,0,.3),m:M4(Math.cos(a)*rr,h+10+r()*30,Math.sin(a)*rr,0,0,0,1,.8,1),c:cs[(k+v)%4],j:.22,lit:.0035})}}
 return gmerge(parts)}
function initPools(){POOL={};const q=R3.Q||{grass:8000};const sm=(h,a,s)=>swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),h,a,s);const tm=sm(130,5,1.3);
 for(const st of ['oak','gold','swamp','pine','snow'])for(let v=0;v<2;v++)POOL['t:'+st+v]=new Pool(treeGeom(st,v),tm,700);
 const rmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
 for(let v=0;v<3;v++){const r=mulberry(v*13+3),parts=[];for(let k=0;k<2+v%2;k++)parts.push({g:blobG(14+r()*10,k+v*7,0,.5),m:M4((r()-.5)*16,6+r()*6,(r()-.5)*14,r(),r()*3,0,1,.75+r()*.4,1),c:'#9a948a',j:.3,lit:.004});POOL['r'+v]=new Pool(gmerge(parts),rmat,500,true)}
 const sg=[0,1].map(v=>{const r=mulberry(v*5+1),parts=[];const hgt=70+v*30;parts.push({g:new THREE.BoxGeometry(18,hgt,16),m:M4(0,hgt/2-2,0,0,r(),(r()-.5)*.06),c:'#9a9aae',j:.25});parts.push({g:new THREE.BoxGeometry(22,6,20),m:M4(0,0,0),c:'#6a6a7e',j:.2});parts.push({g:new THREE.BoxGeometry(2,36,.6),m:M4(0,40,8.4),c:'#6ae0ff',j:0});return gmerge(parts)});
 sg.forEach((g,v)=>POOL['s'+v]=new Pool(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:0x1a5a7a,emissiveIntensity:.15}),300));
 const bm=sm(24,3,1.6);for(let v=0;v<3;v++){const r=mulberry(v*3+11),parts=[];for(let k=0;k<4;k++)parts.push({g:blobG(8+r()*5,k+v,0,.35),m:M4((r()-.5)*16,6+r()*5,(r()-.5)*14,0,0,0,1,.8,1),c:'#ffffff',j:.25,lit:.01});POOL['b'+v]=new Pool(gmerge(parts),bm,700,true)}
 const bl=gmerge([0,1,2].map(i=>({g:(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1.6,0,0,1.6,0,0,0,18,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));return g})(),m:M4(0,0,0,0,i*1.05,0,1,.8+i*.2,1),c:'#ffffff',j:0,lit:0})));const bc=bl.attributes.color;for(let i=0;i<bc.count;i++){const yy=bl.attributes.position.getY(i)/18;bc.setXYZ(i,.55+.55*yy,.55+.55*yy,.55+.55*yy)}
 POOL.grass=new Pool(bl,swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),18,4,2.2),Math.min(14000,q.grass+2000),true);
 POOL.flower=new Pool(new THREE.IcosahedronGeometry(2.1,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,emissive:0x222222}),3500,true)}

/* ---------------- Tuiles de terrain (LOD) ---------------- */
const TS=[600,1200,2400],TR=[22,14,10],TOFF=[0,-34,-80],SKD=[40,70,110];
const TILE={};let QD={r0:3,r1:4,rd:2,gr:1};
const _c=new THREE.Color(),_c2=new THREE.Color(),_r=new THREE.Color();
function terrainColor(x,y,h,nx,ny,nz,out){const w=regW(x,y);let r=0,g=0,b=0;const n=fb(x/60,y/60,5,2),n2=vn(x/230,y/230,8);for(let i=0;i<5;i++){const wi=w[i];if(wi<.01)continue;const P=palOf(REG[i].k);_c.copy(P.g[0]).lerp(P.g[1],n).lerp(P.g[2],ss(.55,.85,n2)*.7).lerp(P.g[3],ss(.5,.2,n2)*.5);r+=_c.r*wi;g+=_c.g*wi;b+=_c.b*wi}
 _c.setRGB(r,g,b);const dr=distRoad(x,y);if(dr<90){const P=palOf(regionAt(x,y));_c.lerp(P.path,(1-ss(26,86,dr))*.9)}
 for(const v of VIL){const d=Math.hypot(x-v.x,(y-v.y)*1.2);if(d<340){_c.lerp(palOf(v.k).path,(1-ss(190,340,d))*.85);break}}
 if(h<1){_c.lerp(_c2.set('#2a4a40'),ss(1,-14,h)*.9)}
 const sl=1-ny;if(sl>.18||h>260){const rock=_c2.set(h>520?'#e8eef6':'#8a8478');const t=Math.max(ss(.2,.5,sl),ss(280,620,h)*.8);_c.lerp(rock,t*.9)}
 const reg=regionAt(x,y);if(reg==='givre'){_c.lerp(_c2.set('#f4f8ff'),.35+.4*ss(100,300,h))}
 const v=.86+hh(Math.round(x*.8),Math.round(y*.8),3)*.28;out[0]=_c.r*v;out[1]=_c.g*v;out[2]=_c.b*v}
function buildTile(L,tx,ty){const S=TS[L],n=TR[L],x0=tx*S,y0=ty*S,st=S/n,m=n+3;const hs=new Float32Array(m*m);for(let j=0;j<m;j++)for(let i=0;i<m;i++)hs[j*m+i]=owH(x0+(i-1)*st,y0+(j-1)*st);
 const nv=(n+1)*(n+1),sk=4*(n+1),pos=new Float32Array((nv+sk)*3),col=new Float32Array((nv+sk)*3),nor=new Float32Array((nv+sk)*3),uv=new Float32Array((nv+sk)*2),idx=new Uint16Array(n*n*6+4*n*6);const cc=[0,0,0];const off=TOFF[L];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const k=j*(n+1)+i,x=x0+i*st,y=y0+j*st,hc=hs[(j+1)*m+i+1],dx=(hs[(j+1)*m+i+2]-hs[(j+1)*m+i])/(2*st),dz=(hs[(j+2)*m+i+1]-hs[j*m+i+1])/(2*st),il=1/Math.hypot(dx,1,dz);pos[k*3]=x;pos[k*3+1]=hc+off;pos[k*3+2]=y;nor[k*3]=-dx*il;nor[k*3+1]=il;nor[k*3+2]=-dz*il;terrainColor(x,y,hc,-dx*il,il,-dz*il,cc);col[k*3]=cc[0];col[k*3+1]=cc[1];col[k*3+2]=cc[2];uv[k*2]=x/70;uv[k*2+1]=y/70}
 let t=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx[t++]=a;idx[t++]=c;idx[t++]=b;idx[t++]=b;idx[t++]=c;idx[t++]=d}
 /* jupes anti-fissures */
 let s=nv;const edges=[[0,1,0],[n,1,1],[0,0,2],[n,0,3]];const sd=SKD[L];const ring=[];
 for(let e=0;e<4;e++){const first=s;for(let q=0;q<=n;q++){let src;if(e===0)src=q*(n+1);else if(e===1)src=q*(n+1)+n;else if(e===2)src=q;else src=n*(n+1)+q;pos[s*3]=pos[src*3];pos[s*3+1]=pos[src*3+1]-sd;pos[s*3+2]=pos[src*3+2];nor[s*3]=nor[src*3];nor[s*3+1]=nor[src*3+1];nor[s*3+2]=nor[src*3+2];col[s*3]=col[src*3];col[s*3+1]=col[src*3+1];col[s*3+2]=col[src*3+2];uv[s*2]=uv[src*2];uv[s*2+1]=uv[src*2+1];s++}
  for(let q=0;q<n;q++){let a,b;if(e===0){a=q*(n+1);b=(q+1)*(n+1)}else if(e===1){a=q*(n+1)+n;b=(q+1)*(n+1)+n}else if(e===2){a=q;b=q+1}else{a=n*(n+1)+q;b=n*(n+1)+q+1}const sa=first+q,sb=first+q+1;idx[t++]=a;idx[t++]=sa;idx[t++]=b;idx[t++]=b;idx[t++]=sa;idx[t++]=sb}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx.subarray(0,t),1));g.computeBoundingSphere();
 const mesh=new THREE.Mesh(g,OW.tmat);mesh.receiveShadow=L===0;mesh.frustumCulled=true;OW.world.add(mesh);return mesh}
function tileKey(L,tx,ty){return L+':'+tx+','+ty}
function ensureTile(L,tx,ty){const k=tileKey(L,tx,ty);let t=TILE[k];if(!t){t={L,tx,ty,mesh:null,k,pop:null};TILE[k]=t}return t}
const QUEUE=[];
function wantTiles(px,py){const want=new Set();const c0x=Math.floor(px/TS[0]),c0y=Math.floor(py/TS[0]);const r0=QD.r0;
 for(let j=-r0;j<=r0;j++)for(let i=-r0;i<=r0;i++){const tx=c0x+i,ty=c0y+j;if(tx<0||ty<0||tx>=W/TS[0]||ty>=H/TS[0])continue;want.add(tileKey(0,tx,ty))}
 const c1x=Math.floor(px/TS[1]),c1y=Math.floor(py/TS[1]);for(let j=-QD.r1;j<=QD.r1;j++)for(let i=-QD.r1;i<=QD.r1;i++){const tx=c1x+i,ty=c1y+j;if(tx<0||ty<0||tx>=W/TS[1]||ty>=H/TS[1])continue;want.add(tileKey(1,tx,ty))}
 for(let ty=0;ty<Math.ceil(H/TS[2]);ty++)for(let tx=0;tx<Math.ceil(W/TS[2]);tx++)want.add(tileKey(2,tx,ty));return want}
let lastC=[-99,-99];
function streamTerrain(px,py,force){const cx=Math.floor(px/300),cy=Math.floor(py/300);if(!force&&cx===lastC[0]&&cy===lastC[1])return;lastC=[cx,cy];const want=wantTiles(px,py);
 for(const k of want){const t=TILE[k];if(!t){const [L,rest]=k.split(':'),[tx,ty]=rest.split(',').map(Number);const nt=ensureTile(+L,tx,ty);const S=TS[+L];nt.d=Math.hypot((tx+.5)*S-px,(ty+.5)*S-py)+(+L)*4000;QUEUE.push(nt)}}
 for(const k in TILE){if(!want.has(k)){const t=TILE[k];if(t.mesh){OW.world.remove(t.mesh);t.mesh.geometry.dispose()}if(t.pop)depopulate(t);delete TILE[k]}}
 QUEUE.sort((a,b)=>a.d-b.d)}
function updateVisibility(){for(const k in TILE){const t=TILE[k];if(!t.mesh||t.L===0)continue;const ch=t.L===1?[[0,0],[1,0],[0,1],[1,1]].map(o=>TILE[tileKey(0,t.tx*2+o[0],t.ty*2+o[1])]):[[0,0],[1,0],[0,1],[1,1]].map(o=>TILE[tileKey(1,t.tx*2+o[0],t.ty*2+o[1])]);const all=ch.every(c=>c&&c.mesh);t.mesh.visible=!all}}
let tcount=0;
function pumpTiles(budget){let n=0;while(QUEUE.length&&n<budget){const t=QUEUE.shift();if(TILE[t.k]!==t||t.mesh)continue;t.mesh=buildTile(t.L,t.tx,t.ty);n++;tcount++}if(n)updateVisibility()}

/* ---------------- Décor, ennemis, coffres par tuile ---------------- */
const pk=a=>a[Math.floor(Math.random()*a.length)];
const DENS={clairiere:.5,collines:.6,marais:.9,ruines:.5,givre:.7},EBASE={clairiere:1.7,collines:2.3,marais:2.9,ruines:3.3,givre:3.4};
const NODES={clairiere:['herbe','herbe','minerai','spore'],collines:['herbe','minerai','herbe'],marais:['herbe','essence','spore','seve'],ruines:['pierre','minerai','cristal'],givre:['pierre','cristal','minerai']};
const CPOOL={clairiere:['hp1','mp1','sw1','ar1','ta1','ta2'],collines:['hp2','mp2','sp2','ar2','ta3'],marais:['hp2','mp2','sp2','ar2','ta4','ta5','cl2'],ruines:['elix','sw3','ar3','ta4','bw3','ax3'],givre:['elix','fa_0','fa_1','fa_2','ta5','hp2']};
const gridRemove=o=>{const k=(o.x>>8)+','+(o.y>>8),a=G.grid.get(k);if(a){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}};
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_col=new THREE.Color();
function mat(x,y,z,ry,sx,sy,sz){_e.set(0,ry,0);_q.setFromEuler(_e);_v.set(x,y,z);_s.set(sx,sy,sz);return _m4.compose(_v,_q,_s)}
function nearLake(x,y,k=1.15){for(const l of LAKES)if(Math.hypot(x-l.x,y-l.y)<l.r*k)return true;return false}
function nearArena(x,y,m){for(const a of ARENAS)if(Math.hypot(x-a.x,y-a.y)<a.r+m)return true;return false}
function okSpot(x,y,h,roadM,vilM){if(distRoad(x,y)<roadM)return false;if(nearVillage(x,y,vilM))return false;if(nearArena(x,y,170))return false;if(Math.hypot(x-START[0],y-START[1])<190)return false;if(nearLake(x,y))return false;const sl=Math.abs(owH(x+14,y)-h)+Math.abs(owH(x,y+14)-h);return sl<30}
function populate(t){if(t.pop)return;const sx=SXS(),rng=mulberry(hashS(t.k)+991),x0=t.tx*600,y0=t.ty*600;const pop={slots:[],obs:[],ents:[],pk:[],chests:[]};t.pop=pop;
 const put=(pool,m,c,o)=>{const p=POOL[pool];if(!p)return;const i=p.add(m,c);if(i>=0)pop.slots.push([p,i]);if(o){G.decor.push(o);gridAdd(o);pop.obs.push(o)}};
 for(let i=0;i<34;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y),f=fb(x/650,y/650,77,3),p=ss(.44,.62,f)*DENS[k];if(rng()>p)continue;const h=owH(x,y);if(h<0||h>(k==='ruines'||k==='givre'?480:330)||!okSpot(x,y,h,64,470))continue;const v=rng()<.5?0:1,s=.8+rng()*.65;put('t:'+STYLE[k]+v,mat(x,h-2,y,rng()*TAU,s,s*(.9+rng()*.4),s),null,{k:'tree',x,y,r:10});}
 for(let i=0;i<5;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y);if(rng()>.55)continue;const h=owH(x,y);if(h<0||!okSpot(x,y,h,50,440))continue;const s=.9+rng()*.9,P=palOf(k);_col.copy(P.g[2]).lerp(_c2.set('#8a8478'),.7);put('r'+((rng()*3)|0),mat(x,h-3,y,rng()*TAU,s,s,s),_col.clone(),{k:'rock',x,y,r:15*s})}
 for(let i=0;i<3;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y);if((k!=='ruines'&&k!=='givre')||rng()>.35)continue;const h=owH(x,y);if(h<0||!okSpot(x,y,h,50,440))continue;put('s'+(rng()<.5?0:1),mat(x,h,y,rng()*TAU,1,1,1),null,{k:'stone',x,y,r:13})}
 for(let i=0;i<14;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y),f=fb(x/500,y/500,78,3);if(rng()>ss(.4,.55,f)*.85)continue;const h=owH(x,y);if(h<0||!okSpot(x,y,h,40,380))continue;const P=palOf(k);_col.copy(P.tree[(rng()*4)|0]);const s=.8+rng()*.8;put('b'+((rng()*3)|0),mat(x,h-1,y,rng()*TAU,s,s,s),_col.clone())}
 for(let i=0;i<26;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y);if(k==='ruines'||rng()>(k==='marais'?.2:.75))continue;const h=owH(x,y);if(h<0||h>240||distRoad(x,y)<36||nearVillage(x,y,330)||nearLake(x,y))continue;const cl=['#ff6a8a','#ffd84a','#ffffff','#c08aff','#6ab8ff'][(rng()*5)|0];_col.set(cl);const s=.8+rng();put('flower',mat(x,h+4,y,0,s,s,s),_col.clone())}
 /* ennemis */
 const slain=sx.slain&&sx.slain[t.k];if(!(slain&&Date.now()-slain<3e5)){const kc=regionAt(x0+300,y0+300),zz=ZONES[kc];let n=Math.floor(EBASE[kc]+rng()),tot=zz.spawn.reduce((a,b)=>a+b[1],0);
  for(let i=0;i<n;i++){const x=x0+60+rng()*480,y=y0+60+rng()*480,h=owH(x,y);if(h<0||nearVillage(x,y,680)||Math.hypot(x-START[0],y-START[1])<480||nearArena(x,y,220)||nearLake(x,y,1.0)||blocked(x,y,26))continue;
   const kk=regionAt(x,y),z2=ZONES[kk];let r=rng()*z2.spawn.reduce((a,b)=>a+b[1],0),tp=z2.spawn[0][0];for(const s of z2.spawn){r-=s[1];if(r<=0){tp=s[0];break}}const elite=rng()<.07&&z2.elite;const e=makeEnemy(elite?z2.elite[0]:tp,x,y,z2.tier,{elite:!!elite});e.tk=t.k;if(z2.mult>1){e.mhp=Math.round(e.mhp*z2.mult);e.hp=e.mhp}G.ents.push(e);pop.ents.push(e)}}
 /* ressources, coffres */
 {const kc=regionAt(x0+300,y0+300);for(let i=0;i<2;i++){const x=x0+60+rng()*480,y=y0+60+rng()*480,h=owH(x,y);if(h<0||nearVillage(x,y,400)||nearLake(x,y)||blocked(x,y,16))continue;const item=pk(NODES[kc]);const o={kind:'node',item,x,y,ph:rng()*6};G.pk.push(o);pop.pk.push(o)}
  if(rng()<.1){const x=x0+80+rng()*440,y=y0+80+rng()*440,h=owH(x,y);if(h>0&&!nearVillage(x,y,500)&&!nearLake(x,y)&&!blocked(x,y,20)){const id='ow'+t.tx+'_'+t.ty,z2=ZONES[kc];const c={id,x,y,item:pk(CPOOL[kc]),g:ri(30,80)*z2.tier,open:!!G.sv.chests[id]};G.chests.push(c);const m=makeChest(c.open);R3.scene.add(m);SY.chests.set(c,m);m.position.set(x,owH(x,y),y);pop.chests.push(c)}}}
 pop.flush=true}
function popGrass(t){if(t.gr)return;const rng=mulberry(hashS(t.k)+5555),x0=t.tx*600,y0=t.ty*600,sl=[];t.gr=sl;const P=POOL.grass,n=Math.round((R3.Q&&R3.Q.grass||6000)/70);
 for(let i=0;i<n;i++){const x=x0+rng()*600,y=y0+rng()*600,k=regionAt(x,y);if(k==='ruines'&&rng()<.55)continue;const h=owH(x,y);if(h<0||h>(k==='givre'?200:360)||distRoad(x,y)<44||nearVillage(x,y,300)||nearLake(x,y,1.05))continue;const pl=palOf(k);_col.copy(pl.g[(rng()*4)|0]).multiplyScalar(.95+rng()*.5);const s=.7+rng()*.9;const id=P.add(mat(x,h-.5,y,rng()*TAU,s,s*(.8+rng()*.7),s),_col.clone());if(id>=0)sl.push(id)}}
function depopGrass(t){if(!t.gr)return;for(const i of t.gr)POOL.grass.del(i);t.gr=null}
function depopulate(t){const p=t.pop;if(!p)return;for(const [pool,i] of p.slots)pool.del(i);for(const o of p.obs){gridRemove(o);const i=G.decor.indexOf(o);if(i>=0)G.decor.splice(i,1)}
 let alive=0;for(const e of p.ents){if(!e.dead)alive++;const i=G.ents.indexOf(e);if(i>=0&&!(e.boss))G.ents.splice(i,1)}if(p.ents.length&&!alive){const sx=SXS();sx.slain=sx.slain||{};sx.slain[t.k]=Date.now()}
 for(const o of p.pk){const i=G.pk.indexOf(o);if(i>=0)G.pk.splice(i,1)}for(const c of p.chests){const i=G.chests.indexOf(c);if(i>=0)G.chests.splice(i,1);const m=SY.chests.get(c);if(m){R3.scene.remove(m);SY.chests.delete(c)}}
 depopGrass(t);t.pop=null}
const SXS=()=>{const s=G.sv;if(!s.sx)s.sx={};return s.sx};
function streamDecor(px,py){const cx=Math.floor(px/600),cy=Math.floor(py/600);let built=0;
 for(const k in TILE){const t=TILE[k];if(t.L!==0||!t.mesh)continue;const d=Math.max(Math.abs(t.tx-cx),Math.abs(t.ty-cy));
  if(d<=QD.rd){if(!t.pop&&built<1){populate(t);built++}if(d<=QD.gr&&!t.gr&&t.pop&&built<2){popGrass(t);built++}if(d>QD.gr&&t.gr)depopGrass(t)}
  else if(d>QD.rd+1&&t.pop)depopulate(t)}
 for(const k in POOL)POOL[k].flush()}

/* ---------------- Entités persistantes du monde : villages, arènes, âmes, monstres cachés ---------------- */
const FEAT=[];let featsBuilt=false;
function groupAdd(g){OW.world.add(g);return g}
function freeGroup(g){if(!g)return;OW.world.remove(g);g.traverse(n=>{if(n.geometry&&!n.userData.shared)n.geometry.dispose()})}
function villageFeature(v){return{id:'v'+v.k,x:v.x,y:v.y,r:1100,on:false,
 load(){const z=ZONES[v.k],grp=groupAdd(new THREE.Group()),houses=[[-200,-110,0],[-30,-170,1],[190,-120,2],[-210,140,1],[210,150,0]].map(h=>({k:'house',v:h[2],x:v.x+h[0],y:v.y+h[1],hw:50}));
  const saved=G.decor;G.decor=houses;try{buildProps3D(Object.create(z,{village:{value:[v.x,v.y]},start:{value:[v.x,v.y+120]},arena:{value:null}}),grp)}catch(e){console.error(e)}G.decor=saved;houses.forEach(h=>{G.decor.push(h);gridAdd(h)});
  const npcs=(z.vnpc||[]).map(n=>({id:n[0],x:v.x+n[1],y:v.y+n[2],ph:rnd(6)}));npcs.forEach(n=>{G.npcs.push(n);const m=makeNPC(n.id);R3.scene.add(m);SY.npcs.set(n,m);m.position.set(n.x,hAt(n.x,n.y),n.y)});
  const sp={k:'fountain',x:v.x,y:v.y+40};G.spots.push(sp);this.o={grp,houses,npcs,sp}},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);o.houses.forEach(h=>{gridRemove(h);const i=G.decor.indexOf(h);if(i>=0)G.decor.splice(i,1)});o.npcs.forEach(n=>{const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1);const m=SY.npcs.get(n);if(m){R3.scene.remove(m);SY.npcs.delete(n)}});const i=G.spots.indexOf(o.sp);if(i>=0)G.spots.splice(i,1);this.o=null}}}
function arenaFeature(a){return{id:'a'+a.boss,x:a.x,y:a.y,r:1200,on:false,
 load(){const z=ZONES[a.k],grp=groupAdd(new THREE.Group());const sp={k:'altar',x:a.x,y:a.y+a.r*.55};G.spots.push(sp);try{buildProps3D(Object.create(z,{village:{value:null},start:{value:[a.x,a.y+200]},arena:{value:[a.x,a.y,a.r]},boss:{value:a.boss}}),grp)}catch(e){console.error(e)}
  const obs=[];for(let i=0;i<14;i++){const an=i/14*TAU;if(Math.abs(angDiff(an,Math.PI))<.5)continue;const x=a.x+Math.cos(an)*(a.r+80),y=a.y+Math.sin(an)*(a.r+80),h=owH(x,y),o={k:'rock',x,y,r:18};G.decor.push(o);gridAdd(o);obs.push(o);const p=POOL['r'+(i%3)],id=p.add(mat(x,h-3,y,an,1.7,1.7,1.7),new THREE.Color('#8c867a'));this.slots=this.slots||[];this.slots.push([p,id])}
  let b=null;if(!G.sv.bosses[a.boss]){b=makeEnemy(a.boss,a.x,a.y,ZONES[a.k].tier,{boss:true});G.ents.push(b);G.boss=b}this.o={grp,sp,obs,b}},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);const i=G.spots.indexOf(o.sp);if(i>=0)G.spots.splice(i,1);o.obs.forEach(x=>{gridRemove(x);const j=G.decor.indexOf(x);if(j>=0)G.decor.splice(j,1)});(this.slots||[]).forEach(([p,i])=>p.del(i));this.slots=[];if(o.b){const j=G.ents.indexOf(o.b);if(j>=0)G.ents.splice(j,1);if(G.boss===o.b){G.boss=null;try{hudBoss()}catch(e){}}}this.o=null}}}
/* sites : zones d'âmes (3 par région) et monstre caché (1 par région) */
function pickSites(){const out=[];for(const r of REG){const rng=mulberry(hashS(r.k)+31);const sites=[];let tries=0;while(sites.length<4&&tries++<400){const a=rng()*TAU,d=sites.length<3?900+rng()*1900:2800+rng()*900,x=r.x+Math.cos(a)*d,y=r.y+Math.sin(a)*d;if(x<900||y<900||x>W-900||y>H-900||regionAt(x,y)!==r.k)continue;const h=owH(x,y);if(h<2||h>520||nearVillage(x,y,1100)||nearArena(x,y,700)||nearLake(x,y,1.6)||distRoad(x,y)<200||sites.some(s=>Math.hypot(s.x-x,s.y-y)<1100))continue;sites.push({x,y,k:r.k,opt:sites.length===3})}sites.forEach(s=>out.push(s))}return out}
const SZCOL={clairiere:'#6ab8ff',collines:'#6ab8ff',marais:'#c07aff',ruines:'#ffb52e',givre:'#ffb52e'};
function soulFeature(s,idx){return{id:'sz'+idx,x:s.x,y:s.y,r:s.opt?1100:900,on:false,
 load(){const col=SZCOL[s.k],z=ZONES[s.k];const grp=groupAdd(new THREE.Group());const ents=[];
  if(!s.opt){const mm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});const ring=new THREE.Mesh(new THREE.RingGeometry(182,190,48),mm);ring.rotation.x=-Math.PI/2;ring.position.set(s.x,owH(s.x,s.y)+3,s.y);const pil=new THREE.Mesh(new THREE.CylinderGeometry(105,105,300,24,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));pil.position.set(s.x,owH(s.x,s.y)+150,s.y);const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(11,1),new THREE.MeshBasicMaterial({color:col}));orb.position.set(s.x,owH(s.x,s.y)+60,s.y);grp.add(ring,pil,orb);this.orb=orb;this.ring=ring;
   const types=z.spawn.map(q=>q[0]);const rng=mulberry(hashS(s.k+idx));const sx=SXS();for(let i=0;i<4;i++){const a=i/4*TAU+rng()*.8,d=60+rng()*80,e=makeEnemy(types[(rng()*types.length)|0],s.x+Math.cos(a)*d,s.y+Math.sin(a)*d,z.tier,{elite:true});e.soulz=true;e.mhp=Math.round(e.mhp*1.1);e.hp=e.mhp;G.ents.push(e);ents.push(e)}}
  else if(!SXS().opt||!SXS().opt[s.k]){const types=z.spawn.map(q=>q[0]),e=makeEnemy(types[types.length-1],s.x,s.y,z.tier,{elite:true});e.opt=true;e.rare=true;e.rk=s.k;e.mhp=Math.round(e.mhp*5);e.hp=e.mhp;e.atk*=1.35;e.r*=1.7;e.xp*=8;e.state='idle';G.ents.push(e);ents.push(e);OW.optPos=OW.optPos||{};OW.optPos[s.k]=[s.x,s.y]}
  this.o={grp,ents}},
 tick(tm){if(this.orb){this.orb.position.y=owH(s.x,s.y)+60+Math.sin(tm*2+s.x)*10;this.ring.rotation.z+=.01}},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);o.ents.forEach(e=>{const j=G.ents.indexOf(e);if(j>=0)G.ents.splice(j,1)});this.orb=null;this.o=null}}}
function buildFeatures(){FEAT.length=0;VIL.forEach(v=>FEAT.push(villageFeature(v)));CITY.forEach(c=>FEAT.push(cityFeature(c)));CITY.forEach(c=>FEAT.push(outerFeature(c)));REG.forEach((r,i)=>FEAT.push(regionFeature(r,i)));ARENAS.forEach(a=>FEAT.push(arenaFeature(a)));OW.sites=pickSites();OW.sites.forEach((s,i)=>FEAT.push(soulFeature(s,i)));featsBuilt=true}
function streamFeatures(px,py,tm){for(const f of FEAT){const d=Math.hypot(f.x-px,f.y-py);if(!f.on&&d<f.r){f.on=true;f.load()}else if(f.on&&d>f.r+500){f.on=false;f.unload()}if(f.on&&f.tick)f.tick(tm)}}
function unloadAllFeatures(){for(const f of FEAT){if(f.on){f.on=false;try{f.unload()}catch(e){}}}}
/* ---------------- Lacs et repères lointains ---------------- */
function buildStatic(){const wm=new THREE.MeshStandardMaterial({color:0x3aa6bc,transparent:true,opacity:.78,roughness:.15,metalness:.2});LAKES.forEach(l=>{const g=new THREE.CircleGeometry(l.r*1.3,40);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,wm);m.position.set(l.x,-5,l.y);OW.world.add(m)});
 /* île flottante et son château (visible de loin) */
 const parts=[],cx=0,cy=0;const rk=mulberry(7);parts.push({g:new THREE.ConeGeometry(430,560,9,1),m:M4(0,-270,0,Math.PI,0,0),c:'#6a5a4a',j:.35});parts.push({g:new THREE.CylinderGeometry(440,430,40,24),m:M4(0,12,0),c:'#6cae4a',j:.25});
 for(let i=0;i<5;i++)parts.push({g:new THREE.ConeGeometry(70+rk()*60,230+rk()*120,6),m:M4((rk()-.5)*700,-420-rk()*150,(rk()-.5)*500,Math.PI),c:'#5a4c3e',j:.3});
 for(let i=0;i<26;i++){const a=rk()*TAU,d=140+rk()*260;parts.push({g:blobG(22+rk()*14,i,0,.3),m:M4(Math.cos(a)*d,48,Math.sin(a)*d,0,0,0,1,1.5,1),c:['#4f9a3a','#6cb04a','#86bc4a'][i%3],j:.25})}
 const st='#d8d0c0',rf='#4a6aa8';const tw=(x,z,h,r)=>{parts.push({g:new THREE.CylinderGeometry(r,r*1.1,h,10),m:M4(x,32+h/2,z),c:st,j:.15});parts.push({g:new THREE.ConeGeometry(r*1.5,r*3,10),m:M4(x,32+h+r*1.5,z),c:rf,j:.15})};
 parts.push({g:new THREE.BoxGeometry(150,170,120),m:M4(0,32+85,0),c:st,j:.15});parts.push({g:new THREE.ConeGeometry(110,100,4),m:M4(0,32+170+50,0,0,Math.PI/4,0),c:rf,j:.15});tw(-110,-80,230,22);tw(110,-80,250,24);tw(-110,80,210,20);tw(110,80,230,22);tw(0,-110,320,26);
 parts.push({g:new THREE.BoxGeometry(330,60,22),m:M4(0,32+30,150),c:st,j:.15});parts.push({g:new THREE.BoxGeometry(330,60,22),m:M4(0,32+30,-150),c:st,j:.15});parts.push({g:new THREE.BoxGeometry(22,60,300),m:M4(165,32+30,0),c:st,j:.15});parts.push({g:new THREE.BoxGeometry(22,60,300),m:M4(-165,32+30,0),c:st,j:.15});
 const geo=gmerge(parts),mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));mesh.position.set(7300,1050,1400);mesh.userData.float=true;mesh.frustumCulled=false;OW.world.add(mesh);OW.island=mesh;
 /* château en ruine sur les hauteurs, repère visible de loin */
 const rp=[],rs='#a8a090';rp.push({g:new THREE.BoxGeometry(260,26,200),m:M4(0,13,0),c:'#8a8478',j:.3});for(const [x,z] of [[-120,-90],[120,-90],[-120,90],[120,90]]){rp.push({g:new THREE.CylinderGeometry(34,40,210,9),m:M4(x,115,z),c:rs,j:.25});rp.push({g:new THREE.CylinderGeometry(42,36,18,9),m:M4(x,222,z),c:'#8a8478',j:.2})}
 rp.push({g:new THREE.BoxGeometry(240,150,26),m:M4(0,100,-100),c:rs,j:.25});rp.push({g:new THREE.BoxGeometry(26,110,170),m:M4(-125,80,0),c:rs,j:.3});rp.push({g:new THREE.BoxGeometry(70,240,70),m:M4(0,140,-20),c:rs,j:.25});
 const rm=new THREE.Mesh(gmerge(rp),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));rm.position.set(7800,owH(7800,5300)-4,5300);rm.scale.setScalar(1.7);OW.world.add(rm)}
/* ---------------- CITÉS ROYALES FORTIFIÉES : remparts, portes, douves, ponts, palais ---------------- */
const CITYCOL={clairiere:'#3a7ad8',collines:'#e0b040',marais:'#3fb860',ruines:'#c8402a',givre:'#7ab8ff'};
const CITY=OW.CITY=VIL.map(v=>({k:v.k,n:v.n,x:v.x,y:v.y+40,r:600,col:CITYCOL[v.k]||'#c0392b',gates:[0,Math.PI/2,Math.PI,Math.PI*1.5]}));
OW.inCity=(x,y,m)=>CITY.find(c=>Math.hypot(x-c.x,y-c.y)<c.r+(m||0));
const CSTY={
 clairiere:{st:'#b9b2a2',st2:'#d4cdbd',dk:'#8a8274',hw:['#e8dcc4','#d8c8a8','#e6cfae','#cfd8d0','#e0c8b8'],hr:['#b5482e','#a6522e','#8a4030','#6a7a9a','#a0602c'],tr:['#4f9a3a','#5fb04a','#86bc4a'],pw:'#ece3d2'},
 collines:{st:'#cdbb8a',st2:'#e6d8a8',dk:'#a08a58',hw:['#f2e4b4','#ead69c','#e8d2a6','#f4e8c4','#e2cc90'],hr:['#d8a838','#c89828','#e0b848','#b88a20','#d09a30'],tr:['#9ab040','#b0c050','#7aa030'],pw:'#f2e6c0',mill:1},
 marais:{st:'#7e8c6c',st2:'#93a27e',dk:'#586848',hw:['#9a8a64','#8a7a54','#a89870','#7a6a48','#9c8c68'],hr:['#4a7a3a','#3a6a30','#5a8a40','#3f7440','#4c8248'],tr:['#2f7a48','#3a8a50','#4a9a5a'],pw:'#b8aa80',stilts:1},
 ruines:{st:'#5e4c4a',st2:'#74605c',dk:'#3a2c2c',hw:['#6a5048','#5a4440','#7a5a50','#664a44','#58403c'],hr:['#2a2224','#3a2a2c','#4a2a28','#30242a','#402a2a'],tr:['#5a5a3a','#4a4a30','#6a6a40'],pw:'#8a6a60',spikes:1},
 givre:{st:'#cfd8e4',st2:'#e8f0fa',dk:'#9aa8bc',hw:['#d8e0ea','#c8d4e2','#e6ecf4','#cfdae8','#dde6f0'],hr:['#f4f8ff','#e0ecff','#cfe0f6','#eef4ff','#d8e8fa'],tr:['#2f6a58','#3a7a68','#4a8a78'],pw:'#eef4fc',snow:1}};
function cityFeature(c){return{id:'city'+c.k,x:c.x,y:c.y,r:1700,on:false,
 load(){const grp=groupAdd(new THREE.Group()),h0=owH(c.x,c.y),R=c.r,rng=mulberry(hashS(c.k+'cite'));const P=[],obs=[];
  const UB=new THREE.BoxGeometry(1,1,1),UC=new THREE.CylinderGeometry(1,1,1,12),UK=new THREE.ConeGeometry(1,1,12),UP=new THREE.ConeGeometry(1,1,4),US=new THREE.SphereGeometry(1,8,6);
  const bx=(x,y,z,sx,sy,sz,ry,col,j)=>P.push({g:UB,m:M4(x,h0+y+sy/2,z,0,ry||0,0,sx,sy,sz),c:col,j:j===undefined?.1:j});
  const cy=(x,y,z,r,h,col)=>P.push({g:UC,m:M4(x,h0+y+h/2,z,0,0,0,r,h,r),c:col,j:.1});
  const cn=(x,y,z,r,h,col)=>P.push({g:UK,m:M4(x,h0+y+h/2,z,0,0,0,r,h,r),c:col,j:.1});
  const pyr=(x,y,z,sx,h,sz,ry,col)=>P.push({g:UP,m:M4(x,h0+y+h/2,z,0,(ry||0)+Math.PI/4,0,sx*.7071,h,sz*.7071),c:col,j:.1});
  const sp=(x,y,z,r,col,sy)=>P.push({g:US,m:M4(x,h0+y,z,0,0,0,r,r*(sy||1),r),c:col,j:.2});
  const ob=(x,y,r)=>{const o={k:'wallx',x,y,r};G.decor.push(o);gridAdd(o);obs.push(o)};
  const STY=CSTY[c.k]||CSTY.clairiere,ST=STY.st,ST2=STY.st2,DK=STY.dk,FC=c.col,RF=STY.hr[0],HW=STY.hw,HR=STY.hr;
  const gateNear=a=>c.gates.some(g=>Math.abs(angDiff(a,g))<.135);
  /* remparts */
  const N=64;for(let i=0;i<N;i++){const a=i/N*TAU+.0;if(gateNear(a))continue;const x=c.x+Math.cos(a)*R,z=c.y+Math.sin(a)*R,ry=-(a+Math.PI/2);
   P.push({g:UB,m:M4(x,h0+42,z,0,ry,0,62,84,26),c:ST,j:.1});
   for(let k=-1;k<=1;k+=1){const lx=-Math.sin(a)*k*20,lz=Math.cos(a)*k*20;P.push({g:UB,m:M4(x+lx,h0+93,z+lz,0,ry,0,11,18,30),c:ST2,j:.08})}
   P.push({g:UB,m:M4(x,h0+80,z,0,ry,0,62,6,36),c:DK,j:.05});if(i%4===1){const ox=Math.cos(a)*(14),oz=Math.sin(a)*(14);P.push({g:UB,m:M4(x+ox,h0+58,z+oz,0,ry,0,19,50,1.6),c:FC,j:0});P.push({g:UB,m:M4(x+ox*1.15,h0+58,z+oz*1.15,0,ry,0,23,56,1),c:'#e8c050',j:0})}}
  for(let a=0;a<TAU;a+=.0667){if(gateNear(a))continue;ob(c.x+Math.cos(a)*R,c.y+Math.sin(a)*R,26)}
  /* tours */
  const tw=(a,r,hh,col)=>{const x=c.x+Math.cos(a)*R,z=c.y+Math.sin(a)*R;cy(x,0,z,r,hh,ST);cy(x,hh,z,r*1.15,10,DK);cn(x,hh+10,z,r*1.3,r*1.9,col||RF);if(STY.spikes){for(let q=0;q<6;q++)cn(x+Math.cos(q)*r*.9,hh,z+Math.sin(q)*r*.9,4,22,'#2a1a1a')}if(STY.snow)cn(x,hh+10+r*1.5,z,r*.6,r*.5,'#ffffff');{const ty=hh+10+r*1.9;sp(x,ty,z,r*.09+1.6,'#e8c050');cy(x,ty,z,.9,30,'#caa24a');bx(x+Math.cos(a)*0+9,ty+21,z,18,10,1.2,a,col||RF,0);bx(x,hh-26,z+Math.sin(a)*r*1.02,r*.5,52,1.4,0,col||FC,0);P.push({g:UB,m:M4(x+Math.cos(a)*(r+1.4),h0+hh*.55,z+Math.sin(a)*(r+1.4),0,-a,0,2,hh*.5,r*.55),c:'#f0c850',j:0})}P.push({g:UB,m:M4(x,h0+hh*.62,z+r*.9,0,0,0,7,16,3),c:'#2a2a38',j:0});ob(x,z,r+6)};
  for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;if(gateNear(a)||gateNear(a+.12)||gateNear(a-.12))continue;tw(a,30,125,FC)}
  /* portes : deux tours + linteau + herse + bannières + pont */
  c.gates.forEach(g=>{for(const s of[-1,1]){const a=g+s*.125;tw(a,40,170,FC)}
   const gx=c.x+Math.cos(g)*R,gz=c.y+Math.sin(g)*R,ry=-(g+Math.PI/2);
   P.push({g:UB,m:M4(gx,h0+135,gz,0,ry,0,120,38,34),c:ST,j:.08});P.push({g:UB,m:M4(gx,h0+160,gz,0,ry,0,126,10,40),c:DK,j:.05});
   for(let k=-1;k<=1;k+=2){P.push({g:UB,m:M4(gx+Math.cos(g)*20+(-Math.sin(g))*k*36,h0+112,gz+Math.sin(g)*20+Math.cos(g)*k*36,0,ry,0,16,46,3),c:FC,j:0})}
   /* pont de bois sur les douves */
   const br=R+92,bx0=c.x+Math.cos(g)*br,bz0=c.y+Math.sin(g)*br,rb=-g;
   P.push({g:UB,m:M4(bx0,h0+4,bz0,0,rb,0,150,8,92),c:'#8a5e34',j:.12});
   for(const s of[-1,1]){const ox=-Math.sin(g)*s*46,oz=Math.cos(g)*s*46;P.push({g:UB,m:M4(bx0+ox,h0+22,bz0+oz,0,rb,0,150,6,5),c:'#6a4624',j:.08});for(let q=-2;q<=2;q++)P.push({g:UB,m:M4(bx0+ox+Math.cos(g)*q*32,h0+14,bz0+oz+Math.sin(g)*q*32,0,0,0,6,26,6),c:'#6a4624',j:.08})}
   /* route pavée vers le centre */
   const mx=c.x+Math.cos(g)*R*.5,mz=c.y+Math.sin(g)*R*.5;P.push({g:UB,m:M4(mx,h0+.5,mz,0,-g,0,R,1.4,76),c:'#cdbf98',j:.07})});
  /* place centrale */
  P.push({g:UC,m:M4(c.x,h0+.6,c.y,0,0,0,215,1.4,215),c:'#d6c9a6',j:.06});P.push({g:UC,m:M4(c.x,h0+1.2,c.y,0,0,0,120,1,120),c:'#c9ba94',j:.05});
  /* palais royal : salle du trône accessible par une porte (sans plafond pour garder la caméra libre) */
  const px=c.x,pz=c.y-345,WC=STY.pw;
  bx(px,0,pz,330,10,200,0,ST2,.04);bx(px,10,pz+112,130,5,28,0,ST2,.04);bx(px,15,pz+124,110,5,22,0,ST2,.04);
  bx(px,10,pz-52,220,100,10,0,WC,.04);bx(px-105,10,pz,10,100,104,0,WC,.04);bx(px+105,10,pz,10,100,104,0,WC,.04);
  bx(px-63,10,pz+52,94,100,10,0,WC,.04);bx(px+63,10,pz+52,94,100,10,0,WC,.04);bx(px,78,pz+52,40,32,10,0,WC,.04);
  P.push({g:UP,m:M4(px,h0+110+30,pz,0,Math.PI/4,0,236*.7071,60,124*.7071),c:FC,j:.1});
  bx(px,10,pz,200,2,94,0,'#8a7a64',0);bx(px,12,pz+2,34,1,100,0,'#a02030',0);
  bx(px,12,pz-38,28,18,22,0,'#c8a030',0);bx(px,30,pz-46,28,44,6,0,'#c8a030',0);bx(px,36,pz-42,12,16,2,0,FC,0);
  for(const sx of[-70,70])for(const sz of[-30,6,38])cy(px+sx,12,pz+sz,6,88,'#e8e0d0');
  for(const sx of[-92,92])for(const sz of[-30,20])bx(px+sx,60,pz+sz,3,26,10,0,FC,0);
  bx(px,18,pz-95,80,190,64,0,STY.pw,.05);cn(px,208,pz-95,50,92,'#f0c040');
  for(const sx of[-140,140])for(const sz of[-62,62]){cy(px+sx,10,pz+sz,27,165,ST2);cy(px+sx,175,pz+sz,31,10,DK);cn(px+sx,185,pz+sz,36,84,FC);}
  for(const wx of[-80,-45,45,80]){bx(px+wx,60,pz+56,12,18,3,0,'#f6dc78',.02);bx(px+wx,95,pz+56,12,18,3,0,'#f6dc78',.02)}
  for(const bxx of[-30,30])bx(px+bxx,70,pz+57,10,34,2,0,FC,0);
  for(let x=-105;x<=105;x+=20){ob(px+x,pz-52,11);if(Math.abs(x)>=34)ob(px+x,pz+52,11)}for(let z=-45;z<=45;z+=20){ob(px-105,pz+z,11);ob(px+105,pz+z,11)}
  for(const sx of[-140,140])for(const sz of[-62,62])ob(px+sx,pz+sz,32);ob(px,pz-95,46);
  /* grands bâtiments : caserne, temple, guilde, forge, taverne */
  let bi=0;const big=(rx,rz,w,d,hh,wall,roof,tag)=>{const x=c.x+rx,z=c.y+rz;if(c.k!=='clairiere'){wall=HW[bi%HW.length];roof=HR[(bi+1)%HR.length]}bi++;if(STY.snow)P.push({g:UP,m:M4(x,h0+hh*1.55+hh*.12,z,0,Math.PI/4,0,(w+4)*.35,hh*.2,(d+4)*.35),c:'#ffffff',j:0});bx(x,0,z,w,hh,d,0,wall,.06);pyr(x,hh,z,w+14,hh*.55,d+14,0,roof);bx(x,0,z+d/2,26,hh*.55,4,0,'#3a2a1c',.02);ob(x-w*.28,z,Math.max(w,d)*.3);ob(x+w*.28,z,Math.max(w,d)*.3);return{x,z}};
  big(-340,300,150,84,64,'#c9b79a','#7a4a38');for(let i=0;i<4;i++){cy(c.x-410+i*34,0,c.y+395,6,32,'#8a5e34');sp(c.x-410+i*34,40,c.y+395,9,'#d8c070')}
  big(300,300,110,110,96,'#e6e0d2','#4a6aa8');cn(c.x+300,160,c.y+300,10,50,'#f0c040');
  big(380,-40,120,80,70,'#bda98a','#a0522d');big(-380,-80,100,76,60,'#9a8a78','#5a5048');bx(c.x-400,0,c.y-30,40,26,30,0,'#2a2a2a',.02);
  big(-210,-250,96,72,58,'#d8b888','#8a3a2a');
  /* maisons */

  let nh=0,tries=0;const placed=[];while(nh<16&&tries++<400){const a=rng()*TAU,d=250+rng()*260,rx=Math.cos(a)*d,rz=Math.sin(a)*d;
   if(Math.min(Math.abs(rx),Math.abs(rz))<105)continue;if(Math.hypot(rx,rz)<260)continue;if(rz<-220&&Math.abs(rx)<260)continue;
   if(placed.some(p=>Math.hypot(p[0]-rx,p[1]-rz)<115))continue;if([[-340,300],[300,300],[380,-40],[-380,-80],[-210,-250],[210,-120],[-210,140],[210,150],[-30,-170],[-200,-110]].some(p=>Math.hypot(p[0]-rx,p[1]-rz)<135))continue;
   placed.push([rx,rz]);nh++;const x=c.x+rx,z=c.y+rz,w=62+rng()*30,dd=54+rng()*20,hh=40+rng()*22,ry=Math.atan2(-rz,-rx)*0+ (rng()<.5?0:0);
   const lf=STY.stilts?16:0;if(lf){for(const ax of[-1,1])for(const az of[-1,1])cy(x+ax*w*.38,0,z+az*dd*.38,3,lf,'#5a4628')}bx(x,lf,z,w,hh,dd,ry,HW[nh%5],.08);pyr(x,hh+lf,z,w+10,hh*.62,dd+10,ry,HR[(nh*3)%5]);if(STY.snow)pyr(x,hh+lf+hh*.5,z,(w+10)*.45,hh*.14,(dd+10)*.45,ry,'#ffffff');bx(x,0,z+dd/2,14,26,3,0,'#3a2a1c',.02);bx(x+w*.25,hh*.45,z+dd/2,12,12,3,0,'#f6dc78',.02);bx(x-w*.3,hh+8,z,9,30,9,0,'#8a8274',.04);ob(x,z,Math.max(w,dd)*.55)}
  /* étals du marché avec auvents colorés */
  const AW=['#d84a3a','#3a7ad8','#e0b040','#4fbf6a','#b060d0','#f08a30'];
  for(let i=0;i<8;i++){const a=i/8*TAU+.2,x=c.x+Math.cos(a)*165,z=c.y+Math.sin(a)*165;if(Math.min(Math.abs(x-c.x),Math.abs(z-c.y))<60)continue;
   for(const s of[-1,1])for(const t of[-1,1])cy(x+s*22,0,z+t*14,2.2,40,'#6a4624');bx(x,32,z,54,5,36,a,AW[i%6],.06);bx(x,0,z,40,18,22,a,'#8a5e34',.1);sp(x-8,24,z,6,'#e8a030');sp(x+9,24,z+2,6,'#c04a3a');ob(x,z,26)}
  /* fontaine, arbres, fleurs, lampadaires */
  cy(c.x,0,c.y,48,10,ST2);cy(c.x,10,c.y,30,6,'#5aaed8');cy(c.x,10,c.y,6,40,ST2);sp(c.x,52,c.y,10,'#8ad0f0');
  for(let i=0;i<22;i++){const a=rng()*TAU,d=140+rng()*430,x=c.x+Math.cos(a)*d,z=c.y+Math.sin(a)*d,rx=x-c.x,rz=z-c.y;if(Math.min(Math.abs(rx),Math.abs(rz))<100||placed.some(p=>Math.hypot(p[0]-rx,p[1]-rz)<95)||(rz<-190&&Math.abs(rx)<270)||Math.hypot(rx,rz)>540)continue;
   cy(x,0,z,5,34,'#6a4a2c');sp(x,52,z,24,STY.tr[i%3],1.1);sp(x+9,64,z-4,16,'#6cb84a');ob(x,z,12)}
  if(STY.mill){const mx=c.x+330,mz=c.y-250;cy(mx,0,mz,24,95,'#f0e8d0');cn(mx,95,mz,30,38,'#a05a2a');for(let q=0;q<4;q++){const a=q*Math.PI/2+.4;P.push({g:UB,m:M4(mx-Math.sin(a)*34,h0+84+Math.cos(a)*34,mz+28,0,0,a,9,64,2),c:'#f6efe0',j:.05})}ob(mx,mz,30)}
  const FL=['#ff6a8a','#ffd84a','#ffffff','#b080ff','#ff9a3a'];for(let i=0;i<46;i++){const a=rng()*TAU,d=70+rng()*200,x=c.x+Math.cos(a)*d,z=c.y+Math.sin(a)*d;if(Math.hypot(x-c.x,z-c.y)<62)continue;sp(x,5,z,3.4,FL[i%5],1)}
  for(let i=0;i<16;i++){const a=i/16*TAU,d=225,x=c.x+Math.cos(a)*d,z=c.y+Math.sin(a)*d;cy(x,0,z,2,46,'#3a3a44');sp(x,52,z,5,'#ffe27a')}
  /* bannières géantes sur les remparts */
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU+.2;if(gateNear(a))continue;const x=c.x+Math.cos(a)*(R-14),z=c.y+Math.sin(a)*(R-14);bx(x,50,z,4,50,18,-(a+Math.PI/2)+Math.PI/2,FC,0)}
  const geo=gmerge(P);const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;grp.add(mesh);
  /* douves */
  const mg=new THREE.RingGeometry(R+52,R+132,72);mg.rotateX(-Math.PI/2);const mm=new THREE.Mesh(mg,new THREE.MeshStandardMaterial({color:0x3f9ccf,roughness:.15,metalness:.25,transparent:true,opacity:.88}));mm.position.set(c.x,h0+1.6,c.y);grp.add(mm);
  const hg=new THREE.RingGeometry(R+30,R+52,72);hg.rotateX(-Math.PI/2);const hm=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({color:0x8a7a5a,roughness:1}));hm.position.set(c.x,h0+1.0,c.y);grp.add(hm);
  this.o={grp,obs};this.said=false},
 tick(tm){},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);o.obs.forEach(x=>{gridRemove(x);const j=G.decor.indexOf(x);if(j>=0)G.decor.splice(j,1)});this.o=null}}}

/* ---------------- Décors de légende autour des cités : pont, moulin, marché, cristal, arbre-monde, îles flottantes, cascade ---------------- */
function outerFeature(c){return{id:'out'+c.k,x:c.x,y:c.y,r:2300,on:false,
 load(){const grp=groupAdd(new THREE.Group()),rng=mulberry(hashS(c.k+'legende')),P=[];const ani={blades:null,isl:[],cry:[],fall:null};
  const UB=new THREE.BoxGeometry(1,1,1),UC=new THREE.CylinderGeometry(1,1,1,12),UK=new THREE.ConeGeometry(1,1,12),UP=new THREE.ConeGeometry(1,1,4),US=new THREE.SphereGeometry(1,9,7);
  const at=(a,d)=>{const x=c.x+Math.cos(a)*d,z=c.y+Math.sin(a)*d;return{x,z,h:owH(x,z)}};
  const bx=(x,y,z,sx,sy,sz,ry,col,j)=>P.push({g:UB,m:M4(x,y+sy/2,z,0,ry||0,0,sx,sy,sz),c:col,j:j===undefined?.1:j});
  const cy=(x,y,z,r,h,col,r2)=>P.push({g:UC,m:M4(x,y+h/2,z,0,0,0,r,h,r),c:col,j:.1});
  const cn=(x,y,z,r,h,col)=>P.push({g:UK,m:M4(x,y+h/2,z,0,0,0,r,h,r),c:col,j:.1});
  const pyr=(x,y,z,sx,h,sz,ry,col)=>P.push({g:UP,m:M4(x,y+h/2,z,0,(ry||0)+Math.PI/4,0,sx*.7071,h,sz*.7071),c:col,j:.1});
  const sp=(x,y,z,r,col,sy)=>P.push({g:US,m:M4(x,y,z,0,0,0,r,r*(sy||1),r),c:col,j:.2});
  const gl=[];/* éléments lumineux */
  const emi=(g,col,x,y,z,sx,sy,sz,op)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op||.85,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);grp.add(m);return m};
  const obs=[];const ob=(x,y,r)=>{const o={k:'wallx',x,y,r};G.decor.push(o);gridAdd(o);obs.push(o)};
  /* 1. ruisseau + pont de pierre voûté sur la route Est */
  {const a=0.0,d=1010,p=at(a,d),h=p.h;
   const wm=new THREE.Mesh(new THREE.PlaneGeometry(520,70),new THREE.MeshStandardMaterial({color:0x3f9ccf,roughness:.12,metalness:.3,transparent:true,opacity:.86}));wm.rotation.x=-Math.PI/2;wm.position.set(p.x,h-2,p.z);grp.add(wm);ani.stream=wm;
   bx(p.x,h-14,p.z,520,12,86,0,'#6a5a3a',.1);
   for(let i=-5;i<=5;i++){const t=i/5,y=Math.sqrt(1-t*t)*20;bx(p.x+i*10,h-6+y*.8,p.z,10,8+y*.6,40,0,'#a8a498',.12)}
   bx(p.x,h+17,p.z-18,120,4,3,0,'#8a8478',.1);bx(p.x,h+17,p.z+18,120,4,3,0,'#8a8478',.1);
   for(const s of[-1,1]){cy(p.x-62,h-4,p.z+s*18,3,26,'#8a8478');cy(p.x+62,h-4,p.z+s*18,3,26,'#8a8478');sp(p.x-62,h+23,p.z+s*18,3.6,'#e8c050');sp(p.x+62,h+23,p.z+s*18,3.6,'#e8c050')}}
  /* 2. moulin à vent */
  {const p=at(-0.55,980),h=p.h,x=p.x,z=p.z;
   P.push({g:UC,m:M4(x,h+55,z,0,0,0,32,110,32),c:'#e4dccb',j:.1});P.push({g:UK,m:M4(x,h+135,z,0,0,0,40,52,40),c:'#a84a32',j:.1});
   bx(x,h,z,80,14,80,0,'#7a6a58');bx(x+0,h+30,z+33,16,26,3,0,'#5a3a20');
   const bg=new THREE.Group();bg.position.set(x,h+104,z+36);for(let i=0;i<4;i++){const arm=new THREE.Mesh(new THREE.BoxGeometry(8,150,3),new THREE.MeshStandardMaterial({color:0x8a5a30}));arm.position.y=0;const pv=new THREE.Group();pv.rotation.z=i*Math.PI/2;arm.position.y=75;pv.add(arm);const cl=new THREE.Mesh(new THREE.BoxGeometry(30,110,1.5),new THREE.MeshStandardMaterial({color:0xf4eedd,side:THREE.DoubleSide}));cl.position.set(17,85,0);pv.add(cl);bg.add(pv)}grp.add(bg);ani.blades=bg;ob(x,z,40)}
  /* 3. marché sous tentes devant la porte Sud */
  {const base=at(Math.PI/2,880);const cols=['#d8442a','#e8b030','#3a7ad8','#3fb860','#b050c8','#f0f0e0'];
   for(let i=0;i<7;i++){const s=i<4?-1:1,k=i<4?i:i-4,x=base.x+s*(70+k*10)+(i%2?60:-60)*(i>3?1:0)+(k-1.5)*0,z=base.z+ (k-1.5)*70+(s>0?20:0),X=base.x+(s*(120+((k*37)%30))),h=owH(X,z);
    for(const q of[[-14,-14],[14,-14],[-14,14],[14,14]])cy(X+q[0],h,z+q[1],1.3,26,'#6a4a2a');
    pyr(X,h+26,z,36,22,36,0,cols[(i+k)%cols.length]);bx(X,h+8,z,24,6,16,0,'#8a6a44');sp(X-6,h+16,z,3.4,'#e8b030');sp(X+6,h+16,z,3,'#d8442a');ob(X,z,22)}
   for(let i=0;i<2;i++){const X=base.x+(i?1:-1)*45,h=owH(X,base.z+150);cy(X,h,base.z+150,1.6,70,'#caa24a');bx(X+9,h+54,base.z+150,18,12,1.2,0,c.col,0)}}
  /* 4. fontaine de cristal lumineux */
  {const p=at(0.85,930),h=p.h;cy(p.x,h,p.z,56,10,'#bdb8aa');cy(p.x,h+10,p.z,46,3,'#4aa6d8');cy(p.x,h+10,p.z,14,18,'#bdb8aa');
   for(let i=0;i<5;i++){const a=i/5*TAU,r=i?18:0;P.push({g:UK,m:M4(p.x+Math.cos(a)*r,h+30+(i?18:34),p.z+Math.sin(a)*r,i?Math.sin(a)*.25:0,0,i?-Math.cos(a)*.25:0,i?7:11,i?42:72,i?7:11),c:'#7fd8ff',j:.05})}
   const g1=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x66ccff,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));g1.scale.set(18,40,18);g1.position.set(p.x,h+78,p.z);grp.add(g1);ani.cry.push(g1);
   const hl=emi(new THREE.SphereGeometry(1,10,8),0x66ccff,p.x,h+78,p.z,60,60,60,.16);ani.cry.push(hl);ob(p.x,p.z,50)}
  /* 5. arbre-monde (royaume de départ) */
  if(c.k==='clairiere'){const p=at(-1.15,1250),h=p.h;cy(p.x,h,p.z,46,420,'#6a4a2c');
   for(let i=0;i<6;i++){const a=i/6*TAU;P.push({g:UC,m:M4(p.x+Math.cos(a)*60,h+10,p.z+Math.sin(a)*60,0,0,Math.cos(a)*.0,24,40,24),c:'#5a3c22',j:.1});P.push({g:UB,m:M4(p.x+Math.cos(a)*120,h+415,p.z+Math.sin(a)*120,0,-a,.18*Math.sin(a),150,14,16),c:'#5a3c22',j:.1})}
   for(let i=0;i<22;i++){const a=rng()*TAU,dd=40+rng()*190;sp(p.x+Math.cos(a)*dd,h+450+rng()*160,p.z+Math.sin(a)*dd,70+rng()*40,['#3a9a4a','#58b85a','#7acb6a'][i%3],.62)}
   const ag=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:0x7affc0,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false}));ag.scale.set(270,170,270);ag.position.set(p.x,h+540,p.z);grp.add(ag);ani.cry.push(ag);
   for(let i=0;i<5;i++){const a=i*1.3,dd=120+i*16;emi(new THREE.OctahedronGeometry(1,0),0x9affd8,p.x+Math.cos(a)*dd,h+330+i*38,p.z+Math.sin(a)*dd,5,9,5,.9)}
   ob(p.x,p.z,70)}
  /* 6. îles flottantes */
  if(c.k==='clairiere'||c.k==='collines'){const p=at(c.k==='collines'?-2.3:-1.55,1500),h=p.h;
   for(let i=0;i<3;i++){const ig=new THREE.Group(),ix=p.x+(i-1)*190,iz=p.z+Math.sin(i*2)*120,iy=h+360+i*70,rr=[1,.7,.5][i];
    const rk=new THREE.Mesh(new THREE.ConeGeometry(70*rr,110*rr,9),new THREE.MeshStandardMaterial({color:0x8a8478,roughness:1,flatShading:true}));rk.rotation.x=Math.PI;rk.position.y=-55*rr;ig.add(rk);
    const gr=new THREE.Mesh(new THREE.CylinderGeometry(72*rr,70*rr,10,12),new THREE.MeshStandardMaterial({color:0x58b04a,roughness:.9}));gr.position.y=2;ig.add(gr);
    const tr=new THREE.Mesh(new THREE.ConeGeometry(16*rr,50*rr,7),new THREE.MeshStandardMaterial({color:0x2f8a3c}));tr.position.set(12,32*rr,0);ig.add(tr);
    if(i===0){const cs=new THREE.Mesh(new THREE.BoxGeometry(30,30,30),new THREE.MeshStandardMaterial({color:0xe4dccb}));cs.position.set(-20,22,0);ig.add(cs);const rf=new THREE.Mesh(new THREE.ConeGeometry(26,24,4),new THREE.MeshStandardMaterial({color:0x4a6aa8}));rf.position.set(-20,49,0);rf.rotation.y=Math.PI/4;ig.add(rf)}
    ig.position.set(ix,iy,iz);grp.add(ig);ani.isl.push({g:ig,y:iy,ph:i*2.1})}}
  /* 7. falaise + cascade + bassin */
  if(c.k==='clairiere'||c.k==='marais'||c.k==='givre'){const p=at(Math.PI+.5,1150),h=p.h;
   bx(p.x,h-10,p.z,260,330,90,0,'#8a8478',.22);bx(p.x-40,h+300,p.z-2,150,40,80,0,'#6a9a4a',.2);bx(p.x+90,h+120,p.z+10,90,260,60,0,'#7a766c',.22);
   const wf=new THREE.Mesh(new THREE.PlaneGeometry(34,300),new THREE.MeshBasicMaterial({color:0xcfefff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));wf.position.set(p.x-40,h+150,p.z+44);grp.add(wf);ani.fall=wf;
   const pool=new THREE.Mesh(new THREE.CircleGeometry(80,24),new THREE.MeshStandardMaterial({color:0x3f9ccf,roughness:.1,metalness:.3,transparent:true,opacity:.88}));pool.rotation.x=-Math.PI/2;pool.position.set(p.x-40,h+1.5,p.z+100);grp.add(pool);
   const mist=emi(new THREE.SphereGeometry(1,10,8),0xffffff,p.x-40,h+14,p.z+60,50,22,40,.25);ani.cry.push(mist);ob(p.x,p.z,120)}
  /* 8. bannières le long des routes */
  for(const g of c.gates)for(let i=0;i<5;i++){const d=800+i*190,p=at(g,d),sd=(i%2?1:-1)*38,x=p.x-Math.sin(g)*sd,z=p.z+Math.cos(g)*sd,h=owH(x,z);cy(x,h,z,1.5,62,'#caa24a');bx(x+Math.cos(g)*0,h+36,z,1.2,22,13,0,c.col,0);sp(x,h+64,z,2.6,'#e8c050')}
  const geo=gmerge(P),mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;grp.add(mesh);
  this.o={grp,obs,ani}},
 tick(tm){const o=this.o;if(!o)return;const a=o.ani;if(a.blades)a.blades.rotation.z=tm*.6;a.isl.forEach(i=>{i.g.position.y=i.y+Math.sin(tm*.7+i.ph)*8;i.g.rotation.y=Math.sin(tm*.2+i.ph)*.2});a.cry.forEach((m,i)=>{const s=1+Math.sin(tm*1.6+i)*.04;m.material.opacity=Math.max(.05,m.material.opacity+Math.sin(tm*2+i)*.002)});if(a.fall){a.fall.scale.x=1+Math.sin(tm*9)*.06;a.fall.material.opacity=.55+Math.sin(tm*6)*.12}if(a.stream)a.stream.position.y+=Math.sin(tm*3)*.01},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);o.obs.forEach(x=>{gridRemove(x);const j=G.decor.indexOf(x);if(j>=0)G.decor.splice(j,1)});this.o=null}}}

/* ---------------- Variété des régions : décors propres + camps ennemis organisés ---------------- */
const CAMPT={clairiere:['bandit','goblin','bandit','goblin'],collines:['mercenary','orc','mercenary','goblin'],marais:['mbandit','hexer','mbandit','goblin'],ruines:['assassin','pyromancer','knight','hexer'],givre:['orc','hexer','mercenary','orc']};
const CHIEF={clairiere:'bandit',collines:'warlord',marais:'hexer',ruines:'knight',givre:'warlord'};
function regionFeature(r,idx){return{id:'reg'+r.k,x:r.x,y:r.y,r:2900,on:false,
 load(){const grp=groupAdd(new THREE.Group()),rng=mulberry(hashS(r.k+'deco')),P=[];
  const UB=new THREE.BoxGeometry(1,1,1),UC=new THREE.CylinderGeometry(1,1,1,9),UK=new THREE.ConeGeometry(1,1,7),US=new THREE.SphereGeometry(1,8,6);
  const put=(g,x,y,z,sx,sy,sz,col,ry,lean)=>P.push({g,m:M4(x,y+sy/2,z,lean||0,ry||0,0,sx,sy,sz),c:col,j:.18});
  const spots=[];const near=(x,z)=>{for(const v of VIL)if(Math.hypot(x-v.x,z-v.y)<900)return true;for(const c of CITY)if(Math.hypot(x-c.x,z-c.y)<1500)return true;return false};
  const N=r.k==='ruines'?46:r.k==='givre'?50:58;
  for(let i=0;i<N;i++){const a=rng()*TAU,d=250+Math.sqrt(rng())*2600,x=r.x+Math.cos(a)*d,z=r.y+Math.sin(a)*d;if(near(x,z))continue;const h=owH(x,z),k=rng();
   if(r.k==='clairiere'){if(k<.5){for(let q=0;q<7;q++){const fx=x+(rng()-.5)*70,fz=z+(rng()-.5)*70;put(US,fx,owH(fx,fz)+2,fz,4,4,4,['#ff6aa8','#ffd84a','#ffffff','#a86aff'][q%4])}}else if(k<.8){put(UC,x,h,z,20,26,20,'#d8b040');put(UK,x,h+26,z,23,16,23,'#b88a28')}else{for(let q=0;q<4;q++)put(UB,x+q*22,h,z,3,26,3,'#8a5a30');put(UB,x+33,h+14,z,70,4,3,'#8a5a30');put(UB,x+33,h+6,z,70,4,3,'#8a5a30')}}
   else if(r.k==='collines'){if(k<.5){for(let q=0;q<5;q++){const a2=q/5*TAU;put(UB,x+Math.cos(a2)*34,h,z+Math.sin(a2)*34,10,46+rng()*14,8,'#9a968c',a2)}put(UB,x,h+52,z,56,8,12,'#8a867c')}else if(k<.8){put(US,x,h+8,z,30,22,24,'#8a867c');put(US,x+18,h+4,z+10,18,14,16,'#9a968c')}else{put(UC,x,h,z,3,50,3,'#6a4a2a');put(UB,x+12,h+44,z,24,12,2,'#d8442a')}}
   else if(r.k==='marais'){if(k<.5){put(UC,x,h,z,6,34+rng()*20,6,'#d8d0b8');put(US,x,h+40,z,26,12,26,['#c0408a','#40a8c0','#a8c040'][i%3]);for(let q=0;q<4;q++)put(US,x+(rng()-.5)*30,h+43,z+(rng()-.5)*30,2.5,2.5,2.5,'#fff2a0')}else if(k<.8){put(UC,x,h,z,5,80+rng()*40,5,'#3a2f28',0,rng()*.2);put(UK,x+14,h+60,z,2,26,2,'#3a2f28')}else{P.push({g:new THREE.CylinderGeometry(1,1,.5,10),m:M4(x,h+1,z,0,0,0,30,1,30),c:'#2f8a58',j:.1})}}
   else if(r.k==='ruines'){if(k<.5){const hh=60+rng()*70;put(UC,x,h,z,10,hh,10,'#a8a090');put(UB,x,h+hh,z,26,8,26,'#8a8478')}else if(k<.8){put(UB,x-28,h,z,10,74,12,'#a8a090');put(UB,x+28,h,z,10,74,12,'#a8a090');put(UB,x,h+66,z,74,12,14,'#98908a')}else{put(UB,x,h,z,18,50,18,'#8a8478');put(US,x,h+58,z,11,13,11,'#a8a090')}}
   else{if(k<.55){for(let q=0;q<4;q++){const hh=36+rng()*50;put(UK,x+(rng()-.5)*40,h,z+(rng()-.5)*40,9,hh,9,['#9adfff','#c8f0ff','#7acfff'][q%3],0,(rng()-.5)*.3)}}else if(k<.85){put(US,x,h+8,z,26,18,22,'#f0f6ff')}else{put(UC,x,h,z,4,30,4,'#5a4a3a');put(UK,x,h+14,z,18,50,18,'#2f6a52');put(UK,x,h+46,z,12,30,12,'#3a7a60');put(UK,x,h+62,z,13,6,13,'#ffffff')}}}
  const mesh=new THREE.Mesh(gmerge(P),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true}));mesh.castShadow=false;mesh.frustumCulled=false;grp.add(mesh);
  /* camps ennemis organisés */
  const ents=[],camps=[],sv=G.sv;sv.camps=sv.camps||{};
  for(let ci=0;ci<2;ci++){const id=r.k+ci;if(sv.camps[id])continue;let cx=0,cz=0,ok=false;for(let t=0;t<30&&!ok;t++){const a=rng()*TAU,d=1300+rng()*1500;cx=r.x+Math.cos(a)*d;cz=r.y+Math.sin(a)*d;ok=!near(cx,cz)}if(!ok)continue;
   const h=owH(cx,cz),cp=[];const cb=(g,x,y,z,sx,sy,sz,col,ry)=>cp.push({g,m:M4(cx+x,h+y+sy/2,cz+z,0,ry||0,0,sx,sy,sz),c:col,j:.1});
   for(let q=0;q<10;q++){const a=q/10*TAU,px=Math.cos(a)*86,pz=Math.sin(a)*86;if(q===0)continue;cb(UB,px,0,pz,6,32+rng()*10,6,'#6a4a2a',a)}
   const TC=['#a83a2a','#8a6a3a','#5a4a6a'];for(let q=0;q<3;q++){const a=q*2.1+.5;cb(UK,Math.cos(a)*40,0,Math.sin(a)*40,24,30,24,TC[q],a)}
   cb(UC,0,0,0,8,4,8,'#3a3028');cb(UB,0,52,0,2,40,2,'#5a3a20');cb(UB,10,76,0,18,12,1.5,'#b02a2a');
   const cm=new THREE.Mesh(gmerge(cp),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));cm.frustumCulled=false;grp.add(cm);
   const fire=new THREE.Mesh(new THREE.SphereGeometry(7,8,6),new THREE.MeshBasicMaterial({color:0xff9a30,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));fire.position.set(cx,h+10,cz);grp.add(fire);
   const z=ZONES[r.k],tier=z.tier||1,types=CAMPT[r.k],mem=[];
   for(let q=0;q<5;q++){const a=q/5*TAU+rng(),e=makeEnemy(types[q%types.length],cx+Math.cos(a)*50,cz+Math.sin(a)*50,tier,{});e.camp=id;e.hx=cx;e.hy=cz;G.ents.push(e);ents.push(e);mem.push(e)}
   const ch=makeEnemy(CHIEF[r.k],cx,cz+20,tier,{elite:true});ch.camp=id;ch.chief=true;ch.hx=cx;ch.hy=cz;G.ents.push(ch);ents.push(ch);mem.push(ch);
   camps.push({id,x:cx,y:cz,h,fire,mem,done:false})}
  this.o={grp,ents,camps}},
 tick(tm){const o=this.o;if(!o)return;o.camps.forEach(c=>{c.fire.scale.setScalar(1+Math.sin(tm*9+c.x)*.18);if(!c.done&&c.mem.every(e=>e.dead)){c.done=true;G.sv.camps[c.id]=1;hudMsg('Camp ennemi vaincu ! Butin récupéré.',true);const g=60+(G.sv.lvl||1)*14;G.sv.gold+=g;try{hudGold()}catch(e){}ftxt(c.x,c.y,'+'+g+' 🪙','#ffd84a',20);try{if(typeof AWK!=='undefined'&&AWK.add)AWK.add(8)}catch(e){}}})},
 unload(){const o=this.o;if(!o)return;freeGroup(o.grp);o.ents.forEach(e=>{const j=G.ents.indexOf(e);if(j>=0)G.ents.splice(j,1)});this.o=null}}}

/* ---------------- Intégration moteur ---------------- */
const ZREG={};REG.forEach(r=>{ZREG[r.k]=Object.create(ZONES[r.k],{w:{value:W,writable:true},h:{value:H,writable:true},pts:{value:[],writable:true},village:{value:(()=>{const v=VIL.find(v=>v.k===r.k);return v?[v.x,v.y]:null})(),writable:true},arena:{value:null,writable:true},start:{value:START,writable:true}})});
const _hAt=hAt;hAt=function(x,y){return OW.on?owH(x,y):_hAt(x,y)};G.hAt=hAt;
const _dPath=distPath;distPath=function(x,y){return OW.on?distRoad(x,y):_dPath(x,y)};
const lowQ=()=>{try{return qualityLevel()}catch(e){return'moyen'}};
function applyQD(){const q=lowQ();QD=q==='bas'?{r0:2,r1:3,rd:2,gr:1}:q==='haut'?{r0:3,r1:5,rd:3,gr:2}:{r0:3,r1:4,rd:2,gr:1};if(R3.cam){R3.cam.far=13000;R3.cam.near=6;R3.cam.updateProjectionMatrix()}}
OW.yaw=-Math.PI/2;OW.pitch=.33;OW.dist=270;OW.drag=null;
function clearOW(){unloadAllFeatures();for(const k in TILE){const t=TILE[k];if(t.pop)try{depopulate(t)}catch(e){}if(t.gr)depopGrass(t)}for(const k in TILE)delete TILE[k];QUEUE.length=0;lastC=[-99,-99]}
function loadWorld(px,py){const s=G.sv;OW.on=true;const P=G.p;G.zk=regionAt(px,py);G.z=ZREG[G.zk];s.zone=G.zk;s.ow=1;
 clearOW();G.grid=new Map();G.obs=[];G.decor=[];G.npcs=[];G.chests=[];G.spots=[];G.water=[];G.haz=[];G.ents=[];G.proj=[];G.tele=[];G.aoes=[];G.pk=[];G.fx=[];G.txt=[];G.slash=[];G.bolts=[];G.resp=[];G.lock=null;G.boss=null;G.fents=[];G.portals=[];
 clearWorld();OW.world=R3.world;OW.tmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,map:detailTex()});applyQD();initPools();buildStatic();buildFeatures();
 s.px=px;s.py=py;P.x=px;P.y=py;resolve(P,10);G.cam.x=P.x;G.cam.y=P.y;G.wx={k:'clear',t:rnd(60,120),fl:0,bt:rnd(5,9),pend:[]};AU.mood=G.z.mood;if(AU.ctx)AU.weather(0,0);
 streamTerrain(P.x,P.y,true);pumpTiles(40);streamDecor(P.x,P.y);streamFeatures(P.x,P.y,0);spawnFams();buildZoneDyn_keep();hudZone();SY.camT.set(P.x,hAt(P.x,P.y),P.y);try{hudBoss()}catch(e){}OW.region=G.zk;OW.explT=0;const x=SXS();x.vis=x.vis||{};x.vis[G.zk]=1}
function buildZoneDyn_keep(){/* buildZoneDyn vide SY ; recrée les PNJ et coffres déjà chargés */SY.heroSig='';for(const n of G.npcs){if(!SY.npcs.has(n)){const m=makeNPC(n.id);R3.scene.add(m);SY.npcs.set(n,m);m.position.set(n.x,hAt(n.x,n.y),n.y)}}}
const _lzOW=loadZone;loadZone=function(key,px,py){if(window.OWOFF)return _lzOW(key,px,py);const s=G.sv;let x=px,y=py;
 if(!s.ow||x===undefined||y===undefined||!isFinite(x)||x>W||y>H||x<0||y<0){const v=VIL.find(v=>v.k===key)||VIL[0];if(s.ow&&G.owTo){x=G.owTo[0];y=G.owTo[1]}else{x=key==='clairiere'&&!s.ow?START[0]:v.x-40;y=key==='clairiere'&&!s.ow?START[1]:v.y+270}}
 G.owTo=null;loadWorld(clamp(x,60,W-60),clamp(y,60,H-60))};
OW.teleport=function(x,y){if(G.combatT>0){hudMsg('Pas en plein combat !');return}try{closeMenu()}catch(e){}fadeTo(()=>{G.owTo=[x,y];loadZone(G.zk,x,y);hudUpdateAll();SAVE.save()})};
/* voyage rapide */
travelTo=function(k){const v=VIL.find(v=>v.k===k);if(v)OW.teleport(v.x-40,v.y+270)};
window.SXfast=function(k){const v=VIL.find(v=>v.k===k);if(!v)return;const s=G.sv;if(s.gold<20){hudMsg('Il faut 20 🪙');return}s.gold-=20;hudGold();OW.teleport(v.x-40,v.y+270)};
/* ---------------- Entrée : mouvement relatif à la caméra, glisser pour tourner ---------------- */
const _updW=update;update=function(dt){if(!OW.on||G.mode!=='play'||!G.p)return _updW(dt);const mx=inp.mx,my=inp.my;if(mx||my){const fx=Math.cos(OW.yaw),fy=Math.sin(OW.yaw);inp.mx=-fy*mx+fx*(-my);inp.my=fx*mx+fy*(-my)}
 try{_updW(dt)}finally{inp.mx=mx;inp.my=my}try{owTick(dt)}catch(e){if(!window.__owe){window.__owe=1;console.error(e)}}};
let ptmr=0,sinceMove=0;
function owTick(dt){const P=G.p,tm=G.t;streamTerrain(P.x,P.y);pumpTiles(2);ptmr-=dt;if(ptmr<=0){ptmr=.12;streamDecor(P.x,P.y);streamFeatures(P.x,P.y,tm)}else if(FEAT.length){for(const f of FEAT)if(f.on&&f.tick)f.tick(tm)}
 if(OW.island){OW.island.position.y=1050+Math.sin(tm*.3)*14;OW.island.rotation.y+=dt*.01}
 OW.regT=(OW.regT||0)-dt;if(OW.regT<=0){OW.regT=.5;const k=regionAt(P.x,P.y);if(k!==OW.region){OW.region=k;G.zk=k;G.z=ZREG[k];G.sv.zone=k;AU.mood=G.z.mood;hudZone();const x=SXS();x.vis=x.vis||{};x.vis[k]=1;const lv={collines:8,clairiere:1,marais:9,ruines:17,givre:26}[k];hudMsg(ZONES[k].n,true);if(G.sv.lvl<lv-6)hudMsg('⚠ Région dangereuse : niveau conseillé '+lv)}}
 /* rotation auto douce derrière le joueur quand il avance sans toucher l'écran */
 if(!OW.drag&&(inp.mx||inp.my)&&!G.dlg){sinceMove+=dt}else sinceMove=0}
let dragId=null,lx=0,ly=0;
document.addEventListener('pointerdown',e=>{if(!OW.on||dragId!==null||G.mode!=='play')return;if(e.target.closest&&e.target.closest('[data-b],#joy,#ov,button,.btn,#menuBtn,#tl,#cr,#qt,#mmw,#bars,#msgs'))return;dragId=e.pointerId;lx=e.clientX;ly=e.clientY;OW.drag=1});
document.addEventListener('pointermove',e=>{if(e.pointerId!==dragId)return;OW.yaw+=(e.clientX-lx)*.0055;OW.pitch=clamp(OW.pitch+(e.clientY-ly)*.0035,.12,.75);lx=e.clientX;ly=e.clientY});
const endDrag=e=>{if(e.pointerId===dragId){dragId=null;OW.drag=null}};document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
addEventListener('keydown',e=>{if(!OW.on)return;if(e.code==='ArrowLeft'&&!e.shiftKey&&0)OW.yaw-=.1;if(e.code==='BracketLeft')OW.yaw-=.15;if(e.code==='BracketRight')OW.yaw+=.15});
addEventListener('wheel',e=>{if(OW.on)OW.dist=clamp(OW.dist+e.deltaY*.2,170,420)},{passive:true});
/* ---------------- Caméra à la troisième personne ---------------- */
const _uCam=updateCam;updateCam=function(dt){if(!OW.on||G.gearView||G.mode!=='play')return _uCam(dt);const P=G.p,cam=R3.cam,gy=hAt(P.x,P.y);let d=OW.dist*(G.dlg?.55:1)*(G.mounted?1.12:1),pit=G.dlg?.16:OW.pitch;
 if(G.lock&&!G.lock.dead&&!OW.drag){const a=Math.atan2(G.lock.y-P.y,G.lock.x-P.x);OW.yaw=lerpAng(OW.yaw,a,Math.min(1,dt*2.2))}
 const tx=P.x,tz=P.y,ty=gy+(G.mounted?70:52);SY.camT.x=lerp(SY.camT.x,tx,Math.min(1,dt*14));SY.camT.z=lerp(SY.camT.z,tz,Math.min(1,dt*14));SY.camT.y=lerp(SY.camT.y,ty,Math.min(1,dt*8));
 const cx=SY.camT.x-Math.cos(OW.yaw)*d*Math.cos(pit),cz=SY.camT.z-Math.sin(OW.yaw)*d*Math.cos(pit);let cy=SY.camT.y+Math.sin(pit)*d;cy=Math.max(cy,hAt(cx,cz)+34);
 cam.position.set(cx,cy,cz);if(G.shake>0){cam.position.x+=(Math.random()-.5)*G.shake;cam.position.y+=(Math.random()-.5)*G.shake;G.shake=Math.max(0,G.shake-dt*30)}cam.lookAt(SY.camT.x,SY.camT.y,SY.camT.z);setSun(P.x,gy,P.y)};
/* ---------------- Boussole / minicarte : routes ---------------- */
const _dmm=drawMM;drawMM=function(){_dmm();if(!OW.on)return;const c=$('#mm').getContext('2d'),P=G.p,R=520,k=84/R;c.save();c.beginPath();c.arc(84,84,82,0,TAU);c.clip();c.strokeStyle='#d8bc7a';c.lineWidth=5;for(const s of SEG){if(Math.min(s[0],s[2])-R>P.x||Math.max(s[0],s[2])+R<P.x||Math.min(s[1],s[3])-R>P.y||Math.max(s[1],s[3])+R<P.y)continue;c.beginPath();c.moveTo(84+(s[0]-P.x)*k,84+(s[1]-P.y)*k);c.lineTo(84+(s[2]-P.x)*k,84+(s[3]-P.y)*k);c.stroke()}
 for(const v of VIL){const d=Math.hypot(v.x-P.x,v.y-P.y);if(d<R*1.6){const a=Math.atan2(v.y-P.y,v.x-P.x),dd=Math.min(d,R*.96);c.fillStyle='#ffe9a0';c.beginPath();c.arc(84+Math.cos(a)*dd*k,84+Math.sin(a)*dd*k,4,0,TAU);c.fill()}}c.restore()};
/* ---------------- Carte du monde ---------------- */
function worldImg(){if(OW.mapImg)return OW.mapImg;const w=240,h=180,cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h);const col={clairiere:[110,170,70],collines:[190,170,70],marais:[60,110,90],ruines:[130,130,140],givre:[220,232,244]};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+.5)/w*W,y=(j+.5)/h*H,k=regionAt(x,y),hh=owH(x,y);let [r,g,b]=col[k];if(hh<0){r=50;g=140;b=180}else{const s=Math.min(1,Math.max(0,.75+(owH(x+60,y-60)-hh)/120));r*=s;g*=s;b*=s;if(hh>520){r=g=b=235}}const o=(j*w+i)*4;im.data[o]=r;im.data[o+1]=g;im.data[o+2]=b;im.data[o+3]=255}c.putImageData(im,0,0);return OW.mapImg=cv.toDataURL()}
mapHTML=function(){const s=G.sv,x=SXS(),P=G.p;x.vis=x.vis||{};let h='<p style="opacity:.85;font-size:12px">Le monde est entièrement ouvert : marche, chevauche, explore. Voyage rapide vers un village visité (hors combat) pour 20 🪙.</p><div style="position:relative;width:min(100%,520px);margin:6px auto;border:2px solid #f5d98a;border-radius:10px;overflow:hidden;line-height:0"><img src="'+worldImg()+'" style="width:100%;image-rendering:pixelated">';
 const pc=(a,b)=>'left:'+(a/W*100)+'%;top:'+(b/H*100)+'%';VIL.forEach(v=>{const vis=x.vis[v.k];h+='<div style="position:absolute;'+pc(v.x,v.y)+';transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:'+(vis?'#ffe9a0':'#555')+';border:2px solid #000"></div>'});
 ARENAS.forEach(a=>{h+='<div style="position:absolute;'+pc(a.x,a.y)+';transform:translate(-50%,-50%);font-size:12px;line-height:1">'+(s.bosses[a.boss]?'✔':'💀')+'</div>'});h+='<div style="position:absolute;'+pc(P.x,P.y)+';transform:translate(-50%,-50%);width:12px;height:12px;border-radius:50%;background:#ff3a3a;border:2px solid #fff;box-shadow:0 0 8px #f33"></div></div>';
 VIL.forEach(v=>{const vis=x.vis[v.k]||v.k===G.zk;h+='<div class="row"><div class="ic">'+(vis?'🏘️':'❓')+'</div><div class="t"><b>'+(vis?v.n:'Village inconnu')+'</b><span>'+ZONES[v.k].n+' · '+(vis?explPctO(v.k)+' % exploré':'à découvrir')+'</span></div>'+(vis?'<button class="b g" onclick="SXfast(\''+v.k+'\')">Voyager</button>':'')+'</div>'});return h};
/* ---------------- Exploration, quêtes, fin ---------------- */
const CS=300,_tot={};
window.owTotal=function(k){if(_tot[k])return _tot[k];let n=0;for(let cx=1;cx<W/CS-1;cx++)for(let cy=1;cy<H/CS-1;cy++){const x=(cx+.5)*CS,y=(cy+.5)*CS;if(regionAt(x,y)===k&&owH(x,y)>-8)n++}return _tot[k]=Math.max(1,n)};
window.owExplore=function(x,P){const k=regionAt(P.x,P.y),cx=Math.floor(P.x/CS),cy=Math.floor(P.y/CS);const d=x.disc[k]=x.disc[k]||{};const key=cx+','+cy;if(d[key])return;d[key]=1;const z=ZONES[k],p=explPct(k),r=x.discR[k]||0;
 for(const m of [25,50,75,100]){if(p>=m&&r<m){x.discR[k]=m;const g=m*z.tier*14;gainGold(g);addXp(m*z.tier*9);x.frag+=m===100?6:2;big(z.n+' exploré à '+m+' % : +'+g+' 🪙, +'+(m===100?6:2)+' 💠');AU.sfx('level');if(m===100)drop('ta6',{x:P.x,y:P.y})}}};
const _toZ=toZoneT;toZoneT=function(zk){if(!OW.on)return _toZ(zk);const v=VIL.find(v=>v.k===zk);if(!v||zk===G.zk&&Math.hypot(v.x-G.p.x,v.y-G.p.y)<400)return null;return{x:v.x,y:v.y,l:v.n}};
const _npcT=npcT;npcT=function(id){const r=_npcT(id);if(r||!OW.on)return r;const zk=NPCZONE&&NPCZONE[id]||gzOf(id),v=VIL.find(v=>v.k===zk);return v?{x:v.x,y:v.y,l:NPC[id].n}:null};
/* culling par distance des modèles lourds (PNJ, monstres) : économise des centaines d'appels de rendu */
const _s3=sync3D;sync3D=function(dt,tm){_s3(dt,tm);if(!OW.on||G.mode!=='play'||!G.p)return;const P=G.p,q=lowQ(),rn=q==='bas'?520:720,re=q==='bas'?1000:1400,shd=(m,d)=>{const f=d>(q==='bas'?260:380);if(m.userData.fs!==f){m.userData.fs=f;m.traverse(o=>{if(o.isMesh)o.castShadow=!f})}};
 SY.npcs.forEach((m,n)=>{const d=Math.hypot(n.x-P.x,n.y-P.y);m.visible=d<=rn;if(m.visible)shd(m,d)});
 SY.ents.forEach((m,e)=>{if(e.dead)return;const d=Math.hypot(e.x-P.x,e.y-P.y);m.visible=e.boss||d<=re;if(m.visible&&!e.boss)shd(m,d)})};
const explPctO=k=>explPct(k);
window.OW=OW;OW.TILE=TILE;Object.assign(OW,{VIL,REG,owH,regionAt,nearVillage,W,H});
})();
