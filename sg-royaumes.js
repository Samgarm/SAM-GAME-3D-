/* ===================== SYS2 : Chroniques (équipement, quêtes, compagnons) ===================== */
(()=>{
'use strict';
const SXq=()=>window.SAMSYS&&window.SAMSYS.SX&&window.SAMSYS.SX();
const OWo=()=>window.OW&&OW.on;
const E2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S2=window.S2={};
/* ---------- Objets spéciaux ---------- */
Object.assign(IT,{
 lettre:{n:'Lettre scellée',ic:'✉️',t:'key',d:'À remettre en main propre.'},
 colis:{n:'Colis de Pip',ic:'📦',t:'key',d:'Fragile. À livrer.'},
 relique:{n:'Relique de givre',ic:'🧊',t:'key',d:'Elle pulse d’un froid ancien.'},
 plan:{n:'Plans de la forge',ic:'📜',t:'key',d:'Des plans très anciens.'},
 appat:{n:'Appât de dresseur',ic:'🍖',t:'mat',price:60,d:'Attire les créatures sauvages : +40 % de réussite à l’apprivoisement.'},
 oeuf:{n:'Œuf de dragon',ic:'🥚',t:'egg',d:'Il est chaud… quelque chose bouge à l’intérieur. Marche pour le faire éclore.'},
 foi:{n:'Écaille de dragon',ic:'🔶',t:'mat',price:400,d:'Nourrit un dragon : beaucoup d’expérience.'},
 viande:{n:'Viande séchée',ic:'🍗',t:'mat',price:25,d:'Nourrit un familier ou un dragon (+XP).'}
});
/* ---------- Accessoires : 8 emplacements en plus ---------- */
const SLOTS=[['helm','Casque','⛑️'],['gloves','Gants','🧤'],['boots','Bottes','🥾'],['neck','Collier','🌙'],['belt','Ceinture','🪢'],['cape','Cape','🧥'],['ring','Anneau','💍'],['relic','Artefact','💠']];
const ANAME={helm:['Heaume du veilleur','Casque d’acier bleui','Couronne des tempêtes','Diadème d’Astraven'],gloves:['Gants de cuir','Gantelets de braise','Poings de la foudre','Mains du Transcendant'],boots:['Bottes du courant','Bottes de chasseur','Sandales du vent','Pas de l’aube'],neck:['Collier de bois','Pendentif lunaire','Amulette des marées','Larme d’étoile'],belt:['Ceinture de cuir','Ceinture du rempart','Sangle des titans','Ceinturon du roi'],cape:['Cape de voyageur','Cape du crépuscule','Cape des brumes','Manteau de l’aurore'],ring:['Anneau d’argent','Anneau de la tempête','Sceau draconique','Anneau du serment'],relic:['Fragment ancien','Cristal vivant','Relique de Salazar','Cœur d’Astraven']};
const ARAR=['rare','epic','legendary','mythic'],AM=[1,1.9,3.2,5];
const SB={helm:{def:4,hp:16},gloves:{atk:5,crit:.015},boots:{spd:.04,def:1},neck:{mp:22,def:1},belt:{hp:28,def:3},cape:{spd:.025,crit:.012,def:1},ring:{atk:6,mp:12,crit:.02},relic:{hp:30,mp:20,atk:4,def:3}};
S2.ACC=[];
SLOTS.forEach(([sl,nm,ic])=>{for(let t=0;t<4;t++){const id='xa_'+sl+t,b=SB[sl],it={n:ANAME[sl][t],ic,t:'acc',sl,r:ARAR[t],tier:t,price:Math.round(120*AM[t]*AM[t]),d:nm+' '+(['','épique ','légendaire ','mythique '][t])+'— '+(['effet simple','force accrue','puissance rare','pouvoir ancestral'][t])};for(const k in b)it[k]=k==='spd'||k==='crit'?+(b[k]*AM[t]).toFixed(3):Math.round(b[k]*AM[t]);IT[id]=it;S2.ACC.push(id)}});
const accS=it=>[it.atk?'⚔️+'+it.atk:'',it.def?'🛡️+'+it.def:'',it.hp?'❤️+'+it.hp:'',it.mp?'💧+'+it.mp:'',it.spd?'💨+'+Math.round(it.spd*100)+'%':'',it.crit?'🎯+'+Math.round(it.crit*1000)/10+'%':''].filter(Boolean).join(' · ');
const XG=()=>{const s=G.sv;if(!s)return null;return s.xg=s.xg||{}};
S2.equipAcc=function(id){const s=G.sv,it=IT[id],g=XG();if(!it||it.t!=='acc'||!(s.inv[id]>0))return;const old=g[it.sl];if(old)addItem(old,1);addItem(id,-1);g[it.sl]=id;recalc();hudUpdateAll();AU.sfx('pick');SAVE.save();gearPanel()};
S2.unequipAcc=function(sl){const g=XG(),id=g[sl];if(!id)return;addItem(id,1);delete g[sl];recalc();hudUpdateAll();SAVE.save();gearPanel()};
const _rc=recalc;recalc=function(){_rc();const g=XG(),st=G.st;if(!g||!st)return;for(const sl in g){const x=IT[g[sl]];if(!x)continue;st.hp=Math.round(st.hp+(x.hp||0));st.mp=Math.round(st.mp+(x.mp||0));st.atk+=(x.atk||0);st.def+=(x.def||0);st.spd*=1+(x.spd||0);st.crit+=(x.crit||0)}
 /* bonus de panoplie : 4 pièces d'un même rang */
 const t=Object.values(g).map(i=>IT[i]&&IT[i].tier);if(t.length>=6&&t.every(x=>x!=null)){const m=Math.min(...t);S2.setBonus=m;st.atk*=1+.04*(m+1);st.def*=1+.04*(m+1)}else S2.setBonus=-1;
 if(G.p){G.p.hp=Math.min(G.p.hp,st.hp);G.p.mp=Math.min(G.p.mp,st.mp)}};
const _gp=gearPanel;gearPanel=function(){_gp();const b=document.querySelector('#ov .panel .body');if(!b)return;const g=XG(),s=G.sv;const rc=r=>(RAR[r]||{}).col||'#fff';
 let h='<h3>Emplacements d’accessoires'+(S2.setBonus>=0?' · ✦ panoplie (+'+(S2.setBonus+1)*4+' %)':'')+'</h3>';
 SLOTS.forEach(([sl,nm,ic])=>{const id=g[sl],it=IT[id];h+='<div class="gs"><div class="gi" style="border-color:'+(it?rc(it.r):'#556')+'">'+(it?it.ic:ic)+'</div><div class="t"><small>'+nm+'</small><b style="color:'+(it?rc(it.r):'#889')+'">'+E2(it?it.n:'— vide —')+'</b><span>'+(it?accS(it):'')+'</span></div>'+(it?'<button class="b" onclick="S2.unequipAcc(\''+sl+'\')">Retirer</button>':'')+'</div>'});
 const bag=Object.keys(s.inv||{}).filter(i=>IT[i]&&IT[i].t==='acc').sort((a,b)=>IT[b].tier-IT[a].tier);
 if(bag.length){h+='<h3>Accessoires dans ton sac</h3>';bag.forEach(id=>{const it=IT[id],cur=IT[g[it.sl]];let df='';if(cur&&cur.tier!==it.tier)df=cur.tier<it.tier?'<b style="color:#7affb0"> ▲</b>':'<b style="color:#ff9a9a"> ▼</b>';h+='<div class="gs"><div class="gi" style="border-color:'+rc(it.r)+'">'+it.ic+'</div><div class="t"><b style="color:'+rc(it.r)+'">'+E2(it.n)+(s.inv[id]>1?' ×'+s.inv[id]:'')+df+'</b><span>'+accS(it)+'</span></div><button class="b g" onclick="S2.equipAcc(\''+id+'\')">Équiper</button></div>'})}
 const h3=[...b.querySelectorAll('h3')].find(e=>/sac/i.test(e.textContent));if(h3)h3.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)};
['marchand','marchand2','marchand3'].forEach((k,i)=>{if(SHOPS[k])SHOPS[k].stock.push(...SLOTS.map(([sl])=>'xa_'+sl+i),'appat','viande')});
if(SHOPS.forge3)SHOPS.forge3.stock.push(...SLOTS.slice(0,4).map(([sl])=>'xa_'+sl+'2'));
/* ---------- Nouveaux compagnons (les 6 anciens sont retirés à ta demande) ---------- */
const NEWROSTER=[
 {id:'tirian',name:'Tirian',role:'Garde-frontière',cls:'lancier',el:'wind',cost:240,atk:1.15,hp:1.15,desc:'Rapide, fidèle, il couvre tes arrières.',line:'Je garde le flanc. Avance.'},
 {id:'selene',name:'Sélène',role:'Prêtresse des marées',cls:'mage',el:'water',cost:260,atk:.95,hp:.9,desc:'Soigne le groupe et apaise les blessures.',line:'Que les eaux te protègent.'},
 {id:'vargan',name:'Vargan',role:'Brise-pierre',cls:'guerrier',el:'fire',cost:300,atk:1.3,hp:1.35,desc:'Colosse au cœur de braise : il attire les coups.',line:'Qu’ils viennent, j’ai faim de bataille !'},
 {id:'ilia',name:'Ilia',role:'Archère des neiges',cls:'archer',el:'ice',cost:280,atk:1.25,hp:.85,desc:'Précise et silencieuse, elle gèle les cibles.',line:'Je les vois. Ils ne me verront pas.'}
];
const roster=(window.SAMSystems&&SAMSystems.roster)||null;
if(roster){roster.length=0;NEWROSTER.forEach(r=>roster.push(r))}
S2.roster=NEWROSTER;
/* ---------- Vraies quêtes : nouveaux types d'étapes ---------- */
const LM={veilleur:{x:1500,y:4700,r:300,n:'Pic du Veilleur'},givre:{x:4300,y:1100,r:300,n:'Dent de Givre'},crete:{x:12600,y:3300,r:300,n:'Crête rouge'},chateau:{x:7800,y:5400,r:260,n:'Château en ruines'},lac:{x:7000,y:4900,r:520,n:'Lac du Miroir'},phare:{x:5600,y:7800,r:560,n:'Lac des Joncs'},cime:{x:13000,y:9800,r:300,n:'Mont des Corbeaux'},ile:{x:7300,y:1050,r:420,n:'Île flottante'}};
S2.LM=LM;
const ZSPAWN=t=>{for(const k of ['clairiere','collines','marais','ruines','givre'])if(ZONES[k]&&ZONES[k].spawn&&ZONES[k].spawn.some(s=>s[0]===t))return k;return 'clairiere'};
const REGV=k=>{const v=OW.VIL&&OW.VIL.find(v=>v.k===k);return v?{x:v.x,y:v.y}:{x:7200,y:7000}};
let QID=0;
const Q=(id,n,giver,zone,d,steps,rw,say,req,o)=>QUESTS.push(Object.assign({id,n,giver,zone,d,steps,rw,say,req},o||{}));
/* — Valbrume — */
Q('v1','Les ragots de Bertha','bertha','clairiere','Bertha veut savoir ce qu’on dit au village. Va parler à Mira, Brann et Lys, puis reviens.',[{t:'talk',npc:'mira'},{t:'talk',npc:'brann'},{t:'talk',npc:'lys'}],{gold:80,xp:90,items:{viande:3}},'Ah ! Voilà qui explique tout… Merci, mon grand.',null,{lv:1});
Q('v2','Commande de Brann','brann','clairiere','Brann prépare une lame spéciale : 4 minerais de sylve, puis rends-lui visite.',[{t:'collect',item:'minerai',n:4}],{gold:140,xp:150,items:{sw1:1},acc:'xa_gloves0'},'Du bon minerai. Prends ces gants, ils sont à toi.','q4',{lv:2});
Q('v3','Dressage','tomi','clairiere','Tomi t’offre un appât : apprivoise une créature sauvage (cherche les ✨ dans la plaine).',[{t:'tame',n:1}],{gold:200,xp:220,items:{appat:2}},'Tu as la main ! Les bêtes te font confiance.','q3',{lv:2,give:{appat:2}});
Q('v4','Le colis de Pip','mira','clairiere','Mira a reçu un colis pour Pip, à Brumelac (à l’est). Livre-le.',[{t:'deliver',item:'colis',to:'pip',l:'Pip, à Brumelac'}],{gold:260,xp:320,items:{hp2:2}},'Parfait, ça arrive juste à temps !','q5',{lv:3,give:{colis:1}});
Q('v5','Le chemin des marchands','odo','clairiere','Odo veut ouvrir une route : explore 20 % de la Plaine de l’Aube.',[{t:'explore',zone:'clairiere',pct:20}],{gold:180,xp:240,items:{viande:4,appat:1}},'La route est sûre. Les affaires reprennent !','q2',{lv:2});
/* — Orélia (collines) — */
Q('c1','Message pour Orélia','mira','clairiere','Mira confie une lettre à Orla, cheffe d’Orélia, dans les collines à l’ouest.',[{t:'deliver',item:'lettre',to:'orla',l:'Orla, à Orélia'}],{gold:150,xp:200,items:{hp1:3}},'Mira a toujours su compter sur toi. Bienvenue chez nous.','q1',{lv:2,give:{lettre:1}});
Q('c2','Les loups des collines','orla','collines','Des meutes attaquent les troupeaux : 10 loups et 6 bandits.',[{t:'kill',k:'wolf',n:10},{t:'kill',k:'bandit',n:6}],{gold:260,xp:380,items:{hp2:2}},'Les bergers vont dormir tranquilles.','c1',{lv:3});
Q('c3','Le champ de Rowan','rowan','collines','Rowan perd ses récoltes : 6 herbes lumineuses et 8 pousses sauvages à éliminer.',[{t:'collect',item:'herbe',n:6},{t:'kill',k:'sprout',n:8}],{gold:240,xp:360,items:{seve:3}},'Mon champ renaît, merci !','c1',{lv:3});
Q('c4','L’éclaireur','tarn','collines','Tarn veut une vue d’ensemble : grimpe jusqu’au Pic du Veilleur.',[{t:'visit',lm:'veilleur'}],{gold:320,xp:450,items:{elix:1},acc:'xa_boots1'},'Alors, la vue ? On voit loin, hein !','c2',{lv:4});
Q('c5','Le renard rusé','elowen','collines','Elowen cherche un compagnon pour sa fille : apprivoise une créature sauvage.',[{t:'tame',n:1}],{gold:300,xp:420,items:{appat:3,viande:3}},'Quel beau lien ! Tu as du cœur.','c3',{lv:4});
Q('c6','Le monstre des collines','orla','collines','Une bête immense rôde dans un coin isolé des collines. Chasse-la.',[{t:'opt',k:'collines'}],{gold:700,xp:1100,items:{elix:2},acc:'xa_helm1'},'Les collines sont libres. Orélia te doit tout.','c4',{lv:5});
/* — Brumelac (marais) — */
Q('m1','Les eaux troubles','maelle','marais','Les crapauds empoisonnent l’eau : 10 crapauds et 6 feux follets.',[{t:'kill',k:'toad',n:10},{t:'kill',k:'wisp',n:6}],{gold:380,xp:600,items:{hp2:3}},'L’eau est claire à nouveau.','q7',{lv:5});
Q('m2','Racines mortes','gorrik','marais','Gorrik a besoin de 5 essences de brume et 4 spores pour sa forge.',[{t:'collect',item:'essence',n:5},{t:'collect',item:'spore',n:4}],{gold:420,xp:640,items:{ta4:1}},'Voilà de quoi forger du solide.','m1',{lv:5});
Q('m3','Le colis perdu','pip','marais','Pip a perdu un colis pour Gorrik : va chez Gorrik, il saura.',[{t:'talk',npc:'gorrik'},{t:'collect',item:'cristal',n:2}],{gold:460,xp:700,items:{viande:5}},'Retrouvé ! Je te dois une fière chandelle.','m1',{lv:6});
Q('m4','Cœur du marais','vena','marais','Explore 25 % de la Forêt des Brumes pour cartographier les passages sûrs.',[{t:'explore',zone:'marais',pct:25}],{gold:500,xp:780,items:{elix:1}},'Voilà une carte précieuse.','m2',{lv:6});
Q('m5','La bête des joncs','maelle','marais','Une créature gigantesque se cache dans les marais. Trouve-la et abats-la.',[{t:'opt',k:'marais'}],{gold:900,xp:1500,items:{elix:2},acc:'xa_neck1'},'Les marais respirent.','m3',{lv:7});
/* — Fort-Salazar (ruines) — */
Q('r1','Armures rouillées','hild','ruines','Hild remet des armures en état : 5 minerais et 6 chevaliers déchus à abattre.',[{t:'collect',item:'minerai',n:5},{t:'kill',k:'knight',n:6}],{gold:700,xp:1200,items:{ar3:1}},'Du travail propre, soldat.','q9',{lv:8});
Q('r2','L’écho d’Ilvar','ilvar','ruines','Ilvar entend des voix au château en ruines. Parle à Ysa puis va voir sur place.',[{t:'talk',npc:'ysa'},{t:'visit',lm:'chateau'}],{gold:650,xp:1100,items:{hp2:3},acc:'xa_neck2'},'Un écho de l’ancien royaume… merci d’avoir écouté.','r1',{lv:8});
Q('r3','Chasse aux élites','dorn','ruines','Les capitaines ennemis sèment la panique : abats 3 élites (cherche les monstres plus grands, à lueur).',[{t:'elite',n:3}],{gold:900,xp:1700,items:{elix:2},acc:'xa_belt2'},'Leur commandement est brisé.','r1',{lv:9});
Q('r4','Terres de Salazar','ysa','ruines','Explore 25 % des Monts de Salazar.',[{t:'explore',zone:'ruines',pct:25}],{gold:800,xp:1400,items:{viande:5,hp2:3}},'Tu connais ces montagnes mieux que nous.','r2',{lv:9});
Q('r5','Le colosse des cimes','dorn','ruines','Un monstre légendaire se terre dans les Monts. Trouve-le.',[{t:'opt',k:'ruines'}],{gold:1400,xp:2600,items:{elix:3},acc:'xa_relic2'},'Salazar est enfin en paix.','r3',{lv:10});
/* — Frimar (givre) — */
Q('g1','Tempête de neige','frida','givre','Les spectres surgissent avec le blizzard : élimine-en 10.',[{t:'kill',k:'ghost',n:10}],{gold:900,xp:1800,items:{hp2:4}},'Le village est sauvé, merci.','q10',{lv:10});
Q('g2','Le chasseur de Frimar','bjorn','givre','Bjorn veut 4 crocs et 4 gelées pour ses pièges.',[{t:'collect',item:'croc',n:4},{t:'collect',item:'gelee',n:4}],{gold:850,xp:1700,items:{viande:5}},'Ces pièges vont nous nourrir tout l’hiver.','g1',{lv:10});
Q('g3','La relique de givre','skadi','givre','Skadi garde une relique à porter jusqu’à la Dent de Givre.',[{t:'visit',lm:'givre'},{t:'talk',npc:'skadi'}],{gold:1100,xp:2300,items:{elix:2},acc:'xa_cape2'},'Les anciens esprits t’approuvent.','g1',{lv:11,give:{relique:1}});
Q('g4','Les gardiens de Jarl','jarl','givre','Jarl met ta force à l’épreuve : 3 élites et 12 chevaliers.',[{t:'elite',n:3},{t:'kill',k:'knight',n:12}],{gold:1500,xp:3000,items:{elix:3}},'Tu mérites un nom dans nos chants.','g2',{lv:12,join:'ilia',sayJoin:'Ilia, archère de Frimar, rejoint ton groupe.'});
Q('g5','La bête de glace','frida','givre','Un colosse hante les glaciers. Trouve-le et vaincs-le.',[{t:'opt',k:'givre'}],{gold:2000,xp:3800,items:{elix:3},acc:'xa_ring3'},'La légende dit vrai : tu es le Premier Transcendant.','g3',{lv:13});
/* — Dragon, royaume, monde — */
Q('d1','L’œuf oublié','mira','clairiere','Une légende parle d’un œuf de dragon dans le château en ruines, au centre du monde. Va le chercher.',[{t:'visit',lm:'chateau'},{t:'egg'}],{gold:500,xp:900,items:{viande:5}},'Un œuf de dragon… garde-le au chaud, marche avec lui.','q5',{lv:4});
Q('d2','Premier souffle','tomi','clairiere','Fais éclore l’œuf en marchant (≈ 1,5 km) puis nourris ton dragonnet jusqu’au stade Jeune.',[{t:'hatch'},{t:'dragon',stage:1}],{gold:900,xp:1600,items:{foi:1}},'Un vrai dragon ! Prends soin de lui.','d1',{lv:6});
Q('d3','Prendre son envol','tomi','clairiere','Élève ton dragon jusqu’au stade Adulte et chevauche-le jusqu’à l’Île flottante, à l’horizon nord.',[{t:'dragon',stage:2},{t:'fly',lm:'ile'}],{gold:2500,xp:5000,items:{elix:3},acc:'xa_relic3'},'Samuel, cavalier de dragon ! Les anciens chants disaient vrai.','d2',{lv:12});
Q('k1','Premier avant-poste','dorn','ruines','Dorn veut étendre le royaume : capture un avant-poste ennemi (menu Royaume).',[{t:'conquer',n:1}],{gold:1200,xp:2000,items:{viande:5}},'Une première bannière flotte. Beau travail.','r1',{lv:9});
Q('k2','Un traité de paix','mira','clairiere','Les royaumes voisins s’observent. Signe un traité avec l’un d’eux (menu Royaume → Diplomatie).',[{t:'treaty'}],{gold:1500,xp:2500,items:{elix:2}},'La diplomatie est une arme que peu savent manier.','k1',{lv:10});
Q('k3','Maître de guilde','dorn','ruines','Fonde ta guilde et bâtis une caserne.',[{t:'build',b:'barracks'}],{gold:2000,xp:3500,items:{elix:3}},'Voilà un vrai chef.','k2',{lv:12});
Q('z1','Explorateur du monde','mira','clairiere','Explore 15 % de chaque région du monde.',[{t:'explore',zone:'clairiere',pct:15},{t:'explore',zone:'collines',pct:15},{t:'explore',zone:'marais',pct:15},{t:'explore',zone:'ruines',pct:15},{t:'explore',zone:'givre',pct:15}],{gold:3000,xp:6000,items:{elix:4},acc:'xa_relic1'},'Le monde n’a plus de secret pour toi… ou presque.','c4',{lv:10});
/* récompenses/hooks */
const NEWT=['talk','deliver','visit','explore','tame','elite','opt','egg','hatch','dragon','fly','conquer','treaty','build'];
const _sd=qStepDone;
const stateDone=(q,st,i)=>{const e=q&&G.sv.q[q.id],x=SXq()||{};switch(st.t){
 case'explore':return typeof explPct==='function'&&explPct(st.zone)>=st.pct;
 case'dragon':return !!(x.dragon&&x.dragon.stage>=st.stage);
 case'hatch':return !!(x.dragon||x.egg&&x.egg.hatched);
 case'egg':return !!(G.sv.inv.oeuf>0||x.dragon||(x.egg));
 case'conquer':return (S2.K&&S2.K.owned&&S2.K.owned())>=st.n;
 case'treaty':return !!(S2.K&&S2.K.hasTreaty&&S2.K.hasTreaty());
 case'build':return !!((x.realm&&x.realm.b||{})[st.b]>0);
 case'elite':case'tame':return e.p[i]>=(st.n||1);
 default:return e.p[i]>=1}};
qStepDone=function(q,st,i){if(NEWT.includes(st.t))return stateDone(q,st,i);return _sd(q,st,i)};
const stepLine=(st,e,i)=>{const p=e.p[i];switch(st.t){
 case'talk':return'Parler à '+(NPC[st.npc]||{n:'?'}).n+(p?' ✔':'');
 case'deliver':return'Livrer '+(IT[st.item]||{n:'colis'}).n+' à '+(st.l||(NPC[st.to]||{}).n)+(p?' ✔':'');
 case'visit':return'Atteindre : '+(LM[st.lm]||{n:'?'}).n+(p?' ✔':'');
 case'fly':return'Voler jusqu’à : '+(LM[st.lm]||{n:'?'}).n+(p?' ✔':'');
 case'explore':return'Explorer '+(ZONES[st.zone]||{n:''}).n+' '+Math.min(st.pct,explPct(st.zone))+'/'+st.pct+' %';
 case'tame':return'Apprivoiser '+Math.min(p,st.n||1)+'/'+(st.n||1);
 case'elite':return'Vaincre des élites '+Math.min(p,st.n)+'/'+st.n;
 case'opt':return'Vaincre la bête cachée'+(p?' ✔':'');
 case'egg':return'Trouver l’œuf de dragon'+(stateDone({id:'',steps:[]},st,i)?' ✔':'');
 case'hatch':return'Faire éclore l’œuf'+(stateDone(null,st,i)?' ✔':'');
 case'dragon':return'Dragon : stade '+['Bébé','Jeune','Adulte','Ancien'][st.stage]+(stateDone(null,st,i)?' ✔':'');
 case'conquer':return'Capturer des avant-postes '+Math.min((S2.K&&S2.K.owned&&S2.K.owned())||0,st.n)+'/'+st.n;
 case'treaty':return'Signer un traité';
 case'build':return'Bâtir : '+st.b;
 default:return''}};
qLine=function(q){const e=G.sv.q[q.id];if(e.s==='ready')return'→ Retourne voir '+NPC[q.giver].n;return q.steps.map((st,i)=>{if(st.t==='kill')return'Vaincre '+EN[st.k].n+' '+Math.min(e.p[i],st.n)+'/'+st.n;if(st.t==='collect')return IT[st.item].n+' '+Math.min(cnt(st.item),st.n)+'/'+st.n;if(st.t==='boss')return'Vaincre '+BOSS[st.k].n+(e.p[i]?' ✔':'');if(st.t==='find')return'Trouver la lueur'+(e.p[i]?' ✔':'');return stepLine(st,e,i)}).join(' · ')};
/* ---------- Moteur de quêtes : événements ---------- */
function qEach(fn){const s=G.sv;if(!s)return;for(const q of QUESTS){const e=s.q[q.id];if(!e||e.s!=='act')continue;q.steps.forEach((st,i)=>fn(q,st,i,e))}}
S2.qTalk=function(id){let ch=false;qEach((q,st,i,e)=>{if(st.t==='talk'&&st.npc===id&&!e.p[i]){e.p[i]=1;ch=true}if(st.t==='deliver'&&st.to===id&&!e.p[i]&&cnt(st.item)>=1){addItem(st.item,-1);e.p[i]=1;ch=true;hudMsg('Livré : '+IT[st.item].n,true);AU.sfx('level')}});if(ch)qUpdate()};
const _od=openDialog;openDialog=function(id){try{S2.qTalk(id)}catch(e){console.error(e)}_od(id)};
S2.qEvent=function(type,match){let ch=false;qEach((q,st,i,e)=>{if(st.t!==type)return;if(match&&!match(st))return;const need=st.n||1;if(need>1||type==='elite'||type==='tame'){if((e.p[i]||0)<need){e.p[i]=(e.p[i]||0)+1;ch=true}}else if(!e.p[i]){e.p[i]=1;ch=true}});if(ch)qUpdate()};
const _qs=qStart;qStart=function(id){_qs(id);const q=QD(id);if(q&&q.give){for(const k in q.give)addItem(k,q.give[k]);hudMsg('Reçu : '+Object.keys(q.give).map(k=>IT[k].ic+' '+IT[k].n).join(', '))}};
const _qt=qTurnIn;qTurnIn=function(id){const s=G.sv,had=s.q[id]&&s.q[id].s==='ready',q=QD(id);_qt(id);if(had&&q){const r=q.rw||{};if(r.acc&&IT[r.acc]){addItem(r.acc,1);hudMsg('Butin de quête : '+IT[r.acc].ic+' '+IT[r.acc].n,true)}
  if(q.join){const ok=window.SAMSYS&&SAMSYS.freeRecruit&&SAMSYS.freeRecruit(q.join);if(ok)hudMsg(q.sayJoin||'Un nouveau compagnon te rejoint !',true)}
  if(q.give)for(const k in q.give)if(IT[k]&&IT[k].t==='key'&&cnt(k)>0)addItem(k,-cnt(k));
  S2.chainHint(id)}};
S2.chainHint=function(id){const nx=QUESTS.filter(q=>q.req===id&&qAvail(q));if(nx.length)setTimeout(()=>hudMsg('Nouvelle quête disponible : '+nx[0].n+' ('+(NPC[nx[0].giver]||{n:'?'}).n+')'),1800)};
const _rw=rwText;rwText=function(r){let t=_rw(r);if(r.acc&&IT[r.acc])t+=(t?' · ':'')+IT[r.acc].ic+' '+IT[r.acc].n;return t};
/* hooks de combat */
const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);if(!was&&G.sv&&!e.boss){if(e.elite)S2.qEvent('elite');if(e.opt)S2.qEvent('opt',st=>st.k===(e.rk||G.zk))}};
/* suivi de quête : touche le panneau de quête pour changer */
const _qc=qCurrent;qCurrent=function(){const s=G.sv;if(s&&s.qTrack){const q=QD(s.qTrack),e=q&&s.q[q.id];if(e&&e.s!=='done')return q}return _qc()};
function qActives(){const s=G.sv;return QUESTS.filter(q=>s.q[q.id]&&s.q[q.id].s!=='done')}
S2.cycleQuest=function(){const l=qActives();if(l.length<2){hudMsg(l.length?'Une seule quête active.':'Aucune quête active.');return}const s=G.sv,cur=qCurrent(),i=l.indexOf(cur);s.qTrack=l[(i+1)%l.length].id;hudQuest();hudMsg('Quête suivie : '+QD(s.qTrack).n);AU.sfx('ui')};
setTimeout(()=>{const t=document.getElementById('qt');if(t){t.style.pointerEvents='auto';t.addEventListener('click',S2.cycleQuest)}},0);
/* cible de quête (flèche + distance) — version monde ouvert */
const npcPos=id=>{const n=G.npcs.find(n=>n.id===id);if(n)return{x:n.x,y:n.y,l:NPC[id].n};const k=(typeof gzOf==='function'?gzOf(id):null)||'clairiere',v=REGV(k);return{x:v.x,y:v.y+80,l:NPC[id].n+' ('+(OW.VIL.find(v=>v.k===k)||{n:''}).n+')'}};
const nearestEnt=f=>{const P=G.p;let b=null,bd=1e9;for(const m of G.ents)if(!m.dead&&f(m)){const d=Math.hypot(P.x-m.x,P.y-m.y);if(d<bd){bd=d;b=m}}return b};
function stepTarget(q,st,i){const P=G.p;switch(st.t){
 case'kill':{const b=nearestEnt(m=>m.type===st.k&&m.state!=='sleep');if(b)return{x:b.x,y:b.y,l:EN[st.k].n};const v=REGV(ZSPAWN(st.k));return{x:v.x+400,y:v.y+300,l:'Zone de '+EN[st.k].n}}
 case'collect':{let b=null,bd=1e9;for(const p of G.pk)if(p.kind==='node'&&p.item===st.item){const d=Math.hypot(P.x-p.x,P.y-p.y);if(d<bd){bd=d;b=p}}if(!b)b=nearestEnt(m=>EN[m.type]&&EN[m.type].dr&&EN[m.type].dr.some(d=>d[0]===st.item));if(b)return{x:b.x,y:b.y,l:IT[st.item].n};const v=REGV(q.zone);return{x:v.x+300,y:v.y+300,l:IT[st.item].n+' (région)'}}
 case'boss':{const b=G.boss;if(b&&!b.dead)return{x:b.x,y:b.y,l:BOSS[st.k].n};const a=OW.ARENAS.find(a=>a.boss===st.k);return a?{x:a.x,y:a.y,l:'Sanctuaire'}:null}
 case'find':{const p=S2.lueurPos;return p?{x:p[0],y:p[1],l:'Lueur'}:null}
 case'talk':return npcPos(st.npc);
 case'deliver':return npcPos(st.to);
 case'visit':case'fly':{const m=LM[st.lm];return m?{x:m.x,y:m.y,l:m.n}:null}
 case'opt':{const p=OW.optPos&&OW.optPos[st.k];if(p)return{x:p[0],y:p[1],l:'Bête cachée'};const v=REGV(st.k);return{x:v.x,y:v.y,l:'Cherche dans les coins de la région'}}
 case'elite':{const b=nearestEnt(m=>m.elite);if(b)return{x:b.x,y:b.y,l:'Élite'};const v=REGV(q.zone);return{x:v.x+500,y:v.y,l:'Cherche des élites'}}
 case'egg':return{x:LM.chateau.x,y:LM.chateau.y,l:'Château en ruines'};
 case'tame':{const b=nearestEnt(m=>m.wild);if(b)return{x:b.x,y:b.y,l:'Créature sauvage'};return null}
 case'explore':{const v=REGV(st.zone);return{x:v.x,y:v.y,l:ZONES[st.zone].n}}
 }return null}
