/* ===== MAIN : boucle, scènes titre/création/cinématique ===== */
let last=0,TM_=0,fpsA=60,fpsN=0,lowC=0;
const dayL=()=>1,darkness=()=>0;
function setSun(x,y,z){const s=R3.sun;const o=R3.so||[-260,520,200];s.position.set(x+o[0],y+o[1],z+o[2]);s.target.position.set(x,y,z);s.target.updateMatrixWorld();R3.sky.position.copy(R3.cam.position);R3.clouds.position.x=R3.cam.position.x;R3.clouds.position.z=R3.cam.position.z}
function updateWeather(dt){const w=G.wx,z=G.z;w.t-=dt;w.fl=Math.max(0,w.fl-dt*3);
 if(w.t<=0){w.t=rnd(50,110);const r=Math.random(),rf=z.rain;w.k=r<rf*.25?'storm':r<rf*.8?'rain':'clear';if(w.k!=='clear')hudMsg(w.k==='storm'?'Orage : la Foudre se renforce, le Feu faiblit.':'Pluie : l’Eau se renforce, le Feu faiblit.')}
 w.rain=lerp(w.rain||0,w.k==='clear'?0:w.k==='rain'?.6:1,dt*.6);
 if(w.k==='storm'){w.bt-=dt;if(w.bt<=0){w.bt=rnd(4,10);w.fl=1;const P=G.p,sx=P.x+rnd(-340,340),sy=P.y+rnd(-180,160);G.bolts.push({pts:jag(sx+rnd(-30,30),sy-420,sx,sy),t:-.02,col:'#e8f0ff',big:1});spark(sx,sy,'#fff',10,120,.5,3);AU.sfx('thunder');G.shake=Math.max(G.shake,4);if(dist(P,{x:sx,y:sy})<40)dmgPlayer(G.sv.lvl*3+10,{x:sx,y:sy},{kb:80})}}
 if(AU.ctx){w.ac=(w.ac||0)-dt;if(w.ac<=0){w.ac=1;AU.weather(w.rain||0,(w.rain||0)*.7+.15)}}}
function update(dt){const s=G.sv,P=G.p;TM_+=dt;G.t+=dt;s.time=.5;s.played+=dt;
 updatePlayer(dt);
 const px=P.x,py=P.y;for(const e of G.ents){if(e.dead)continue;if(Math.abs(e.x-px)>1500&&Math.abs(e.y-py)>1500&&!e.boss)continue;enemyAI(e,dt)}
 G.ents=G.ents.filter(e=>!e.dead||(e.fade===undefined||e.fade<1.2));
 updateProj(dt);updateAoes(dt);updateTele(dt);updateFams(dt);updatePickups(dt);updateFx(dt);updateWeather(dt);updateNear();
 for(let i=G.resp.length-1;i>=0;i--){const r=G.resp[i];r.t-=dt;if(r.t<=0&&Math.hypot(r.x-px,r.y-py)>650){G.resp.splice(i,1);const e=makeEnemy(r.type,r.x,r.y,r.tier,{elite:r.elite});G.ents.push(e);spark(r.x,r.y,'#b080ff',8,60,.5,3)}}
 G.shake=Math.max(0,G.shake-dt*30);G.flash=Math.max(0,G.flash-dt*1.5);
 G.saveT+=dt;if(G.saveT>10){G.saveT=0;s.px=P.x;s.py=P.y;SAVE.save()}
 if(G.boss&&G.boss.state!=='sleep'&&Math.random()<.02)hudBoss();
 hudTick(dt);tutTick(dt);if(Math.random()<.05)hudQuest()}