const _qtg=questTarget;questTarget=function(){if(!OWo())return _qtg();const s=G.sv,P=G.p;if(!s||!P)return null;
 let q=QUESTS.find(q=>s.q[q.id]&&s.q[q.id].s==='ready');if(q)return npcPos(q.giver);
 q=qCurrent();if(!q||!s.q[q.id]||s.q[q.id].s==='done'){const av=QUESTS.find(q=>qAvail(q));return av?npcPos(av.giver):null}
 for(let i=0;i<q.steps.length;i++){const st=q.steps[i];if(qStepDone(q,st,i))continue;return stepTarget(q,st,i)}return null};
/* tick : visites, vol, lueur, élites de départ */
let tk=0;
function s2tick(dt){if(!G.sv||G.mode!=='play'||!G.p)return;tk+=dt;if(tk<.5)return;tk=0;const P=G.p;let ch=false;
 qEach((q,st,i,e)=>{if((st.t==='visit'||st.t==='fly')&&!e.p[i]){const m=LM[st.lm];if(m&&Math.hypot(P.x-m.x,P.y-m.y)<m.r&&(st.t==='visit'||G.dragonFly||G.mounted==='dragon')){e.p[i]=1;ch=true;hudMsg('Lieu atteint : '+m.n,true);AU.sfx('level')}}});
 if(ch||Math.random()<.2)qUpdate()}
S2.tick=s2tick;
const _up=update;update=function(dt){_up(dt);try{s2tick(dt)}catch(e){console.error(e)}};
/* la Lueur sauvage (quête q6) dans le monde ouvert */
S2.lueurPos=[7650,6750];
let lueurM=null;
S2.lueurSync=function(){if(!OWo()||!G.sv)return;const has=G.spots.some(s=>s.k==='lueur'),need=!G.sv.fams.lueur&&!G.sv.found.lueur,P=G.p,lp=S2.lueurPos,near=Math.hypot(P.x-lp[0],P.y-lp[1])<1400;
 if(need&&near&&!has){G.spots.push({k:'lueur',x:lp[0],y:lp[1]});if(!lueurM){lueurM=new THREE.Mesh(new THREE.SphereGeometry(16,12,10),new THREE.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));R3.scene.add(lueurM)}lueurM.visible=true}
 else if((!need||!near)&&has){G.spots=G.spots.filter(s=>s.k!=='lueur');if(lueurM)lueurM.visible=false}
 if(lueurM&&lueurM.visible){lueurM.position.set(lp[0],(OW.owH?OW.owH(lp[0],lp[1]):0)+50+Math.sin(G.t*2)*8,lp[1])}};
setInterval(()=>{try{S2.lueurSync()}catch(e){}},700);
/* ===================== COMBAT : IA, butin, compagnons ===================== */
const big=m=>{try{hudMsg(m,true)}catch(e){}};
const AFX={
 blinde:{n:'Blindé',col:'#9ab8ff',tag:'🛡'},enrage:{n:'Enragé',col:'#ff6a4a',tag:'🔥'},vampire:{n:'Vampire',col:'#d070ff',tag:'🩸'},
 explosif:{n:'Explosif',col:'#ffb040',tag:'💥'},regen:{n:'Régénérant',col:'#6aff9a',tag:'✚'}};
const AFK=Object.keys(AFX);
function initEnemy(e){if(e.s2)return;e.s2=1;e.flank=Math.random()<.5?1:-1;e.role=({shoot:'archer',charge:'brute',jump:'bondisseur',slam:'colosse',boom:'kamikaze'})[e.pat]||'guerrier';
 if((e.elite||e.rare||e.opt)&&!e.boss&&!e.minion){const n=e.opt?2:1;e.afx=[];const pool=AFK.slice();for(let i=0;i<n;i++)e.afx.push(pool.splice((Math.random()*pool.length)|0,1)[0]);
  if(e.afx.includes('blinde')){e.shield=Math.round(e.mhp*.35)}
  if(e.afx.includes('enrage')){e.spd*=1.22;e.atk*=1.2}
  e.s2name=e.afx.map(a=>AFX[a].tag+AFX[a].n).join(' ')}}
S2.AFX=AFX;
const _de=dmgEnemy;dmgEnemy=function(e,amt,el,o){if(e&&e.shield>0&&!e.dead){const a=Math.min(e.shield,amt*.7);e.shield-=a;amt-=a;if(e.shield<=0){ftxt(e.x,e.y-e.r-24,'Bouclier brisé','#9ab8ff',14);ring(e.x,e.y,e.r+30,'#9ab8ff',.4);AU.sfx('parry')}}return _de(e,amt,el,o)};
const _ea=enemyAI;enemyAI=function(e,dt){initEnemy(e);const P=G.p;
 if(!e.dead&&!e.boss&&e.state!=='sleep'){
  const dP=Math.hypot(e.x-P.x,e.y-P.y);
  if(e.aggro&&!e.alerted){e.alerted=true;let n=0;for(const m of G.ents){if(m===e||m.dead||m.boss||m.aggro||m.state==='sleep')continue;if(Math.hypot(m.x-e.x,m.y-e.y)<260&&n<6){m.aggro=true;m.state='chase';m.alerted=true;n++}}
   if(n&&(e.elite||e.afx)){ftxt(e.x,e.y-e.r-30,'CRI DE GUERRE !','#ffb050',15);ring(e.x,e.y,160,'#ffb050',.5);G.ents.forEach(m=>{if(!m.dead&&!m.boss&&Math.hypot(m.x-e.x,m.y-e.y)<200){m.wcry=6}})}}
  if(e.wcry>0){e.wcry-=dt}
  if(!e.elite&&!e.rare&&!e.minion&&e.aggro&&!e.fled&&e.hp<e.mhp*.2&&e.state!=='wind'&&e.state!=='dash'&&e.state!=='jmp'&&Math.random()<dt*2){e.fled=true;e.flee=2.2;ftxt(e.x,e.y-e.r-22,'…','#ccc',16)}
  if(e.flee>0){e.flee-=dt;const a=Math.atan2(e.y-P.y,e.x-P.x);moveE(e,Math.cos(a)*e.spd*1.1,Math.sin(a)*e.spd*1.1,dt);e.mv=true;e.fx=Math.cos(a)>=0?1:-1;e.hp=Math.min(e.mhp,e.hp+e.mhp*.02*dt);e.flash=Math.max(0,e.flash-dt);return}
  if(e.state==='chase'&&e.role!=='archer'&&dP>e.r+70&&dP<420&&!(e.st.freeze>0||e.st.stun>0)){const a=Math.atan2(P.y-e.y,P.x-e.x)+Math.PI/2*e.flank;const k=Math.min(1,(dP-e.r-70)/160)*.42;moveE(e,Math.cos(a)*e.spd*k,Math.sin(a)*e.spd*k,dt)}
  if(G.ents.length<60&&Math.random()<dt*6){for(const m of G.ents){if(m===e||m.dead||m.boss)continue;const d=Math.hypot(m.x-e.x,m.y-e.y);if(d<e.r+m.r&&d>.1){moveE(e,(e.x-m.x)/d*60,(e.y-m.y)/d*60,dt)}}}
  if(e.afx&&e.aggro){if(e.afx.includes('regen')&&e.hp<e.mhp)e.hp=Math.min(e.mhp,e.hp+e.mhp*.025*dt)}
  if(e.wcry>0){e.cdAtk-=dt*.4}}
 return _ea(e,dt)};
const _dp=dmgPlayer;dmgPlayer=function(amt,src,o){if(S2.guardT>0)amt*=.8;if(src&&src.wcry>0)amt*=1.15;const hp0=G.p.hp,r=_dp(amt,src,o);if(r&&src&&src.afx&&src.afx.includes('vampire')&&!src.dead){const d=hp0-G.p.hp;if(d>0){src.hp=Math.min(src.mhp,src.hp+d*2);ftxt(src.x,src.y-src.r-16,'+'+Math.round(d*2),'#d070ff',12)}}
 return r};
const RESCUE=240;
const _pd=playerDie;playerDie=function(){if(S2.canRescue()){S2.rescue();return}_pd()};
S2.canRescue=function(){const s=G.sv,x=SXq();return !!(x&&s.humans&&s.humans.some(h=>h.joined!==false)&&(x.rescueT||0)<=Date.now()-RESCUE*1000)};
S2.rescue=function(){const s=G.sv,x=SXq();if(!x||!s.humans||!s.humans.length)return false;if((x.rescueT||0)>Date.now()-RESCUE*1000)return false;const h=s.humans.find(h=>h.joined!==false);if(!h)return false;
 x.rescueT=Date.now();const P=G.p;P.alive=true;P.state='free';G.paused=false;P.hp=Math.round(G.st.hp*.4);P.inv=2.2;P.buf={};G.combatT=0;hudUpdateAll();ring(P.x,P.y,120,'#ffe9a0',.8);spark(P.x,P.y-10,'#ffe9a0',30,220,.8,4);AU.sfx('level');big(h.name+' te relève ! « '+(h.line||'Debout !')+' »');try{ovHide()}catch(e){}
 bondAdd(h.id,'*',3);return true};
function lootTier(e){const t=e.tier||1;let r=Math.random(),b=e.boss?2:e.elite||e.rare||e.opt?1:0;if(e.boss||e.opt)b+=r<.35?1:0;else if(r<.12+t*.03)b+=1;return Math.min(3,b)}
const _k2=killEnemy;killEnemy=function(e){const was=e.dead;_k2(e);if(was||!G.sv||e.exploded||e.minion)return;
 const drops=[];let chance=e.boss?1:e.opt?1:e.elite?.5:e.rare?.4:.045+(e.tier||1)*.004;
 if(Math.random()<chance){const n=e.boss?2+(Math.random()<.5?1:0):e.opt?2:1;for(let i=0;i<n;i++){const sl=SLOTS[(Math.random()*8)|0][0];drops.push('xa_'+sl+lootTier(e))}}
 if(Math.random()<(e.elite||e.boss?.5:.1))drops.push(Math.random()<.5?'viande':'appat');
 if(e.boss&&Math.random()<.6)drops.push('foi');
 if(e.opt)drops.push('foi','foi');
 if(e.afx&&e.afx.includes('explosif')){G.tele.push({kind:'circle',x:e.x,y:e.y,r:110,t:0,dur:.8,dmg:e.atk*1.4,el:e.el,kb:200});ftxt(e.x,e.y-e.r-20,'BOUM','#ffb040',16)}
 drops.forEach(id=>G.pk.push({kind:'item',item:id,n:1,x:e.x,y:e.y,vx:rnd(-80,80),vy:rnd(-80,80),t:0,rar:IT[id].r||null}));
 if(drops.some(id=>IT[id].tier>=2))hudMsg('Butin exceptionnel !',true);
 const hs=(G.sv.humans||[]);for(let i=0;i<hs.length;i++)for(let j=i+1;j<hs.length;j++)bondAdd(hs[i].id,hs[j].id,e.elite?3:1)};
const BOND=x=>(x.bond=x.bond||{});
function bondAdd(a,b,n){const x=SXq();if(!x)return;const k=a<b?a+'|'+b:b+'|'+a,B=BOND(x);B[k]=(B[k]||0)+n}
S2.bond=(a,b)=>{const x=SXq(),k=a<b?a+'|'+b:b+'|'+a;return x?(BOND(x)[k]||0):0};
const COMBO=[['fire','water','Vapeur brûlante','#cfd8e8',e=>{aoe(e,150,1.5,'water');slowAll(e,150,2.5)}],
 ['fire','ice','Fusion','#ff9a6a',e=>{hit(e,2.6,'fire')}],['thunder','water','Choc des marées','#6ad0ff',e=>{aoe(e,170,1.2,'thunder');stunAll(e,170,.9)}],
 ['wind','fire','Brasier','#ff7136',e=>{aoe(e,170,1.4,'fire');burnAll(e,170)}],['wind','ice','Blizzard','#bff0ff',e=>{aoe(e,190,1.1,'ice');slowAll(e,190,3)}],
 ['ice','water','Marée gelée','#8be8ff',e=>{aoe(e,150,1,'ice');freezeAll(e,150,1.3)}],['forest','water','Floraison','#7dff9a',()=>healParty(.18)],
 ['thunder','wind','Tempête','#ffe34d',e=>chain(e,4,1.3)],['dark','fire','Ombre ardente','#c070ff',e=>{hit(e,2,'dark');aoe(e,110,.8,'fire')}],['dark','ice','Ombre glacée','#a0c8ff',e=>{hit(e,1.8,'ice');freezeAll(e,100,1)}],
 ['dark','thunder','Foudre noire','#b080ff',e=>chain(e,3,1.6)],['dark','wind','Lame d’ombre','#c8c8ff',e=>hit(e,2.4,'dark')],['dark','water','Marée noire','#6a6ac0',e=>{aoe(e,150,1.2,'dark');slowAll(e,150,3)}],
 ['forest','fire','Embrasement','#ff9a40',e=>{aoe(e,150,1.5,'fire');burnAll(e,150)}],['forest','thunder','Racines vives','#c8ff6a',e=>{aoe(e,150,1.1,'forest');stunAll(e,150,.8)}],['forest','ice','Givre vivant','#a0ffd0',e=>{aoe(e,150,1.1,'ice');slowAll(e,150,3)}],['forest','wind','Pollen','#b0ffb0',()=>healParty(.1)]];
const nearE=(c,r)=>G.ents.filter(m=>!m.dead&&m.state!=='sleep'&&Math.hypot(m.x-c.x,m.y-c.y)<r+m.r);
function hit(e,k,el){_de(e,G.st.atk*k*(S2.cmul||1),el,{crit:true,nohs:true,src:'combo'})}
function aoe(e,r,k,el){const col=EL[el]?EL[el].col:'#fff';ring(e.x,e.y,r,col,.5);spark(e.x,e.y-10,col,22,180,.6,3);nearE(e,r).forEach(m=>_de(m,G.st.atk*k*(S2.cmul||1),el,{nohs:true,src:'combo'}))}
function slowAll(e,r,t){nearE(e,r).forEach(m=>applySt(m,'slow',t))}function stunAll(e,r,t){nearE(e,r).forEach(m=>applySt(m,'stun',t))}function freezeAll(e,r,t){nearE(e,r).forEach(m=>applySt(m,'freeze',t))}function burnAll(e,r){nearE(e,r).forEach(m=>applySt(m,'burn',3))}
function chain(e,n,k){let cur=e,used=new Set();for(let i=0;i<n;i++){used.add(cur);_de(cur,G.st.atk*k*(S2.cmul||1),'thunder',{nohs:true,src:'combo'});spark(cur.x,cur.y-10,'#ffe34d',10,140,.4,3);const nx=G.ents.find(m=>!m.dead&&!used.has(m)&&m.state!=='sleep'&&Math.hypot(m.x-cur.x,m.y-cur.y)<220);if(!nx)break;cur=nx}}
function healParty(f){const P=G.p;P.hp=Math.min(G.st.hp,P.hp+G.st.hp*f);ftxt(P.x,P.y-30,'+'+Math.round(G.st.hp*f),'#7dff9a',16);ring(P.x,P.y,100,'#7dff9a',.6);spark(P.x,P.y-10,'#7dff9a',16,100,.7,3)}
const QUIPS={tirian:['Sur ta gauche !','Je te couvre.','Ils plient !'],selene:['Respire, je suis là.','Que les eaux te guident.','Tiens bon.'],vargan:['Haha ! Encore !','Rien ne me brise !','À moi la première !'],ilia:['Cible verrouillée.','Je ne rate jamais.','Silence… tir.']};
let cT=6,qT=14;
S2.companionTick=function(dt){const s=G.sv;if(!s||G.mode!=='play'||!G.p||!G.p.alive)return;const hs=(s.humans||[]).filter(h=>h.joined!==false);if(!hs.length)return;
 if(S2.guardT>0)S2.guardT-=dt;cT-=dt;qT-=dt;const P=G.p;const tg=G.ents.filter(m=>!m.dead&&m.state!=='sleep'&&m.aggro&&Math.hypot(m.x-P.x,m.y-P.y)<340).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
 if(!tg)return;
 const tank=hs.find(h=>h.el==='fire'||h.cls==='guerrier');if(tank&&!S2.tauntCd){S2.tauntCd=1;setTimeout(()=>S2.tauntCd=0,11000);S2.guardT=4;ftxt(P.x,P.y-40,tank.name+' : provocation !','#ffb050',13);ring(P.x,P.y,130,'#ffb050',.5)}
 const healer=hs.find(h=>h.el==='water'||h.el==='forest');if(healer&&P.hp<G.st.hp*.6&&!S2.healCd){S2.healCd=1;setTimeout(()=>S2.healCd=0,12000);healParty(.12);ftxt(P.x,P.y-52,healer.name+' te soigne','#7dff9a',12)}
 if(cT>0)return;cT=Math.max(5,9-hs.length);
 const els=hs.map(h=>({el:h.el,id:h.id,name:h.name}));let best=null;
 for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i],b=els[j];const c=COMBO.find(c=>(c[0]===a.el&&c[1]===b.el)||(c[0]===b.el&&c[1]===a.el));if(c){const bd=S2.bond(a.id,b.id);if(!best||bd>best.bd)best={c,a,b,bd}}}
 if(best){S2.cmul=1+Math.min(1.5,best.bd/50);best.c[4](tg);big('COMBO · '+best.c[2]+'  ('+best.a.name+' + '+best.b.name+')');AU.sfx('boom');G.shake=Math.max(G.shake||0,4);bondAdd(best.a.id,best.b.id,2);S2.cmul=1}
 else{const h=hs[(Math.random()*hs.length)|0];aoe(tg,100,.9,h.el);ftxt(P.x,P.y-40,h.name+' : attaque !','#fff',12)}
 if(qT<=0){qT=18;const h=hs[(Math.random()*hs.length)|0],q=QUIPS[h.id];if(q)ftxt(P.x,P.y-62,h.name+' : « '+q[(Math.random()*q.length)|0]+' »','#ffe9a0',12)}};
const _up2=update;update=function(dt){_up2(dt);try{S2.companionTick(dt)}catch(e){console.error(e)}};
S2.combos=COMBO.map(c=>({a:c[0],b:c[1],n:c[2]}));
/* ===================== DRAGONS, FAMILIERS, APPRIVOISEMENT ===================== */
const STAGES=['Dragonnet','Jeune dragon','Dragon adulte','Dragon ancien'],SCALE=[.4,.65,1,1.45],NEEDXP=[300,1300,4200,1e9];
const DEL=['fire','ice','thunder','forest','dark','water'];
const DRN={fire:'Braise',ice:'Givrine',thunder:'Foudroyant',forest:'Sylvestre',dark:'Ombrelune',water:'Azurine'};
const DX=()=>{const x=SXq();return x&&x.dragon};
const ELCOL=el=>(EL[el]&&EL[el].col)||'#ff6a3a';
function makeDragon(stage,colStr){if(window.GX&&GX.dragon){const g=GX.dragon(colStr,{young:stage<=1});g.scale.setScalar(SCALE[stage]||1);g.userData.sc=SCALE[stage]||1;return g}const g=new THREE.Group(),col=new THREE.Color(colStr);
 const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62,metalness:.06,flatShading:true},o||{}));
 const body=M(col),belly=M(col.clone().lerp(new THREE.Color(0xffe9b0),.6)),dark=M(col.clone().multiplyScalar(.55)),horn=M(0xf3ead0,{roughness:.5});
 const eye=new THREE.MeshBasicMaterial({color:0xfff07a});
 const sp=(r,sx,sy,sz,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);(p||g).add(o);return o};
 const bx=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||g).add(o);return o};
 const cone=(r,h,m,x,y,z,rx,p)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,6),m);o.position.set(x,y,z);o.rotation.x=rx||0;(p||g).add(o);return o};
 sp(1,15,13,29,body,0,32,0);sp(1,12,7,24,belly,0,25,2);
 /* cou + tête */
 for(let i=0;i<4;i++)sp(1,7-i*.6,7-i*.6,9,body,0,38+i*5.5,22+i*7.5);
 const head=new THREE.Group();head.position.set(0,61,50);g.add(head);
 bx(11,9,15,body,0,0,0,head);bx(8,6,13,body,0,-1.5,12,head);const jaw=new THREE.Group();jaw.position.set(0,-4,3);head.add(jaw);bx(7,3,13,dark,0,-1,6,jaw);
 [-1,1].forEach(s=>{sp(1.7,1,1,1,eye,s*4.6,2.5,4,head);cone(1.6,11,horn,s*4,5,-6,-1.1,head);bx(1.4,1.4,2,dark,s*2,.5,18.5,head)});
 for(let i=0;i<5;i++)cone(1.8-i*.15,5,horn,0,5+(i<2?0:-.5),-5+i*-3.4,0,head).position.y=4.5;
 /* épines */
 for(let i=0;i<9;i++)cone(2.3-i*.12,6,dark,0,43-Math.abs(i-3)*.4+ (i>5?-(i-5)*2:0),24-i*6.2,0);
 /* queue articulée */
 const tail=[];let par=g,px=0,py=30,pz=-26;for(let i=0;i<8;i++){const t=new THREE.Group();t.position.set(0,i?0:py,i?-7.5+(-i*.15):pz);par.add(t);sp(1,7.5-i*.75,7-i*.7,9,i%2?body:body,0,0,-3,t);if(i<6)cone(1.6-i*.12,4.5,dark,0,5.6-i*.5,-3,0,t);tail.push(t);par=t}
 cone(3,9,horn,0,0,-8,-Math.PI/2,par);
 /* pattes */
 [[-9,13],[9,13],[-9,-14],[9,-14]].forEach(([x,z],i)=>{const l=new THREE.Group();l.position.set(x,22,z);g.add(l);bx(6,13,7,body,0,-6,0,l);bx(7,3,10,dark,0,-14,2,l);[-2,0,2].forEach(c=>cone(.9,3.4,horn,c,-15,7,Math.PI/2,l))});
 /* ailes */
 const wings=[];[-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*10,44,6);g.add(w);
  const pts=[[0,0,0],[34*s,16,-8],[62*s,26,-22],[82*s,14,-38],[88*s,-6,-52],[8*s,-6,-24]];const geo=new THREE.BufferGeometry();const P=pts;
  const tri=[[0,1,2],[0,2,3],[0,3,4],[0,4,5]];const pos=[];tri.forEach(t=>t.forEach(i=>pos.push(...P[i])));geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  const mem=new THREE.Mesh(geo,M(col.clone().lerp(new THREE.Color(0x222222),.25),{side:THREE.DoubleSide,roughness:.8,transparent:true,opacity:.93}));w.add(mem);
  [1,2,3,4].forEach(i=>{const a=new THREE.Vector3(...P[0]),b=new THREE.Vector3(...P[i]),len=a.distanceTo(b),m=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.6,len,5),dark);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.lookAt(b);m.rotateX(Math.PI/2);w.add(m)});
  wings.push(w)});
 g.userData={head,jaw,tail,wings,col:colStr};g.scale.setScalar(SCALE[stage]||1);g.userData.sc=SCALE[stage]||1;return g}
function animDragon(m,tm,fly,moving,breath){const u=m.userData;if(u.gx)return GX.animDragon(m,tm,fly,moving,breath);const f=fly?1:.35,sp=fly?7.5:2.2;u.wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.z=-s*(fly?Math.sin(tm*sp)*.85-.1:.55+Math.sin(tm*sp)*.07);w.rotation.y=-s*(fly?.18:.5)});
 u.tail.forEach((t,i)=>{t.rotation.y=Math.sin(tm*(fly?3:2)-i*.55)*(.16+i*.015)*(moving?1.4:1);t.rotation.x=(fly?.03:0)+Math.sin(tm*1.6-i*.4)*.03});
 u.head.rotation.x=breath?-.18+Math.sin(tm*18)*.03:Math.sin(tm*1.3)*.05;u.jaw.rotation.x=breath?.55:Math.max(0,Math.sin(tm*1.1))*.08;m.position.y+=0}
S2.makeDragon=makeDragon;S2.animDragon=animDragon;
/* ----- œuf : apparition au château, éclosion par la marche ----- */
const EGGX=LM.chateau;
function eggSync(){const x=SXq(),s=G.sv;if(!x||!s||!OWo()||!G.p)return;const own=x.dragon||x.egg||s.inv.oeuf>0,has=G.pk.some(p=>p.kind==='node'&&p.item==='oeuf'),P=G.p,near=Math.hypot(P.x-EGGX.x,P.y-EGGX.y)<1500;
 if(!own&&near&&!has)G.pk.push({kind:'node',item:'oeuf',x:EGGX.x+60,y:EGGX.y-40,ph:0});else if(has&&(own||!near))G.pk=G.pk.filter(p=>!(p.kind==='node'&&p.item==='oeuf'));
 if(!x.egg&&!x.dragon&&s.inv.oeuf>0){x.egg={d:0,need:12000};hudMsg('Œuf de dragon obtenu ! Marche avec lui : il éclora (≈ 1 minute de marche).',true)}}
let lastP=null;
function hatchTick(dt){const x=SXq(),P=G.p;if(!x||!P)return;if(x.egg&&!x.dragon){if(lastP){const d=Math.hypot(P.x-lastP[0],P.y-lastP[1]);if(d<400)x.egg.d+=d*(G.mounted?.5:1)}
  if(x.egg.d>=x.egg.need){const el=DEL[(Math.random()*DEL.length)|0];x.dragon={stage:0,xp:0,el,name:DRN[el],t:Date.now()};addItem('oeuf',-(G.sv.inv.oeuf||0));x.egg=null;big('L’œuf éclot : '+x.dragon.name+', un dragonnet '+(EL[el]&&EL[el].n||el)+' est né !');AU.sfx('level');spark(P.x,P.y-10,ELCOL(el),40,240,1,4);ring(P.x,P.y,140,ELCOL(el),.9);recalc();SAVE.save()}}
 lastP=[P.x,P.y]}
S2.eggPct=()=>{const x=SXq();return x&&x.egg?Math.min(100,Math.round(x.egg.d/x.egg.need*100)):0};
/* ----- croissance ----- */
S2.dragonXp=function(n){const x=SXq(),d=x&&x.dragon;if(!d||n<=0)return;d.xp+=n;while(d.stage<3&&d.xp>=NEEDXP[d.stage]){d.xp-=NEEDXP[d.stage];d.stage++;big(d.name+' évolue : '+STAGES[d.stage]+' !'+(d.stage===2?' Tu peux le chevaucher et voler (bouton 🐉).':''));AU.sfx('level');G.shake=8;recalc();if(S2.dm){S2.dm.parent&&S2.dm.parent.remove(S2.dm);S2.dm=null}}};
S2.feedDragon=function(item){const s=G.sv,d=DX();if(!d||!(s.inv[item]>0))return;addItem(item,-1);S2.dragonXp(item==='foi'?260:35);AU.sfx('pick');S2.panel('dra')};
const _kd=killEnemy;killEnemy=function(e){const was=e.dead;_kd(e);if(!was&&DX())S2.dragonXp(Math.ceil((e.xp||5)/4)*(e.elite?2:1))};
/* ----- monture / vol ----- */
G.flyY=0;
function dragonCan(){const d=DX();return d&&d.stage>=1}
S2.mountDragon=function(){const d=DX();if(!d){hudMsg('Tu n’as pas de dragon. Cherche l’œuf au château en ruines.');return}if(d.stage<1){hudMsg(d.name+' est encore un nouveau-né : nourris-le (viande) pour qu’il puisse te porter.');return}
 if(G.mounted==='dragon'){G.landing=true;return}if(G.mounted)window.SXmount&&SXmount();if(G.combatT>0){hudMsg('Pas en plein combat !');return}G.mounted='dragon';G.landing=false;recalc();AU.sfx('roar');hudMsg(d.name+' déploie ses ailes !',true)};
const _rc2=recalc;recalc=function(){_rc2();const d=DX();if(G.st&&G.mounted==='dragon'&&d)G.st.spd*=[0,1.8,2.5,3.1][d.stage]};
const _bl=blocked;blocked=function(x,y,r){if(G.mounted==='dragon'&&G.flyY>70)return false;return _bl(x,y,r)};
const _hs=window.horseSync;window.horseSync=function(dt,tm){const m=G.mounted;if(m==='dragon')G.mounted=false;_hs(dt,tm);G.mounted=m};
const _sm=window.SXmount;window.SXmount=function(){if(G.mounted==='dragon'){S2.mountDragon();return}_sm()};
/* le cheval ne se désactive plus quand on monte un dragon (attaque = souffle) */
const _upD=update;update=function(dt){let breath=false;if(G.mounted==='dragon'&&G.mode==='play'&&G.p){breath=!!(inp.down.atk||inp.press.atk);inp.press.atk=false;inp.down.atk=false;inp.press.dodge=false;if(inp.press.act&&G.flyY>60){inp.press.act=false}
  G.dragonBreath=breath}
 _upD(dt);try{dragonTick(dt)}catch(e){if(!window.__ed){window.__ed=1;console.error(e)}}};
let bT=0,dm=null;
function dragonTick(dt){if(!OWo()||!G.p||G.mode!=='play')return;const x=SXq(),d=DX(),P=G.p;
 const want=(G.mounted==='dragon'&&!G.landing)?Math.max(20,(d&&d.stage>=3?210:150)+(S2.alt||0)):0;G.flyY+=(want-G.flyY)*Math.min(1,dt*2.2);if(G.flyY<1&&!want)G.flyY=0;
 if(G.mounted==='dragon'&&G.landing&&G.flyY<6){G.mounted=false;G.landing=false;G.flyY=0;recalc();AU.sfx('step')}
 G.dragonFly=G.mounted==='dragon'&&G.flyY>60;
 if(G.mounted==='dragon'&&!P.alive){G.mounted=false;G.flyY=0;recalc()}
 if(G.mounted==='dragon'&&G.dragonBreath){bT-=dt;if(bT<=0){bT=.16;const a=P.face,el=d.el,dmg=G.st.atk*(.3+.16*d.stage);for(let k=-1;k<=1;k++)spawnProj({x:P.x+Math.cos(a)*50,y:P.y+Math.sin(a)*50,a:a+k*.16+rnd(-.05,.05),spd:430,life:.6,dmg,el,rad:16,own:'p',col:ELCOL(el),fly:1,pierce:1});if(Math.random()<.3)AU.sfx('dragon')}}
 /* compagnon dragon : souffle automatique */
 if(d&&G.mounted!=='dragon'&&d.stage>=0){d.cd=(d.cd||0)-dt;if(d.cd<=0){let b=null,bd=330;for(const e of G.ents){if(e.dead||e.state==='sleep'||!e.aggro)continue;const q=Math.hypot(e.x-P.x,e.y-P.y);if(q<bd){bd=q;b=e}}
  if(b){d.cd=3.2-d.stage*.35;const fx=S2.fol?S2.fol.x:P.x,fy=S2.fol?S2.fol.y:P.y;spawnProj({x:fx,y:fy,a:Math.atan2(b.y-fy,b.x-fx),spd:420,life:.9,dmg:G.st.atk*(.5+.35*d.stage),el:d.el,rad:14+d.stage*3,own:'p',col:ELCOL(d.el),fly:1});AU.sfx('dragon')}}}
 /* stat : un dragon adulte augmente légèrement l'attaque */}
const _s32=sync3D;sync3D=function(dt,tm){_s32(dt,tm);try{dragonSync(dt,tm);wildSync(dt,tm)}catch(e){if(!window.__ed2){window.__ed2=1;console.error(e)}}};
S2.fol=null;
function dragonSync(dt,tm){const d=DX(),P=G.p;if(!d||!OWo()||!P){if(dm)dm.visible=false;return}
 if(!dm||dm.userData.key!==d.stage+d.el){if(dm&&dm.parent)dm.parent.remove(dm);dm=makeDragon(d.stage,ELCOL(d.el));dm.userData.key=d.stage+d.el;S2.dm=dm}
 const mounted=G.mounted==='dragon';
 if(mounted){if(dm.parent!==SY.heroGrp){SY.heroGrp.add(dm)}dm.position.set(0,-12*dm.userData.sc,0);dm.rotation.y=SY.hero?SY.hero.rotation.y:0;dm.visible=true;SY.heroGrp.position.y+=G.flyY;
  animDragon(dm,tm,G.flyY>20,P.moving,G.dragonBreath);if(SY.hero)SY.hero.position.y=Math.max(SY.hero.position.y,0)+0;
  /* caméra un peu plus haute en vol */
  R3.cam.position.y+=G.flyY}
 else{if(dm.parent!==R3.scene){R3.scene.add(dm)}
  if(!S2.fol)S2.fol={x:P.x-60,y:P.y+30,ry:0};const f=S2.fol,ox=-70*Math.cos(P.face||0)-35,oy=-70*Math.sin(P.face||0)+30,tx=P.x+ox,ty=P.y+oy,dd=Math.hypot(tx-f.x,ty-f.y);const mv=dd>14;
  if(mv){const sp=Math.min(380,dd*3.2);f.x+=(tx-f.x)/dd*sp*dt;f.y+=(ty-f.y)/dd*sp*dt;f.ry=faceRot(Math.atan2(ty-f.y,tx-f.x))}if(dd>700){f.x=tx;f.y=ty}
  const fl=d.stage>=1||mv;dm.visible=true;dm.position.set(f.x,hAt(f.x,f.y)+(fl?30*dm.userData.sc+Math.sin(tm*2.4)*4:0),f.y);dm.rotation.y=lerpAng(dm.rotation.y,mv?f.ry:faceRot(P.face||0),Math.min(1,dt*6));animDragon(dm,tm,fl&&mv||d.stage>=2&&false||fl,mv,false)}}
/* ----- apprivoisement : créatures sauvages ----- */
const WILD={clairiere:['louveteau','lueur'],collines:['renard','aiglon'],marais:['grenouille'],ruines:['chat'],givre:['yeti']};
const wild=[];S2.wild=wild;let wT=3;
function wildSpawn(dt){const P=G.p;wT-=dt;if(wT>0)return;wT=14;const k=G.zk;const near=wild.filter(w=>Math.hypot(w.x-P.x,w.y-P.y)<1600);if(near.length>=2||wild.length>=4)return;
 const list=(WILD[k]||WILD.clairiere).filter(id=>FAMS[id]),id=list[(Math.random()*list.length)|0];if(!id)return;
 for(let t=0;t<10;t++){const a=Math.random()*TAU,r=500+Math.random()*500,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  if(!OW.owH||OW.owH(x,y)<=-4||(OW.nearVillage&&OW.nearVillage(x,y)))continue;const m=makeFamModel(id);R3.scene.add(m);const el=document.createElement('div');el.className='s2w';el.style.cssText='position:absolute;left:0;top:0;transform:translate(-50%,-100%);white-space:nowrap;font:600 12px system-ui;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;will-change:transform';SY.lay.appendChild(el);
  wild.push({id,x,y,hx:x,hy:y,m,el,ph:Math.random()*6,t:0,fail:0,ry:0,lx:x,ly:y});return}}
function wildSync(dt,tm){if(!OWo()||!G.p||G.mode!=='play'){wild.forEach(w=>{w.m.visible=false;w.el.style.display='none'});return}const P=G.p,s=G.sv;wildSpawn(dt);eggSync();hatchTick(dt);
 let target=null,td=1e9;
 for(let i=wild.length-1;i>=0;i--){const w=wild[i],d=Math.hypot(w.x-P.x,w.y-P.y);if(d>2300||w.gone){R3.scene.remove(w.m);w.el.remove();wild.splice(i,1);continue}
  w.t+=dt;/* errance */const a=Math.sin(w.t*.4+w.ph)*3,sp=w.fleeT>0?170:(d<260?-30:28);if(w.fleeT>0){w.fleeT-=dt;const ar=Math.atan2(w.y-P.y,w.x-P.x);w.x+=Math.cos(ar)*sp*dt;w.y+=Math.sin(ar)*sp*dt;w.ry=faceRot(ar)}else{const ax=w.hx+Math.cos(w.t*.3+w.ph)*90,ay=w.hy+Math.sin(w.t*.27+w.ph)*90,dd=Math.hypot(ax-w.x,ay-w.y);if(dd>3){w.x+=(ax-w.x)/dd*26*dt;w.y+=(ay-w.y)/dd*26*dt;w.ry=faceRot(Math.atan2(ay-w.y,ax-w.x))}}
  const fl=w.id==='lueur'||w.id==='aiglon';w.m.visible=true;w.m.position.set(w.x,hAt(w.x,w.y)+(fl?28+Math.sin(tm*3+w.ph)*5:0),w.y);w.m.rotation.y=lerpAng(w.m.rotation.y,w.ry,Math.min(1,dt*8));w.m.scale.setScalar(1.1);animFam(w.m,w.id,tm,fl);
  const pr=d<520?proj2(w.x,hAt(w.x,w.y)+54,w.y):null;if(pr){w.el.style.display='block';w.el.textContent='✨ '+FAMS[w.id].n+' sauvage';w.el.style.transform='translate('+(pr[0]|0)+'px,'+(pr[1]|0)+'px) translate(-50%,-100%)'}else w.el.style.display='none';
  if(d<120&&d<td&&!(s.fams&&s.fams[w.id]&&false)){td=d;target=w}}
 S2.tameT=target;tameBtn(!!target&&P.alive&&!G.mounted)}
function tameBtn(on){let b=document.getElementById('bTame');if(!b){const c=document.getElementById('ctl');if(!c)return;b=document.createElement('div');b.id='bTame';b.className='btn';b.style.cssText='left:calc(50% - 60px);bottom:calc(max(26px,env(safe-area-inset-bottom)) + 150px);width:auto;min-width:120px;height:44px;border-radius:22px;padding:0 14px;display:none;align-items:center;justify-content:center;background:linear-gradient(#ffb04a,#c0601a);border:2px solid #ffe0a0;color:#fff;font:700 14px system-ui;z-index:30';b.addEventListener('pointerdown',e=>{e.preventDefault();S2.tame()});c.appendChild(b)}
 const has=G.sv&&G.sv.inv.appat>0;b.style.display=on?'flex':'none';if(on)b.textContent=has?'🍖 Apprivoiser (appât)':'🤝 Apprivoiser'}
S2.tame=function(){const w=S2.tameT,s=G.sv;if(!w)return;const bait=s.inv.appat>0;if(bait)addItem('appat',-1);const ch=Math.min(.92,.22+(bait?.45:0)+(w.fail*.12)+(s.lvl>=10?.05:0));
 if(Math.random()<ch){const id=w.id;if(!s.fams[id]){s.fams[id]={lv:1,xp:0};if(!s.act.length){s.act.push(id);spawnFams()}}else{s.fams[id].xp+=60}w.gone=true;ring(w.x,w.y,90,'#ffe9a0',.7);spark(w.x,w.y-12,'#ffe9a0',26,200,.8,3);AU.sfx('level');big(FAMS[id].n+' est apprivoisé ! (onglet Familiers pour l’équiper)');
  S2.qEvent('tame');recalc();SAVE.save()}
 else{w.fail++;w.fleeT=3.5;ftxt(w.x,w.y-30,'Il s’enfuit !','#ffb0b0',15);AU.sfx('hurt')}};
/* évolution visuelle des familiers niveau 15 */
const _s33=sync3D;sync3D=function(dt,tm){_s33(dt,tm);try{if(SY.fams)SY.fams.forEach((o,f)=>{if(famLvl(f.id)>=15)o.m.scale.multiplyScalar(1.22)})}catch(e){}};
S2.feedFam=function(id){const s=G.sv;if(!(s.inv.viande>0))return;addItem('viande',-1);try{famGain(40)}catch(e){}AU.sfx('pick');S2.panel('dra')};
/* ===================== ROYAUMES : territoires, armées, économie, politique autonome ===================== */
const FAC={
 salazar:{n:'Empire de Salazar',ic:'🦅',col:'#c8402a',reg:'ruines',cap:'Fort-Salazar',bias:{war:1.6,gift:.7}},
 givre:{n:'Clans du Givre',ic:'🐺',col:'#7ab8ff',reg:'givre',cap:'Frimar',bias:{war:1.2,gift:.9}},
 brume:{n:'Cité des Brumes',ic:'🐸',col:'#5fbf6a',reg:'marais',cap:'Brumelac',bias:{war:.7,gift:1.5}},
 orelia:{n:'Ligue d’Orélia',ic:'🌾',col:'#e0b040',reg:'collines',cap:'Orélia',bias:{war:.5,gift:1.2}}};
const FK=Object.keys(FAC);
const TRAITS={belliqueux:{n:'Belliqueux',w:1.8,t:.8},marchand:{n:'Marchand',w:.6,t:1.1},prudent:{n:'Prudent',w:.5,t:1},perfide:{n:'Perfide',w:1.2,t:1.7},sage:{n:'Sage',w:.4,t:.6}};
const TK=Object.keys(TRAITS);
const MN=['Aldric','Brenna','Caelan','Dagna','Eryk','Fenna','Gorun','Hilde','Ivor','Jarna','Kolm','Liora','Marek','Nessa','Osric','Petra','Roland','Sigrun','Torin','Ysolde'];
const rnd1=a=>a[(Math.random()*a.length)|0];
const OPS=[ // [id,nom,région,angle°,rayon,owner]
 ['c1','Camp des Corbeaux','clairiere',25,1500,'free'],['c2','Tour du Guet','clairiere',115,1700,'free'],['c3','Gué des Marchands','clairiere',200,1600,'free'],['c4','Fortin des Chênes','clairiere',295,1800,'free'],
 ['o1','Bergerie fortifiée','collines',20,1100,'orelia'],['o2','Moulin-forteresse','collines',140,1200,'orelia'],['o3','Repaire des loups','collines',260,1300,'free'],
 ['b1','Ponton de Brumelac','marais',40,1100,'brume'],['b2','Tour des Joncs','marais',160,1200,'brume'],['b3','Camp des Mousses','marais',280,1300,'free'],
 ['s1','Bastion de Salazar','ruines',30,1100,'salazar'],['s2','Poste du Défilé','ruines',150,1300,'salazar'],['s3','Ruines du Garde','ruines',270,1200,'free'],
 ['g1','Palissade de Frimar','givre',50,1100,'givre'],['g2','Tour de Glace','givre',170,1200,'givre'],['g3','Grotte des Chasseurs','givre',290,1300,'free']];
const K0=()=>{const x=SXq();if(!x)return null;if(x.pol)return x.pol;
 const rel={},fa={};FK.forEach(a=>{rel[a]={};FK.forEach(b=>{if(a!==b)rel[a][b]=Math.round(rnd(-25,25))})});
 FK.forEach(a=>{const t=rnd1(TK);fa[a]={mil:Math.round(rnd(60,95)),wealth:Math.round(rnd(50,90)),stab:Math.round(rnd(65,90)),ruler:{name:rnd1(MN),age:Math.round(rnd(32,62)),trait:t},heir:{name:rnd1(MN),age:Math.round(rnd(6,28))},relP:Math.round(rnd(-5,15)),war:{},ally:{},nap:{},wT:0}});
 FK.forEach(a=>FK.forEach(b=>{if(a<b){const r=Math.round((rel[a][b]+rel[b][a])/2);rel[a][b]=rel[b][a]=r}}));
 const ops={};OPS.forEach(o=>{ops[o[0]]={own:o[5],gar:o[5]==='free'?3:6,x:0,y:0,cl:0}});
 x.pol={week:1,last:Date.now(),fa,rel,ops,news:[{w:1,t:'Le monde s’éveille : quatre royaumes se disputent les terres, et des bandits tiennent les routes.'}],tax:1,income:0,bonus:0,cnt:0,eco:{boom:0,war:0,famine:0},pRep:0,exp:null};return x.pol};
S2.K0=K0;
/* ---- placement ---- */
const OPP={};S2.OPP=OPP;
function placeOps(){if(!OW.owH||OPP.done)return;OPS.forEach(o=>{const v=OW.VIL.find(v=>v.k===o[2])||{x:7200,y:7000};let a=o[3]*Math.PI/180,x,y,ok=false;for(let i=0;i<18&&!ok;i++){x=v.x+Math.cos(a)*o[4];y=v.y+Math.sin(a)*o[4];const h=OW.owH(x,y);if(h>2&&h<260&&x>500&&y>500&&x<OW.W-500&&y<OW.H-500&&!OW.ARENAS.some(r=>Math.hypot(r.x-x,r.y-y)<500))ok=true;else a+=.35}OPP[o[0]]={id:o[0],n:o[1],k:o[2],x,y}});OPP.done=true}
/* ---- helpers ---- */
const ownerOf=id=>K0().ops[id].own;
S2.K={owned:()=>{const p=K0();return p?Object.values(p.ops).filter(o=>o.own==='player').length:0},
 hasTreaty:()=>{const p=K0();return !!p&&FK.some(f=>p.fa[f].nap.player>p.week||p.fa[f].ally.player)},
 army:()=>{const p=K0(),s=G.sv;let g=0;for(const k in p.ops)if(p.ops[k].own==='player')g+=p.ops[k].gar;return g*10+((s.humans||[]).length)*40+s.lvl*4},
 fac:FAC,OPS,OPP};
function news(t,imp){const p=K0();p.news.unshift({w:p.week,t});if(p.news.length>60)p.news.length=60;if(imp)hudMsg(t,true)}
const stat=(f,k,d)=>{const a=K0().fa[f];a[k]=Math.max(0,Math.min(100,a[k]+d))};
const rel=(a,b,d)=>{const p=K0();p.rel[a][b]=p.rel[b][a]=Math.max(-100,Math.min(100,p.rel[a][b]+d))};
const relP=(f,d)=>{const a=K0().fa[f];a.relP=Math.max(-100,Math.min(100,a.relP+d))};
const atWar=(a,b)=>!!(K0().fa[a].war[b]);
const allied=(a,b)=>!!(K0().fa[a].ally[b]);
function setWar(a,b,on){const p=K0();if(on){p.fa[a].war[b]=p.week;p.fa[b].war[a]=p.week;delete p.fa[a].ally[b];delete p.fa[b].ally[a]}else{delete p.fa[a].war[b];delete p.fa[b].war[a]}}
function ofF(f){const p=K0();return Object.keys(p.ops).filter(k=>p.ops[k].own===f)}
function transfer(id,to,why){const p=K0(),o=p.ops[id],from=o.own;o.own=to;o.gar=Math.max(2,Math.round(o.gar*.4));o.cl=0;updBanner(id);return from}
/* ---- la boucle politique : une « semaine » par tick ---- */
function weekTick(){const p=K0();p.week++;const lang=F=>FAC[F]?FAC[F].n:F;
 FK.forEach(a=>{const f=p.fa[a],o=ofF(a).length;
  f.mil=Math.max(18,Math.min(120,f.mil+rnd(-1,3)+o*.35+(f.mil<50?2:0)-(Object.keys(f.war).length*1.1)));f.wealth=Math.max(10,Math.min(120,f.wealth+rnd(-2,3)+o*.3));f.stab=Math.max(5,Math.min(100,f.stab+rnd(-2,2.5)-(Object.keys(f.war).length)*.8+(f.wealth>70?.5:-.2)));
  f.ruler.age+=1/52;f.heir.age+=1/52;
  /* succession */
  const dp=Math.max(0,(f.ruler.age-62)*.0035)+.0004+(Object.keys(f.war).length?.0008:0);
  if(Math.random()<dp){const old=f.ruler;let ev;if(f.heir.age>=14){f.ruler={name:f.heir.name,age:f.heir.age,trait:Math.random()<.5?old.trait:rnd1(TK)};ev='Succession : '+old.name+' est mort. '+f.ruler.name+' (' + TRAITS[f.ruler.trait].n+') prend la tête de '+lang(a)+'.';f.heir={name:rnd1(MN),age:Math.round(rnd(1,10))};stat(a,'stab',-8)}
   else{f.ruler={name:rnd1(MN),age:Math.round(rnd(35,50)),trait:rnd1(TK)};stat(a,'stab',-25);f.heir={name:rnd1(MN),age:Math.round(rnd(3,15))};ev='Crise de succession à '+lang(a)+' : le trône passe à '+f.ruler.name+', après des troubles.';const mine=ofF(a);if(mine.length&&Math.random()<.5){const id=rnd1(mine);p.ops[id].own='free';updBanner(id);ev+=' Un avant-poste se rebelle.'}}
   FK.forEach(b=>{if(b!==a)p.rel[a][b]=p.rel[b][a]=Math.round(p.rel[a][b]*.5)});f.relP=Math.round(f.relP*.5);news(ev,true);if(Math.random()<.5)Object.keys(f.war).forEach(b=>{setWar(a,b,false);news('Armistice : la mort de '+old.name+' met fin à la guerre entre '+lang(a)+' et '+(FAC[b]?lang(b):'le joueur')+'.')})}
 /* expansion : un royaume fort et en paix reprend des terres aux bandits */
  if(!Object.keys(f.war).length&&(f.mil>55||!ofF(a).length)&&Math.random()<(ofF(a).length?.07:.18)){const fr=Object.keys(p.ops).filter(k=>p.ops[k].own==='free'&&OPP[k]&&OPP[k].k===FAC[a].reg);if(fr.length){const id=fr[0];p.ops[id].own=a;p.ops[id].gar=5;updBanner(id);news(lang(a)+' étend son territoire : '+OPP[id].n+' passe sous sa bannière.')}}
 });
 /* relations spontanées */
 FK.forEach(a=>FK.forEach(b=>{if(a>=b)return;const f=p.fa[a],g=p.fa[b];const drift=(allied(a,b)?.8:atWar(a,b)?-1:0)+rnd(-3.2,3.2)+((f.ruler.trait==='perfide'||g.ruler.trait==='perfide')?-.4:0);rel(a,b,drift);const r=p.rel[a][b];
  /* alliance */
  if(!atWar(a,b)&&!allied(a,b)&&r>45&&Math.random()<.12*TRAITS[f.ruler.trait].t*(f.stab>40?1:.4)){f.ally[b]=g.ally[a]=p.week;rel(a,b,10);news('Alliance : '+lang(a)+' et '+lang(b)+' scellent un pacte. '+(Math.random()<.4?'Un mariage consolide l’accord.':''),true);if(Math.random()<.4)rel(a,b,15)}
  /* trahison */
  if(allied(a,b)){const tr=f.ruler.trait==='perfide'?a:g.ruler.trait==='perfide'?b:null;const betray=tr&&Math.random()<.035&&(p.fa[tr].mil>p.fa[tr===a?b:a].mil*1.05);if(betray||r<10&&Math.random()<.2){const t=tr||a,v=t===a?b:a;delete f.ally[b];delete g.ally[a];if(betray){setWar(t,v,true);rel(a,b,-60);const tg=ofF(v)[0];if(tg){transfer(tg,t);news('TRAHISON ! '+lang(t)+' brise son alliance et frappe '+lang(v)+' par surprise : un avant-poste tombe.',true)}else news('TRAHISON ! '+lang(t)+' trahit son allié '+lang(v)+'.',true)}else news('L’alliance entre '+lang(a)+' et '+lang(b)+' se délite.')}}
  /* guerre */
  if(!atWar(a,b)&&!allied(a,b)&&r<-35&&Math.random()<.1*TRAITS[f.ruler.trait].w*(p.fa[a].mil>g.mil*.8?1:.5)){setWar(a,b,true);rel(a,b,-15);news('GUERRE : '+lang(a)+' déclare la guerre à '+lang(b)+'.',true);
   /* les alliés s'impliquent */FK.forEach(c=>{if(c!==a&&c!==b){if(allied(c,b)&&!atWar(c,a)&&Math.random()<.6){setWar(c,a,true);news(lang(c)+' rejoint la guerre aux côtés de '+lang(b)+'.')}}})}
  /* batailles */
  if(atWar(a,b)){const sa=f.mil*rnd(.7,1.3)+ofF(a).length*3,sb=g.mil*rnd(.7,1.3)+ofF(b).length*3;const w=sa>sb?a:b,l=w===a?b:a;stat(w,'mil',-rnd(1,4));stat(l,'mil',-rnd(3,7));stat(l,'stab',-3);const tl=ofF(l);if(tl.length&&Math.random()<.42&&Math.abs(sa-sb)>6){const id=rnd1(tl);transfer(id,w);news('Bataille : '+lang(w)+' prend '+OPP[id].n+' à '+lang(l)+'.',true)}else if(Math.random()<.3)news('Escarmouches entre '+lang(a)+' et '+lang(b)+'.');
   const dur=p.week-p.fa[a].war[b];if((p.fa[a].mil<35||p.fa[b].mil<35||dur>10)&&Math.random()<.22){setWar(a,b,false);rel(a,b,20);news('Paix : '+lang(a)+' et '+lang(b)+' signent un armistice.',true)}}}));
 /* guerre avec le joueur */
 FK.forEach(a=>{const f=p.fa[a];if(f.war.player){const mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');f.wT=(f.wT||0)+1;
   if(mine.length&&Math.random()<.35){const id=rnd1(mine);if(!p.siege&&!p.catch&&G.mode==='play'&&G.p&&G.p.alive&&window.OW&&OW.on)startSiege(id,a);else resolveAtk(id,a)}
   if(f.wT>14&&f.mil<45&&Math.random()<.2){delete f.war.player;f.wT=0;f.relP=Math.max(f.relP,-10);news(FAC[a].n+' propose la paix : la guerre contre toi prend fin.',true)}}
  else f.wT=0;
  /* alliés du joueur : renfort */
  if(f.ally.player&&Math.random()<.2){const mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');if(mine.length){p.ops[rnd1(mine)].gar++;news(FAC[a].n+' envoie des renforts à ton royaume.')}}
  /* un allié perfide trahit le joueur */
  if(f.ally.player&&f.ruler.trait==='perfide'&&f.mil>S2.K.army()*1.6&&Math.random()<.015){delete f.ally.player;f.war.player=p.week;f.relP=-60;const mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');if(mine.length){const id=rnd1(mine);transfer(id,a);news('TRAHISON ! '+FAC[a].n+' rompt l’alliance et prend '+OPP[id].n+' !',true)}else news('TRAHISON ! '+FAC[a].n+' te déclare la guerre !',true)}
  /* un royaume belliqueux peut t'attaquer s'il te déteste */
  if(!f.war.player&&!f.ally.player&&!(f.nap.player>p.week)&&f.relP<-40&&Math.random()<.06*TRAITS[f.ruler.trait].w&&Object.keys(p.ops).some(k=>p.ops[k].own==='player')){f.war.player=p.week;news(FAC[a].n+' te déclare la guerre !',true)}
  f.relP=Math.max(-100,Math.min(100,f.relP+(f.relP>0?-.3:.3)))});
 /* économie / événements */
 if(Math.random()<.08){const e=rnd1(['boom','famine','war']);p.eco[e]=6;news({boom:'Boom commercial : les routes sont prospères.',famine:'Famine dans les campagnes : les revenus baissent.',war:'Tensions aux frontières : le prix des armes grimpe.'}[e])}
 for(const k in p.eco)if(p.eco[k]>0)p.eco[k]--;
 const mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');mine.forEach(id=>{p.ops[id].cl=(p.ops[id].cl||0)});
 p.last=Date.now()}
function resolveAtk(id,a){const p=K0(),f=p.fa[a],o=p.ops[id],att=f.mil*rnd(.6,1.2),def=o.gar*9+30+S2.K.army()*.18;news(FAC[a].n+' attaque '+OPP[id].n+' (attaque '+Math.round(att)+' contre défense '+Math.round(def)+').',true);if(att>def){transfer(id,a);news('✖ '+OPP[id].n+' est perdu !',true);stat(a,'mil',-3)}else{o.gar=Math.max(1,o.gar-1);stat(a,'mil',-6);news('✔ L’attaque est repoussée.',true)}}
function income(){const p=K0();let g=0;for(const k in p.ops){const o=p.ops[k];if(o.own==='player')g+=18+o.gar*2}const m=(p.eco.boom?1.3:1)*(p.eco.famine?.65:1)*p.tax;const up=Object.values(p.ops).filter(o=>o.own==='player').reduce((s,o)=>s+o.gar*3,0);const al=FK.filter(f=>p.fa[f].ally.player).length;return{gross:Math.round(g*m*(1+al*.08)),upkeep:up,net:Math.round(g*m*(1+al*.08)-up)}}
S2.K.income=income;S2.K.week=weekTick;S2.K.polTick=polTick;
let kT=0,acc=0;
function polTick(dt){const x=SXq();if(!x||!G.sv||!G.p)return;const p=K0();acc+=dt;
 /* rattrapage : le monde avance aussi pendant ton absence (max 12 semaines) */
 if(!p.init){p.init=1;const n=Math.min(12,Math.floor((Date.now()-p.last)/75000));p.catch=1;for(let i=0;i<n;i++)weekTick();p.catch=0;if(n>1)hudMsg('Pendant ton absence, le monde a changé (voir Monde → Actualités).')}
 if(acc>=75){acc=0;weekTick();const inc=income();x.realm&&(x.realm.stock=(x.realm.stock||0)+Math.max(0,inc.net)*.4)}
 else{/* revenu continu : par minute, 1/6 du net hebdomadaire */const inc=income();if(x.realm)x.realm.stock=(x.realm.stock||0)+Math.max(0,inc.net)*dt/75*.6}}
/* ---- avant-postes : 3D, défenseurs, capture ---- */
const OPM={};const ZC=c=>new THREE.Color(c);
function bannerCol(own){return own==='free'?'#8c8c8c':own==='player'?'#ffd84a':FAC[own].col}
function makeOutpost(id){const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,flatShading:true});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(70,82,10,10),M(0x7c7468));base.position.y=5;g.add(base);
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2,s=new THREE.Mesh(new THREE.BoxGeometry(14,22+(i%3)*6,12),M(0x8d857a));s.position.set(Math.cos(a)*66,16,Math.sin(a)*66);s.rotation.y=-a;g.add(s)}
 const tw=new THREE.Mesh(new THREE.BoxGeometry(24,74,24),M(0x6f685e));tw.position.y=47;g.add(tw);const top=new THREE.Mesh(new THREE.BoxGeometry(34,10,34),M(0x5a544c));top.position.y=88;g.add(top);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,62,5),M(0x3a2a18));pole.position.y=122;g.add(pole);
 const ban=new THREE.Mesh(new THREE.PlaneGeometry(40,26,4,1),new THREE.MeshBasicMaterial({color:ZC(bannerCol('free')),side:THREE.DoubleSide}));ban.position.set(21,140,0);g.add(ban);g.userData={ban};
 const p=OPP[id];g.position.set(p.x,OW.owH(p.x,p.y)-2,p.y);R3.scene.add(g);OPM[id]=g;return g}