function bootWorld(){const sv=newSave('fire','Samuel','guerrier',{});G.sv=sv;G.p=newPlayer();recalc();G.mode='title';loadZone('clairiere',ZONES.clairiere.village[0],ZONES.clairiere.village[1]+100);G.paused=true}
function gearCam(dt){const P=G.p,cam=R3.cam,tm=R3.UT.value,h=hAt(P.x,P.y);P.face=-Math.PI/2+Math.sin(tm*.6)*.7;SY.camT.set(P.x,h+26,P.y);const narrow=R3.W<R3.H*1.2;cam.position.set(P.x,h+80,P.y-(narrow?170:135));cam.lookAt(P.x-(narrow?0:46),h+30,P.y);setSun(P.x,h,P.y)}
function orbit(cx,cz,r,h,a,ly){const cam=R3.cam;cam.position.set(cx+Math.sin(a)*r,hAt(cx,cz)+h,cz+Math.cos(a)*r);cam.lookAt(cx,hAt(cx,cz)+ly,cz);setSun(cx,hAt(cx,cz),cz)}
function frame(ts){requestAnimationFrame(frame);let raw=Math.min(.05,(ts-last)/1000||0);last=ts;const tm=ts/1000;if(!R3.ready)return;
 fpsA=fpsA*.95+(1/Math.max(raw,.001))*.05;if(++fpsN%90===0&&G.mode==='play'&&!document.hidden){const lv=qualityLevel();if(fpsA<26&&lv!=='bas'&&((G.sv.opt.gfx||localStorage.getItem('sam.gfx')||'auto')==='auto')){if(++lowC>=2){R3.autoLvl=lv==='haut'?'moyen':'bas';applyQuality();lowC=0;hudMsg('Qualité graphique réduite pour plus de fluidité.')}}else lowC=0}
 if(G.mode==='play'&&G.z){let dt=raw;if(G.hitstop>0){G.hitstop-=raw;dt=raw*.1}if(!G.paused&&!document.hidden)update(dt);else if(G.paused&&G.fx.length)updateFx(raw);try{sync3D(dt,tm)}catch(e){if(!window.__s3e){window.__s3e=1;console.error(e)}}inpEnd(raw);SY.heroGrp.visible=true}
 else if(G.z){R3.UT.value=tm;SY.heroGrp.visible=false;const z=G.z;
  if(G.mode==='creator'){SY.heroGrp.visible=true;const P=G.p;P.state='free';P.moving=false;P.face=Math.PI/2+Math.sin(tm*.5)*.6;P.alive=true;P.buf={};P.inv=0;syncHero(raw,tm);const px=P.x,pz=P.y,h=hAt(px,pz),narrow=R3.W<R3.H*1.2;R3.cam.position.set(px+(narrow?0:28),h+56,pz+(narrow?190:165));R3.cam.lookAt(px+(narrow?0:62),h+(narrow?34:30),pz);setSun(px,h,pz)}
  else{orbit(z.village[0],z.village[1]+60,G.mode==='cine'?330:420,G.mode==='cine'?150:180,tm*.06,40)}
  updateEnv(raw,tm);syncNPCs(raw,tm);syncChests();updateParticles(tm);G.fx.length=0}
 if(R3.comp)R3.comp.render();else R3.r.render(R3.scene,R3.cam)}
function boot(){try{initInput();initGfx();initFx3();setupControls();R3.ready=true;bootWorld();showTitle();$('#loading')&&$('#loading').remove();
 addEventListener('keydown',e=>{if(e.code==='Escape'&&G.mode==='play'){if(OV().classList.contains('on')){closeMenu()}else openMenu()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.sv&&G.mode==='play')SAVE.save()});addEventListener('beforeunload',()=>{if(G.sv&&G.p&&G.mode==='play'){G.sv.px=G.p.x;G.sv.py=G.p.y;SAVE.save()}});requestAnimationFrame(frame)}catch(e){const l=document.getElementById('loading');if(l)l.innerHTML='<b>Erreur au démarrage</b><br>'+String(e&&e.message||e)+'<br><small>Ton téléphone ne supporte peut-être pas WebGL.</small>';console.error(e)}}