function updBanner(id){const g=OPM[id];if(g)g.userData.ban.material.color=ZC(bannerCol(K0().ops[id].own))}
S2.updBanner=updBanner;
const DEF={};let sT=0;
function spawnDef(id){const p=K0(),o=p.ops[id],P=OPP[id],k=P.k,z=ZONES[k],types=(z.spawn||[]).map(s=>s[0]).filter(t=>EN[t]&&!EN[t].boss).slice(0,3);if(!types.length)types=['wolf'];
 const n=o.own==='free'?4:5+Math.min(3,Math.floor(o.gar/4)),tier=Math.max(2,z.tier||2),list=[];
 for(let i=0;i<n;i++){const a=i/n*TAU,r=70+Math.random()*60,t=types[i%types.length],e=makeEnemy(t,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,tier);e.og=id;e.fac=o.own;if(i===0){e.elite=true;e.mhp*=2;e.hp=e.mhp;e.atk*=1.25;e.xp*=3}G.ents.push(e);list.push(e)}
 DEF[id]=list;if(o.own!=='free')hudMsg('Les soldats de '+FAC[o.own].n+' défendent '+P.n+' !')}
function siegeTick(dt){if(!OWo()||!G.p||!OPP.done)return;sT-=dt;if(sT>0)return;sT=.6;const P=G.p,p=K0();let near=null,nd=1e9;
 for(const id in OPP){if(id==='done')continue;const o=OPP[id],d=Math.hypot(o.x-P.x,o.y-P.y),m=OPM[id];if(m)m.visible=d<4200;if(!m&&d<4200)makeOutpost(id),updBanner(id);
  const st=p.ops[id];if(st.own==='player'){if(DEF[id]){DEF[id].forEach(e=>{e.dead=true});delete DEF[id]}continue}
  if(DEF[id]&&!DEF[id].some(e=>G.ents.includes(e)))delete DEF[id];
  if(d<620&&!DEF[id]&&!st.clr)spawnDef(id);
  if(DEF[id]){if(DEF[id].every(e=>e.dead)){st.clr=true}else if(d>1600){DEF[id].forEach(e=>{if(!e.dead){e.dead=true;e.vanish=true}});delete DEF[id]}}
  if(d<nd){nd=d;near=id}}
 S2.nearOp=near&&nd<110?near:null;capBtn()}
function capBtn(){let b=document.getElementById('bCap');if(!b){const c=document.getElementById('ctl');if(!c)return;b=document.createElement('div');b.id='bCap';b.className='btn';b.style.cssText='left:calc(50% - 90px);bottom:calc(max(26px,env(safe-area-inset-bottom)) + 150px);width:auto;min-width:180px;height:44px;border-radius:22px;padding:0 14px;display:none;align-items:center;justify-content:center;background:linear-gradient(#ffd84a,#b8860b);border:2px solid #fff3b0;color:#2a1a00;font:800 14px system-ui;z-index:30';b.addEventListener('pointerdown',e=>{e.preventDefault();S2.capture()});c.appendChild(b)}
 const id=S2.nearOp,p=K0();let show=false;if(id&&G.p.alive&&!G.mounted){const st=p.ops[id];if(st.own!=='player'&&(st.clr||!DEF[id]&&false)){show=true;b.textContent='🚩 Capturer '+OPP[id].n}}
 b.style.display=show?'flex':'none'}
S2.capture=function(){const id=S2.nearOp,p=K0();if(!id)return;const st=p.ops[id];if(st.own==='player'||!st.clr)return;const f=st.own;
 if(f!=='free'&&!p.fa[f].war.player){if(!confirm('Capturer cet avant-poste de '+FAC[f].n+' est un acte de guerre'+(p.fa[f].ally.player?' (et une trahison de ton allié)':'')+'. Continuer ?'))return;delete p.fa[f].ally.player;delete p.fa[f].nap.player;p.fa[f].war.player=p.week;relP(f,-40);news('Tu as pris '+OPP[id].n+' à '+FAC[f].n+' : c’est la guerre !',true);FK.forEach(g=>{if(g!==f&&p.fa[g].ally[f])relP(g,-8)})}
 st.own='player';st.gar=3;st.clr=false;delete DEF[id];updBanner(id);const g=120+((ZONES[OPP[id].k].tier||2)*80);gainGold(g);addXp(g*2);AU.sfx('level');big('Avant-poste conquis : '+OPP[id].n+' (+'+g+' 🪙)');news('Tu as conquis '+OPP[id].n+'.');for(let i=0;i<24;i++)spark(OPP[id].x,OPP[id].y-30,'#ffd84a',2,160,.9,3);qUpdate();SAVE.save()};
/* ---- assauts sur tes avant-postes : tu défends toi-même ---- */
function startSiege(id,a){const p=K0();p.siege={id,f:a,t:170,list:null};news('⚔ ASSAUT ! '+FAC[a].n+' attaque '+OPP[id].n+' — cours le défendre !',true);AU.sfx('roar')}
function siegeBanner(txt){let b=document.getElementById('siegeB');if(!txt){if(b)b.style.display='none';return}if(!b){b=document.createElement('div');b.id='siegeB';b.style.cssText='position:fixed;top:58px;left:50%;transform:translateX(-50%);background:linear-gradient(#a02020,#5a0e0e);border:2px solid #ffb0a0;color:#fff;font:700 13px system-ui;padding:6px 14px;border-radius:16px;z-index:40;pointer-events:none;white-space:nowrap';document.body.appendChild(b)}b.style.display='block';b.textContent=txt}
function siegeFight(dt){const p=K0(),S=p.siege;if(!S){siegeBanner('');return}const o=OPP[S.id],st=p.ops[S.id];if(!o||st.own!=='player'){p.siege=null;siegeBanner('');return}
 const P=G.p,d=Math.hypot(o.x-P.x,o.y-P.y);S.t-=dt;
 if(!S.list&&d<650){const k=FAC[S.f].reg,z=ZONES[k],types=(z.spawn||[]).map(s=>s[0]).filter(t=>EN[t]&&!EN[t].boss).slice(0,3);if(!types.length)types.push('wolf');
  const n=Math.max(3,Math.min(10,Math.round(p.fa[S.f].mil/16)-Math.floor(st.gar/3)));S.list=[];
  for(let i=0;i<n;i++){const a=i/n*TAU,e=makeEnemy(types[i%types.length],o.x+Math.cos(a)*300,o.y+Math.sin(a)*300,Math.max(2,z.tier||2));e.fac=S.f;e.aggro=true;e.state='chase';e.siege=1;if(i===0){e.elite=true;e.mhp*=1.8;e.hp=e.mhp;e.atk*=1.2;e.xp*=3}G.ents.push(e);S.list.push(e)}
  S.t=Math.max(S.t,110);hudMsg('Les assaillants de '+FAC[S.f].n+' arrivent ! Défends '+o.n+' !',true);AU.sfx('roar')}
 if(S.list){const alive=S.list.filter(e=>!e.dead);
  if(!alive.length){news('✔ Victoire ! Tu as repoussé '+FAC[S.f].n+' à '+o.n+'.',true);const g=200+(S.list.length*30);gainGold(g);addXp(g*2);stat(S.f,'mil',-9);st.gar=Math.min(12,st.gar+1);big('Avant-poste défendu ! +'+g+' 🪙');p.siege=null;siegeBanner('');qUpdate();return}
  if(S.t<=0){S.list.forEach(e=>{if(!e.dead){e.dead=true;e.vanish=true}});transfer(S.f===undefined?S.id:S.id,S.f);news('✖ '+o.n+' est tombé aux mains de '+FAC[S.f].n+'. Reprends-le !',true);p.siege=null;siegeBanner('');return}
  siegeBanner('⚔ Défends '+o.n+' ! Assaillants : '+alive.length+' · '+Math.max(0,Math.ceil(S.t))+' s')}
 else{if(S.t<=0){resolveAtk(S.id,S.f);p.siege=null;siegeBanner('');return}siegeBanner('⚔ '+FAC[S.f].n+' attaque '+o.n+' — arrive dans '+Math.ceil(S.t)+' s · '+Math.round(d/10)+' m')}}
const _qt2=questTarget;questTarget=function(){const p=window.SAMSYS&&SXq()&&K0();if(p&&p.siege&&OWo()){const o=OPP[p.siege.id];if(o)return{x:o.x,y:o.y,l:'⚔ DÉFENDRE '+o.n}}return _qt2()};
/* patrouilles des royaumes en guerre contre toi */
let patT=60;
function patrolTick(dt){if(!OWo()||!G.p||G.mode!=='play')return;patT-=dt;if(patT>0)return;patT=70;const p=K0(),k=G.zk;const f=FK.find(f=>FAC[f].reg===k&&p.fa[f].war.player);if(!f||G.ents.length>40)return;
 const types=(ZONES[k].spawn||[]).map(s=>s[0]).filter(t=>EN[t]&&!EN[t].boss).slice(0,2);if(!types.length)return;const P=G.p,a=Math.random()*TAU;for(let i=0;i<3;i++){const e=makeEnemy(types[i%types.length],P.x+Math.cos(a)*520+rnd(-40,40),P.y+Math.sin(a)*520+rnd(-40,40),ZONES[k].tier||2);e.fac=f;e.aggro=true;e.state='chase';if(i===0){e.elite=true;e.mhp*=1.6;e.hp=e.mhp}G.ents.push(e)}hudMsg('Une patrouille de '+FAC[f].n+' te traque !',true)}
/* ---- diplomatie ---- */
S2.dipl=function(f,act){const p=K0(),fa=p.fa[f],s=G.sv,tr=TRAITS[fa.ruler.trait];let msg='';
 if(act==='gift'){if(s.gold<200)return hudMsg('Il te faut 200 🪙.');s.gold-=200;hudGold();relP(f,Math.round(7*FAC[f].bias.gift));msg='Tu offres un présent à '+fa.ruler.name+'. Relation +'}
 else if(act==='nap'){if(fa.war.player)return hudMsg('Il faut d’abord la paix.');if(fa.relP<5)return hudMsg('Ils ne te font pas assez confiance (relation ≥ 5).');if(Math.random()<Math.min(.9,(fa.relP+25)/70/tr.t)){fa.nap.player=p.week+30;msg='Traité de non-agression signé avec '+FAC[f].n+' (30 semaines).';relP(f,5)}else msg=fa.ruler.name+' refuse ta proposition.'}
 else if(act==='ally'){if(fa.war.player)return hudMsg('Pas pendant la guerre.');if(fa.relP<40)return hudMsg('Relation insuffisante (≥ 40).');if(Math.random()<Math.min(.85,(fa.relP-20)/80/(tr.t*.8))){fa.ally.player=p.week;delete fa.nap.player;msg='ALLIANCE avec '+FAC[f].n+' ! Revenus +8 %, renforts et soutien en cas de guerre.';FK.forEach(g=>{if(g!==f&&p.fa[g].war[f]){relP(g,-12)}})}else{msg=fa.ruler.name+' hésite et refuse.';relP(f,-2)}}
 else if(act==='peace'){if(!fa.war.player)return;const pay=s.gold>=500;const ch=(fa.wT>3?.45:.15)+(fa.mil<50?.3:0)+(pay?.25:0);if(Math.random()<ch){if(pay){s.gold-=500;hudGold()}delete fa.war.player;fa.wT=0;relP(f,15);msg='Paix avec '+FAC[f].n+(pay?' (tribut de 500 🪙 versé).':'.')}else msg=fa.ruler.name+' refuse la paix pour l’instant.'}
 else if(act==='war'){if(!confirm('Déclarer la guerre à '+FAC[f].n+' ?'))return;fa.war.player=p.week;delete fa.ally.player;delete fa.nap.player;relP(f,-40);msg='Tu déclares la guerre à '+FAC[f].n+'.'}
 else if(act==='tribute'){if(S2.K.army()<fa.mil*1.2||fa.relP>20)return hudMsg('Tu n’es pas assez fort pour imposer un tribut.');const g=Math.round(250+fa.wealth*6);gainGold(g);relP(f,-22);fa.stab=Math.max(0,fa.stab-4);if(Math.random()<.35){fa.war.player=p.week;msg='Tu extorques '+g+' 🪙 à '+FAC[f].n+'… mais ils te déclarent la guerre !'}else msg='Tu obtiens '+g+' 🪙 de tribut de '+FAC[f].n+'.'}
 news(msg,true);qUpdate();S2.panel('pol')};
S2.recruitOp=function(id){const p=K0(),o=p.ops[id],s=G.sv;if(o.own!=='player'||o.gar>=12||s.gold<120)return;s.gold-=120;hudGold();o.gar++;AU.sfx('pick');S2.panel('pol')};
S2.setTax=function(t){K0().tax=t;S2.panel('pol')};
S2.collect=function(){const r=SXq().realm,g=Math.floor(r.stock||0);if(g<1)return;r.stock-=g;gainGold(g);AU.sfx('coin');hudMsg('+'+g+' 🪙 du royaume');S2.panel('pol')};
const _up3=update;update=function(dt){_up3(dt);if(G.mode==='play'&&G.sv&&G.p&&!G.paused){try{placeOps();polTick(dt);siegeTick(dt);siegeFight(dt);patrolTick(dt);bannerWave()}catch(e){if(!window.__ep){window.__ep=1;console.error(e)}}}};
function bannerWave(){const t=G.t||0;for(const id in OPM){const m=OPM[id];if(m.visible)m.userData.ban.rotation.y=Math.sin(t*2+id.charCodeAt(1))*.25}}
/* ---- panneaux : onglets Dragon et Monde ---- */
function mp2(tab,title,body){return '<div class="panel"><h2><span>'+title+'</span><button class="x" onclick="closeMenu()">✕</button></h2><div class="tabs">'+MENUT().map(t=>'<button class="'+(t[0]===tab?'a':'')+'" onclick="renderMenu(\''+t[0]+'\')">'+t[1]+'</button>').join('')+'<button onclick="renderParty()">Compagnons</button><button onclick="renderArmy()">Armée</button></div><div class="body">'+body+'</div></div>'}
const bar=(v,col)=>'<div style="height:8px;background:#0007;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:'+Math.max(0,Math.min(100,v))+'%;background:'+col+'"></i></div>';
S2.panel=function(tab){G.menuTab=tab;G.gearView=false;OV().classList.remove('side');recalc();const s=G.sv,x=SXq();let h='';
 if(tab==='dra'){const d=DX();
  if(d){const need=NEEDXP[d.stage],pc=d.stage>=3?100:d.xp/need*100;h+='<div class="row"><div class="ic" style="font-size:34px">🐉</div><div class="t"><b style="color:'+ELCOL(d.el)+'">'+E2(d.name)+' · '+STAGES[d.stage]+'</b><span>Élément : '+(EL[d.el]&&EL[d.el].n||d.el)+' · '+(d.stage>=2?'monture volante (×'+[0,0,2.5,3.1][d.stage]+' de vitesse)':'trop jeune pour être monté')+'</span>'+bar(pc,ELCOL(d.el))+'<span>'+(d.stage>=3?'Stade maximal':Math.round(d.xp)+' / '+need+' XP')+'</span></div></div>';
   h+='<p style="opacity:.85">Il te suit et crache du feu sur les ennemis proches. Il progresse en combat et en mangeant. Monté, maintiens <b>⚔️ Attaque</b> pour son souffle ; touche 🐉 ou <b>J</b> pour monter/atterrir.</p>';
   h+='<div class="row"><div class="ic">🍗</div><div class="t"><b>Viande séchée ×'+(s.inv.viande||0)+'</b><span>+35 XP au dragon</span></div><button class="b" '+(s.inv.viande>0?'':'disabled')+' onclick="S2.feedDragon(\'viande\')">Nourrir</button></div>';
   h+='<div class="row"><div class="ic">🔶</div><div class="t"><b>Écaille de dragon ×'+(s.inv.foi||0)+'</b><span>+260 XP au dragon</span></div><button class="b" '+(s.inv.foi>0?'':'disabled')+' onclick="S2.feedDragon(\'foi\')">Offrir</button></div>';
   h+='<button class="b g" style="margin:8px 0" onclick="closeMenu();S2.mountDragon()">'+(G.mounted==='dragon'?'🐉 Atterrir':'🐉 Chevaucher')+'</button>'}
  else if(x.egg){h+='<div class="row"><div class="ic" style="font-size:34px">🥚</div><div class="t"><b>Œuf de dragon</b><span>Il éclora quand tu auras assez marché avec lui.</span>'+bar(S2.eggPct(),'#ffd84a')+'<span>'+S2.eggPct()+' %</span></div></div>'}
  else h+='<p>Une légende parle d’un <b>œuf de dragon</b> caché dans le <b>château en ruines</b>, au centre du monde. Prends-le, marche avec lui : il éclora. Ton dragon grandira jusqu’à pouvoir être chevauché pour voler.</p><div class="row"><div class="ic">🏰</div><div class="t"><b>Château en ruines</b><span>Distance : '+Math.round(Math.hypot(G.p.x-LM.chateau.x,G.p.y-LM.chateau.y)/10)+' m</span></div></div>';
  h+='<h3>Familiers</h3><p style="opacity:.8">Apprivoise les créatures sauvages ✨ (bouton 🍖/🤝 près d’elles). Niveau 10 : évolution. Niveau 15 : forme Alpha, plus grande et plus puissante.</p>';
  const ids=Object.keys(s.fams||{});if(!ids.length)h+='<p>Aucun familier.</p>';ids.forEach(id=>{const f=s.fams[id],d=FAMS[id],lv=f.lv,evo=lv>=15?'Alpha':lv>=10?'Évolué':'Jeune';h+='<div class="row"><div class="ic">'+d.ic+'</div><div class="t"><b>'+E2(d.n)+' · niv '+lv+' ('+evo+')'+(s.act.includes(id)?' ✔ actif':'')+'</b>'+(lv<15?bar(f.xp/(20+lv*18)*100,'#7affb0'):'')+'</div><button class="b" '+(s.inv.viande>0&&lv<15?'':'disabled')+' onclick="S2.feedFamId(\''+id+'\')">🍗</button></div>'});
  ovShow(mp2('dra','Dragon & familiers',h));return}
 if(tab==='pol'){const p=K0(),inc=income(),mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');
  h+='<p><b>Semaine '+p.week+'</b> · Ta puissance : '+Math.round(S2.K.army())+' · Avant-postes : '+mine.length+'/16</p>';
  h+='<h3>Les royaumes</h3>';
  FK.forEach(f=>{const a=p.fa[f],st=a.war.player?'<b style="color:#ff6a6a">⚔ GUERRE</b>':a.ally.player?'<b style="color:#7affb0">🤝 ALLIÉ</b>':a.nap.player>p.week?'<b style="color:#7ad8ff">📜 Traité</b>':'Neutre';
   const wars=FK.filter(g=>g!==f&&p.fa[f].war[g]).map(g=>FAC[g].ic).join('')+(a.war.player?'🧑':''),al=FK.filter(g=>g!==f&&a.ally[g]).map(g=>FAC[g].ic).join('')+(a.ally.player?'🧑':'');
   h+='<div class="row" style="flex-wrap:wrap"><div class="ic" style="font-size:28px">'+FAC[f].ic+'</div><div class="t" style="min-width:60%"><b style="color:'+FAC[f].col+'">'+FAC[f].n+'</b> · '+st+'<br><span>Chef : '+a.ruler.name+' ('+TRAITS[a.ruler.trait].n+', '+Math.floor(a.ruler.age)+' ans) · héritier : '+a.heir.name+' ('+Math.floor(a.heir.age)+')</span><span>⚔️ '+Math.round(a.mil)+' · 💰 '+Math.round(a.wealth)+' · 🏛️ '+Math.round(a.stab)+' · avant-postes '+ofF(f).length+(wars?' · guerres : '+wars:'')+(al?' · alliés : '+al:'')+'</span>'+bar((a.relP+100)/2,a.relP>=0?'#7affb0':'#ff6a6a')+'<span>Relation avec toi : '+Math.round(a.relP)+'</span></div></div>';
   h+='<div style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px">'+(a.war.player?'<button class="b g" onclick="S2.dipl(\''+f+'\',\'peace\')">Demander la paix</button>':'<button class="b" onclick="S2.dipl(\''+f+'\',\'gift\')">Cadeau 200 🪙</button><button class="b" onclick="S2.dipl(\''+f+'\',\'nap\')">Traité</button><button class="b" onclick="S2.dipl(\''+f+'\',\'ally\')">Alliance</button><button class="b" onclick="S2.dipl(\''+f+'\',\'tribute\')">Tribut</button><button class="b" onclick="S2.dipl(\''+f+'\',\'war\')">Guerre</button>')+'</div>'});
  h+='<h3>Territoires</h3>';
  Object.keys(OPP).filter(k=>k!=='done').forEach(id=>{const o=OPP[id],st=p.ops[id],d=Math.round(Math.hypot(G.p.x-o.x,G.p.y-o.y)/10);const col=bannerCol(st.own);h+='<div class="row"><div class="ic" style="color:'+col+'">🚩</div><div class="t"><b>'+o.n+'</b><span style="color:'+col+'">'+(st.own==='player'?'À toi · garnison '+st.gar:st.own==='free'?'Bandits':FAC[st.own].n)+'</span><span>'+ZONES[o.k].n+' · '+d+' m</span></div>'+(st.own==='player'?'<button class="b" '+(st.gar>=12||s.gold<120?'disabled':'')+' onclick="S2.recruitOp(\''+id+'\')">+1 soldat 120 🪙</button>':'')+'</div>'});
  h+='<h3>Économie</h3><p>Revenu brut : <b>'+inc.gross+'</b> 🪙/semaine · entretien des garnisons : <b>'+inc.upkeep+'</b> · net : <b>'+inc.net+'</b>'+(p.eco.boom?' · 📈 boom':'')+(p.eco.famine?' · 🌾 famine':'')+(p.eco.war?' · ⚒️ armes chères':'')+'</p>';
  h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+[[.7,'Impôts bas'],[1,'Normaux'],[1.4,'Élevés']].map(t=>'<button class="b '+(p.tax===t[0]?'g':'')+'" onclick="S2.setTax('+t[0]+')">'+t[1]+'</button>').join('')+'</div>';
  h+='<div class="row"><div class="ic">🪙</div><div class="t"><b>Trésor du royaume : '+Math.floor((x.realm&&x.realm.stock)||0)+' 🪙</b></div><button class="b g" onclick="S2.collect()">Récupérer</button></div>';
  h+='<h3>Actualités du monde</h3>'+p.news.slice(0,14).map(n=>'<p style="margin:4px 0;font-size:13px"><span style="opacity:.6">Sem. '+n.w+'</span> · '+E2(n.t)+'</p>').join('');
  ovShow(mp2('pol','Monde & royaumes',h));return}};
S2.feedFamId=function(id){const s=G.sv;if(!(s.inv.viande>0))return;addItem('viande',-1);const f=s.fams[id];if(f&&f.lv<15){f.xp+=45;const need=20+f.lv*18;if(f.xp>=need){f.xp-=need;f.lv++;hudMsg(FAMS[id].n+' passe niveau '+f.lv+(f.lv===10?' — il évolue !':f.lv===15?' — forme Alpha !':'')+'')}}AU.sfx('pick');S2.panel('dra')};
const _MT=MENUT;MENUT=function(){return _MT().concat([['dra','Dragon'],['pol','Monde']])};
const _rm4=renderMenu;renderMenu=function(tab,keep){if(tab==='dra'||tab==='pol'){S2.panel(tab);return}_rm4(tab,keep)};
/* bouton dragon + touche J */
function dbtn(){const x=DX();let b=document.getElementById('bDrg');if(!b){const c=document.getElementById('ctl');if(!c)return;b=document.createElement('div');b.className='btn';b.id='bDrg';b.innerHTML='<span style="font-size:24px">🐉</span><small id="bDt" style="font-size:10px;font-weight:800">MONTER</small>';b.style.display='none';b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');AU.init();S2.mountDragon()});['pointerup','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')));c.appendChild(b);addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat&&G.mode==='play'&&!G.paused)S2.mountDragon()});
  const st=document.createElement('style');st.textContent='#bDrg{position:fixed!important;left:16px!important;top:150px!important;bottom:auto!important;right:auto!important;width:66px;height:66px;border-radius:50%;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#d05a2a,#5a1a0a);border:2px solid #ffe0a0;color:#fff;font-size:0;z-index:25}#bDrg.act{box-shadow:0 0 0 3px #7affb0,0 3px 8px #000a}';document.head.appendChild(st)}
 b.style.display=x?'flex':'none';const t=document.getElementById('bDt');if(t)t.textContent=G.mounted==='dragon'?'ATTERRIR':'MONTER';b.classList.toggle('act',G.mounted==='dragon')}
setInterval(()=>{try{if(G.mode==='play'&&G.sv)dbtn()}catch(e){}},400);
/* étiquettes d'affixes sur les monstres d'élite */
const _ul=updateLabels;updateLabels=function(tm){_ul(tm);try{const P=G.p;for(const e of G.ents){if(e.dead||!e.s2name||e.boss)continue;if(Math.hypot(e.x-P.x,e.y-P.y)>620)continue;const d=SY.lbl.get(e);if(d&&d.children[0]&&d.children[0].textContent.indexOf(e.s2name)<0){d.children[0].textContent+=' · '+e.s2name;if(e.shield>0)d.children[0].textContent+=' ('+Math.round(e.shield)+')'}}}catch(e){}};
/* arbre de la fin : nettoyage des défenseurs « vanish » */
S2.version='SYS2';S2.dbg={DEF,spawnDef,siegeTick,OPM,startSiege,siegeFight};
window.S2=S2;
})();

/* ===================== SYS3 : ASTRAVEN — destinée, éveils, relations, cités vivantes, raids, événements ===================== */
(function(){
'use strict';
const S3=window.S3={};
const SXq=()=>window.SAMSYS&&SAMSYS.SX&&SAMSYS.SX();
const OWo=()=>!!(window.OW&&OW.on);
const rr=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const E3=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function D(){const x=SXq();if(!x)return null;if(!x.s3)x.s3={fame:0,bonus:0,awoke:{},rel:{},city:{},raids:0,saved:0,duels:0,heard:{},play:0,rev:null,legend:{},born:Date.now(),kills:{},fed:0};return x.s3}
S3.D=D;
const lq=()=>{try{return lowQ()}catch(e){return 'moyen'}};
const big=t=>{try{hudMsg(t,true);AU.sfx('ui')}catch(e){}};
const say=(t,big)=>{try{hudMsg(t,!!big)}catch(e){}};

/* ---------- Personnages plus ronds et plus lisibles (tête plus grosse, silhouette plus massive) ---------- */
const _mh=makeHuman;makeHuman=function(o){const R=_mh(o);try{const P=R.userData.P;if(P&&P.head)P.head.scale.setScalar(1.0);R.scale.multiplyScalar(1.14);R.userData.h*=1.14}catch(e){}return R};

/* ---------- RENOMMÉE ---------- */
const RANKS=[[0,'Inconnu'],[60,'Voyageur remarqué'],[220,'Aventurier connu'],[650,'Héros de la région'],[1600,'Légende vivante'],[4200,'Mythe du monde']];
function armySize(){const a=(G.sv&&G.sv.army)||{};return Object.values(a).filter(v=>typeof v==='number').reduce((p,c)=>p+c,0)}
function dstage(){const x=SXq();return (x&&x.dragon&&x.dragon.stage)||0}
function awokenN(){const d=D();return d?Object.keys(d.awoke).length:0}
function ownedOps(){try{return S2.K.owned()}catch(e){return 0}}
function fameNow(){const s=G.sv,d=D();if(!s||!d)return 0;const st=s.stats||{},boss=Object.keys(s.bosses||{}).length,x=SXq();
 return Math.floor((st.k||0)*.3+boss*70+ownedOps()*50+(s.lvl||1)*8+dstage()*60+Object.values(d.awoke).reduce((a,b)=>a+b,0)*12+((s.humans||[]).length)*25+d.raids*90+d.saved*35+d.duels*40+(x&&x.guild?60:0)+d.bonus)}
function rankOf(f){let r=RANKS[0];for(const q of RANKS)if(f>=q[0])r=q;return r[1]}
function paths(){const s=G.sv,d=D(),x=SXq(),boss=Object.keys(s.bosses||{}).length,ops=ownedOps();
 return[
 ['legend','Aventurier légendaire','🗡️',boss*3+awokenN()*3+Math.floor(((s.stats||{}).k||0)/70),'Vaincre des boss, éveiller des éléments, accomplir des exploits'],
 ['general','Général respecté','🎖️',ops*3+Math.floor(armySize()/2)+d.raids*3,'Défendre cités et avant-postes, commander une armée'],
 ['guild','Maître de guilde','🏰',(x&&x.guild?6:0)+((s.humans||[]).length)*2+d.saved*2,'Fonder une guilde, réunir des compagnons, protéger les caravanes'],
 ['king','Roi conquérant','👑',ops*5,'Conquérir de nombreux avant-postes (≥ 6)'],
 ['trans','Être transcendant','🌌',awokenN()*5+dstage()*4+Math.floor(fameNow()/500),'Éveiller plusieurs éléments, nourrir un dragon adulte, devenir mythe']]}
function destiny(){const p=paths().slice().sort((a,b)=>b[3]-a[3])[0];return p[3]>=(p[0]==='trans'?12:p[0]==='king'?15:6)?p[1]:'Voyageur sans destin'}
S3.fame=fameNow;S3.aura=function(){const s=G.sv;return fameNow()/90+(s.lvl||1)/4+(G.p&&G.p.buf&&G.p.buf.awaken?6:0)+dstage()*1.5};
S3.rank=()=>rankOf(fameNow());S3.destiny=destiny;

/* ---------- ÉVEIL PAR ÉLÉMENT : essences, résistance décuplée, régénération ---------- */
S3.onAwake=function(el){const d=D();if(!d)return;d.awoke[el]=(d.awoke[el]||0)+1;if(d.awoke[el]===1)say('Premier éveil '+(window.AWK&&AWK.ELS()[el]?AWK.ELS()[el].name:el)+' : ta légende grandit !',true);saveQ()};
const saveQ=()=>{try{SAVE.save()}catch(e){}};
const _dp=dmgPlayer;dmgPlayer=function(amt,src,o){if(G.p&&G.p.buf&&G.p.buf.awaken)amt*=.1;return _dp(amt,src,o)};
const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);try{if(!was&&window.AWK&&e.el&&AWK.ELS()[e.el])AWK.add(e.elite||e.rare?7:2.2,e.el);const d=D();if(d&&!was){d.kills[e.type]=(d.kills[e.type]||0)+1;if(e.type==='warlord'&&Math.random()<.5)setRevenge(e.name||'Seigneur de guerre')}if(e.raid&&RAID)raidKill(e);if(e.amb&&AMB)ambKill(e);relKill(e)}catch(er){console.error(er)}};
/* ---------- SOCLE : boucle ---------- */
let clock=0,sec=0,lastUcd=0;
const _u3=update;update=function(dt){_u3(dt);if(G.mode!=='play'||!G.sv||!G.p||G.paused)return;const d=D();if(!d)return;
 const P=G.p,s=G.sv;d.play+=dt;
 if(P.buf&&P.buf.awaken){P.mp=Math.min(G.st.mp,P.mp+G.st.mp*dt*.5);P.st=Math.min(G.st.stm,P.st+G.st.stm*dt*1.2);if(P.alive)P.hp=Math.min(G.st.hp,P.hp+G.st.hp*.015*dt)}
 try{const a=s.awake;if(a){const u=a.ucd||0;if(u>lastUcd+3)onUlt();lastUcd=u}}catch(e){}
 try{cityTick(dt);raidTick(dt);batTick(dt);ambTick(dt);kingTick(dt);dirTick(dt);dragonTick(dt);revTick(dt);safeTick(dt)}catch(e){if(!S3.err){S3.err=e;console.error(e)}}
 sec+=dt;if(sec>=1){sec=0;secTick()}};
function secTick(){const d=D(),s=G.sv;const f=fameNow(),prev=d.fame||0;d.fame=f;const r0=rankOf(prev),r1=rankOf(f);if(r1!==r0&&prev>0){big('Ta renommée grandit : '+r1+' !');AU.sfx('level')}
 const dn=destiny();if(d.dest!==dn){if(d.dest)big('Ton destin se précise : '+dn);d.dest=dn}
 heardTick();relTick()}
/* ---------- COMPAGNONS : confiance, passé, cadeaux, missions, rivalité, départ et réconciliation ---------- */
const CP={
 tirian:{n:'Tirian',tr:'honorable',el:'wind',fr:40,past:'Tirian était garde du roi. Exilé pour avoir refusé de brûler un village sur ordre, il garde la lance de sa sœur, morte pendant la Corruption.',gift:'xa_belt1',m:{kind:'kill',n:14,txt:'Chasser 14 monstres : « ils ont ravagé la ferme où vit ma sœur. »'}},
 selene:{n:'Sélène',tr:'curieuse',el:'water',fr:140,past:'Sélène a quitté l’Académie des Brumes en emportant un grimoire interdit. Elle cherche à guérir ce que les maîtres appelaient « incurable ».',gift:'xa_neck1',m:{kind:'kill',n:16,txt:'Éliminer 16 créatures corrompues : « je dois tester une purification. »'}},
 vargan:{n:'Vargan',tr:'ambitieux',el:'fire',fr:260,past:'Vargan fut champion d’arène, vendu par son maître. Il veut un nom que personne ne pourra jamais lui retirer.',gift:'xa_gloves1',m:{kind:'kill',n:20,txt:'Abattre 20 ennemis : « montre-moi que tu es digne de mon bras. »'}},
 ilia:{n:'Ilia',tr:'curieuse',el:'ice',fr:500,past:'Ilia chassait seule dans les neiges depuis l’enfance. Elle n’a confiance qu’en ceux qui survivent aux tempêtes.',gift:'xa_cape1',m:{kind:'kill',n:18,txt:'Terrasser 18 monstres : « les loups du givre ont pris mon campement. »'}},
 ysmera:{n:'Ysmera',tr:'ambitieux',el:'fire',fr:400,legend:1,past:'Ysmera, la Flamme-sans-nom, a brûlé trois royaumes avant de comprendre ce qu’elle protégeait. Elle ne suit que ceux dont le feu égale le sien.',gift:'xa_relic2',m:{kind:'kill',n:25,txt:'Réduire 25 ennemis en cendres : « prouve que ton éveil n’est pas un caprice. »'},req:()=>[[fameNow()>=650,'Renommée ≥ 650 ('+fameNow()+')'],[(D().awoke.fire||0)>=1,'Avoir éveillé le Feu au moins une fois']]},
 thorvald:{n:'Thorvald',tr:'honorable',el:'ice',fr:700,legend:1,past:'Thorvald, dernier roi-guerrier du Givre, a perdu son trône mais jamais son serment : servir celui qui défend les faibles.',gift:'xa_helm2',m:{kind:'kill',n:25,txt:'Défendre les faibles : abattre 25 ennemis. »'},req:()=>[[fameNow()>=1000,'Renommée ≥ 1000 ('+fameNow()+')'],[ownedOps()>=4,'Posséder 4 avant-postes ('+ownedOps()+')']]},
 noctys:{n:'Noctys',tr:'ambitieux',el:'dark',fr:900,legend:1,past:'Noctys, l’archère sans ombre, servait un empire qui n’existe plus. Elle observe depuis des années qui, enfin, mérite la fin de sa chasse.',gift:'xa_ring2',m:{kind:'kill',n:30,txt:'Abattre 30 ennemis sans faiblir : « l’ombre ne suit pas les faibles. »'},req:()=>[[fameNow()>=1400,'Renommée ≥ 1400 ('+fameNow()+')'],[D().raids>=2,'Avoir repoussé 2 raids ('+D().raids+')'],[dstage()>=1,'Posséder un dragon (stade ≥ 1)']]}};
S3.CP=CP;
const LEG=[
 {id:'ysmera',name:'Ysmera',role:'Flamme-sans-nom (légendaire)',cls:'mage',el:'fire',cost:0,atk:1.8,hp:1.1,desc:'Mage légendaire : brûle tout sur son passage.',line:'Le feu ne ment pas. Toi non plus.'},
 {id:'thorvald',name:'Thorvald',role:'Roi-guerrier du Givre (légendaire)',cls:'guerrier',el:'ice',cost:0,atk:1.6,hp:1.9,desc:'Rempart vivant, gèle les assaillants.',line:'Mon serment est le tien.'},
 {id:'noctys',name:'Noctys',role:'Archère sans ombre (légendaire)',cls:'archer',el:'dark',cost:0,atk:2,hp:.95,desc:'Ne rate jamais sa cible.',line:'Je les vois avant qu’ils ne te voient.'}];
function Rl(id){const d=D();return d.rel[id]||(d.rel[id]={trust:10,st:'neutre',past:0,gift:0,mis:null,misDone:0,combo:0,talkT:-999,leftAt:0,conf:0,met:0})}
const inParty=id=>((G.sv.humans)||[]).some(h=>h.id===id);
function setTrust(id,v){const r=Rl(id);r.trust=Math.max(-20,Math.min(100,r.trust+v))}
function relKill(e){const hs=G.sv.humans||[];hs.forEach(h=>{if(!CP[h.id])return;setTrust(h.id,e.elite||e.boss?2.2:.45);const r=Rl(h.id);if(r.mis&&r.mis.kind==='kill'){r.mis.left--;if(r.mis.left<=0)missionDone(h.id)}})}
function missionDone(id){const r=Rl(id),c=CP[id],g=120+(G.sv.lvl||1)*18;r.mis=null;r.misDone=1;setTrust(id,22);gainGold(g);addXp(g);big(c.n+' : mission accomplie ! +'+g+' 🪙, confiance accrue');AU.sfx('level')}
function relTick(){const s=G.sv,d=D();
 Object.keys(CP).forEach(id=>{const c=CP[id],r=Rl(id);const f=fameNow();if(!d.heard[id]&&f>=c.fr*.6&&!inParty(id)&&r.st!=='parti'){d.heard[id]=1;say('Rumeur : '+c.n+' a entendu parler de tes exploits…',true)}
  if(inParty(id)){if(!r.met){r.met=1;if(d.heard[id]){setTrust(id,6+Math.min(24,f/60));say(c.n+' : « Alors c’est toi dont on parle partout… »',true)}}
   setTrust(id,.012*1);
   if(r.trust>=20&&!r.past){r.past=1;say(c.n+' se confie : son passé est maintenant lisible dans l’onglet Destinée.',true)}
   if(r.trust>=35&&!r.gift){r.gift=1;try{addItem(c.gift,1);big(c.n+' t’offre un objet personnel : '+(IT[c.gift]?IT[c.gift].n:c.gift))}catch(e){}}
   if(r.trust>=50&&!r.combo){r.combo=1;big('Technique combinée débloquée avec '+c.n+' (déclenchée avec ton ULTIME)')}
   if(r.trust>=55&&!r.mis&&!r.misDone){r.mis={kind:c.m.kind,left:c.m.n,n:c.m.n,txt:c.m.txt};big(c.n+' te demande une mission !');say(c.m.txt)}
   if(r.trust>=70&&r.st!=='ami'){r.st='ami';big(c.n+' est désormais un ami fidèle.')}
   if(r.st==='ami'&&G.p&&G.p.alive&&!G.paused){r.ht=(r.ht||0)+1;if(r.ht>=25){r.ht=0;if(G.p.hp<G.st.hp*.8){healP(G.st.hp*.05,true);ftxt(G.p.x,G.p.y-20,c.n+' te soigne','#8affc0',13)}}}
   const lv=r.conf===0&&r.trust>=30?1:r.conf===1&&r.trust>=60?2:0;if(lv&&!OV().classList.contains('on')&&!(G.combatT>0)&&G.mode==='play')dilemma(id,lv)}
  else if(r.st==='parti'&&d.play-r.leftAt>1100){r.st='rival';big(c.n+' est devenu(e) ton rival… Il/elle te cherche.')}});
 if(d.rival)return}
const DIL=[
 ['Un pillard blessé a été capturé après le combat.',[['Le laisser partir',{honorable:12,curieuse:3,ambitieux:-12}],['L’exécuter',{honorable:-24,curieuse:-10,ambitieux:10}],['Le livrer à la garde',{honorable:6,curieuse:6,ambitieux:-2}]]],
 ['Vous trouvez un coffre scellé dans une ruine.',[['L’ouvrir tout de suite',{honorable:-6,curieuse:12,ambitieux:12}],['L’offrir à un village voisin',{honorable:16,curieuse:-3,ambitieux:-18}],['Le partager entre vous',{honorable:6,curieuse:5,ambitieux:3}]]]];
function dilemma(id,lv){const c=CP[id],r=Rl(id),q=DIL[lv-1];r.conf=lv;G.dil={id,lv};
 let h='<div class="panel" style="width:min(92vw,520px)"><h2><span>'+E3(c.n)+' · un choix s’impose</span></h2><div class="body"><p>'+E3(q[0])+'<br><i>«&nbsp;Qu’en dis-tu, '+(G.sv.name||'Samuel')+' ?&nbsp;»</i></p>';
 q[1].forEach((o,i)=>{h+='<button class="b g" style="display:block;width:100%;margin:6px 0" onclick="S3.choose(\''+id+'\','+lv+','+i+')">'+E3(o[0])+'</button>'});ovShow(h+'</div></div>')}
S3.choose=function(id,lv,i){const c=CP[id],o=DIL[lv-1][1][i],dv=o[1][c.tr]||0;setTrust(id,dv);ovHide();
 say(c.n+(dv>=8?' approuve vivement.':dv>=0?' acquiesce.':dv>-12?' fronce les sourcils.':' est furieux/se…'),true);
 const r=Rl(id);if(r.trust<12)leave(id,'désaccord profond')};
function leave(id,why){const c=CP[id],r=Rl(id),s=G.sv;s.humans=(s.humans||[]).filter(h=>h.id!==id);r.st='parti';r.leftAt=D().play;big(c.n+' quitte ton groupe ('+why+'). Une réconciliation est possible.')}
S3.act=function(a,id){const c=CP[id],r=Rl(id),s=G.sv,d=D();
 if(a==='talk'){if(d.play-r.talkT<90){say('Laisse-lui un peu de temps…');return}r.talkT=d.play;setTrust(id,2.5);say(c.n+' : « '+(r.past?'Merci de m’écouter, '+(s.name||'Samuel')+'.':'Je te connais encore mal…')+' »')}
 else if(a==='gift'){if(s.gold<80){say('Pas assez d’or (80 🪙)');return}s.gold-=80;hudGold();setTrust(id,6);say(c.n+' est touché(e) par ton attention.')}
 else if(a==='reconcile'){if(s.gold<150){say('Il faut 150 🪙 et de sincères excuses…');return}s.gold-=150;hudGold();r.st='neutre';r.trust=32;r.leftAt=0;try{SAMSYS.freeRecruit(id)}catch(e){}big('Réconciliation : '+c.n+' revient.')}
 else if(a==='duel'){spawnDuel(id)}
 else if(a==='trial'){startTrial(id)}
 S3.panel('dest')};
function spawnDuel(id){const c=CP[id],P=G.p;if(!OWo()||!P.alive)return;ovHide();const e=makeEnemy('warlord',P.x+420,P.y,Math.max(1,Math.min(3,Math.ceil(G.sv.lvl/10))),{elite:true});e.name=c.n+' (rival)';e.duel=id;e.mhp=Math.round(e.mhp*.8);e.hp=e.mhp;G.ents.push(e);big(c.n+' te défie en duel !')}
function startTrial(id){const c=CP[id],P=G.p;if(!OWo()||!P.alive)return;const rq=c.req?c.req():[];if(rq.some(q=>!q[0])){say('Conditions non remplies.');return}ovHide();
 const e=makeEnemy('warlord',P.x-420,P.y,Math.max(1,Math.min(3,Math.ceil(G.sv.lvl/10))),{elite:true});e.name='Épreuve de '+c.n;e.trial=id;e.mhp=Math.round(e.mhp*1.8);e.hp=e.mhp;e.atk*=1.15;G.ents.push(e);big('Épreuve de '+c.n+' : vaincs son champion !')}
const _ke2=killEnemy;killEnemy=function(e){const was=e.dead;_ke2(e);if(was)return;try{if(e.trial){const id=e.trial;D().legend[id]=1;const roster=SAMSystems.roster;if(!roster.some(r=>r.id===id))roster.push(LEG.find(l=>l.id===id));setTrust(id,25);try{SAMSYS.freeRecruit(id)}catch(x){}big('Épreuve réussie ! '+CP[id].n+' te reconnaît.')}
 if(e.duel){const id=e.duel,r=Rl(id);D().duels++;r.st='neutre';r.trust=45;big('Duel gagné : '+CP[id].n+' te respecte et demande à revenir.');try{SAMSYS.freeRecruit(id)}catch(x){}}}catch(er){console.error(er)}};
function heardTick(){}
/* technique combinée */
function onUlt(){const d=D(),s=G.sv,P=G.p;try{S3.armyAoE(650,(G.st.atk||20)*12)}catch(e){}const cands=(s.humans||[]).filter(h=>CP[h.id]&&Rl(h.id).trust>=50&&Rl(h.id).combo);if(!cands.length)return;const h=cands[0],el=h.el||'fire',col=({fire:'#ff7a2f',ice:'#9fe8ff',wind:'#cfe8ff',water:'#4ac8ff',dark:'#b17aff',thunder:'#ffe14a',forest:'#48e078',dragon:'#ff426b'})[el]||'#fff';
 G.ents.filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<650).forEach(e=>{try{dmgEnemy(e,(G.st.atk||20)*5*(1+Rl(h.id).trust/100),el,{crit:true,nohs:true,noAwakeSplash:true,noAwakeGauge:true})}catch(x){}});
 try{ring(P.x,P.y,650,col,.9);spark(P.x,P.y-20,col,80,420,1.2,6)}catch(x){}big('TECHNIQUE COMBINÉE · '+h.name+' & '+(s.name||'Samuel'));setTrust(h.id,1.5)}
/* ---------- DRAGONS : variété, caractéristiques, endurance, lien, combat ---------- */
const KINDS={rapide:{n:'Rapide',ic:'💨',spd:1.28,atk:.9,hp:.85,sta:.9,d:'Vole très vite, frêle.'},massif:{n:'Massif',ic:'🛡️',spd:.86,atk:1.4,hp:1.7,sta:1.6,d:'Énorme, solide, endurant, lent.'},arcane:{n:'Arcanique',ic:'✨',spd:1,atk:1.25,hp:.95,sta:1,d:'Souffle magique, soigne son maître.'},terrestre:{n:'Terrestre',ic:'🦎',spd:.95,atk:1.2,hp:1.3,sta:1.2,d:'Combattant au sol redoutable.'}};
S3.KINDS=KINDS;
function dstats(dr){const k=KINDS[dr.kind]||KINDS.arcane,lv=1+dr.stage*8+Math.min(7,Math.floor((dr.xp||0)/80));return{lv,k,hp:Math.round((60+lv*24)*k.hp),sta:Math.round((60+lv*4)*k.sta),atk:Math.round((10+lv*3.4)*k.atk),res:{[dr.el]:60,fire:15,ice:15,thunder:15,forest:15,dark:15,water:15}}}
S3.dstats=dstats;
function dragonTick(dt){flyTick(dt);const x=SXq(),dr=x&&x.dragon;if(!dr)return;if(!dr.kind){dr.kind=pick(Object.keys(KINDS));dr.bond=dr.bond||0;say('Ton dragon est de type '+KINDS[dr.kind].n+' '+KINDS[dr.kind].ic,true)}const st=dstats(dr);if(dr.sta===undefined)dr.sta=st.sta;
 const fly=G.mounted==='dragon';
 if(fly){dr.sta=Math.max(0,dr.sta-dt*(dr.kind==='massif'?1.1:dr.kind==='rapide'?2.2:1.6));dr.bond=Math.min(100,(dr.bond||0)+dt*.015);if(dr.sta<=0&&!G.landing){G.landing=true;say(dr.name+' est à bout de souffle : atterrissage !',true)}else if(dr.sta<st.sta*.15&&!dr._w){dr._w=1;say(dr.name+' s’essouffle…')}}
 else{dr.sta=Math.min(st.sta,dr.sta+dt*14);dr._w=0}
 /* combat du dragon suiveur */
 if(!fly&&dr.stage>=1&&OWo()){dr.cd=(dr.cd||0)-dt;if(dr.cd<=0){dr.cd=dr.kind==='rapide'?2:3;const P=G.p,t=G.ents.filter(e=>!e.dead&&e.state!=='sleep'&&!e.raider&&Math.hypot(e.x-P.x,e.y-P.y)<380).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
  if(t){const dmg=st.atk*(1+(dr.bond||0)/200)*(dr.kind==='terrestre'?1.5:1);try{dmgEnemy(t,dmg,dr.el,{nohs:true,noAwakeSplash:true,noAwakeGauge:true});spark(t.x,t.y-14,'#ff8a3a',14,200,.5,4);ftxt(t.x,t.y-24,dr.name,'#ffb060',13)}catch(e){}if(dr.kind==='arcane'&&G.p.hp<G.st.hp)healP(G.st.hp*.015,true)}}}}
const _rcd=recalc;recalc=function(){_rcd();const x=SXq(),dr=x&&x.dragon;if(G.st&&G.mounted==='dragon'&&dr&&dr.kind)G.st.spd*=KINDS[dr.kind].spd};
const _de=dmgEnemy;dmgEnemy=function(e,amt,el,o){const x=SXq(),dr=x&&x.dragon;if(G.mounted==='dragon'&&dr&&dr.kind&&o&&!o.noAwakeSplash)amt*=KINDS[dr.kind].atk*(1+(dr.bond||0)/250);return _de(e,amt,el,o)};
const _sp=S2.panel;S2.panel=function(tab){_sp(tab);if(tab==='dra'){const x=SXq(),dr=x&&x.dragon,b=document.querySelector('#ov .panel .body');if(!dr||!b)return;const st=dstats(dr),k=st.k;
 b.insertAdjacentHTML('beforeend','<h3>Caractéristiques de '+E3(dr.name)+' '+k.ic+'</h3><p><b>Type '+k.n+'</b> — '+k.d+'<br>Niveau '+st.lv+' · Affinité : '+E3(dr.el)+' · Santé '+st.hp+' · Endurance '+Math.round(dr.sta||st.sta)+'/'+st.sta+' · Attaque '+st.atk+'<br>Résistances : '+Object.keys(st.res).map(e=>e+' '+st.res[e]+' %').join(' · ')+'<br>Lien avec toi : <b>'+Math.round(dr.bond||0)+' / 100</b> (grandit en volant ensemble)</p>')}};

/* ---------- ATTAQUES DU DRAGON EN VOL : zone, piqué, tempête ---------- */
const ELC={fire:'#ff7a2f',ice:'#9fe8ff',wind:'#cfe8ff',water:'#4ac8ff',dark:'#b17aff',thunder:'#ffe14a',forest:'#48e078',dragon:'#ff426b'};
const FLY={cd:[0,0,0],max:[7,11,28],cost:[18,22,45],dive:null,rain:[]};
S3.flyCd=()=>FLY.cd.map((c,i)=>c/FLY.max[i]);
function dAoE(x,y,rad,mult,el,stun){const x0=SXq(),dr=x0&&x0.dragon;if(!dr)return;const st=dstats(dr),K=st.k,dmg=(st.atk*4+(G.st.atk||20)*3)*mult*(1+(dr.bond||0)/200)*(K.atk>1.3?1.15:1);
 const col=ELC[el]||'#ff7a2f';let hit=0;
 G.ents.forEach(e=>{if(e.dead||Math.hypot(e.x-x,e.y-y)>rad+e.r)return;hit++;try{dmgEnemy(e,dmg,el,{nohs:true,noAwakeGauge:true})}catch(_){}if(stun&&e.st)e.st.stun=Math.max(e.st.stun||0,stun)});
 try{S3.areaAt(x,y,rad,dmg*1.5)}catch(_){}
 try{ring(x,y,rad,col,.9);ring(x,y,rad*.6,'#ffffff',.6);spark(x,y-10,col,50,rad*1.6,1.1,6);G.shake=Math.max(G.shake||0,5);AU.sfx('boom')}catch(_){}
 if(dr.kind==='arcane'&&G.p.hp<G.st.hp)healP(G.st.hp*.06,true);return hit}
S3.fly=function(i){const x0=SXq(),dr=x0&&x0.dragon;if(G.mounted!=='dragon'||!dr)return;if(FLY.cd[i]>0){say('Attaque en recharge : '+Math.ceil(FLY.cd[i])+' s');return}
 const st=dstats(dr),K=st.k;if((dr.sta||0)<FLY.cost[i]){say(dr.name+' est trop fatigué pour cette attaque.');return}
 dr.sta-=FLY.cost[i];FLY.cd[i]=FLY.max[i]*(dr.kind==='rapide'?.7:1);const P=G.p,el=dr.el||'fire',R=(dr.kind==='arcane'?1.25:1);
 if(i===0){/* pluie d'éléments : 12 impacts sur 3 s autour du dragon, au sol */
  for(let k=0;k<12;k++)FLY.rain.push({t:k*.25,x:P.x+rr(-260,260)*R,y:P.y+rr(-260,260)*R,el,r:130*R});big('PLUIE '+({fire:'DE FEU',ice:'DE GLACE',thunder:'DE FOUDRE',water:'D’EAU',wind:'DE LAMES',dark:'D’OMBRE',forest:'D’ÉPINES',dragon:'DRACONIQUE'})[el]+' !')}
 else if(i===1){FLY.dive={t:.55,dx:Math.cos(P.face||0),dy:Math.sin(P.face||0),el};S2.alt=-150;big('PIQUÉ DÉVASTATEUR !');AU.sfx('roar')}
 else{G.ents.forEach(e=>{if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<760*R){try{ring(e.x,e.y,60,ELC[el]||'#fff',.7);spark(e.x,e.y-10,ELC[el]||'#fff',16,200,.6,4)}catch(_){}}});
  dAoE(P.x,P.y,760*R,(K.atk>1.3?24:20),el,K.atk>1.3?2.5:0);setTimeout(()=>dAoE(P.x,P.y,520*R,10,el,0),550);big('TEMPÊTE DU DRAGON ! ('+dr.name+')');AU.sfx('roar')}
 try{S3.flyUI()}catch(_){}};
function flyTick(dt){for(let i=0;i<3;i++)if(FLY.cd[i]>0)FLY.cd[i]=Math.max(0,FLY.cd[i]-dt);
 if(G.mounted!=='dragon'){FLY.rain.length=0;FLY.dive=null;return}
 for(let k=FLY.rain.length-1;k>=0;k--){const r=FLY.rain[k];r.t-=dt;if(r.t<=0){dAoE(r.x,r.y,r.r,5,r.el,0);FLY.rain.splice(k,1)}}
 const d=FLY.dive;if(d){const P=G.p,sp=950;P.x+=d.dx*sp*dt;P.y+=d.dy*sp*dt;d.t-=dt;if(d.t<=0){FLY.dive=null;S2.alt=0;dAoE(P.x,P.y,320,12,d.el,1.5);try{ring(P.x,P.y,320,'#ffffff',.9)}catch(_){}}}}
/* ---------- CITÉS VIVANTES : gardes, roi mobile, habitants, prospérité, zone sûre ---------- */
const KING={clairiere:['Reine Maelis','Valbrume'],collines:['Roi Dorian','Orélia'],marais:['Régente Nessa','Brumelac'],ruines:['Empereur Vorlan','Fort-Salazar'],givre:['Jarl Hrodgar','Frimar']};
const LKf=o=>Object.assign({hairStyle:'short',weapon:null,scale:1},o);
const CPAL=['#c8685a','#4a8a7a','#7a6ab0','#c8a040','#5a8ac0','#8a9a4a'];
(OW.CITY||[]).forEach(c=>{const kg=KING[c.k]||['Roi','Cité'];
 NPC['guard_'+c.k]={n:'Garde royal',role:'Garde de '+c.n,col:c.col,hair:'#2a2a2a',shop:null,lines:['Passez en paix, voyageur.']};
 NPCLOOK['guard_'+c.k]=LKf({skin:'#d8b090',hair:'#3a2a1a',outfit:c.col,accent:'#e8e0c0',armor:1,armorCol:'#aab2c0',weapon:'spear',wcol:'#c8ccd8',scale:1.05});
 NPC['roi_'+c.k]={n:kg[0],role:'Souverain de '+c.n,col:c.col,hair:'#e8e8e8',shop:null,lines:['Que veux-tu de moi, voyageur ?']};
 NPCLOOK['roi_'+c.k]=LKf({skin:'#e0b890',hair:'#e0d8c8',beard:1,outfit:c.col,accent:'#f0d060',crown:1,cape:c.col,armor:0,weapon:'sword',wcol:'#f0d060',scale:1.08})});
for(let i=0;i<6;i++){NPC['cit'+i]={n:['Maraîchère','Apprenti','Porteur d’eau','Tisserande','Soldat en repos','Colporteur'][i],role:'Habitant',col:CPAL[i],hair:'#4a2a1a',shop:i===5?'marchand':null,lines:['Belle journée, n’est-ce pas ?']};
 NPCLOOK['cit'+i]=LKf({skin:['#f0c8a0','#d8a880','#e8b898','#c89870'][i%4],hair:['#4a2f1c','#2a2a2a','#c88a3a','#e0d8c8','#6a3a2a','#3a3a4a'][i],hairStyle:i%2?'short':'long',outfit:CPAL[i],accent:'#e8d890',scale:.98+((i*7)%5)*.02,backpack:i===5})}
NPC.caravane={n:'Marchand itinérant',role:'Caravane',col:'#d89a2a',hair:'#8a5a2a',shop:'marchand',lines:['Merci de nous protéger ! Les routes ne sont plus sûres.']};
NPCLOOK.caravane=LKf({skin:'#d8b080',hair:'#5a3a1a',outfit:'#d89a2a',accent:'#8a5a2a',hat:'#7a5a2a',backpack:1,scale:1});
NPC.garde_car={n:'Garde de caravane',role:'Escorte',col:'#7a7a8a',hair:'#222',shop:null,lines:['On tient la position !']};
NPCLOOK.garde_car=LKf({skin:'#d0a880',hair:'#2a2a2a',outfit:'#7a7a8a',armor:1,armorCol:'#9aa4b4',weapon:'sword',wcol:'#c8ccd8',scale:1.04});
/* marchands et villageois mobiles */
Object.keys(NPC).forEach(id=>{const n=NPC[id];if(/^vil\d/.test(id)||/Marchand|Colporteur|Éleveur|Alchimiste/i.test(n.role||''))n.wd=true});
const CS=k=>{const d=D();return d.city[k]||(d.city[k]={pros:50,ruin:0,raids:0,in:0})};
S3.CS=CS;
function addNPC(id,x,y,extra){const n=Object.assign({id,x,y,hx:x,hy:y,ph:rr(0,6),mvv:0,rot:0},extra||{});G.npcs.push(n);const m=makeNPC(id);R3.scene.add(m);SY.npcs.set(n,m);m.position.set(x,hAt(x,y),y);return n}
function delNPC(n){const i=G.npcs.indexOf(n);if(i>=0)G.npcs.splice(i,1);const m=SY.npcs.get(n);if(m){R3.scene.remove(m);SY.npcs.delete(n)}}
function moveTo(n,tx,ty,sp,dt){const dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);if(d<4){n.mvv=0;return d}const st=Math.min(d,sp*dt);n.x+=dx/d*st;n.y+=dy/d*st;n.rot=Math.atan2(dy,dx);n.mvv=1;return d-st}
const AX=[[0,-372],[0,-250],[0,0],[300,0],[0,0],[-300,0],[0,0],[0,300],[0,590],[0,790],[0,590],[0,300],[0,0]];
const NODES=[[0,0],[130,0],[-130,0],[0,130],[0,-130],[260,0],[-260,0],[0,260],[0,-180],[420,0],[-420,0],[0,420]];
function nextNode(n){const cur=n.node||0,a=NODES[cur];let cands=NODES.map((p,i)=>i).filter(i=>i!==cur&&((NODES[i][0]===0&&a[0]===0)||(NODES[i][1]===0&&a[1]===0)||Math.hypot(NODES[i][0],NODES[i][1])<140));return pick(cands)}
function spawnCity(c){const cs=CS(c.k);c.on=true;c.gd=[];c.cit=[];const gN=cs.ruin?2:lq()==='bas'?3:4;
 for(let i=0;i<gN;i++){const a=i/gN*TAU,g=addNPC('guard_'+c.k,c.x+Math.cos(a)*552,c.y+Math.sin(a)*552,{ally:1,gd:1,a,dir:i%2?1:-1,mhp:260+(G.sv.lvl||1)*14,city:c});g.hp=g.mhp;c.gd.push(g)}
 /* gardes de porte */
 c.gates.forEach((ga,i)=>{if(cs.ruin)return;for(const s of(lq()==='bas'?(i%2?[]:[1]):[1])){const gx=c.x+Math.cos(ga)*(c.r-55)+(-Math.sin(ga))*s*58,gy=c.y+Math.sin(ga)*(c.r-55)+Math.cos(ga)*s*58;const g=addNPC('guard_'+c.k,gx,gy,{ally:1,gd:1,post:1,px:gx,py:gy,rot:ga,mhp:300+(G.sv.lvl||1)*14,city:c});g.hp=g.mhp;c.gd.push(g)}});
 const cN=cs.ruin?0:lq()==='bas'?4:7;for(let i=0;i<cN;i++){const nd=Math.floor(rr(0,NODES.length)),n=addNPC('cit'+(i%4),c.x+NODES[nd][0],c.y+NODES[nd][1],{cit:1,node:nd,wait:rr(0,4),city:c});c.cit.push(n)}
 try{G.decor.forEach(o=>{if(Math.hypot(o.x-c.x,o.y-c.y)>=c.r-120)return;if(o.k==='wallx'&&o.r<=50&&!o.opened){o.r*=.68;o.opened=1}else if(o.k==='house'&&o.hw&&!o.opened){o.hw*=.82;o.opened=1}})}catch(e){}
 const kg=addNPC('roi_'+c.k,c.x,c.y-372,{king:1,ally:1,idx:0,wait:20,hp:500,mhp:500,city:c});c.king=kg;c.kingOut=false}
function despawnCity(c){c.on=false;[...(c.gd||[]),...(c.cit||[]),c.king].forEach(n=>n&&delNPC(n));c.gd=c.cit=[];c.king=null}
function cityTick(dt){const P=G.p;if(!OWo()||!OW.CITY)return;cityTick.t=(cityTick.t||0)-dt;if(cityTick.t<0){cityTick.t=2;SY.npcs.forEach((m,n)=>{if(G.npcs.indexOf(n)<0){R3.scene.remove(m);SY.npcs.delete(n)}})}const d=D();OW.CITY.forEach(c=>{const dist=Math.hypot(P.x-c.x,P.y-c.y);
  if(c.on&&c.king&&G.npcs.indexOf(c.king)<0){c.on=false;c.gd=[];c.cit=[];c.king=null}
  if(!c.on&&dist<1500)spawnCity(c);else if(c.on&&dist>2400)despawnCity(c);
  const cs=CS(c.k);if(!cs.ruin)cs.pros=Math.min(100,cs.pros+dt/80);
  if(dist<c.r-20){if(!c.inside){c.inside=true;cs.in++;try{firstDragon(c)}catch(e){console.error(e)}big('Cité royale de '+c.n+' · '+(cs.ruin?'EN RUINE':'sous la protection du roi'));say(cs.ruin?'Les boutiques sont fermées. Parle au roi.':'Les monstres ne franchissent pas ces remparts.')}}else c.inside=false;
  if(!c.on)return;
  const raid=RAID&&RAID.c===c;
  /* gardes */
  (c.gd||[]).forEach(g=>{if(g.down)return;if(raid||AMB&&AMB.c===c){const t=nearestEnemy(g.x,g.y,300);if(t){const dd=Math.hypot(t.x-g.x,t.y-g.y);g.mvv=0;if(dd>48)moveTo(g,t.x,t.y,140,dt);else{g.rot=Math.atan2(t.y-g.y,t.x-g.x);g.cdA=(g.cdA||0)-dt;if(g.cdA<=0){g.cdA=1.1;try{dmgEnemy(t,10+(G.sv.lvl||1)*2.6+t.mhp*.012,'none',{nohs:true,noAwakeGauge:true,noAwakeSplash:true});spark(t.x,t.y-12,'#fff',8,150,.3,3)}catch(e){}}}return}
    if(RAID&&RAID.c===c){const gp=RAID.rally;if(Math.hypot(g.x-gp[0],g.y-gp[1])>90)moveTo(g,gp[0]+rr(-40,40),gp[1]+rr(-40,40),120,dt);else g.mvv=0;return}}
   if(g.post){g.mvv=0;g.rot=g.rot;return}
   g.a+=g.dir*55/552*dt;g.x=c.x+Math.cos(g.a)*552;g.y=c.y+Math.sin(g.a)*552;g.rot=g.a+(g.dir>0?Math.PI/2:-Math.PI/2);g.mvv=1});
  /* habitants */
  (c.cit||[]).forEach(n=>{if(n.wait>0){n.wait-=dt;n.mvv=0;return}if(!n.path||!n.path.length){const to=nextNode(n),a=NODES[n.node||0],b=NODES[to];n.path=[];if(!((a[0]===0&&b[0]===0)||(a[1]===0&&b[1]===0))){n.path.push([a[0]?Math.sign(a[0])*130:0,a[1]?Math.sign(a[1])*130:0],[b[0]?Math.sign(b[0])*130:0,b[1]?Math.sign(b[1])*130:0])}n.path.push(b);n.node=to;n.pi=0}
   const w=n.path[0];if(moveTo(n,c.x+w[0],c.y+w[1],52,dt)<6){n.path.shift();if(!n.path.length){n.wait=rr(4,14);n.mvv=0}}});
  if(Math.random()<.01)(c.cit||[]).forEach((n,i)=>{{const q=NPC['cit'+(i%4)];if(q)q.lines[0]=pick(chat(c))}})});
 }
function firstDragon(c){const x=SXq(),d=D();if(!x||x.dragon||d.gaveDragon||c.k!=='clairiere'||!(G.sv.ul&&G.sv.ul.dragon))return;d.gaveDragon=1;const el=(window.AWK&&AWK.sel())||G.sv.cls||'fire';x.dragon={stage:1,xp:0,el,name:'Braise',t:Date.now()};
 setTimeout(()=>{big('🐉 La reine Maelis t’offre un jeune dragon : Braise !');say('Appuie sur le bouton 🐉 MONTER (en haut à gauche) pour voler. Nourris-le (viande) pour qu’il grandisse.',true)},900)}
function chat(c){const f=fameNow(),nm=G.sv.name||'Samuel',cs=CS(c.k),r=[];r.push('Belle journée à '+c.n+' !');if(f>60)r.push('On dit que '+nm+' est passé par ici…');if(f>400)r.push('Le héros '+nm+' ! Les enfants parlent de toi dans les rues.');if(f>1500)r.push('Une légende dans nos murs… je n’y croyais pas.');if(cs.pros<35)r.push('Les temps sont durs. Les raids nous épuisent.');if(cs.pros>75)r.push('Le marché n’a jamais été aussi florissant !');r.push('Les monstres n’osent plus approcher depuis que les murs sont refaits.');return r}
function nearestEnemy(x,y,r){let b=null,bd=r;for(const e of G.ents){if(e.dead||e.state==='sleep'&&!e.raider)continue;if(!(e.raider||e.amb))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
function kingTick(dt){if(!OWo()||!OW.CITY)return;OW.CITY.forEach(c=>{const k=c.king;if(!k||k.down)return;
  if(AMB&&AMB.kind==='king'&&AMB.c===c){k.mvv=0;return}
  if(RAID&&RAID.c===c){k.mvv=0;return}
  if(k.wait>0){k.wait-=dt;k.mvv=0;return}
  const w=AX[k.idx%AX.length];if(Math.hypot(G.p.x-k.x,G.p.y-k.y)<110){k.mvv=0;return}
  if(moveTo(k,c.x+w[0],c.y+w[1],52,dt)<5){k.idx++;k.wait=w[1]===-372?rr(30,60):rr(6,16);if(w[1]===790&&!k.toldOut){k.toldOut=1;say('Le roi fait sa tournée hors des murs, escorté de ses gardes.')}if(w[1]!==790)k.toldOut=0}
  k.px=k.px||0;/* escorte */
  const es=(c.gd||[]).filter(g=>g.post)[0];});
 }
function safeTick(dt){safeTick.t=(safeTick.t||0)-dt;if(safeTick.t>0||!OWo()||!OW.inCity)return;safeTick.t=.3;for(const e of G.ents){if(e.dead||e.raider||e.amb||e.trial||e.duel||e.boss)continue;const c=OW.inCity(e.x,e.y,60);if(c){const a=Math.atan2(e.y-c.y,e.x-c.x);e.x=c.x+Math.cos(a)*(c.r+200);e.y=c.y+Math.sin(a)*(c.r+200);e.hx=e.x;e.hy=e.y;e.aggro=false;e.state='idle'}}}
/* boutiques fermées en cas de ruine */
const _os=openShop;openShop=function(id,tab){try{const c=OW.inCity&&OW.inCity(G.p.x,G.p.y,80);if(c&&CS(c.k).ruin&&!(tab==='forge')){say('La cité est en ruine : les boutiques sont fermées. Parle au roi pour la reconstruire.',true);return}}catch(e){}_os(id,tab)};
/* roi : dialogue riche */
const _od=openDialog;openDialog=function(id){if(typeof id==='string'&&id.indexOf('roi_')===0){kingPanel(id.slice(4));return}_od(id)};
function kingPanel(k){const c=OW.CITY.find(x=>x.k===k),cs=CS(k),d=D(),f=fameNow(),nm=G.sv.name||'Samuel',kn=KING[k]||['Roi'];
 let h='<div class="panel" style="width:min(94vw,540px)"><h2><span>'+E3(kn[0])+' <span style="font-size:12px;opacity:.7">— '+E3(c.n)+'</span></span><button class="x" onclick="ovHide()">✕</button></h2><div class="body">';
 h+='<p>«&nbsp;'+(f>1500?'Légende vivante… ma cour s’incline devant '+E3(nm)+'.':f>400?'Le héros dont on parle, '+E3(nm)+' ! Sois le bienvenu.':f>60?'Tu fais parler de toi, voyageur.':'Qui es-tu, étranger ?')+'&nbsp;»</p>';
 h+='<p>Prospérité de la cité : <b>'+Math.round(cs.pros)+' %</b>'+(cs.ruin?' <b style="color:#ff8a8a">— EN RUINE</b>':'')+'</p>';
 if(d.contract&&d.contract.k===k)h+='<p>📜 Contrat en cours : encore <b>'+d.contract.left+'</b> monstres à abattre ('+d.contract.gold+' 🪙).</p>';
 else h+='<button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.king(\'contract\',\''+k+'\')">📜 Accepter un contrat royal (abattre 12 monstres)</button>';
 h+='<button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.king(\'don\',\''+k+'\')">🪙 Faire un don de 200 🪙 (+10 prospérité)</button>';
 if(cs.ruin||cs.pros<60)h+='<button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.king(\'rebuild\',\''+k+'\')">🏗️ Financer la reconstruction (800 🪙)</button>';
 if(f>=1600&&!d.knight)h+='<button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.king(\'knight\',\''+k+'\')">🎖️ Recevoir le titre de Champion du royaume</button>';
 ovShow(h+'</div></div>')}
S3.king=function(a,k){const s=G.sv,d=D(),cs=CS(k);
 if(a==='contract'){d.contract={k,left:12,gold:150+(s.lvl||1)*20};say('Contrat accepté.',true)}
 else if(a==='don'){if(s.gold<200){say('Il faut 200 🪙');return}s.gold-=200;hudGold();cs.pros=Math.min(100,cs.pros+10);d.bonus+=3;say('Le roi te remercie.',true)}
 else if(a==='rebuild'){if(s.gold<800){say('Il faut 800 🪙');return}s.gold-=800;hudGold();cs.pros=Math.min(100,Math.max(cs.pros,40)+25);if(cs.ruin){cs.ruin=0;big('La cité est reconstruite !')}d.bonus+=15}
 else if(a==='knight'){d.knight=1;d.bonus+=120;try{addItem('xa_relic3',1)}catch(e){}big('Champion du royaume ! Tu reçois une relique royale.')}
 kingPanel(k)};
const _ke3=killEnemy;killEnemy=function(e){const was=e.dead;_ke3(e);if(was)return;const d=D();if(d&&d.contract&&!e.raider&&!e.trial){d.contract.left--;if(d.contract.left<=0){const g=d.contract.gold;gainGold(g);addXp(g);d.bonus+=8;CS(d.contract.k).pros=Math.min(100,CS(d.contract.k).pros+4);big('Contrat royal accompli ! +'+g+' 🪙');d.contract=null}}};
/* ---------- RAIDS DE MONSTRES SUR LES CITÉS (le joueur défend avec la garde du roi) ---------- */
let RAID=null,AMB=null,raidClock=170,dirClock=70;
const slotsA=['helm','gloves','boots','neck','belt','cape','ring','relic'];
function banner(id,txt,col){let b=document.getElementById(id);if(!txt){if(b)b.style.display='none';return}if(!b){b=document.createElement('div');b.id=id;b.style.cssText='position:fixed;top:'+(id==='raidB'?'58px':'92px')+';left:50%;transform:translateX(-50%);color:#fff;font:700 13px system-ui;padding:6px 14px;border-radius:10px;z-index:30;pointer-events:none;border:2px solid #000a;text-align:center';document.body.appendChild(b)}b.style.display='block';b.style.background=col||'linear-gradient(#a02020,#5a0e0e)';b.innerHTML=txt}
function regionTypes(k){try{return ZONES[k].spawn.map(q=>q[0])}catch(e){return['wolf','bandit']}}
function startRaid(c,gen){if(RAID||!c)return;if(!c.on)return startRaidFar(c,gen);const cs=CS(c.k),L=G.sv.lvl||1,n=Math.min(18,7+Math.floor(L/4)+(gen?4:0)),ga=pick(c.gates),tier=Math.max(1,Math.min(3,Math.ceil(L/10))),types=regionTypes(c.k),list=[];
 const out=[c.x+Math.cos(ga)*(c.r+170),c.y+Math.sin(ga)*(c.r+170)],gate=[c.x+Math.cos(ga)*(c.r-50),c.y+Math.sin(ga)*(c.r-50)],pla=[c.x+Math.cos(ga)*150,c.y+Math.sin(ga)*150];
 const g2=c.gates[(c.gates.indexOf(ga)+1)%4],rt2=[[c.x+Math.cos(g2)*(c.r+170),c.y+Math.sin(g2)*(c.r+170)],[c.x+Math.cos(g2)*(c.r-50),c.y+Math.sin(g2)*(c.r-50)],[c.x+Math.cos(g2)*150,c.y+Math.sin(g2)*150]];
 for(let i=0;i<n;i++){const a=ga+rr(-.45,.45),d=c.r+rr(750,1000),e=makeEnemy(pick(types),c.x+Math.cos(a)*d,c.y+Math.sin(a)*d,tier,{elite:i<2+(gen?2:0)});e.raid=1;e.raider=1;e.aggro=true;e.state='chase';e.hx=c.x;e.hy=c.y;e.rt=(i%3===2)?rt2:[out,gate,pla];e.ri=0;if(i%3===2){const a2=e.rt[0];e.x=c.x+Math.cos(g2)*(c.r+rr(750,1000));e.y=c.y+Math.sin(g2)*(c.r+rr(750,1000))}G.ents.push(e);list.push(e)}
 const ld=makeEnemy('warlord',c.x+Math.cos(ga)*(c.r+1050),c.y+Math.sin(ga)*(c.r+1050),tier,{elite:true});ld.raid=1;ld.raider=1;ld.aggro=true;ld.state='chase';ld.hx=c.x;ld.hy=c.y;ld.rt=[out,gate,pla];ld.ri=0;ld.mhp=Math.round(ld.mhp*(gen?3:1.8));ld.hp=ld.mhp;ld.name=gen?gen.name+' le Vaincu':'Chef de guerre';G.ents.push(ld);list.push(ld);
 for(let k=0;k<8;k++){const q=(k<4?ga:g2)+((k%4)-1.5)*.05;mkS('B',factOf(c),'arc',c.x+Math.cos(q)*(c.r-14),c.y+Math.sin(q)*(c.r-14),{wall:1,rot:q,raidW:1,hold:[0,0]})}
 RAID={c,list,t:0,limit:300,rally:[gate[0]-Math.cos(ga)*90,gate[1]-Math.sin(ga)*90],gen,far:false};cs.raids++;
 big('⚠ '+(gen?gen.name.toUpperCase()+' REVIENT AVEC UNE ARMÉE ! ':'RAID SUR ')+c.n.toUpperCase()+' !');say(gen?'« Souviens-toi de moi, '+(G.sv.name||'Samuel')+' ! » — la garde du roi tiendra la porte, rejoins-la !':'Les monstres marchent sur la porte. Rejoins la garde du roi !',true);AU.sfx('roar')}
function startRaidFar(c,gen){/* cité non chargée : on la charge virtuellement, résolution automatique si le joueur est loin */
 const cs=CS(c.k),L=G.sv.lvl||1;RAID={c,list:[],t:0,limit:130,far:true,gen,rally:[c.x,c.y]};cs.raids++;big('⚠ '+(gen?gen.name+' attaque ':'Une horde attaque ')+c.n+' !');say('Si tu n’interviens pas, la garde devra tenir seule.')}
function raidTick(dt){
 if(!RAID){if(!OWo()||G.combatT>0)return;if((G.sv.lvl||1)<8)return;raidClock-=dt;if(raidClock>0)return;raidClock=rr(260,420);const P=G.p;if(OW.inCity(P.x,P.y,300))return;
  const cs=OW.CITY.map(c=>({c,d:Math.hypot(c.x-P.x,c.y-P.y)})).sort((a,b)=>a.d-b.d)[0];if(cs&&cs.d<3600){if(cs.d<1500&&!cs.c.on)spawnCity(cs.c);if(cs.d<1500)startRaid(cs.c);else startRaidFar(cs.c)}return}
 const R=RAID,c=R.c;R.t+=dt;if(!BAT)for(const s of SD)if(s.raidW)stepS(s,dt,{pside:null,siege:null});const P=G.p,dist=Math.hypot(P.x-c.x,P.y-c.y);
 if(R.far){banner('raidB','⚠ '+E3(c.n)+' assiégée — '+Math.ceil(R.limit-R.t)+' s','linear-gradient(#a05a20,#5a300e)');if(dist<1400){const g=R.gen;R.far=false;if(!c.on)spawnCity(c);const sv=R.gen,cc=c;RAID=null;cs_dec();startRaid(cc,sv);return}
  if(R.t>=R.limit){const hold=Math.random()<.55;RAID=null;banner('raidB','');if(hold){say(c.n+' a résisté seule. La garde est victorieuse.');CS(c.k).pros=Math.min(100,CS(c.k).pros+3)}else cityFalls(c,false)}return}
 const alive=R.list.filter(e=>!e.dead);const gl=(c.gd||[]).filter(g=>!g.down).length;
 banner('raidB','⚠ RAID — '+E3(c.n)+' · ennemis '+alive.length+' · gardes '+gl+' · '+Math.max(0,Math.ceil(R.limit-R.t))+' s');
 if(!alive.length){raidWin();return}
 if(R.t>=R.limit||(gl===0&&R.t>20)){raidLose();return}}
function cs_dec(){const c=0}
function raidKill(e){}
function dropRaidW(){for(let i=SD.length-1;i>=0;i--)if(SD[i].raidW)SD.splice(i,1)}
function raidWin(){const R=RAID,c=R.c,d=D(),L=G.sv.lvl||1,cs=CS(c.k),g=200+L*26+(R.gen?400:0);RAID=null;dropRaidW();banner('raidB','');d.raids++;gainGold(g);addXp(g*2);cs.pros=Math.min(100,cs.pros+14);d.bonus+=R.gen?60:25;
 big('LA CITÉ '+c.n.toUpperCase()+' EST SAUVÉE ! +'+g+' 🪙');AU.sfx('level');say('Le roi et les habitants t’acclament.',true);
 if(Math.random()<.5||R.gen){try{addItem('xa_'+pick(slotsA)+Math.min(3,Math.floor(L/10)),1);say('Le roi te remet un équipement en récompense.')}catch(e){}}
 (c.gd||[]).forEach(g=>reviveAlly(g));if(c.king)reviveAlly(c.king);if(!R.gen&&Math.random()<.5)setRevenge(pick(['Brogar','Kazimir','Hadrik','Vesna','Morwen']));saveQ()}
function raidLose(){const R=RAID,c=R.c;RAID=null;dropRaidW();banner('raidB','');R.list.forEach(e=>{if(!e.dead){e.dead=true;const i=G.ents.indexOf(e);if(i>=0)G.ents.splice(i,1)}});(c.gd||[]).forEach(g=>reviveAlly(g));cityFalls(c,true)}
function cityFalls(c,near){const cs=CS(c.k),lost=Math.min(G.sv.gold,Math.round(G.sv.gold*.05));cs.pros=Math.max(0,cs.pros-35);big('✖ '+c.n+' est pillée !');if(cs.pros<=10){cs.ruin=1;big(c.n+' est en RUINE : boutiques fermées, peu de gardes.')}if(near&&lost>0){G.sv.gold-=lost;hudGold();say('Les pillards t’ont dérobé '+lost+' 🪙.')}}
function reviveAlly(n){if(!n)return;n.down=false;n.hp=n.mhp;if(n.sx!==undefined){n.x=n.sx;n.y=n.sy;n.sx=undefined}}
function allyDown(n){n.down=true;n.sx=n.x;n.sy=n.y;n.x=n.y=-9999;if(!allyDown.s||Date.now()-allyDown.s>4000){allyDown.s=Date.now();say((NPC[n.id]?NPC[n.id].n:'Un allié')+' est à terre !')}}
function allies(){const out=[];for(const n of G.npcs)if(n.ally&&!n.down&&n.hp!==undefined)out.push(n);return out}
const _ea=enemyAI;enemyAI=function(e,dt){if((e.raider||e.amb)&&!e.dead&&G.p&&manual(e,dt))return;_ea(e,dt)};
function manual(e,dt){const P=G.p;if(P.alive&&Math.hypot(e.x-P.x,e.y-P.y)<330)return false;try{tickStatus(e,dt)}catch(x){}e.flash=Math.max(0,(e.flash||0)-dt);if(e.dead)return true;if(e.st&&(e.st.stun>0||e.st.freeze>0||e.st.root>0))return true;
 let tg=null,bd=520;for(const n of allies()){const dd=Math.hypot(n.x-e.x,n.y-e.y);if(dd<bd){bd=dd;tg=n}}
 let tx,ty;if(tg){tx=tg.x;ty=tg.y}else if(e.rt){const w=e.rt[Math.min(e.ri,e.rt.length-1)];tx=w[0];ty=w[1];if(Math.hypot(tx-e.x,ty-e.y)<60&&e.ri<e.rt.length-1)e.ri++}else if(P.alive){return false}else return true;
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1;e.face=Math.atan2(dy,dx);e.dx=dx/d;e.dy=dy/d;
 if(tg&&d<e.r+34){e.mv=false;e.cdAtk=(e.cdAtk||0)-dt;if(e.cdAtk<=0){e.cdAtk=1.3;tg.hp-=e.atk*.55;try{spark(tg.x,tg.y-14,'#ff6a4a',8,140,.3,3);ftxt(tg.x,tg.y-20,Math.round(e.atk*.55),'#ff8a6a',13)}catch(x){}if(tg.hp<=0)allyDown(tg)}}
 else{const sp=(e.spd||70)*.95*dt;e.x+=dx/d*Math.min(sp,d);e.y+=dy/d*Math.min(sp,d);e.mv=true;try{resolve(e,e.r)}catch(x){}}return true}
const _qt=questTarget;questTarget=function(){if(RAID&&!RAID.far){return{x:RAID.c.x,y:RAID.c.y,l:'⚔ DÉFENDRE '+RAID.c.n}}if(AMB&&AMB.pos)return{x:AMB.pos[0],y:AMB.pos[1],l:AMB.label};return _qt.apply(this,arguments)};
/* ---------- ÉVÉNEMENTS : caravane attaquée, attentat contre le roi, dragon sauvage, rumeurs ---------- */
function startCaravan(){const P=G.p,a=rr(0,TAU),x=P.x+Math.cos(a)*520,y=P.y+Math.sin(a)*520,L=G.sv.lvl||1,tier=Math.max(1,Math.min(3,Math.ceil(L/10)));
 const car=addNPC('caravane',x,y,{ally:1,hp:220,mhp:220,car:1,dirx:Math.cos(a+Math.PI),diry:Math.sin(a+Math.PI)}),gs=[0,1].map(i=>addNPC('garde_car',x+(i?30:-30),y+22,{ally:1,hp:160+L*5,mhp:160+L*5,car:1,dirx:car.dirx,diry:car.diry}));
 const list=[];for(let i=0;i<3+Math.floor(L/8);i++){const e=makeEnemy(pick(['bandit','mercenary']),x+Math.cos(a+Math.PI)*rr(280,360)+rr(-40,40),y+Math.sin(a+Math.PI)*rr(280,360)+rr(-40,40),tier,{});e.amb=1;e.aggro=true;e.state='chase';e.hx=x;e.hy=y;G.ents.push(e);list.push(e)}
 AMB={kind:'car',list,allies:[car,...gs],t:0,limit:100,pos:[x,y],label:'⚔ PROTÉGER LA CARAVANE'};big('Une caravane est attaquée par des bandits !');say('Protège le marchand !',true);AU.sfx('roar')}
function startAssassin(c){const k=c.king;if(!k||k.down)return;const L=G.sv.lvl||1,list=[];for(let i=0;i<2+Math.floor(L/15);i++){const e=makeEnemy('assassin',k.x+rr(-90,90),k.y+rr(60,120),Math.max(1,Math.min(3,Math.ceil(L/10))),{elite:i===0});e.amb=1;e.aggro=true;e.state='chase';e.hx=k.x;e.hy=k.y;G.ents.push(e);list.push(e)}
 AMB={kind:'king',c,list,allies:[k],t:0,limit:60,pos:[k.x,k.y],label:'⚔ SAUVER LE ROI'};big('⚠ ATTENTAT ! Des assassins visent le roi !');say('Protège '+(KING[c.k]||['le roi'])[0]+' avant que la garde ne soit submergée !',true)}
function ambTick(dt){if(!AMB)return;const A=AMB;A.t+=dt;const alive=A.list.filter(e=>!e.dead),aal=A.allies.filter(n=>!n.down&&n.hp>0);
 if(A.kind==='car'){A.allies.forEach(n=>{if(n.down)return;if(!alive.length||A.t>0){/* avance doucement hors combat */}});if(alive.length)A.pos=[A.allies[0].x,A.allies[0].y]}
 banner('ambB',(A.kind==='king'?'🛡 ATTENTAT':'🛒 CARAVANE')+' — ennemis '+alive.length+' · '+Math.max(0,Math.ceil(A.limit-A.t))+' s','linear-gradient(#8a5a10,#4a300a)');
 const keyDown=A.kind==='car'?A.allies[0].down:A.allies[0].down;
 if(!alive.length){ambEnd(true)}else if(keyDown||A.t>=A.limit){ambEnd(false)}}
function ambKill(e){}
function ambEnd(win){const A=AMB;AMB=null;banner('ambB','');const d=D(),L=G.sv.lvl||1;
 if(win){const g=120+L*22;gainGold(g);addXp(g*2);d.saved++;d.bonus+=A.kind==='king'?40:20;big(A.kind==='king'?'LE ROI EST SAUF ! +'+g+' 🪙':'CARAVANE SAUVÉE ! +'+g+' 🪙');AU.sfx('level');if(A.kind==='king'){CS(A.c.k).pros=Math.min(100,CS(A.c.k).pros+8);try{addItem('xa_'+pick(slotsA)+Math.min(3,Math.floor(L/10)),1)}catch(e){}}else say('Le marchand t’offre un prix d’ami : parle-lui pour acheter.',true)}
 else{big(A.kind==='king'?'✖ Le roi est blessé…':'✖ La caravane est perdue…');A.list.forEach(e=>{if(!e.dead){e.dead=true;const i=G.ents.indexOf(e);if(i>=0)G.ents.splice(i,1)}});if(A.kind==='king')CS(A.c.k).pros=Math.max(0,CS(A.c.k).pros-10)}
 A.allies.forEach(n=>{if(A.kind==='king'){reviveAlly(n)}else{setTimeout(()=>{if(n.sx!==undefined)n.x=n.y=-9999;delNPC(n)},win?25000:1500);n.ally=0}})}
/* dragon sauvage : réaction à ton aura */
let WD=null;
function startWildDragon(){if(!window.S2||!S2.makeDragon||!R3||!R3.scene)return;const P=G.p,A=S3.aura(),T=rr(7,17),mode=A>T+3?'attire':A<T-3?'attaque':'fuit',cols=['#c04030','#3a7ad8','#4aa860','#6a3a9a','#d8a030'];
 const m=S2.makeDragon(3,pick(cols));m.scale.multiplyScalar(1.5);R3.scene.add(m);const a=rr(0,TAU);WD={m,x:P.x+Math.cos(a)*1100,y:P.y+Math.sin(a)*1100,mode,t:0,cd:2,A,T};
 big(mode==='attire'?'Un dragon sauvage, attiré par ta puissance, s’approche…':mode==='fuit'?'Un dragon sauvage sent ton aura… et hésite.':'Un dragon sauvage fond sur toi !');say('Aura '+A.toFixed(1)+' vs dragon '+T.toFixed(1),false);AU.sfx('roar')}
function wdTick(dt,tm){if(!WD)return;const P=G.p,W=WD;W.t+=dt;let tx=P.x,ty=P.y,sp=210,hgt=230;
 if(W.mode==='attire'){const ang=W.t*.5;tx=P.x+Math.cos(ang)*260;ty=P.y+Math.sin(ang)*260;if(W.t>9){sp=120;tx=P.x+120;ty=P.y;hgt=Math.max(12,230-(W.t-9)*60)}if(W.t>16){end();const x=SXq();if(x&&x.dragon&&!(W.fresh)){big('Le dragon te salue et te laisse une écaille de puissance.');try{addItem('xa_relic'+Math.min(3,Math.floor((G.sv.lvl||1)/12)),1)}catch(e){}}else{const el=pick(['fire','ice','thunder','forest','dark','water']);x.dragon={stage:2,xp:0,el,name:'Cendraile',t:Date.now()};if(x)x.dragon.kind=undefined;big('Le dragon, séduit par ta puissance, accepte de te porter ! Appuie sur MONTER.')}D().bonus+=30;return}}
 else if(W.mode==='fuit'){const dx=W.x-P.x,dy=W.y-P.y,d=Math.hypot(dx,dy)||1;tx=W.x+dx/d*800;ty=W.y+dy/d*800;sp=300;if(W.t>7){end();big('Le dragon s’enfuit, effrayé par ton aura. On en parlera longtemps.');D().bonus+=25;return}}
 else{const ang=W.t*.7;tx=P.x+Math.cos(ang)*320;ty=P.y+Math.sin(ang)*320;sp=240;W.cd-=dt;if(W.cd<=0){W.cd=2.4;const aa=Math.atan2(P.y-W.y,P.x-W.x);for(let k=-1;k<=1;k++)spawnProj({x:W.x,y:W.y-30,a:aa+k*.14,spd:300,life:2.4,dmg:26+(G.sv.lvl||1)*3.2,el:'fire',rad:12,own:'e',col:'#ff7a2f',fly:1});AU.sfx('fire')}if(W.t>17){end();say('Le dragon repart, repu de sa colère.');return}}
 const dx=tx-W.x,dy=ty-W.y,d=Math.hypot(dx,dy)||1;W.x+=dx/d*Math.min(d,sp*dt);W.y+=dy/d*Math.min(d,sp*dt);const m=W.m;m.position.set(W.x,hAt(W.x,W.y)+hgt,W.y);m.rotation.y=faceRot(Math.atan2(dy,dx));try{S2.animDragon(m,tm,true,true,W.mode==='attaque'&&W.cd>1.9)}catch(e){}
 function end(){R3.scene.remove(m);m.traverse(n=>{if(n.geometry&&!n.userData.shared)n.geometry.dispose()});WD=null}}
const _s3d=sync3D;sync3D=function(dt,tm){_s3d(dt,tm);try{wdTick(dt,tm)}catch(e){console.error(e)}};
/* rumeurs */
function rumor(){const f=fameNow(),nm=G.sv.name||'Samuel',s=G.sv,r=[];r.push('On raconte que des caravanes se font attaquer sur les routes…');if(f>80)r.push('Des voyageurs parlent d’un certain '+nm+' qui ne recule devant rien.');if(Object.keys(s.bosses||{}).length)r.push('« '+nm+' a vaincu un gardien ancien ! » dit-on aux tavernes.');if(ownedOps()>0)r.push('Les marchands disent que '+nm+' tient désormais des terres.');if(dstage()>0)r.push('On aurait vu un dragon suivre '+nm+' dans les plaines.');if(f>700)r.push('Des généraux étrangers surveillent '+nm+' de près.');if(D().rev)r.push('Un général vaincu jure de se venger…');say('Rumeur : '+pick(r))}
function dirTick(dt){if(!OWo()||RAID||AMB||WD||G.combatT>0||(G.sv.lvl||1)<4)return;dirClock-=dt;if(dirClock>0)return;dirClock=rr(85,150);const P=G.p,c=OW.inCity(P.x,P.y,-20);
 if(c){if((G.sv.lvl||1)>=10&&c.king&&Math.random()<.28)startAssassin(c);else rumor();return}
 const r=Math.random();if(r<.34)startCaravan();else if(r<.58)startWildDragon();else rumor()}
/* ---------- VENGEANCE : le général humilié revient avec une armée ---------- */
const REV_PLAY=[1000,2000];/* secondes de jeu avant retour (≈ 17 à 33 min) ; aussi 24 h de temps réel */
function setRevenge(name){const d=D();if(!d||d.rev)return;d.rev={name,t0:d.play,w0:Date.now(),delay:rr(REV_PLAY[0],REV_PLAY[1])};say('Le chef '+name+' s’enfuit en jurant de revenir…')}
function revTick(dt){const d=D(),R=d&&d.rev;if(!R||RAID||AMB||!OWo()||G.combatT>0||(G.sv.lvl||1)<8)return;if(d.play-R.t0<R.delay&&Date.now()-R.w0<864e5)return;
 const P=G.p,c=OW.CITY.map(c=>({c,d:Math.hypot(c.x-P.x,c.y-P.y)})).sort((a,b)=>a.d-b.d)[0];if(!c||c.d>3600)return;d.rev=null;if(c.d<1500&&!c.c.on)spawnCity(c.c);startRaid(c.c,R)}
S3.dbg={raid:k=>{const c=OW.CITY.find(x=>x.k===k);if(!c.on)spawnCity(c);startRaid(c)},car:startCaravan,king:k=>startAssassin(OW.CITY.find(x=>x.k===k)),dragon:(m)=>{startWildDragon();if(WD&&m)WD.mode=m},rev:()=>{setRevenge('Marek');D().rev.delay=0},state:()=>({RAID,AMB,WD}),city:c=>c};
/* ===================== GUERRES DE MASSE entre royaumes ===================== */
const FKS=['salazar','givre','brume','orelia'];
const WK=()=>{try{return S2.K0()}catch(e){return null}};
const FACS=()=>(S2.K&&S2.K.fac)||{};
const fcol=f=>f==='player'?'#ffd84a':(FACS()[f]?FACS()[f].col:'#888');
const fname=f=>f==='player'?'ton armée':(FACS()[f]?FACS()[f].n:f);
const SD=[];let BAT=null,batClock=70,warClock=25,peaceCd=0,IB,IH,IW,dummy;const IMAX=120;
function factOf(c){return Object.keys(FACS()).find(k=>FACS()[k].reg===c.k)||'orelia'}
function capOf(f){const r=FACS()[f];return r&&OW.CITY.find(c=>c.k===r.reg)}
function newsP(t){const p=WK();if(!p)return;p.news.unshift({w:p.week,t});if(p.news.length>60)p.news.length=60;say(t,true)}
function aiWars(){const p=WK(),w=[];if(!p)return w;FKS.forEach(a=>Object.keys(p.fa[a].war).forEach(b=>{if(b==='player')w.push([a,'player']);else if(a<b)w.push([a,b])}));return w}
function setWarP(a,b,on){const p=WK();if(on){p.fa[a].war[b]=p.week;if(b!=='player'){p.fa[b].war[a]=p.week;delete p.fa[b].ally[a]}delete p.fa[a].ally[b]}else{delete p.fa[a].war[b];if(b!=='player')delete p.fa[b].war[a]}}
/* le monde garde toujours au moins une guerre en cours */
function warDirector(dt){const p=WK();if(!p)return;peaceCd-=dt;warClock-=dt;if(warClock>0)return;warClock=20;if(peaceCd>0)return;const ws=aiWars().filter(w=>w[1]!=='player');if(ws.length)return;
 let best=null;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=FKS[i],b=FKS[j],r=(p.rel[a][b]||0)+rr(-20,20);if(!best||r<best.r)best={a,b,r}}
 setWarP(best.a,best.b,true);newsP('⚔ '+fname(best.a)+' déclare la guerre à '+fname(best.b)+' !')}
/* rendu instancié (peu d'appels de rendu même avec 100 soldats) */
function initR(){if(IB||!R3||!R3.scene)return;dummy=new THREE.Object3D();const VC=(parts)=>{const gs=parts.map(([g,c,x,y,z,rx,rz])=>{g=g.index?g.toNonIndexed():g;if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x||0,y||0,z||0);const n=g.attributes.position.count,col=new Float32Array(n*3),cc=new THREE.Color(c);for(let i=0;i<n;i++){col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b}g.setAttribute('color',new THREE.BufferAttribute(col,3));if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));return g});let N=0;gs.forEach(g=>N+=g.attributes.position.count);const out=new THREE.BufferGeometry(),at={position:3,normal:3,color:3,uv:2};for(const k in at){const a=new Float32Array(N*at[k]);let o=0;gs.forEach(g=>{a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length});out.setAttribute(k,new THREE.BufferAttribute(a,at[k]))}return out};
 const CY=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),SP=(r,w=8,h=6)=>new THREE.SphereGeometry(r,w,h);
 const bg=VC([[CY(4.1,5.0,11,10),'#ffffff',0,11.5,0],[CY(5.1,5.2,1.5,10),'#3a2a1a',0,6.4,0],[CY(1.9,1.7,7,6),'#3a3440',-2,3.5,0],[CY(1.9,1.7,7,6),'#3a3440',2,3.5,0],[SP(2.7),'#a8b0bc',-5,16.2,0],[SP(2.7),'#a8b0bc',5,16.2,0],[CY(1.3,1.2,8,6),'#e8c8a8',5.8,12,0],[CY(5.2,5.2,1,12),'#c8ccd6',-6.4,12,2.4,Math.PI/2],[CY(1.2,1.2,1.4,8),'#d8b050',-6.4,12,3.1,Math.PI/2]]);
 const hg=VC([[SP(3.6,10,8),'#e8c8a8',0,21.5,0],[new THREE.SphereGeometry(4.1,10,6,0,Math.PI*2,0,Math.PI*.55),'#9ea6b2',0,22.1,0],[new THREE.BoxGeometry(.8,3.2,.6),'#9ea6b2',0,21.8,3.9],[CY(4.2,4.4,.7,10),'#7a828e',0,20.9,0]]);
 const wg=VC([[CY(.55,.6,30,6),'#6a4a2a',8,15,0],[new THREE.ConeGeometry(1.6,6,4),'#ffffff',8,33,0],[new THREE.BoxGeometry(3.6,.7,.7),'#d8b050',8,23,0]]);
 const mk=g=>{const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:.15,vertexColors:true}),IMAX);m.frustumCulled=false;m.count=0;m.castShadow=false;m.setColorAt(0,new THREE.Color(1,1,1));R3.scene.add(m);return m};IB=mk(bg);IH=mk(hg);IW=mk(wg)}
const TPS={inf:{hp:170,dmg:9,cd:1.1,spd:64,sc:1.9,rng:34},arc:{hp:110,dmg:7,cd:1.5,spd:56,sc:1.9,rng:250},cav:{hp:240,dmg:13,cd:1.0,spd:150,sc:2.3,rng:40},cmd:{hp:520,dmg:15,cd:1,spd:60,sc:2.4,rng:40}};
function mkS(side,f,tp,x,y,o){const T=TPS[tp],L=1+(G.sv.lvl||1)/40;const s=Object.assign({side,f,tp,x,y,hp:T.hp*(o&&o.pl?1.5:1)*L,mhp:T.hp*(o&&o.pl?1.5:1)*L,cd:rr(0,1),rot:0,dead:false,dt:0},o||{});SD.push(s);return s}
function clearS(){SD.length=0;if(IB){IB.count=IH.count=IW.count=0}}
const cB=new THREE.Color(),cH=new THREE.Color(),cW=new THREE.Color(0xcfd4dc);
function renderS(tm){initR();if(!IB)return;let n=0;const P=G.p;for(const s of SD){if(n>=IMAX)break;if(Math.hypot(s.x-P.x,s.y-P.y)>2200)continue;const T=TPS[s.tp];let y=hAt(s.x,s.y)+(s.wall?92:0),rz=0,sc=T.sc;
  if(s.dead){const a=Math.min(1,s.dt/.4);rz=a*Math.PI/2;y+=-a*3;sc*=Math.max(.01,1-Math.max(0,s.dt-3.5)*2)}
  dummy.position.set(s.x,y,s.y);dummy.rotation.set(0,faceRot(s.rot),rz);dummy.scale.set(sc*.85,sc*(s.tp==='cav'?.9:1),sc*.85);dummy.updateMatrix();IB.setMatrixAt(n,dummy.matrix);IH.setMatrixAt(n,dummy.matrix);IW.setMatrixAt(n,dummy.matrix);
  cB.set(fcol(s.f));if(s.tp==='arc')cB.lerp(cW,.35);if(s.tp==='cmd')cB.multiplyScalar(1.35);IB.setColorAt(n,cB);cH.set(s.pl?'#ffd84a':s.tp==='cmd'?'#f0c040':'#ffffff');IH.setColorAt(n,cH);IW.setColorAt(n,s.tp==='arc'?cB.set('#7a5a2a'):cW);n++}
 IB.count=IH.count=IW.count=n;IB.instanceMatrix.needsUpdate=IH.instanceMatrix.needsUpdate=IW.instanceMatrix.needsUpdate=true;if(IB.instanceColor)IB.instanceColor.needsUpdate=true;if(IH.instanceColor)IH.instanceColor.needsUpdate=true;if(IW.instanceColor)IW.instanceColor.needsUpdate=true}
const _s3w=sync3D;sync3D=function(dt,tm){_s3w(dt,tm);try{renderS(tm)}catch(e){if(!S3.err2){S3.err2=e;console.error(e)}}};
/* ----- composition des armées ----- */
function armyUnits(){const a=(G.sv.army)||{};return{inf:(a.militia||0)+(a.guard||0),arc:a.archer||0,cav:a.cavalry||0}}
function spawnSide(side,f,n,cx,cy,dirx,diry,o){const px=-diry,py=dirx;const nc=1,nA=Math.round(n*.25),nC=Math.round(n*.12),nI=n-nA-nC;let i=0;const place=(tp,row)=>{const k=i++,lat=((k%10)-4.5)*26+rr(-4,4),dep=row*30+Math.floor(k/10)*26;return mkS(side,f,tp,cx+px*lat-dirx*dep*(o&&o.back||1),cy+py*lat-diry*dep*(o&&o.back||1),Object.assign({rot:Math.atan2(diry,dirx)},o))};
 mkS(side,f,'cmd',cx-dirx*70,cy-diry*70,Object.assign({rot:Math.atan2(diry,dirx)},o));for(let k=0;k<nI;k++)place('inf',0);for(let k=0;k<nC;k++)place('cav',3);for(let k=0;k<nA;k++)place('arc',5)}
/* ----- IA des soldats ----- */
function enemiesOf(s){return SD.filter(q=>!q.dead&&q.side!==s.side)}
function stepS(s,dt,B){if(s.dead){s.dt+=dt;return}const T=TPS[s.tp],P=G.p;s.cd-=dt;let tg=null,bd=(s.siegeAtt?120:s.hold?T.rng+180:620);
 for(const q of SD){if(q.dead||q.side===s.side)continue;if(s.siegeAtt&&q.wall&&Math.hypot(q.x-s.x,q.y-s.y)>200)continue;const d=Math.hypot(q.x-s.x,q.y-s.y);if(d<bd){bd=d;tg=q}}
 let pt=false;if(B.pside&&B.pside!==s.side&&P.alive){const d=Math.hypot(P.x-s.x,P.y-s.y);if(d<bd&&d<500){bd=d;tg={x:P.x,y:P.y,player:1};pt=true}}
 let gt=null;if(B.siege&&s.siegeAtt){for(const g of(B.siege.gd||[])){if(g.down)continue;const d=Math.hypot(g.x-s.x,g.y-s.y);if(d<bd&&d<260){bd=d;gt=g;tg=g}}}
 let tx,ty,mv=true;
 if(tg){const dx=tg.x-s.x,dy=tg.y-s.y,d=Math.hypot(dx,dy)||1;s.rot=Math.atan2(dy,dx);
  if(s.tp==='arc'&&d<T.rng*.85&&d>60){mv=false}else if(d<T.rng*(s.tp==='arc'?1:1)&&s.tp!=='arc'||(s.tp==='arc'&&d<=T.rng)){mv=false}
  if(!mv&&s.cd<=0){s.cd=T.cd*rr(.9,1.2);const dmg=T.dmg*rr(.8,1.25);
   if(tg.player){try{dmgPlayer(dmg*1.2,{x:s.x,y:s.y,hp:1},{})}catch(e){}}else if(gt){gt.hp-=dmg*1.4;if(gt.hp<=0)allyDown(gt)}else{tg.hp-=dmg;tg.hurt=1;if(tg.hp<=0){tg.dead=true;tg.dt=0}}
   if(s.tp==='arc'){try{spark(s.x,s.y-20,'#e8d8a0',3,260,.25,1)}catch(e){}}}
  else if(mv){tx=tg.x;ty=tg.y}}
 else if(s.rt){const w=s.rt[Math.min(s.ri,s.rt.length-1)];tx=w[0];ty=w[1];if(Math.hypot(tx-s.x,ty-s.y)<50&&s.ri<s.rt.length-1)s.ri++}
 else if(s.hold){tx=s.hold[0];ty=s.hold[1];if(Math.hypot(tx-s.x,ty-s.y)<30)mv=false}
 else{tx=B.x;ty=B.y}
 if(mv&&tx!==undefined&&!s.wall){const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy)||1;s.rot=Math.atan2(dy,dx);const st=Math.min(d,T.spd*dt);s.x+=dx/d*st;s.y+=dy/d*st}
 /* archers de rempart : tirent aussi sur les raiders */
 if(s.wall&&!tg&&RAID&&s.cd<=0){const t=G.ents.find(e=>!e.dead&&e.raider&&Math.hypot(e.x-s.x,e.y-s.y)<420);if(t){s.cd=1.3;s.rot=Math.atan2(t.y-s.y,t.x-s.x);try{dmgEnemy(t,8+(G.sv.lvl||1)*1.6,'none',{nohs:true,noAwakeGauge:true,noAwakeSplash:true});spark(t.x,t.y-12,'#e8d8a0',4,160,.3,2)}catch(e){}}}}
function sepS(){for(let i=0;i<SD.length;i++){const a=SD[i];if(a.dead||a.wall)continue;for(let j=i+1;j<SD.length;j++){const b=SD[j];if(b.dead||b.wall)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<100&&d2>.01){const d=Math.sqrt(d2),p=(10-d)*.5;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}}}
/* attaques du joueur contre les soldats ennemis */
function hurtS(s,d,isP){s.hp-=d;s.hurt=1;try{ftxt(s.x,s.y-30,Math.round(d),'#ffe0a0',13);spark(s.x,s.y-14,'#fff',5,150,.3,2)}catch(e){}if(s.hp<=0&&!s.dead){s.dead=true;s.dt=0;if(isP&&BAT)BAT.pk=(BAT.pk||0)+1;try{AWK&&AWK.add&&AWK.add(1.2)}catch(e){}}}
function foesOfPlayer(){return BAT&&BAT.pside?SD.filter(s=>!s.dead&&s.side!==BAT.pside):[]}
const _dh=doHit;doHit=function(){_dh();if(!BAT||BAT.state!=='fight')return;const P=G.p,mul=(P.buf&&P.buf.awaken?(window.AWK?AWK.mul:10):1);foesOfPlayer().forEach(s=>{const dx=s.x-P.x,dy=s.y-P.y,d=Math.hypot(dx,dy);if(d<125&&Math.abs(angDiff(P.face,Math.atan2(dy,dx)))<1.2)hurtS(s,(G.st.atk||20)*2.2*mul,1)})};
function projHits(){if(!BAT||BAT.state!=='fight')return;const fs=foesOfPlayer();if(!fs.length)return;for(const p of G.proj){if(p.own!=='p'||p.life<=0)continue;for(const s of fs){if(s.dead)continue;if(Math.hypot(s.x-p.x,s.y-p.y)<24+(p.rad||8)){hurtS(s,(p.dmg||20)*(G.p.buf&&G.p.buf.awaken?5:1),1);if(!p.pierce)p.life=0;break}}}}
S3.areaAt=function(x,y,rad,dmg){if(!BAT||BAT.state!=='fight')return;foesOfPlayer().forEach(s=>{if(Math.hypot(s.x-x,s.y-y)<rad)hurtS(s,dmg,1)})};
S3.armyAoE=function(rad,dmg){if(!BAT||BAT.state!=='fight')return;const P=G.p;foesOfPlayer().forEach(s=>{if(Math.hypot(s.x-P.x,s.y-P.y)<rad)hurtS(s,dmg,1)})};
/* ----- cycle de vie d'une bataille ----- */
function pickFront(){const p=WK(),ws=aiWars();if(!ws.length)return null;return pick(ws)}
function startFront(live){const P=G.p,w=pickFront();if(!w)return;let[a,b]=w;const p=WK();
 if(b==='player'){/* guerre contre toi : l'ennemi marche sur ton territoire */
  const cp=capOf(a),dx=(cp?cp.x:P.x+500)-P.x,dy=(cp?cp.y:P.y)-P.y,d=Math.hypot(dx,dy)||1;BAT={a,b:'player',x:P.x+dx/d*850,y:P.y+dy/d*850,state:'wait',pside:'B',dirx:dx/d,diry:dy/d,siege:null,t:0}}
 else{const ca=capOf(a),cb=capOf(b);if(!ca||!cb)return;const siege=Math.random()<.4?cb:null;let x,y,dx,dy;
  if(siege){const ang=Math.atan2(ca.y-cb.y,ca.x-cb.x),g=cb.gates.slice().sort((u,v)=>Math.abs(angDiff(u,ang))-Math.abs(angDiff(v,ang)))[0];x=cb.x+Math.cos(g)*(cb.r+260);y=cb.y+Math.sin(g)*(cb.r+260);dx=-Math.cos(g);dy=-Math.sin(g);BAT={a,b,x,y,state:'wait',pside:null,dirx:dx,diry:dy,siege,gate:g,t:0}}
  else{const d=Math.hypot(cb.x-ca.x,cb.y-ca.y)||1;x=ca.x+(cb.x-ca.x)*.4;y=ca.y+(cb.y-ca.y)*.4;BAT={a,b,x,y,state:'wait',pside:null,dirx:(cb.x-ca.x)/d,diry:(cb.y-ca.y)/d,siege:null,t:0}}}
 const dist=Math.hypot(BAT.x-P.x,BAT.y-P.y);if(dist>3600&&!live){autoBattle(BAT.a,BAT.b,BAT.siege);BAT=null;return}
 BAT.label='⚔ BATAILLE : '+fname(BAT.a)+' contre '+fname(BAT.b)+(BAT.siege?' (siège de '+BAT.siege.n+')':'');BAT.limit=300;big('⚔ '+BAT.label.slice(2));say(b==='player'?'Une armée ennemie marche sur toi ! Rassemble ton armée au point marqué.':'Deux royaumes s’affrontent. Rejoins l’un des camps, ou observe.',true)}
function launch(B){clearS();B.state='fight';B.t=0;const p=WK(),pa=p&&B.a!=='player'?p.fa[B.a].mil:70,pb=B.b==='player'?70:(p?p.fa[B.b].mil:70);
 const nA=Math.min(36,14+Math.round(pa/6)),nB0=Math.min(36,14+Math.round(pb/6));let nB=nB0;const u=armyUnits();const P=G.p;
 const A0=[B.x-B.dirx*210,B.y-B.diry*210],B0=[B.x+B.dirx*210,B.y+B.diry*210];
 if(B.siege){const c=B.siege,g=B.gate,out=[c.x+Math.cos(g)*(c.r+170),c.y+Math.sin(g)*(c.r+170)],gate=[c.x+Math.cos(g)*(c.r-50),c.y+Math.sin(g)*(c.r-50)],pla=[c.x+Math.cos(g)*150,c.y+Math.sin(g)*150];
  spawnSide('A',B.a,nA,B.x+Math.cos(g)*120,B.y+Math.sin(g)*120,-Math.cos(g),-Math.sin(g),{back:-1,rt:[out,gate,pla],ri:0,siegeAtt:1});
  /* défenseurs derrière la porte + archers sur les remparts */
  spawnSide('B',B.b,Math.max(8,nB-8),gate[0]-Math.cos(g)*70,gate[1]-Math.sin(g)*70,Math.cos(g),Math.sin(g),{hold:[gate[0]-Math.cos(g)*90,gate[1]-Math.sin(g)*90]});
  for(let k=0;k<8;k++){const a=g+(k-3.5)*.045;mkS('B',B.b,'arc',c.x+Math.cos(a)*(c.r-14),c.y+Math.sin(a)*(c.r-14),{wall:1,rot:g,hold:[0,0]})}
  (c.gd||[]).forEach(x=>reviveAlly(x));
  /* la garde de la cité combat aussi : traitée par stepGuards */}
 else if(B.b==='player'){const aN=Math.min(36,14+Math.round(pa/6));spawnSide('A',B.a,aN,A0[0]-B.dirx*0,A0[1],B.dirx,B.diry,{});
  const n=Math.min(34,6+u.inf+u.arc+u.cav+WK().ops&&Object.values(WK().ops).filter(o=>o.own==='player').length*3);let k=0;const add=(tp,m)=>{for(let i=0;i<m&&k<34;i++,k++)mkS('B','player',tp,B0[0]+rr(-120,120),B0[1]+rr(-120,120),{rot:Math.atan2(-B.diry,-B.dirx),pl:1})};add('inf',u.inf+4);add('arc',u.arc+2);add('cav',u.cav);add('inf',4);mkS('B','player','cmd',B0[0]+B.dirx*40,B0[1]+B.diry*40,{pl:1,rot:Math.atan2(-B.diry,-B.dirx)})}
 else{spawnSide('A',B.a,nA,A0[0],A0[1],B.dirx,B.diry,{});spawnSide('B',B.b,nB,B0[0],B0[1],-B.dirx,-B.diry,{})}
 /* ton armée rejoint ton camp si tu as choisi */
 if(B.pside&&B.b!=='player'){const side=B.pside,f=side==='A'?B.a:B.b,sgn=side==='A'?-1:1;let k=0;const add=(tp,m)=>{for(let i=0;i<m&&k<26;i++,k++)mkS(side,f,tp,P.x+rr(-90,90),P.y+rr(-90,90),{pl:1,rot:Math.atan2(sgn*B.diry,sgn*B.dirx)})};add('inf',u.inf);add('arc',u.arc);add('cav',u.cav)}
 AU.sfx('roar');big('LA BATAILLE COMMENCE !');say('Frappe les soldats ennemis ! Ton éveil, ton dragon et ton ultime comptent.',true)}
function ask(B){B.state='ask';const p=WK();const h='<div class="panel" style="width:min(94vw,520px)"><h2><span>⚔ Les armées se rassemblent</span></h2><div class="body"><p>'+E3(fname(B.a))+' <b>contre</b> '+E3(fname(B.b))+(B.siege?'<br>Siège de la cité de <b>'+E3(B.siege.n)+'</b>.':'')+'<br><small>Ton armée ('+(armySize())+' soldats) et toi combattrez dans le camp choisi. La victoire améliore ta réputation auprès de ce royaume.</small></p>'
 +'<button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.side(\'A\')">⚔ Rejoindre '+E3(fname(B.a))+'</button><button class="b g" style="display:block;width:100%;margin:5px 0" onclick="S3.side(\'B\')">🛡 Rejoindre '+E3(fname(B.b))+'</button><button class="b" style="display:block;width:100%;margin:5px 0" onclick="S3.side(\'N\')">👁 Observer de loin</button></div></div>';ovShow(h)}
S3.side=function(s){ovHide();if(!BAT)return;BAT.pside=s==='N'?null:s;launch(BAT)};
function batTick(dt,tm){warDirector(dt);projHits();
 if(!BAT){if(!OWo()||RAID||AMB||(G.sv.lvl||1)<6||G.combatT>0)return;batClock-=dt;if(batClock>0)return;batClock=rr(130,210);if(!WK())return;startFront(true);return}
 const B=BAT,P=G.p;
 if(B.state==='wait'){B.t+=dt;banner('batB',E3(B.label),'linear-gradient(#1a4a7a,#0a1a3a)');if(Math.hypot(P.x-B.x,P.y-B.y)<600){if(B.b==='player'){B.pside='B';launch(B)}else ask(B)}else if(B.t>240){banner('batB','');autoBattle(B.a,B.b,B.siege);BAT=null}return}
 if(B.state==='fight'){B.t+=dt;for(const s of SD)stepS(s,dt,B);sepS();stepGuards(dt,B);
  const A=SD.filter(s=>!s.dead&&s.side==='A').length,Bn=SD.filter(s=>!s.dead&&s.side==='B').length,cA=SD.some(s=>!s.dead&&s.side==='A'&&s.tp==='cmd'),cB2=SD.some(s=>!s.dead&&s.side==='B'&&s.tp==='cmd');
  banner('batB','⚔ '+E3(fname(B.a))+' <b style="color:'+fcol(B.a)+'">'+A+'</b> — <b style="color:'+fcol(B.b)+'">'+Bn+'</b> '+E3(fname(B.b))+' · '+Math.max(0,Math.ceil(B.limit-B.t))+' s','linear-gradient(#1a3a6a,#0a1a3a)');
  const gdAlive=B.siege?(B.siege.gd||[]).filter(g=>!g.down).length:0;
  let win=null;if(!A||(!cA&&A<Bn*.3&&A<8))win='B';else if(!Bn+(gdAlive)||(!cB2&&Bn+gdAlive<A*.3&&Bn<8))win='A';else if(B.t>B.limit)win=A>=Bn+gdAlive?'A':'B';
  if(win){B.state='end';B.endT=0;endBattle(win)}}
 else if(B.state==='end'){B.endT+=dt;if(B.endT>6){clearS();BAT=null;banner('batB','')}}}
function stepGuards(dt,B){if(!B.siege)return;const c=B.siege;(c.gd||[]).forEach(g=>{if(g.down)return;let t=null,bd=320;for(const s of SD){if(s.dead||s.side!=='A')continue;const d=Math.hypot(s.x-g.x,s.y-g.y);if(d<bd){bd=d;t=s}}if(t){if(bd>46)moveTo(g,t.x,t.y,120,dt);else{g.mvv=0;g.cdA=(g.cdA||0)-dt;if(g.cdA<=0){g.cdA=1.1;hurtS(t,14+(G.sv.lvl||1)*1.5,0)}}}else{g.mvv=0}})}
function applyOutcome(a,b,wf,lf,siege){const p=WK();if(!p)return;
 if(wf!=='player'&&p.fa[wf]){p.fa[wf].mil=Math.min(100,p.fa[wf].mil+8);p.fa[wf].wealth=Math.min(100,p.fa[wf].wealth+4)}
 if(lf!=='player'&&p.fa[lf]){p.fa[lf].mil=Math.max(5,p.fa[lf].mil-14);p.fa[lf].stab=Math.max(5,p.fa[lf].stab-6)}
 newsP('⚔ '+fname(wf)+' remporte la bataille contre '+fname(lf)+(siege?' devant '+siege.n:'')+'.');
 if(siege){const cs=CS(siege.k);if(wf===a){cs.pros=Math.max(0,cs.pros-25);newsP(siege.n+' est pillée par '+fname(wf)+'.')}else cs.pros=Math.min(100,cs.pros+8)}
 /* guerre ou paix : le vaincu s'épuise, des pourparlers peuvent s'ouvrir */
 const weak=lf==='player'?false:(p.fa[lf]&&p.fa[lf].mil<42);if(weak||Math.random()<.35){setWarP(a,b,false);peaceCd=rr(150,300);if(a!=='player'&&b!=='player'){p.rel[a][b]=p.rel[b][a]=Math.max(p.rel[a][b],5)}newsP('🕊 '+fname(lf)+' demande la paix : '+fname(a)+' et '+fname(b)+' signent un traité.')}
 else newsP('La guerre entre '+fname(a)+' et '+fname(b)+' continue…')}
function autoBattle(a,b,siege){const p=WK();if(!p)return;const ma=a==='player'?60:p.fa[a].mil+rr(-12,12),mb=b==='player'?60:p.fa[b].mil+rr(-12,12);const wf=ma>=mb?a:b,lf=wf===a?b:a;applyOutcome(a,b,wf,lf,siege)}
function endBattle(win){const B=BAT,p=WK(),d=D(),L=G.sv.lvl||1,wf=win==='A'?B.a:B.b,lf=win==='A'?B.b:B.a;d.battles=(d.battles||0)+1;
 const pdead=SD.filter(s=>s.pl&&s.dead).length;
 if(B.pside){const won=B.pside===win;const g=250+L*30;
  if(won){gainGold(g);addXp(g*2);d.bonus+=60+(B.pk||0);big('VICTOIRE ! +'+g+' 🪙 · '+(B.pk||0)+' ennemis abattus par toi');AU.sfx('level');if(wf!=='player'&&p.fa[wf])p.fa[wf].relP=Math.min(100,(p.fa[wf].relP||0)+15);if(lf!=='player'&&p.fa[lf])p.fa[lf].relP=Math.max(-100,(p.fa[lf].relP||0)-10)}
  else{big('DÉFAITE… ton camp est battu.');d.bonus+=5;if(wf!=='player'&&p.fa[wf])p.fa[wf].relP=(p.fa[wf].relP||0)-8;
   if(B.b==='player'&&Math.random()<.45){const mine=Object.keys(p.ops).filter(k=>p.ops[k].own==='player');if(mine.length){const k=pick(mine);p.ops[k].own=B.a;newsP('✖ '+(S2.OPP[k]?S2.OPP[k].n:k)+' est tombé aux mains de '+fname(B.a)+'.')}}}
  /* pertes de ton armée */
  const a=G.sv.army;if(a&&pdead>0){let left=pdead;['militia','guard','archer','cavalry'].forEach(k=>{if(left>0&&a[k]){const t=Math.min(a[k],Math.ceil(left*.6));a[k]-=t;left-=t}});say('Ton armée perd '+pdead+' soldats.')}}
 else{big('Bataille terminée : '+fname(wf)+' l’emporte.')}
 applyOutcome(B.a,B.b,wf,lf,B.siege);if(B.pside&&B.b==='player'&&B.pside===win&&!(WK().fa[B.a].war.player===undefined)){/* paix avec l'ennemi vaincu déjà gérée */}
 saveQ()}
const _qt4=questTarget;questTarget=function(){if(BAT&&BAT.state==='wait')return{x:BAT.x,y:BAT.y,l:BAT.label};return _qt4.apply(this,arguments)};
const _ob=onUlt;
S3.dbg.battle=(a,b,siege)=>{const P=G.p;if(BAT){clearS();BAT=null}const ca=capOf(a)||{x:P.x+800,y:P.y},cb=capOf(b)||{x:P.x-800,y:P.y};const dx=cb.x-ca.x,dy=cb.y-ca.y,d=Math.hypot(dx,dy)||1;BAT={a,b,x:P.x+300,y:P.y,state:'wait',pside:null,dirx:dx/d,diry:dy/d,siege:null,t:0,limit:300,label:'⚔ test'};if(b==='player'){BAT.pside='B'}return BAT};
S3.dbg.launch=(side)=>{BAT.pside=side||BAT.pside;launch(BAT)};
S3.dbg.sd=()=>({n:SD.length,alive:SD.filter(s=>!s.dead).length,BAT});
/* ---------- PANNEAU DESTINÉE ---------- */
const bar=(p,col)=>'<div style="height:8px;background:#0007;border-radius:5px;overflow:hidden;margin:3px 0"><i style="display:block;height:100%;width:'+Math.max(0,Math.min(100,p))+'%;background:'+col+'"></i></div>';
function mpanel(title,body){return '<div class="panel"><h2><span>'+title+'</span><button class="x" onclick="closeMenu()">✕</button></h2><div class="tabs">'+MENUT().map(t=>'<button class="'+(t[0]==='dest'?'a':'')+'" onclick="renderMenu(\''+t[0]+'\')">'+t[1]+'</button>').join('')+'<button onclick="renderParty()">Compagnons</button><button onclick="renderArmy()">Armée</button></div><div class="body">'+body+'</div></div>'}
S3.panel=function(){G.menuTab='dest';G.gearView=false;OV().classList.remove('side');recalc();const s=G.sv,d=D(),f=fameNow();
 let h='<h3>Renommée & destin</h3><p>Renommée : <b>'+f+'</b> — '+E3(rankOf(f))+'<br>Destin actuel : <b>'+E3(destiny())+'</b> · Aura : '+S3.aura().toFixed(1)+'<br><small>Rien n’est imposé : ta légende naît de tes actes.</small></p>';
 paths().forEach(p=>{h+='<div style="margin:4px 0">'+p[2]+' <b>'+p[1]+'</b> <small style="opacity:.7">'+p[3]+' pts — '+E3(p[4])+'</small>'+bar(p[3]*5,'#e0b040')+'</div>'});
 const E=window.AWK?AWK.ELS():{};h+='<h3>Éveil des éléments</h3><p><small>Chaque élément a sa jauge. À 100 % : éveil de 30 s — facultés ×10 (dégâts), résistance ×10, endurance infinie, ULTIME surpuissant. Les jauges se remplissent en combattant et en absorbant l’essence des monstres de l’élément.</small></p>';
 Object.keys(E).forEach(k=>{const v=Math.round((s.awk||{})[k]||0);h+='<div style="margin:3px 0">'+E[k].icon+' <b style="color:'+E[k].color+'">'+E[k].name+'</b> — '+v+' %'+(v>=100?' <b style="color:#7affb0">PRÊT</b>':'')+' <small style="opacity:.7">(éveillé '+(d.awoke[k]||0)+' fois)</small>'+bar(v,E[k].color)+'</div>'});
 h+='<h3>Compagnons & relations</h3>';let any=false;
 Object.keys(CP).filter(id=>!CP[id].legend).forEach(id=>{const c=CP[id],r=Rl(id),ip=inParty(id);if(!ip&&r.st!=='parti'&&r.st!=='rival')return;any=true;
  h+='<div style="margin:8px 0;padding:6px;border:1px solid #fff2;border-radius:8px"><b>'+c.n+'</b> <small>('+r.st+')</small> — confiance '+Math.round(r.trust)+' %'+bar(r.trust,r.trust>=70?'#7affb0':r.trust>=35?'#e0c040':'#e07a5a');
  if(r.past)h+='<p style="font-size:12px;opacity:.9">📖 '+E3(c.past)+'</p>';if(r.mis)h+='<p style="font-size:12px">📜 Mission : '+E3(r.mis.txt)+' ('+(r.mis.n-r.mis.left)+'/'+r.mis.n+')</p>';
  if(r.combo)h+='<small>⚡ Technique combinée active</small> ';
  if(ip)h+='<button class="b" onclick="S3.act(\'talk\',\''+id+'\')">💬 Discuter</button> <button class="b" onclick="S3.act(\'gift\',\''+id+'\')">🎁 Offrir (80 🪙)</button>';
  else if(r.st==='parti')h+='<button class="b g" onclick="S3.act(\'reconcile\',\''+id+'\')">🕊 Se réconcilier (150 🪙)</button>';
  else h+='<button class="b g" onclick="S3.act(\'duel\',\''+id+'\')">⚔ L’affronter en duel</button>';h+='</div>'});
 if(!any)h+='<p><small>Recrute un compagnon : la confiance grandit en combattant, en accomplissant ses missions et par tes choix.</small></p>';
 h+='<h3>Compagnons légendaires</h3><p><small>Aucun ne se donne : chacun exige un véritable accomplissement, puis une épreuve.</small></p>';
 ['ysmera','thorvald','noctys'].forEach(id=>{const c=CP[id],r=Rl(id),ip=inParty(id);h+='<div style="margin:8px 0;padding:6px;border:1px solid #e0b04055;border-radius:8px">⭐ <b>'+c.n+'</b> ';
  if(ip){h+='— dans ton groupe · confiance '+Math.round(r.trust)+' %'+bar(r.trust,'#e0b040');if(r.past)h+='<p style="font-size:12px">📖 '+E3(c.past)+'</p>';h+='<button class="b" onclick="S3.act(\'talk\',\''+id+'\')">💬 Discuter</button>'}
  else if(!d.heard[id])h+='— <i>nul ne t’a encore remarqué… (la renommée attire les légendes)</i>';
  else{const rq=c.req();h+='— a entendu parler de toi.<br>'+rq.map(q=>(q[0]?'✅ ':'❌ ')+E3(q[1])).join('<br>');if(rq.every(q=>q[0]))h+='<br><button class="b g" onclick="S3.act(\'trial\',\''+id+'\')">⚔ Affronter l’épreuve de '+c.n+'</button>'}h+='</div>'});
 h+='<h3>Cités du monde</h3>';(OW.CITY||[]).forEach(c=>{const cs=CS(c.k);h+='<div style="margin:3px 0">🏰 <b>'+E3(c.n)+'</b> — '+(cs.ruin?'<b style="color:#ff8a8a">EN RUINE</b>':'prospérité '+Math.round(cs.pros)+' %')+' · raids repoussés/subis : '+cs.raids+bar(cs.pros,cs.ruin?'#a03030':'#5ac870')+'</div>'});
 if(d.rev)h+='<p>⚠ <b>'+E3(d.rev.name)+'</b>, général humilié, prépare sa revanche…</p>';
 ovShow(mpanel('Destinée',h))};
const _MT3=MENUT;MENUT=function(){return _MT3().concat([['dest','Destinée']])};
const _rm5=renderMenu;renderMenu=function(tab,keep){if(tab==='dest'){S3.panel();return}_rm5(tab,keep)};
S3.CITYS=CS;
/* commandes de vol : monter / descendre en altitude */
S3.alt=0;S2.alt=0;let altDir=0;
function flyBtns(){const c=document.getElementById('ctl');if(!c)return;if(!document.getElementById('bUp')){const mk=(id,t,dir,css)=>{const b=document.createElement('div');b.className='btn';b.id=id;b.innerHTML='<span style="font-size:22px">'+t+'</span>';b.style.cssText='display:none;width:54px;height:54px;'+css;const on=e=>{e.preventDefault();altDir=dir};const off=()=>{if(altDir===dir)altDir=0};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(v=>b.addEventListener(v,off));c.appendChild(b)};
  mk('bUp','▲',1,'position:fixed!important;left:92px!important;top:150px!important;bottom:auto!important;right:auto!important;z-index:25;border-radius:50%;background:#1a4a7a;border:2px solid #9fd0ff;color:#fff');
  mk('bDn','▼',-1,'position:fixed!important;left:92px!important;top:216px!important;bottom:auto!important;right:auto!important;z-index:25;border-radius:50%;background:#1a4a7a;border:2px solid #9fd0ff;color:#fff')}
 if(!document.getElementById('bF0')){[['bF0','🔥','Zone',0,'Z'],['bF1','🦅','Piqué',1,'X'],['bF2','🌪️','Tempête',2,'V']].forEach((q,k)=>{const b=document.createElement('div');b.className='btn';b.id=q[0];b.innerHTML='<span style="font-size:24px">'+q[1]+'</span><small style="font-size:9px;font-weight:800" id="'+q[0]+'t">'+q[2]+'</small>';b.style.cssText='display:none;flex-direction:column;align-items:center;justify-content:center;width:60px;height:60px;position:fixed!important;right:'+(18+k*70)+'px!important;top:118px!important;left:auto!important;bottom:auto!important;border-radius:50%;z-index:25;background:radial-gradient(circle at 35% 30%,#d04a2a,#4a0e0a);border:2px solid #ffd890;color:#fff';b.addEventListener('pointerdown',ev=>{ev.preventDefault();S3.fly(q[3])});c.appendChild(b)})}
 const m=G.mounted==='dragon';['bUp','bDn','bF0','bF1','bF2'].forEach(i=>{const b=document.getElementById(i);if(b)b.style.display=m?'flex':'none'});S3.flyUI()}
S3.flyUI=function(){const cd=S3.flyCd();[0,1,2].forEach(i=>{const b=document.getElementById('bF'+i);if(!b)return;b.style.opacity=cd[i]>0?'.45':'1';const t=document.getElementById('bF'+i+'t');if(t)t.textContent=cd[i]>0?Math.ceil(cd[i]*[7,11,28][i])+'s':['Zone','Piqué','Tempête'][i]})};
setInterval(()=>{try{if(G.mounted==='dragon')S3.flyUI()}catch(e){}},300);
setInterval(()=>{try{if(G.mode==='play')flyBtns()}catch(e){}},500);
const _dpf=dmgPlayer;dmgPlayer=function(a,s,o){const m=G.mounted;if(m==='dragon')G.mounted=false;let r;try{r=_dpf(a,s,o)}finally{G.mounted=m}return r};
const _ufl=update;update=function(dt){if(G.mounted==='dragon'&&window.inp&&inp.press){const pr=inp.press;pr.s1=pr.s2=pr.s3=pr.s4=pr.guard=pr.dodge=false}if(G.mounted==='dragon'){const k=window.inp&&inp.keys;S2.alt=Math.max(-110,Math.min(260,(S2.alt||0)+altDir*170*dt))}else{S2.alt=0;altDir=0}_ufl(dt)};
window.addEventListener('keydown',e=>{if(G.mounted!=='dragon')return;if(e.code==='KeyZ')S3.fly(0);if(e.code==='KeyX')S3.fly(1);if(e.code==='KeyV')S3.fly(2);if(e.code==='KeyE')altDir=1;if(e.code==='KeyC')altDir=-1});window.addEventListener('keyup',e=>{if(e.code==='KeyE'||e.code==='KeyC')altDir=0});
window.addEventListener('keydown',e=>{if(e.key==='k'||e.key==='K'){if(G.mode==='play'&&!e.repeat)renderMenu('dest')}});
})();

/* ===================== SYS4 : progression par quêtes + ennemis vivants ===================== */
(function(){
'use strict';
const pick=a=>a[(Math.random()*a.length)|0];
/* ---------- 1. Déblocages par quêtes ---------- */
const UQ=[
 {id:'fam',lv:3,n:12,tt:'Le premier compagnon',ds:'Vaincs {n} monstres. Ton courage attirera un compagnon.',
  ok(s){s.fams.lueur=s.fams.lueur||{lv:1,xp:0};if(!s.act.length)s.act.push('lueur');try{spawnFams()}catch(e){}return 'Une Lueur sauvage te rejoint : ton premier familier ! (menu Familiers)'}},
 {id:'horse',lv:6,n:20,tt:'Le droit de monter',ds:'Vaincs {n} monstres pour prouver ta valeur au maître d’écurie.',
  ok(s){return 'Les écuries te sont ouvertes : achète un cheval dans un village (🐴 Monture).'}},
 {id:'comp',lv:9,n:30,tt:'Une main tendue',ds:'Vaincs {n} monstres. Les voyageurs parleront de toi : tu pourras recruter des compagnons.',
  ok(s){return 'Les compagnons humains t’écoutent maintenant (bouton 👥 Compagnons).'}},
 {id:'wolf',lv:12,n:15,types:['wolf','alpha'],tt:'Le loup d’argent',ds:'Chasse {n} loups corrompus. Un loup blanc sauvage observe ta bravoure.',
  ok(s){return 'Le Loup d’argent, protecteur blindé, te suit désormais !'}},
 {id:'dragon',lv:15,n:40,boss:'oak',tt:'L’œuf du destin',ds:'Vaincs le Gardien-Chêne et {n} monstres. Un dragon pourra alors naître.',
  ok(s){try{const c=OW.CITY.find(c=>c.k==='clairiere');if(c)c.inside=false}catch(e){}return 'Le dragon t’attend à Valbrume (cité de la clairière), et un œuf sommeille au château en ruines.'}}
];
const S=()=>G.sv;
function UL(){const s=S();if(!s)return{};if(!s.ul){s.ul={};const x=s.sx||{};if(Object.keys(s.fams||{}).length)s.ul.fam=1;if(x.horse>0)s.ul.horse=1;if(x.dragon||x.egg)s.ul.dragon=1;if((s.humans||[]).length)s.ul.comp=1;if(s.lvl>=22)UQ.forEach(q=>s.ul[q.id]=1)}if(!s.ulp)s.ulp={};return s.ul}
window.UL={has:k=>!!UL()[k],lock(k){const q=UQ.find(x=>x.id===k);if(typeof toast==='function')toast('🔒 Verrouillé — quête : '+(q?q.tt:'?')+' (niveau '+(q?q.lv:'?')+')')}};
function active(){const u=UL();return UQ.find(q=>!u[q.id])}
function progress(e,type){const q=active();if(!q)return;const s=S();if(s.lvl<q.lv)return;if(q.types&&q.types.indexOf(type)<0)return;s.ulp[q.id]=(s.ulp[q.id]||0)+1;check()}
function check(){const q=active();if(!q)return;const s=S(),p=s.ulp[q.id]||0;if(s.lvl>=q.lv&&p>=q.n&&(!q.boss||s.bosses[q.boss])){s.ul[q.id]=1;hudMsg('🔓 '+q.tt+' accomplie !',true);{const m=q.ok(s);setTimeout(()=>hudMsg(m,true),900)}try{SAVE.save()}catch(e){}}try{hudQuest()}catch(e){}}
const _ke=killEnemy;killEnemy=function(e){const w=e.dead;_ke(e);try{if(!w&&e.dead&&!e.boss)progress(e,e.type);else if(e.boss)check()}catch(x){}};
/* ligne de suivi dans le tracker de quête */
const _hq=hudQuest;hudQuest=function(){_hq();try{const q=active(),s=S(),e=document.getElementById('qt');if(!e||!s||!q)return;let t;if(s.lvl<q.lv)t='Atteins le niveau '+q.lv+' pour : '+q.tt;else{const p=Math.min(q.n,s.ulp[q.id]||0);t=q.ds.replace('{n}',q.n)+' ('+p+'/'+q.n+(q.boss?(s.bosses[q.boss]?' · boss ✔':' · boss ✖'):'')+')'}
 const old=document.getElementById('uqln');if(old)old.remove();const d=document.createElement('div');d.id='uqln';d.className='qm';d.style.cssText='margin-top:5px;border-top:1px solid #e9c46a55;padding-top:3px;color:#9ad0ff;font-weight:600';d.textContent='🔓 '+q.tt+' — '+t;e.style.display='block';e.appendChild(d)}catch(x){}};
/* portes de déblocage */
const _sf=window.spawnFams||spawnFams;spawnFams=function(){if(!UL().fam&&G.sv.act.length){G.fents=[];return}_sf()};
const _bh=window.SXbuyHorse;if(_bh)window.SXbuyHorse=function(i){if(!UL().horse){UL.lock('horse');return}_bh(i)};
const _sm=window.SXmount;window.SXmount=function(){if(!UL().horse&&!(G.mounted)){UL.lock('horse');return}_sm()};
const _rp=window.renderParty;window.renderParty=function(){if(!UL().comp){UL.lock('comp');return}_rp()};
const _hu=hudUpdateAll;hudUpdateAll=function(){_hu();try{if(!S())return;const u=UL(),set=(id,on)=>{const b=document.getElementById(id);if(b)b.style.display=on?'':'none'};set('rbH',!!u.horse);set('rbC',!!u.comp);set('rbD',!!u.dragon);
 const ff=document.querySelector('[data-t="fam"],button[onclick*="tab(\'fam\')"]');if(ff)ff.style.display=u.fam?'':'none';check()}catch(x){}};
/* l’œuf et le dragon offert n’arrivent qu’une fois la quête faite */
const _up=update;update=function(dt){_up(dt);try{const s=S();if(!s||G.mode!=='play')return;if(!UL().dragon&&G.pk&&G.pk.length)G.pk=G.pk.filter(p=>!(p.kind==='node'&&p.item==='oeuf'))}catch(x){}};
/* ---------- 2. Ennemis vivants ---------- */
const HUM={bandit:1,mbandit:1,mercenary:1,assassin:1,pyromancer:1,hexer:1,warlord:1,orc:1,goblin:1,knight:1};
const NM=['Korvag','Brisk','Dalen','Murgo','Ysrik','Vonn','Tarek','Gruda','Mazek','Rolf','Sethra','Hogan','Nilo','Brakka','Orsen','Vexa'];
const EP=['le Pillard','la Vipère','le Borgne','la Hache','le Rusé','le Cruel','l’Ombre','le Brûlé','la Lame','le Sanglier'];
const CRY=['À l’attaque !','Il est seul !','Tuez-le !','Pour le butin !','Encerclez-le !'],FLEE=['Je me retire !','Pitié !','Repli !'];
const _me=makeEnemy;makeEnemy=function(t,x,y,tr,o){const e=_me(t,x,y,tr,o);try{if(!e.boss&&HUM[t]){e.nm=pick(NM)+' '+pick(EP)+' · '+EN[t].n;if(e.elite)e.nm='★ Chef '+e.nm}e.ai={sk:Math.random()*4+3,fl:0,al:0,sgn:Math.random()<.5?1:-1}}catch(x){}return e};
const fam=e=>HUM[e.type]?'h':(e.type==='alpha'?'wolf':e.type);
function shout(e,s,c){try{ftxt(e.x,e.y-20,s,c||'#ffe9a8',14)}catch(x){}}
function blink(e,P,d){const a=Math.random()*TAU;e.x=P.x+Math.cos(a)*d;e.y=P.y+Math.sin(a)*d;spark(e.x,e.y-8,'#9a6aff',14,120,.4,3)}
function skill(e,P,dP,dt){const A=e.ai;A.sk-=dt;if(A.sk>0||dP>440||e.state!=='chase')return;const t=e.type;
 const tele=(x,y,r,dmg,el,dur)=>G.tele.push({kind:'circle',x,y,r,t:0,dur:dur||.95,dmg,el:el||e.el});
 if(t==='bandit'||t==='mbandit'||t==='mercenary'||t==='goblin'){A.sk=rnd(5,8);shout(e,'Prends ça !');tele(P.x,P.y,42,e.atk*.9,'fire')}
 else if(t==='hexer'){A.sk=rnd(6,9);shout(e,'Maudit sois-tu…','#c8a0ff');tele(P.x,P.y,52,e.atk*.8,'dark',1.1);const al=G.ents.find(o=>o!==e&&!o.dead&&!o.boss&&dist(o,e)<260&&o.hp<o.mhp*.75);if(al){al.hp=Math.min(al.mhp,al.hp+al.mhp*.3);spark(al.x,al.y-10,'#7affb0',10,70,.6,3)}}
 else if(t==='pyromancer'){A.sk=rnd(6,9);shout(e,'Brûlez !','#ff9a50');for(let i=0;i<3;i++){const a=i*2.1+Math.random();tele(P.x+Math.cos(a)*(i?70:0),P.y+Math.sin(a)*(i?70:0),44,e.atk*.8,'fire',1.0+i*.2)}}
 else if(t==='orc'||t==='warlord'||t==='knight'){A.sk=rnd(10,14);shout(e,'WAAARGH !','#ff7a50');let n=0;for(const o of G.ents){if(o===e||o.dead||o.boss||dist(o,e)>300||fam(o)!==fam(e))continue;if(!o.ai)continue;if(!o.ai.bt){o.ai.bt=6;o.ai.s0=o.spd;o.spd*=1.25;o.atk*=1.12;n++}}ring(e.x,e.y,150,'#ff7a50',.6)}
 else if(t==='assassin'){A.sk=rnd(6,9);const a=Math.atan2(P.y-e.y,P.x-e.x);e.x=P.x+Math.cos(a)*50;e.y=P.y+Math.sin(a)*50;spark(e.x,e.y-8,'#9a6aff',14,120,.4,3);shout(e,'Dans ton dos…','#c8a0ff');e.cdAtk=Math.min(e.cdAtk,.2)}
 else if(t==='ghost'||t==='wisp'){A.sk=rnd(5,8);blink(e,P,rnd(110,170))}
 else if(t==='stonegolem'||t==='mudgolem'){A.sk=rnd(7,10);shout(e,'GRROAAR','#ffcf80');tele(e.x,e.y,100,e.atk*1.1,'none',1.2)}
 else if((t==='wolf'||t==='alpha')&&!A.how&&e.hp<e.mhp*.6){A.how=1;A.sk=99;shout(e,'AOUUUH !','#d0d8ff');const n=G.ents.filter(o=>!o.dead&&(o.type==='wolf'||o.type==='alpha')).length;if(n<9)for(let i=0;i<2;i++){const w=makeEnemy('wolf',e.x+rnd(-50,50),e.y+rnd(-50,50),e.tier,{});w.aggro=true;w.state='chase';G.ents.push(w)}}
 else A.sk=rnd(6,9)}
const _ai=enemyAI;enemyAI=function(e,dt){const P=G.p;if(e.dead||e.boss||!e.ai||!P)return _ai(e,dt);const A=e.ai,dP=dist(e,P);
 if(A.bt>0){A.bt-=dt;if(A.bt<=0){e.spd=A.s0||e.spd;A.bt=0;A.s0=0}}
 /* fuite des humains blessés */
 if(A.fl>0){A.fl-=dt;const a=Math.atan2(e.y-P.y,e.x-P.x);moveE(e,Math.cos(a)*e.spd*1.05,Math.sin(a)*e.spd*1.05,dt);e.mv=true;e.fx=Math.cos(a)>=0?1:-1;e.flash=Math.max(0,e.flash-dt);if(A.fl<=0){e.state='chase';e.hp=Math.min(e.mhp,e.hp+e.mhp*.15)}return}
 if(HUM[e.type]&&!e.elite&&!A.fled&&e.aggro&&e.hp<e.mhp*.25&&e.state==='chase'){A.fled=1;A.fl=2.6;shout(e,pick(FLEE),'#ffb0b0');return}
 _ai(e,dt);
 if(e.dead||!P.alive)return;
 /* alerte de groupe */
 if(e.aggro&&!A.al){A.al=1;const f=fam(e);let n=0;for(const o of G.ents){if(o===e||o.dead||o.boss||o.aggro||dist(o,e)>300||fam(o)!==f)continue;o.aggro=true;o.state='chase';n++}if(n&&HUM[e.type])shout(e,pick(CRY),'#ffd0a0')}
 if(e.state==='chase'){
  /* encerclement : tourne autour du joueur au lieu de rester planté */
  if(e.pat!=='shoot'&&e.cdAtk>.45&&dP<230&&dP>e.r+26){const a=Math.atan2(e.y-P.y,e.x-P.x)+A.sgn*Math.PI/2;moveE(e,Math.cos(a)*e.spd*.5,Math.sin(a)*e.spd*.5,dt);e.mv=true}
  skill(e,P,dP,dt)}};
/* le slime éclate en deux petits */
const _k2=killEnemy;killEnemy=function(e){const w=e.dead;_k2(e);try{if(!w&&e.dead&&e.type==='slime'&&!e.split&&!e.boss){for(let i=0;i<2;i++){const m=makeEnemy('slime',e.x+rnd(-24,24),e.y+rnd(-24,24),e.tier,{});m.split=true;m.mhp=Math.round(m.mhp*.45);m.hp=m.mhp;m.r*=.7;m.xp=Math.round(m.xp*.3);m.aggro=true;m.state='chase';G.ents.push(m)}}}catch(x){}};
})();
