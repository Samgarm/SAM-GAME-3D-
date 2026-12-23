/* ===== GFX 1 : moteur 3D — rendu, ciel, lumière, terrain, végétation, eau, décors ===== */
const R3={Q:null,ready:false,UT:{value:0},meshes:{},zoneGroup:null,sun:null};
const MOBILE=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const QL={bas:{pr:1,shadow:0,bloom:false,grass:3500,far:1800},moyen:{pr:1.25,shadow:1024,bloom:false,grass:8000,far:2600},haut:{pr:1.75,shadow:2048,bloom:true,grass:16000,far:3400}};
function qualityLevel(){const o=(G.sv&&G.sv.opt&&G.sv.opt.gfx)||(localStorage.getItem('sam.gfx')||'auto');if(o!=='auto')return o;if(R3.autoLvl)return R3.autoLvl;return MOBILE?'moyen':'haut'}
function initGfx(){const cv=$('#cv');const r=new THREE.WebGLRenderer({canvas:cv,antialias:!MOBILE,powerPreference:'high-performance'});R3.r=r;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.3;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene();R3.scene=sc;sc.fog=new THREE.FogExp2(0xbcd4e0,.0009);
 const cam=new THREE.PerspectiveCamera(48,1,4,6000);R3.cam=cam;
 R3.hemi=new THREE.HemisphereLight(0xcfe6ff,0x4a5a30,.9);sc.add(R3.hemi);sc.add(new THREE.AmbientLight(0xffffff,.55));
 const sun=new THREE.DirectionalLight(0xfff0d0,2.4);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=1.2;R3.sun=sun;sc.add(sun);sc.add(sun.target);
 R3.plight=new THREE.PointLight(0xffd8a0,0,420,1.6);sc.add(R3.plight);
 buildSky();R3.world=new THREE.Group();sc.add(R3.world);{const sk=new THREE.Mesh(new THREE.PlaneGeometry(40000,40000),new THREE.MeshBasicMaterial({color:0x4a6a3a}));sk.rotation.x=-Math.PI/2;sk.position.y=-60;R3.scene.add(sk)}R3.dyn=new THREE.Group();sc.add(R3.dyn);
 applyQuality();resizeGfx();addEventListener('resize',resizeGfx)}
function applyQuality(){const L=QL[qualityLevel()],r=R3.r;R3.Q=L;r.setPixelRatio(Math.min(devicePixelRatio||1,L.pr));
 const sh=R3.sun.shadow;if(L.shadow){r.shadowMap.enabled=true;R3.sun.castShadow=true;if(sh.mapSize.x!==L.shadow){sh.mapSize.set(L.shadow,L.shadow);if(sh.map){sh.map.dispose();sh.map=null}}const e=330;Object.assign(sh.camera,{left:-e,right:e,top:e,bottom:-e,near:10,far:1800});sh.camera.updateProjectionMatrix()}else{R3.sun.castShadow=false}
 R3.cam.far=L.far;R3.cam.updateProjectionMatrix();
 if(L.bloom){if(!R3.comp)buildComposer()}else R3.comp=null;resizeGfx()}
function buildComposer(){const r=R3.r,c=new THREE.EffectComposer(r);c.addPass(new THREE.RenderPass(R3.scene,R3.cam));const b=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.5,.7,.82);R3.bloom=b;c.addPass(b);c.addPass(new THREE.OutputPass());R3.comp=c}
function resizeGfx(){const w=innerWidth,h=innerHeight;R3.W=w;R3.H=h;R3.r.setSize(w,h,false);R3.cam.aspect=w/h;R3.cam.updateProjectionMatrix();if(R3.comp){R3.comp.setSize(w,h);R3.comp.setPixelRatio(Math.min(devicePixelRatio||1,R3.Q.pr*.8))}}
/* ---------- Ciel ---------- */
const SKYV='varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const NOISE='float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.07;a*=.5;}return s;}';
function buildSky(){const g=new THREE.SphereGeometry(4500,32,16);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(0x3a78c8)},hor:{value:new THREE.Color(0xbfdcf0)},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color(0xfff0c0)},night:{value:0},t:R3.UT},vertexShader:SKYV,fragmentShader:NOISE+'uniform vec3 top,hor,sunDir,sunCol;uniform float night,t;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 col=mix(hor,top,pow(h,.5));float s=max(dot(d,sunDir),0.);col+=sunCol*(pow(s,900.)*4.+pow(s,14.)*.3+pow(s,3.)*.1);float st=step(.9972,h21(floor(d.xz/(d.y+.35)*160.)))*night*smoothstep(.05,.35,d.y);col+=vec3(st);col=mix(col,hor*.7,smoothstep(0.,-.25,d.y));gl_FragColor=vec4(col,1.);}'});
 const s=new THREE.Mesh(g,m);s.frustumCulled=false;s.renderOrder=-10;R3.scene.add(s);R3.sky=s;
 const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,uniforms:{t:R3.UT,cover:{value:.45},lit:{value:new THREE.Color(1,1,1)},dark:{value:new THREE.Color(.6,.65,.75)}},vertexShader:'varying vec2 vU;void main(){vU=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+'uniform float t,cover;uniform vec3 lit,dark;varying vec2 vU;void main(){vec2 p=vU*.00055+vec2(t*.004,t*.0015);float n=fbm(p*2.2)*1.0+fbm(p*5.)*.35;float a=smoothstep(1.-cover-.12,1.-cover+.18,n);float edge=smoothstep(2200.,900.,length(vU));vec3 c=mix(lit,dark,smoothstep(.45,.9,n));gl_FragColor=vec4(c,a*edge*.9);}'});
 const cp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),cm);cp.geometry=new THREE.CircleGeometry(2400,40);cp.geometry.rotateX(-Math.PI/2);cp.position.y=700;cp.renderOrder=-9;cp.frustumCulled=false;R3.scene.add(cp);R3.clouds=cp}
const DAYC={day:{top:0x2f6fcc,hor:0xbfdcf0,fog:0xc4d8e4,sun:0xfff0d0,hemiS:0xcfe6ff,hemiG:0x56653a,sI:2.5,hI:.95},dusk:{top:0x3a3f8a,hor:0xffa860,fog:0xe0a880,sun:0xffa060,hemiS:0xffc8a0,hemiG:0x4a3a40,sI:1.8,hI:.7},night:{top:0x050a24,hor:0x16244a,fog:0x101a36,sun:0x7088d0,hemiS:0x2a3c78,hemiG:0x10142a,sI:.55,hI:.5}};
const _c1=new THREE.Color(),_c2=new THREE.Color();
function lerpC(a,b,t){return _c1.set(a).lerp(_c2.set(b),t).clone()}
/* ---------- Bruit & relief ---------- */
function h2(ix,iy,s){let h=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(s,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
function vnz(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return lerp(lerp(h2(ix,iy,s),h2(ix+1,iy,s),u),lerp(h2(ix,iy+1,s),h2(ix+1,iy+1,s),u),v)}
const fbm2=(x,y,s)=>vnz(x*.0016,y*.0016,s)*.58+vnz(x*.0045,y*.0045,s+1)*.28+vnz(x*.012,y*.012,s+2)*.14;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function distPath(x,y){const P=G.z.pts;let best=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1);const d=Math.hypot(x-(a[0]+dx*t),y-(a[1]+dy*t));if(d<best)best=d}return best}
function flatList(){const z=G.z,L=[];L.push([z.start[0],z.start[1],200,380]);if(z.village)L.push([z.village[0],z.village[1]+40,380,700]);if(z.arena)L.push([z.arena[0],z.arena[1],z.arena[2]+120,z.arena[2]+420]);if(z.portalAt)L.push([z.portalAt[0],z.portalAt[1],130,300]);if(z.portalBack)L.push([z.portalBack[0],z.portalBack[1],130,300]);return L}
let _fl=null,_seed=1;
function hAt(x,y){const z=G.z;if(!z)return 0;let amp=[60,80,150][z.tier-1];let m=1;for(const f of _fl){const d=Math.hypot(x-f[0],y-f[1]);m=Math.min(m,sstep(f[2],f[3],d))}
 m=Math.min(1,m+.0);const dp=distPath(x,y);m=Math.min(m,.35+.65*sstep(40,180,dp));let h=(fbm2(x,y,_seed)-.5)*2*amp*m;
 if(z.tier===3)h+=Math.max(0,(fbm2(x+900,y,_seed+9)-.55))*220*m;
 for(const w of G.water){const d=((x-w.x)/w.rx)**2+((y-w.y)/w.ry)**2;if(d<2){h=lerp(h,-9,sstep(2,.5,d))}}
 const wi=WORLD.indexOf(G.zk),ey=Math.max(0,Math.min(y,z.h-y)),ew=Math.max(0,x),ee=Math.max(0,z.w-x),gp=sstep(150,400,Math.abs(y-z.h/2));let rise=0;if(ey<260){const t=1-ey/260;rise=t*t}if(ew<260){const t=1-ew/260;rise=Math.max(rise,t*t*(wi>0?gp:1))}if(ee<260){const t=1-ee/260;rise=Math.max(rise,t*t*(wi>=0&&wi<WORLD.length-1?gp:1))}h+=rise*(55+amp*.5)
 return h}
G.hAt=hAt;
/* ---------- Fusion de géométries colorées ---------- */
function gmerge(parts){const pos=[],nor=[],col=[],tc=new THREE.Color(),v3=new THREE.Vector3();for(const p of parts){let g=p.g.index?p.g.toNonIndexed():p.g.clone();if(p.m)g.applyMatrix4(p.m);if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position.array,N=g.attributes.normal.array;tc.set(p.c);const j=p.j||0;for(let i=0;i<P.length;i+=3){pos.push(P[i],P[i+1],P[i+2]);nor.push(N[i],N[i+1],N[i+2]);const k=1+(h2(Math.round(P[i]*3),Math.round(P[i+1]*3+P[i+2]*7),5)-.5)*j+(p.lit?P[i+1]*p.lit:0);col.push(clamp(tc.r*k,0,1),clamp(tc.g*k,0,1),clamp(tc.b*k,0,1))}g.dispose()}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));o.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return o}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
function blobG(r,seed,detail=1,k=.22){const g=new THREE.IcosahedronGeometry(r,detail);const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+(h2(Math.round(v.x*5)+seed,Math.round(v.y*5)+seed*3,Math.round(v.z*5))-.5)*k;v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
function swayMat(mat,h,a,sp){mat.onBeforeCompile=sh=>{sh.uniforms.uTime=R3.UT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.021+instanceMatrix[3].z*.017;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(position.y,0.)/'+h.toFixed(1)+';transformed.x+=sin(uTime*'+Number(sp).toFixed(2)+'+ph)*sw*sw*'+Number(a).toFixed(2)+';transformed.z+=cos(uTime*'+(sp*.8).toFixed(2)+'+ph*1.3)*sw*sw*'+(a*.6).toFixed(2)+';')};return mat}
/* ---------- Texture de détail ---------- */
function detailTex(){if(R3.dtex)return R3.dtex;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=110+Math.random()*60;x.fillStyle='rgb('+v+','+v+','+v+')';x.globalAlpha=.35;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return R3.dtex=t}
/* ---------- Monde ---------- */
function clearWorld(){const g=R3.world;while(g.children.length){const o=g.children.pop();o.traverse(n=>{if(n.geometry)n.geometry.dispose()})}R3.dyn.children.length=0;R3.meshes={}}
function buildWorld3D(z){clearWorld();_fl=flatList();_seed=hashS(G.zk)&1023;const W=R3.world,rng=mulberry(hashS(G.zk)+7);const tier=z.tier;
 /* terrain */
 const seg=Math.round(z.w/(MOBILE?22:15)),sy=Math.round(z.h/(MOBILE?22:15));const tg=new THREE.PlaneGeometry(z.w,z.h,seg,sy);tg.rotateX(-Math.PI/2);tg.translate(z.w/2,0,z.h/2);const P=tg.attributes.position,cols=new Float32Array(P.count*3);
 const pal=z.g.map(c=>new THREE.Color(c)),pc=new THREE.Color(z.path),cc=new THREE.Color(z.cor),tmp=new THREE.Color(),done=!!G.sv.bosses[z.boss];
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getZ(i),h=hAt(x,y);P.setY(i,h);const n=fbm2(x*2.3,y*2.3,_seed+5),n2=vnz(x*.05,y*.05,_seed+8);tmp.copy(pal[0]).lerp(pal[1],n).lerp(pal[2],sstep(.55,.85,n2)*.7).lerp(pal[3],sstep(.5,.2,n2)*.5);
  const dp=distPath(x,y);tmp.lerp(pc,(1-sstep(24,70,dp))*.92);if(z.village){const dv=Math.hypot(x-z.village[0],(y-z.village[1])*1.2);tmp.lerp(pc,(1-sstep(180,330,dv))*.85)}
  if(h<-1)tmp.lerp(new THREE.Color(z.stone?'#3a3a4a':'#2a4a40'),sstep(-1,-8,h));
  if(h>60&&tier>=2)tmp.lerp(new THREE.Color(z.stone?'#8a8a9a':'#7a8a6a'),sstep(60,160,h));
  if(!done&&z.arena){const da=Math.hypot(x-z.arena[0],y-z.arena[1]);tmp.lerp(cc,(1-sstep(z.arena[2]*.6,z.arena[2]*1.7,da))*.55)}
  const v=.86+h2(Math.round(x*.8),Math.round(y*.8),3)*.28;cols[i*3]=tmp.r*v;cols[i*3+1]=tmp.g*v;cols[i*3+2]=tmp.b*v}
 tg.setAttribute('color',new THREE.BufferAttribute(cols,3));const uv=tg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,P.getX(i)/70,P.getZ(i)/70);tg.computeVertexNormals();
 const tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,map:detailTex()});const terr=new THREE.Mesh(tg,tm);terr.receiveShadow=true;W.add(terr);R3.terrain=terr;
 /* arbres (instanciés) */
 const treeVars=[];const cols2=z.tree.map(c=>new THREE.Color(c));for(let v=0;v<5;v++){const r=mulberry(v*91+hashS(G.zk));const parts=[];const pine=z.stone||(tier===3&&v%2===0);
  if(pine){const tc=cols2[v%4].clone().multiplyScalar(.85);parts.push({g:new THREE.CylinderGeometry(3,5,34,7),m:M4(0,17,0),c:z.trunk,j:.3});for(let k=0;k<5;k++){parts.push({g:new THREE.ConeGeometry(30-k*5.5,40,8),m:M4(0,32+k*24,0,0,r()*3),c:tc,j:.3,lit:.004})}}
  else{const h=44+r()*22;parts.push({g:new THREE.CylinderGeometry(3.2,6.5,h,7),m:M4(0,h/2,0,(r()-.5)*.08,0,(r()-.5)*.08),c:z.trunk,j:.35});parts.push({g:new THREE.CylinderGeometry(1.6,2.8,34,5),m:M4(10,h-6,0,0,0,-.9),c:z.trunk,j:.3});const n=5+(r()*3|0);for(let k=0;k<n;k++){const a=r()*TAU,rr=k?r()*24:0;parts.push({g:blobG(20+r()*12,k+v*9,1,.28),m:M4(Math.cos(a)*rr,h+10+r()*34,Math.sin(a)*rr,0,0,0,1,.8,1),c:cols2[(k+v)%4],j:.22,lit:.0035})}}
  treeVars.push(gmerge(parts))}
 const tmat=swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),130,5,1.3);
 const byV=[[],[],[],[],[]];G.decor.forEach(o=>{if(o.k==='tree')byV[o.v%5].push(o)});const dm=new THREE.Object3D();
 byV.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(treeVars[v],tmat,L.length);L.forEach((o,i)=>{const s=.8+h2(Math.round(o.x),Math.round(o.y),2)*.65;dm.position.set(o.x,hAt(o.x,o.y)-2,o.y);dm.rotation.set(0,h2(Math.round(o.y),Math.round(o.x),4)*TAU,0);dm.scale.set(s,s*(.9+h2(Math.round(o.x+3),Math.round(o.y),6)*.4),s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;W.add(im)});
 /* rochers & pierres dressées */
 const rg=[0,1,2].map(v=>{const r=mulberry(v*13+3),base=z.stone?'#8a8a9c':'#8c867a',parts=[];const n=2+v%2;for(let k=0;k<n;k++)parts.push({g:blobG(14+r()*10,k+v*7,1,.5),m:M4((r()-.5)*16,6+r()*6,(r()-.5)*14,r(),r()*3,0,1,.75+r()*.4,1),c:base,j:.3,lit:.004});return gmerge(parts)});
 const sg=[0,1,2,3].map(v=>{const r=mulberry(v*5+1),parts=[];parts.push({g:new THREE.BoxGeometry(18,70+v*14,16),m:M4(0,(70+v*14)/2-2,0,0,r(),(r()-.5)*.06),c:'#9a9aae',j:.25});parts.push({g:new THREE.BoxGeometry(22,6,20),m:M4(0,0,0),c:'#6a6a7e',j:.2});if(v%2)parts.push({g:blobG(9,v,0,.5),m:M4(10,5,8),c:'#7a7a8e'});parts.push({g:new THREE.BoxGeometry(2,40,.6),m:M4(0,40,8.4),c:'#6ae0ff',j:0});return gmerge(parts)});
 const rmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),smat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:0x1a5a7a,emissiveIntensity:.0});
 const rr=[[],[],[]],ss=[[],[],[],[]];G.decor.forEach(o=>{if(o.k==='rock')rr[o.v%3].push(o);else if(o.k==='stone')ss[o.v%4].push(o)});
 rr.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(rg[v],rmat,L.length);L.forEach((o,i)=>{const s=.9+h2(Math.round(o.x),Math.round(o.y),9)*.9;dm.position.set(o.x,hAt(o.x,o.y)-3,o.y);dm.rotation.set(0,h2(Math.round(o.y),Math.round(o.x),4)*TAU,0);dm.scale.setScalar(s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;W.add(im)});
 ss.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(sg[v],smat,L.length);L.forEach((o,i)=>{dm.position.set(o.x,hAt(o.x,o.y),o.y);dm.rotation.set(0,h2(Math.round(o.y),Math.round(o.x),4)*TAU,0);dm.scale.setScalar(1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;W.add(im)});
 /* buissons */
 const bg=[0,1,2,3].map(v=>{const r=mulberry(v*3+11),parts=[];for(let k=0;k<4;k++)parts.push({g:blobG(8+r()*5,k+v,1,.35),m:M4((r()-.5)*16,6+r()*5,(r()-.5)*14,0,0,0,1,.8,1),c:cols2[(k+v)%4],j:.25,lit:.01});if(v%2===0)for(let k=0;k<5;k++)parts.push({g:new THREE.IcosahedronGeometry(1.6,0),m:M4((r()-.5)*20,8+r()*9,(r()-.5)*18),c:pick(['#ff6a8a','#ffd84a','#ffffff','#c08aff']),j:0});return gmerge(parts)});
 const bmat=swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),24,3,1.6),bb=[[],[],[],[]];G.decor.forEach(o=>{if(o.k==='bush')bb[o.v%4].push(o)});
 bb.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(bg[v],bmat,L.length);L.forEach((o,i)=>{const s=.8+h2(Math.round(o.x),Math.round(o.y),9)*.7;dm.position.set(o.x,hAt(o.x,o.y)-1,o.y);dm.rotation.set(0,h2(Math.round(o.x),Math.round(o.y),1)*TAU,0);dm.scale.setScalar(s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=true;im.frustumCulled=false;W.add(im)});
 /* champignons lumineux */
 const mg=gmerge([{g:new THREE.CylinderGeometry(1.6,2.2,9,6),m:M4(0,4.5,0),c:'#e8e0f0'},{g:new THREE.SphereGeometry(6.5,10,6,0,TAU,0,Math.PI/2),m:M4(0,9,0),c:'#40ffd8',j:.2}]);const mmat=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0x20c8a8,emissiveIntensity:1.1,roughness:.5});const ml=G.decor.filter(o=>o.k==='shroom');if(ml.length){const im=new THREE.InstancedMesh(mg,mmat,ml.length);ml.forEach((o,i)=>{dm.position.set(o.x,hAt(o.x,o.y),o.y);dm.rotation.set(0,i,0);dm.scale.setScalar(.8+h2(i,3,3)*1.4);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.frustumCulled=false;W.add(im)}
 /* herbe */
 const bl=gmerge([0,1,2].map(i=>({g:(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1.6,0,0,1.6,0,0,0,18,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));return g})(),m:M4(0,0,0,0,i*1.05,0,1,.8+i*.2,1),c:'#ffffff',j:0,lit:0})));const bc=bl.attributes.color;for(let i=0;i<bc.count;i++){const yy=bl.attributes.position.getY(i)/18;bc.setXYZ(i,.45+yy*.55,.6+yy*.4,.35+yy*.25)}
 const gmat=swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),18,4,2.2);const gp=[];const gn=R3.Q.grass;const gr=mulberry(hashS(G.zk)+99);let tries=0;while(gp.length<gn&&tries<gn*3){tries++;const x=60+gr()*(z.w-120),y=60+gr()*(z.h-120);if(distPath(x,y)<46)continue;if(z.village&&Math.hypot(x-z.village[0],(y-z.village[1])*1.2)<230)continue;if(z.stone&&gr()<.55)continue;const h=hAt(x,y);if(h<-1||h>110)continue;gp.push([x,h,y])}
 const gim=new THREE.InstancedMesh(bl,gmat,gp.length);const gc=new THREE.Color();gp.forEach((p,i)=>{dm.position.set(p[0],p[1]-.5,p[2]);dm.rotation.set(0,gr()*TAU,0);const s=.7+gr()*.9;dm.scale.set(s,s*(.8+gr()*.7),s);dm.updateMatrix();gim.setMatrixAt(i,dm.matrix);const t=pal[(gr()*4)|0];gc.copy(t).multiplyScalar(.9+gr()*.5);gim.setColorAt(i,gc)});gim.frustumCulled=false;gim.receiveShadow=false;W.add(gim);
 /* fleurs */
 if(!z.stone){const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,emissive:0x222222}),fg=new THREE.IcosahedronGeometry(2.1,0),fl=new THREE.InstancedMesh(fg,fm,z.fog?150:420),fc=new THREE.Color();for(let i=0;i<fl.count;i++){const x=60+gr()*(z.w-120),y=60+gr()*(z.h-120);dm.position.set(x,hAt(x,y)+4,y);dm.rotation.set(0,0,0);dm.scale.setScalar(.8+gr());dm.updateMatrix();fl.setMatrixAt(i,dm.matrix);fc.set(pick(['#ff7a9a','#ffe14a','#ffffff','#b48aff','#ff9a4a']));fl.setColorAt(i,fc)}fl.frustumCulled=false;W.add(fl)}
 /* eau */
 G.water.forEach(w=>{const g=new THREE.CircleGeometry(1,40);g.rotateX(-Math.PI/2);const m=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:R3.UT,deep:{value:new THREE.Color(z.stone?'#1a3a5a':'#1d6a7a')},shal:{value:new THREE.Color('#58c8d8')}}]),vertexShader:'varying vec2 vU;varying vec3 vW;\n'+THREE.ShaderChunk.fog_pars_vertex+'\nvoid main(){vU=position.xz;vec4 mv=modelViewMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mv;\n'+THREE.ShaderChunk.fog_vertex+'\n}',fragmentShader:NOISE+'uniform float t;uniform vec3 deep,shal;varying vec2 vU;varying vec3 vW;\n'+THREE.ShaderChunk.fog_pars_fragment+'\nvoid main(){float r=length(vU);float w=fbm(vW.xz*.05+vec2(t*.15,t*.1))+fbm(vW.xz*.11-vec2(t*.1,t*.17))*.5;vec3 c=mix(deep,shal,smoothstep(.2,1.,w)*.8);c+=vec3(pow(max(w-.9,0.),2.)*2.);float a=.82*smoothstep(1.,.78,r);gl_FragColor=vec4(c,a);\n'+THREE.ShaderChunk.fog_fragment+'\n}'});m.fog=true;const me=new THREE.Mesh(g,m);me.scale.set(w.rx*1.08,1,w.ry*1.08);me.position.set(w.x,-3.2,w.y);me.renderOrder=2;W.add(me)});
 buildProps3D(z,W);
 R3.zoneGroup=W}

/* ===== GFX 1b : bâtiments, village, autel, arène, portails ===== */
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function houseGeo(v){const r=mulberry(v*17+5),W=100,D=82,Hh=56,parts=[];const wall=['#d9c7a0','#cdb68a','#e2cfa6'][v%3],roof=['#a8472f','#3f6e8e','#7a4e8a'][v%3],wood='#4a2f1c',stone='#7d786f';
 parts.push({g:new THREE.BoxGeometry(W+6,12,D+6),m:M4(0,6,0),c:stone,j:.35});parts.push({g:new THREE.BoxGeometry(W,Hh,D),m:M4(0,12+Hh/2,0),c:wall,j:.18});
 for(const sx of[-1,1])for(const sz of[-1,1])parts.push({g:new THREE.BoxGeometry(5,Hh+2,5),m:M4(sx*W/2,12+Hh/2,sz*D/2),c:wood});
 for(let k=0;k<3;k++)parts.push({g:new THREE.BoxGeometry(W+2,3.4,D+2),m:M4(0,22+k*17,0),c:wood,j:.2});
 const sh=new THREE.Shape();sh.moveTo(-W/2-14,0);sh.lineTo(0,52);sh.lineTo(W/2+14,0);sh.lineTo(-W/2-14,0);const eg=new THREE.ExtrudeGeometry(sh,{depth:D+22,bevelEnabled:false});eg.translate(0,0,-(D+22)/2);parts.push({g:eg,m:M4(0,12+Hh-2,0),c:roof,j:.25});
 parts.push({g:new THREE.BoxGeometry(12,36,12),m:M4(W/3,12+Hh+30,-D/5),c:'#6c6358',j:.2});
 parts.push({g:new THREE.BoxGeometry(24,38,4),m:M4(0,12+19,D/2+1),c:'#5a3a22',j:.15});parts.push({g:new THREE.CylinderGeometry(12,12,4,10,1,false,0,Math.PI),m:M4(0,12+38,D/2+1,Math.PI/2,0,Math.PI/2),c:'#5a3a22'});
 parts.push({g:new THREE.BoxGeometry(30,4,10),m:M4(-W/4,22,D/2+5),c:wood});for(let k=0;k<5;k++)parts.push({g:blobG(3.2,k,0,.2),m:M4(-W/4-11+k*5.5,27,D/2+5),c:pick(['#ff6a8a','#ffd84a','#c08aff'])});
 return gmerge(parts)}
function houseWindows(){const parts=[];for(const sx of[-1,1]){parts.push({g:new THREE.BoxGeometry(16,18,2),m:M4(sx*30,46,41.5),c:'#ffd98a'});parts.push({g:new THREE.BoxGeometry(2,18,16),m:M4(sx*50.5,46,0),c:'#ffd98a'})}return gmerge(parts)}
function buildProps3D(z,W){const dm=new THREE.Object3D();
 R3.winMat=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffb050,emissiveIntensity:.2,roughness:.4});
 const hmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
 G.decor.filter(o=>o.k==='house').forEach(o=>{const g=new THREE.Group(),m=new THREE.Mesh(houseGeo(o.v),hmat),w=new THREE.Mesh(houseWindows(),R3.winMat);m.castShadow=m.receiveShadow=true;g.add(m,w);const h=hAt(o.x,o.y);g.position.set(o.x,h-1,o.y-14);g.rotation.y=o.v===1?.0:(o.v%2?-.12:.1);W.add(g)});
 if(z.village){const [vx,vy]=z.village,lampMat=new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffb040,emissiveIntensity:1.4});R3.lampMat=lampMat;
  /* fontaine */
  const f=new THREE.Group();const stone=new THREE.MeshStandardMaterial({color:0x9a9aa6,roughness:.8});const b=new THREE.Mesh(new THREE.CylinderGeometry(40,44,12,24),stone);b.position.y=6;b.castShadow=b.receiveShadow=true;f.add(b);const wt=new THREE.Mesh(new THREE.CircleGeometry(37,24),new THREE.MeshStandardMaterial({color:0x58c0e0,roughness:.1,metalness:.2,transparent:true,opacity:.85}));wt.rotation.x=-Math.PI/2;wt.position.y=11;f.add(wt);const c=new THREE.Mesh(new THREE.CylinderGeometry(5,7,38,10),stone);c.position.y=26;c.castShadow=true;f.add(c);const c2=new THREE.Mesh(new THREE.CylinderGeometry(16,6,6,16),stone);c2.position.y=44;f.add(c2);f.position.set(vx,hAt(vx,vy+40),vy+40);W.add(f);
  /* lampadaires */
  [[-120,10],[120,10],[-170,120],[170,130],[0,-100],[0,200]].forEach(([dx,dy])=>{const x=vx+dx,y=vy+dy,g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2.4,52,6),new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:.9}));p.position.y=26;p.castShadow=true;g.add(p);const l=new THREE.Mesh(new THREE.SphereGeometry(5,10,8),lampMat);l.position.y=56;g.add(l);g.position.set(x,hAt(x,y),y);W.add(g)});
  /* étals & caisses */
  [[-90,170,0],[150,180,.3],[-170,40,-.4]].forEach(([dx,dy,ry],i)=>{const x=vx+dx,y=vy+dy,g=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x6a4a2c,roughness:.9}),cl=new THREE.MeshStandardMaterial({color:[0xb8433a,0x3e7ab0,0x6a9a3a][i],roughness:.8,side:THREE.DoubleSide});const t=new THREE.Mesh(new THREE.BoxGeometry(46,4,22),wood);t.position.y=22;g.add(t);for(const sx of[-1,1])for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,48,5),wood);p.position.set(sx*21,24,sz*9);g.add(p)}const aw=new THREE.Mesh(new THREE.PlaneGeometry(54,30),cl);aw.position.set(0,50,-4);aw.rotation.x=-.45;g.add(aw);for(let k=0;k<4;k++){const cr=new THREE.Mesh(new THREE.BoxGeometry(9,9,9),wood);cr.position.set(-14+k*9,28,0);g.add(cr)}g.rotation.y=ry;g.position.set(x,hAt(x,y),y);g.traverse(n=>{if(n.isMesh)n.castShadow=true});W.add(g)});
  [[-150,170],[140,-110],[-230,-20],[240,100]].forEach(([dx,dy])=>{const x=vx+dx,y=vy+dy,g=new THREE.Group(),wd=new THREE.MeshStandardMaterial({color:0x5a3d22,roughness:.9});const bar=new THREE.Mesh(new THREE.CylinderGeometry(9,9,18,10),wd);bar.position.y=9;g.add(bar);const cr=new THREE.Mesh(new THREE.BoxGeometry(14,14,14),wd);cr.position.set(16,7,4);g.add(cr);g.position.set(x,hAt(x,y),y);g.traverse(n=>{if(n.isMesh)n.castShadow=true});W.add(g)});
  /* panneau */
  const sg=new THREE.Group(),pt=new THREE.Mesh(new THREE.CylinderGeometry(2,2,40,6),new THREE.MeshStandardMaterial({color:0x4a2f1c}));pt.position.y=20;sg.add(pt);const tx=canvasTex(256,64,(c,w,h)=>{c.fillStyle='#6a4a2c';c.fillRect(0,0,w,h);c.strokeStyle='#2a1a0c';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#f4e2b0';c.font='bold 34px Georgia,serif';c.textAlign='center';c.fillText('VALBRUME',w/2,44)});const bd=new THREE.Mesh(new THREE.BoxGeometry(56,14,3),new THREE.MeshStandardMaterial({map:tx,roughness:.8}));bd.position.y=42;sg.add(bd);sg.position.set(z.start[0]-20,hAt(z.start[0]-20,z.start[1]-90),z.start[1]-90);sg.rotation.y=.25;W.add(sg)}
 /* arène */
 if(z.arena){const [ax,ay,ar]=z.arena,done=!!G.sv.bosses[z.boss];const col=done?'#9affc0':'#c070ff';
  const tex=canvasTex(512,512,(c,w,h)=>{c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.strokeStyle='#fff';c.lineWidth=5;for(const r of[240,226,150]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}c.lineWidth=3;for(let i=0;i<12;i++){c.save();c.rotate(i/12*TAU);c.strokeRect(-9,-216,18,38);c.beginPath();c.moveTo(0,-170);c.lineTo(-8,-156);c.lineTo(8,-156);c.closePath();c.stroke();c.restore()}c.beginPath();for(let i=0;i<5;i++){const a=i/5*TAU*2-Math.PI/2;c.lineTo(Math.cos(a)*140,Math.sin(a)*140)}c.closePath();c.stroke()});
  const rm=new THREE.Mesh(new THREE.PlaneGeometry(ar*2.1,ar*2.1),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75}));rm.rotation.x=-Math.PI/2;rm.position.set(ax,hAt(ax,ay)+1.2,ay);rm.renderOrder=3;W.add(rm);R3.runes=rm;
  const alt=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x8a8a98,roughness:.8});const p1=new THREE.Mesh(new THREE.CylinderGeometry(24,28,16,6),st),p2=new THREE.Mesh(new THREE.CylinderGeometry(15,20,22,6),st);p1.position.y=8;p2.position.y=27;p1.castShadow=p2.castShadow=true;alt.add(p1,p2);
  const cr=new THREE.Mesh(new THREE.OctahedronGeometry(11,0),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:2.2,roughness:.2,transparent:true,opacity:.92}));cr.scale.y=1.6;cr.position.y=62;alt.add(cr);R3.altarCrystal=cr;const al=new THREE.PointLight(col,0,260,1.6);al.position.y=62;alt.add(al);R3.altarLight=al;
  const sp=G.spots.find(s=>s.k==='altar');alt.position.set(sp.x,hAt(sp.x,sp.y),sp.y);W.add(alt)}
 /* portails */
 R3.portals=[];G.portals.forEach(p=>{const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0x8a8a9c,roughness:.8});for(const s of[-1,1]){const pl=new THREE.Mesh(new THREE.BoxGeometry(14,100,14),st);pl.position.set(s*40,50,0);pl.castShadow=true;g.add(pl);const cap=new THREE.Mesh(new THREE.BoxGeometry(20,8,20),st);cap.position.set(s*40,102,0);g.add(cap)}const lt=new THREE.Mesh(new THREE.BoxGeometry(100,14,14),st);lt.position.y=108;g.add(lt);
  const open=!p.key||G.sv.bosses[p.key];const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:R3.UT,c1:{value:new THREE.Color(open?0x40c8ff:0x9a3ae0)},c2:{value:new THREE.Color(open?0xd0f4ff:0x4a1090)}},vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+'uniform float t;uniform vec3 c1,c2;varying vec2 vU;void main(){float r=length(vU),a=atan(vU.y,vU.x);float sw=fbm(vec2(a*1.6+t*.6,r*3.-t*1.2));float m=smoothstep(1.,.2,r);gl_FragColor=vec4(mix(c1,c2,sw)*(.6+sw),m*(.45+.5*sw));}'});
  const disc=new THREE.Mesh(new THREE.PlaneGeometry(76,92),mat);disc.position.y=52;g.add(disc);const l=new THREE.PointLight(open?0x50c8ff:0xa040e0,2,300,1.6);l.position.y=60;g.add(l);
  if(!open){const bars=new THREE.MeshStandardMaterial({color:0x2a1040,emissive:0x501080,emissiveIntensity:.8});for(let i=-2;i<=2;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,96,5),bars);b.position.set(i*16,52,2);g.add(b)}}
  g.position.set(p.x,hAt(p.x,p.y),p.y);g.rotation.y=p.at==='start'?-Math.PI/2:Math.PI/2;W.add(g);R3.portals.push({p,g,open})});
 return}

/* ===== GFX 2 : modèles — héros, armes, monstres, boss, dragon, familiers, objets ===== */
const _mt={};
function MT(c,o={}){const k=c+JSON.stringify(o);if(_mt[k])return _mt[k];const m=new THREE.MeshStandardMaterial({color:c,roughness:o.r===undefined?.7:o.r,metalness:o.m||0,emissive:o.e||0x000000,emissiveIntensity:o.ei||1,transparent:o.tr!==undefined,opacity:o.tr===undefined?1:o.tr,side:o.ds?THREE.DoubleSide:THREE.FrontSide,flatShading:!!o.fl});return _mt[k]=m}
function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;return o}
function sph(r,m,sx=1,sy=1,sz=1,x=0,y=0,z=0,seg=14){const o=mesh(new THREE.SphereGeometry(r,seg,Math.max(8,seg>>1)),m,x,y,z);o.scale.set(sx,sy,sz);return o}
function cap(r,len,m,x=0,y=0,z=0){return mesh(new THREE.CapsuleGeometry(r,len,5,10),m,x,y,z)}
function cyl(r1,r2,h,m,x=0,y=0,z=0,seg=10){return mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m,x,y,z)}
function cone(r,h,m,x=0,y=0,z=0,seg=8){return mesh(new THREE.ConeGeometry(r,h,seg),m,x,y,z)}
function box(w,h,d,m,x=0,y=0,z=0){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z)}
let _gt=null;function glowTex(){if(_gt)return _gt;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return _gt=new THREE.CanvasTexture(c)}
function glowSpr(col,size,op=1){const m=new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:true});const s=new THREE.Sprite(m);s.scale.set(size,size,1);return s}
/* ---------- armes ---------- */
function makeWeapon(t,col,glow){const g=new THREE.Group(),mc=MT(col,{r:.25,m:.8,e:glow||0x000000,ei:glow?.9:1}),wd=MT(0x6a4a2c,{r:.8}),gold=MT(0xd8b050,{r:.3,m:.9});
 if(t==='sword'||t==='axe'&&0){g.add(cyl(1.3,1.3,8,wd,0,0,0,6));g.add(box(11,2.4,3.4,gold,0,4.4,0));const b=mesh(new THREE.BoxGeometry(3.6,26,1.4),mc,0,18,0);g.add(b);const tip=mesh(new THREE.ConeGeometry(1.8,6,4),mc,0,34,0);tip.rotation.y=Math.PI/4;tip.scale.z=.4;g.add(tip);if(glow){const e=mesh(new THREE.BoxGeometry(.8,26,1.8),MT(glow,{e:glow,ei:2.5}),0,18,0);g.add(e)}g.userData.len=34}
 else if(t==='axe'){g.add(cyl(1.5,1.5,40,wd,0,14,0,6));const h=mesh(new THREE.CylinderGeometry(15,15,3,3,1,false,0,Math.PI),mc,7,30,0);h.rotation.set(Math.PI/2,0,-Math.PI/2);h.scale.set(1,1,.9);g.add(h);g.add(sph(2.5,gold,1,1,1,0,34,0));g.userData.len=40}
 else if(t==='spear'){g.add(cyl(1.4,1.4,56,wd,0,16,0,6));g.add(mesh(new THREE.ConeGeometry(3.4,16,4),mc,0,52,0));g.add(sph(2,gold,1,1,1,0,43,0));if(glow)g.add(glowSpr(glow,22,.7)).position.y=52;g.userData.len=60}
 else if(t==='staff'){g.add(cyl(1.5,1.9,50,wd,0,16,0,7));const orb=sph(5.5,MT(glow||0x8ad0ff,{e:glow||0x8ad0ff,ei:2,r:.2}),1,1,1,0,46,0);g.add(orb);for(const a of[0,2.1,4.2])g.add(mesh(new THREE.TorusGeometry(7,.8,5,12,2),gold,0,46,0)).rotation.set(a,a*.7,0);const gs=glowSpr(glow||0x8ad0ff,30,.8);gs.position.y=46;g.add(gs);g.userData.orb=orb;g.userData.len=52}
 else if(t==='bow'){const arc=mesh(new THREE.TorusGeometry(18,1.4,6,18,Math.PI*.82),MT(0x9a6a3a,{r:.6}),0,0,0);arc.rotation.z=Math.PI/2-Math.PI*.41;g.add(arc);const sx=Math.sin(Math.PI*.41)*18,cx=Math.cos(Math.PI*.41)*18;const st=cyl(.25,.25,sx*2,MT(0xeeeeee),cx-18+ -0,0,0,3);st.position.set(cx-18+18-18+0,0,0);st.position.x=cx-18;g.add(st);if(glow)g.add(mesh(new THREE.TorusGeometry(18,.7,4,18,Math.PI*.82),MT(glow,{e:glow,ei:2.4}),0,0,0)).rotation.z=Math.PI/2-Math.PI*.41;g.userData.len=36}
 else if(t==='claw'){for(let i=-1;i<=1;i++){const c=mesh(new THREE.ConeGeometry(1.2,15,5),mc,i*2.6,8,0);c.rotation.x=0;g.add(c)}g.add(box(9,4,5,MT(0x3a3a46,{m:.6}),0,-1,0));if(glow)for(let i=-1;i<=1;i++)g.add(mesh(new THREE.ConeGeometry(.5,15,4),MT(glow,{e:glow,ei:2.5}),i*2.6,8,0));g.userData.len=18}
 return g}
/* ---------- humanoïde ---------- */
const HAIRC={brun:'#4a2f1c',noir:'#1c1820',blond:'#e0b858',roux:'#b8481e',blanc:'#e8e8f0',bleu:'#3a6ad0',rose:'#e87ab8',vert:'#4a9a4a',violet:'#8a4ad0'};
function makeHuman(o){const R=new THREE.Group(),S=o.scale||1,skin=MT(o.skin||'#f0c8a0',{r:.55}),out=MT(o.outfit||'#3d6a4a',{r:.6}),acc=MT(o.accent||'#d8b860',{r:.35,m:.5}),pants=MT(o.pants||'#33303e',{r:.8}),boots=MT(o.boots||'#40301f',{r:.7}),hairM=MT(o.hair||'#4a2f1c',{r:.5,e:o.hairGlow||0x000000,ei:o.hairGlow?1.2:1});
 const P={};const hip=new THREE.Group();hip.position.y=27;R.add(hip);P.hip=hip;
 const legs=[];for(const s of[-1,1]){const th=new THREE.Group();th.position.set(s*3.8,0,0);hip.add(th);th.add(cap(3.4,9,pants,0,-6.5,0));const sh=new THREE.Group();sh.position.y=-12.5;th.add(sh);sh.add(cap(2.8,8,pants,0,-5,0));const bt=cap(3.2,4,boots,0,-12.6,.9);bt.scale.set(1,1,1.25);sh.add(bt);legs.push({th,sh})}P.legs=legs;
 const torso=new THREE.Group();torso.position.y=0;hip.add(torso);P.torso=torso;
 torso.add(sph(7.6,out,1,1.12,.68,0,9,0,16));torso.add(sph(6.6,out,1,.8,.65,0,1.5,0,14));
 const belt=mesh(new THREE.CylinderGeometry(6.6,6.8,2.6,14),MT(o.belt||'#5a3a1e',{r:.5}),0,0,0);belt.scale.z=.7;torso.add(belt);torso.add(box(3,3,1.2,acc,0,0,4.6));
 if(o.armor){torso.add(sph(7.9,MT(o.armorCol||'#9aa4b4',{r:.3,m:.8}),1,.9,.72,0,11,.3));for(const s of[-1,1])torso.add(sph(4.4,MT(o.armorCol||'#9aa4b4',{r:.3,m:.8}),1,.7,1,s*9,17.5,0))}
 else for(const s of[-1,1])torso.add(sph(3.8,out,1,.8,1,s*8.8,17,0));
 const neck=cyl(2.1,2.4,3.4,skin,0,19.5,0,8);torso.add(neck);
 const head=new THREE.Group();head.position.y=24.5;torso.add(head);P.head=head;
 head.add(sph(4.5,skin,.92,1.04,.98,0,0,0,18));
 for(const s of[-1,1]){head.add(sph(.95,MT(0xffffff,{r:.2}),1,1.2,.6,s*1.9,.6,4.1,8));const ir=sph(.62,MT(o.eye||'#3a6ae0',{r:.2,e:o.eyeGlow||0x000000,ei:1.6}),1,1.3,.5,s*1.9,.55,4.38,8);head.add(ir)}
 head.add(box(1,.9,.6,MT('#b87060',{r:.6}),0,-2.1,4.1));
 const hs=o.hairStyle||'short';
 if(hs!=='bald'){const cap1=sph(4.9,hairM,.98,.95,1.02,0,1.2,-.3,16);cap1.scale.y=.9;head.add(cap1);head.add(sph(4.4,hairM,1,.65,.5,0,3.3,2.2,12))}
 if(hs==='long'||hs==='longf'){head.add(cap(3.6,9,hairM,0,-6,-2.6).clone());const hb=cap(3.8,10,hairM,0,-5,-2.8);head.add(hb);for(const s of[-1,1])head.add(cap(1.3,7,hairM,s*4.3,-3,.4))}
 if(hs==='spiky'){for(let i=0;i<7;i++){const a=i/7*TAU,c=cone(1.8,7+i%3*2,hairM,Math.cos(a)*3.4,5.2,Math.sin(a)*2.8,5);c.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7);head.add(c)}const f=cone(1.6,8,hairM,0,6,0,5);head.add(f)}
 if(hs==='short'){for(let i=0;i<5;i++){const c=cone(1.5,6,hairM,(i-2)*1.9,4.8,1.2,5);c.rotation.set(.5,0,(i-2)*-.2);head.add(c)}}
 if(o.beard){head.add(sph(3.2,hairM,1,.9,.7,0,-3.4,2.5,10))}
 if(o.hat){const hm=MT(o.hat,{r:.7});head.add(cone(6.6,13,hm,0,10,0,10));const br=cyl(7.6,7.6,.9,hm,0,4.2,0,16);head.add(br)}
 if(o.hood){head.add(sph(5.4,MT(o.hood,{r:.7}),1,1,1.04,0,.8,-.6,14))}
 if(o.crown)head.add(mesh(new THREE.TorusGeometry(4.6,.55,6,12),MT(0xffd860,{m:1,r:.25,e:0xffb020,ei:.8}),0,4.2,0)).rotation.x=Math.PI/2;
 /* bras */
 const arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*8.6,17,0);torso.add(sh);sh.add(cap(2.7,7.5,out,0,-5.2,0));const el=new THREE.Group();el.position.y=-10.5;sh.add(el);el.add(cap(2.4,6.5,o.sleeve?out:skin,0,-4.4,0));const bracer=cyl(2.7,2.5,4.4,acc,0,-7.2,0,8);el.add(bracer);const hand=new THREE.Group();hand.position.y=-10.8;el.add(hand);hand.add(sph(2.5,skin,1,1,1,0,-.5,0,10));arms.push({sh,el,hand,s})}P.arms=arms;
 if(o.cape){const cg=new THREE.PlaneGeometry(15,30,5,8);cg.translate(0,-15,0);const cm=new THREE.MeshStandardMaterial({color:o.cape,roughness:.75,side:THREE.DoubleSide});const cp=new THREE.Mesh(cg,cm);cp.position.set(0,19,-4);cp.castShadow=true;torso.add(cp);P.cape=cp;P.capeBase=Float32Array.from(cg.attributes.position.array)}
 if(o.backpack)torso.add(box(10,12,5,MT('#7a5a30'),0,9,-6));
 /* arme */
 const wt=o.weapon;P.wt=wt;if(wt){const w=makeWeapon(wt,o.wcol||'#c8ccd8',o.glow);P.weapon=w;
  if(wt==='bow'){arms[0].hand.add(w);w.position.set(0,-1,2);w.rotation.set(0,0,0)}
  else if(wt==='claw'){arms[1].hand.add(w);const w2=makeWeapon('claw',o.wcol||'#c8ccd8',o.glow);arms[0].hand.add(w2);w.rotation.x=-Math.PI/2;w2.rotation.x=-Math.PI/2;w.position.set(0,-1,0);w2.position.set(0,-1,0)}
  else{arms[1].hand.add(w);w.rotation.x=Math.PI/2;w.position.set(0,-1,1.5)}}
 R.scale.setScalar(S);R.userData.P=P;R.userData.h=52*S;return R}
function poseHuman(R,s){const P=R.userData.P,t=s.t,mv=s.mv,sp=s.sp||1,sw=Math.sin(t*12*sp)*mv,ds=P.legs;
 const hipB=P.hip;hipB.position.y=27+(mv?Math.abs(Math.sin(t*12*sp))*1.2:Math.sin(t*2)*.25);
 ds[0].th.rotation.x=sw*.9;ds[1].th.rotation.x=-sw*.9;ds[0].sh.rotation.x=Math.max(0,-sw)*1.0+.05;ds[1].sh.rotation.x=Math.max(0,sw)*1.0+.05;
 const A=P.arms;let a0=-sw*.7,a1=sw*.7,e0=-.15,e1=-.15,tw=0,lean=mv*.1;
 if(s.st==='atk'){const p=clamp(s.ap||0,0,1),k=(s.combo||0)%2?-1:1;const sw2=p<.35?lerp(-2.6,-2.6,0):lerp(-2.6,.4,(p-.35)/.65);a1=P.wt==='bow'?-1.45:sw2;e1=P.wt==='bow'?-.1:-.2;a0=P.wt==='bow'?-1.5:-.4;tw=P.wt==='bow'?0:(p<.35?-.5*k:lerp(-.5*k,.7*k,(p-.35)/.65));lean=.18;if(P.wt==='claw'){a0=sw2*.9;a1=-sw2*.5}}
 else if(s.st==='cast'){a0=a1=-2.3;e0=e1=-.1;lean=-.05}
 else if(s.st==='guard'){a0=-1.2;e0=-1.6;a1=-.6;e1=-1.4}
 else if(s.st==='dash'){a0=a1=.9;lean=.5}
 else if(!mv){a0=Math.sin(t*2)*.05;a1=-Math.sin(t*2)*.05}
 A[0].sh.rotation.x=a0;A[1].sh.rotation.x=a1;A[0].el.rotation.x=e0;A[1].el.rotation.x=e1;A[0].sh.rotation.z=.12;A[1].sh.rotation.z=-.12;
 P.torso.rotation.set(lean,tw,0);P.head.rotation.x=-lean*.5;P.head.rotation.y=-tw*.6;
 if(s.st==='charge'){A[1].sh.rotation.x=-2.7;A[0].sh.rotation.x=-.6}
 R.rotation.x=s.roll||0;if(s.roll){R.position.y=(s.baseY||0)+Math.sin(Math.abs(s.roll)%TAU/2)*8}
 if(s.st==='dead'){R.rotation.x=-1.45}
 if(P.cape){const pa=P.cape.geometry.attributes.position,b=P.capeBase;for(let i=0;i<pa.count;i++){const y=b[i*3+1],k=-y/30;pa.setZ(i,b[i*3+2]-k*(3+mv*9)+Math.sin(t*(4+mv*7)+y*.3+b[i*3]*.2)*k*(1.2+mv*2.5));pa.setX(i,b[i*3]*(1+k*.25))}pa.needsUpdate=true;P.cape.geometry.computeVertexNormals()}
 if(P.weapon&&P.weapon.userData.orb){P.weapon.userData.orb.scale.setScalar(1+Math.sin(t*5)*.08)}}
/* ---------- héros ---------- */
function heroOpts(sv){const c=CLASSES[sv.cls],a=ARCH[sv.arch||'guerrier'],lk=sv.look||{};const hair=lk.hair||c.hair;const wl=curWeaponLookFor(sv);const arm=sv.armor;const ar=IT[arm];
 const armored=arm&&arm!=='ar0';const outfit={guerrier:'#4a5a78',archer:'#3d6a4a',mage:'#5a3a8a',assassin:'#2e2e3c',lancier:'#8a4a3a'}[sv.arch||'guerrier'];
 return {skin:lk.skin||'#f0c8a0',hair,hairStyle:lk.style||(sv.arch==='mage'||sv.arch==='archer'?'long':'spiky'),outfit:armored?'#5c6678':outfit,accent:c.col,belt:c.col2,cape:c.col2,eye:c.eye,armor:armored||sv.arch==='guerrier'||sv.arch==='lancier',armorCol:armored?(ar.def>30?'#c8b878':ar.def>14?'#aab4c4':'#8a8a98'):'#8a96a8',weapon:wl.t==='staff'||wl.t==='bow'||wl.t==='claw'?wl.t:wl.t,wcol:wl.col,glow:wl.glow?new THREE.Color(wl.glow).getHex():0,hood:sv.arch==='assassin'?'#22222e':null,hairGlow:null}}
function curWeaponLookFor(sv){const w=IT[sv.wpn],a=ARCH[sv.arch||'guerrier'];if(sv.wpn==='rootblade'){const f=FORMS[sv.form];return{t:a.wt,col:f.col,glow:f.glow||CLASSES[sv.cls].col}}return{t:w.wt,col:w.r?(RAR[w.r]||{col:'#fff'}).col:(w.atk>34?'#ffe9a0':w.atk>20?'#bfe0ff':'#d0d0d8'),glow:w.r?(RAR[w.r]||{col:'#fff'}).col:(w.atk>34?'#ffe9a0':null)}}
function makeHero(sv){const o=heroOpts(sv);const R=makeHuman(o);R.userData.sig=heroSig(sv);return R}
function heroSig(sv){return [sv.cls,sv.arch,sv.wpn,sv.form,sv.armor,sv.look&&sv.look.hair,sv.look&&sv.look.skin,sv.look&&sv.look.style].join('|')}
/* ---------- PNJ ---------- */
const NPCLOOK={mira:{skin:'#e8c8a8',hair:'#e8e8f0',hairStyle:'long',outfit:'#7a5ab8',accent:'#e8d890',hat:'#5a3a98',weapon:'staff',glow:0xc8a0ff,wcol:'#c8a0ff',cape:'#a890d8',eye:'#8a6ad8',scale:.98},
 brann:{skin:'#d8a880',hair:'#3a2a1a',hairStyle:'short',beard:1,outfit:'#a8502e',accent:'#6a4a2c',armor:1,armorCol:'#6a5a4a',weapon:'axe',wcol:'#b0b4c0',pants:'#3a2e24',scale:1.12},
 lys:{skin:'#f0d0b8',hair:'#e8a0d0',hairStyle:'long',outfit:'#6a4ab8',accent:'#58d8c8',eye:'#58d8c8',weapon:null,cape:'#4a2a88',scale:.97},
 tomi:{skin:'#e8c098',hair:'#d89a4a',hairStyle:'spiky',outfit:'#58a858',accent:'#e8d890',weapon:null,scale:.9,eye:'#4a8a3a'},
 odo:{skin:'#d8a878',hair:'#8a5a2a',hairStyle:'short',beard:1,outfit:'#d89a2a',accent:'#ffffff',hat:'#a8681a',backpack:1,weapon:null,scale:1.02}};
function makeNPC(id){return makeHuman(NPCLOOK[id])}

/* ===== GFX 2b : monstres, boss, dragon, familiers, coffres, butin ===== */
function C(c){return new THREE.Color(c)}
function eyes(g,y,z,sp,col,s=1,glow=1){for(const k of[-1,1]){const e=sph(1.5*s,MT(col||'#ff3030',{e:col||'#ff3030',ei:glow*2.2,r:.2}),1,1,.6,k*sp,y,z,8);e.castShadow=false;g.add(e)}}
function legPair(R,x,z,l,m,n=2){const a=[];for(let i=0;i<n;i++){const s=i%2?1:-1,lg=cap(l*.22,l*.7,m,s*x,l*.5,z-(i>>1)*0);R.add(lg);a.push(lg)}return a}
function makeEnemyModel(type){const d=EN[type],R=new THREE.Group(),col=d.col,m=MT(col,{r:.55}),dk=MT(C(col).multiplyScalar(.55).getHex(),{r:.7}),r=d.r,A={};R.userData.A=A;
 switch(type){
 case'slime':{const b=sph(r*1.05,MT(col,{r:.15,tr:.85,e:col,ei:.25}),1,.78,1,0,r*.6,0,18);R.add(b);A.body=b;const core=sph(r*.4,MT('#e8b0ff',{e:'#c070ff',ei:1.6}),1,1,1,0,r*.6,0,10);core.castShadow=false;R.add(core);eyes(R,r*.8,r*.85,r*.34,'#ffffff',1.1,.4);for(const k of[-1,1])R.add(sph(.9,MT('#1a0a28'),1,1,.5,k*r*.34,r*.8,r*.95,8));break}
 case'wolf':case'alpha':{const al=type==='alpha',s=r/17;const body=cap(7*s,22*s,m,0,16*s,0);body.rotation.x=Math.PI/2;R.add(body);const ch=sph(8.5*s,m,1,1,1.1,0,17*s,13*s);R.add(ch);const hd=new THREE.Group();hd.position.set(0,21*s,19*s);R.add(hd);A.head=hd;hd.add(sph(6.6*s,m,1,.95,1.05));const sn=cone(3.6*s,8*s,dk,0,-1.2*s,6*s,6);sn.rotation.x=Math.PI/2;hd.add(sn);for(const k of[-1,1]){const e=cone(2.4*s,6*s,dk,k*3.8*s,6*s,-1*s,4);hd.add(e)}eyes(hd,1.4*s,4.8*s,3*s,al?'#ff9a2a':'#ff3a3a',.9);
  A.legs=[];for(const[x,z]of[[-4.5,11],[4.5,11],[-4.5,-11],[4.5,-11]]){const l=new THREE.Group();l.position.set(x*s,13*s,z*s);l.add(cap(2.2*s,10*s,dk,0,-6*s,0));R.add(l);A.legs.push(l)}
  const tl=new THREE.Group();tl.position.set(0,17*s,-17*s);tl.add(cone(3*s,15*s,dk,0,-5*s,-5*s,6));tl.children[0].rotation.x=-2;R.add(tl);A.tail=tl;
  for(let i=0;i<6;i++)R.add(cone(2.1*s,6*s,MT('#8a5ad0',{e:'#8a5ad0',ei:.8}),0,25*s,(10-i*4)*s,5));
  if(al){for(let i=0;i<4;i++)R.add(cone(2.5*s,9*s,MT('#ff9a2a',{e:'#ff7a10',ei:1}),(i%2?1:-1)*3*s,27*s,(8-i*4)*s,5))}break}
 case'sprout':{const tr=cap(8,16,MT('#6a4a2a',{r:.9}),0,20,0);R.add(tr);const cr=sph(15,MT(col,{r:.8}),1,.8,1,0,38,0,12);R.add(cr);A.crown=cr;for(let i=0;i<6;i++){const a=i/6*TAU;R.add(sph(7,MT(i%2?col:'#7aaa4a',{r:.8}),1,.8,1,Math.cos(a)*10,40+i%2*4,Math.sin(a)*10,9))}
  eyes(R,26,8,3.6,'#ffe060',1);A.arms=[];for(const k of[-1,1]){const ar=new THREE.Group();ar.position.set(k*9,26,0);ar.add(cap(2.6,14,MT('#5a3a1e'),k*5,-6,0));ar.children[0].rotation.z=k*.7;R.add(ar);A.arms.push(ar)}for(const k of[-1,1])R.add(cone(3,10,MT('#5a3a1e'),k*5,4,0,5)).rotation.z=k*.3;break}
 case'bandit':case'mbandit':{const h=makeHuman({skin:'#d8b090',hair:'#2a1a10',outfit:type==='bandit'?'#8a4a2a':'#5a6a2a',accent:'#2a2a2a',hood:type==='bandit'?'#4a2a1a':'#3a4a1a',weapon:'bow',wcol:'#9a6a3a',scale:r/16,hairStyle:'short',eye:'#c04030'});R.add(h);A.human=h;break}
 case'shroom':{const st=cyl(5,6.4,11,MT('#f0e0c8'),0,6,0,10);R.add(st);const cp=sph(r*1.05,MT(col,{r:.5}),1,.7,1,0,14,0,16);R.add(cp);A.cap=cp;for(let i=0;i<7;i++){const a=i*2.4;R.add(sph(2.2,MT('#fff0f4'),1,.5,1,Math.cos(a)*r*.7,14+Math.sin(i)*5+4,Math.sin(a)*r*.7,6))}eyes(R,7,5.2,2.4,'#101010',.8,0);A.feet=[];for(const k of[-1,1]){const f=sph(3,MT('#f0e0c8'),1,.6,1.4,k*3.4,1.2,2);R.add(f);A.feet.push(f)}const gl=glowSpr('#ff6aa0',40,.35);gl.position.y=12;R.add(gl);break}
 case'toad':{const b=sph(r*.95,m,1.1,.8,1.15,0,r*.7,0,16);R.add(b);A.body=b;R.add(sph(r*.6,MT('#8ac08a'),1,.5,.9,0,r*.4,r*.35));for(const k of[-1,1]){R.add(sph(4.5,MT('#e8d84a',{e:'#c0b020',ei:.4}),1,1,1,k*7,r*1.3,r*.7,8));R.add(sph(1.8,MT('#101010'),1,1,.6,k*7,r*1.3,r*.7+3.8,6))}for(let i=0;i<9;i++)R.add(sph(2,MT('#6a3a8a',{e:'#8a40c0',ei:.5}),1,1,1,Math.cos(i*2.1)*r*.7,r*1.05+Math.sin(i)*2,Math.sin(i*1.7)*r*.7-3,6));for(const k of[-1,1])R.add(cap(3,10,dk,k*r*.9,3,-r*.5)).rotation.z=k*1.2;break}
 case'wisp':{const o=sph(r*.7,MT('#d8fff0',{e:col,ei:2.4,r:.2}),1,1,1,0,0,0,14);o.castShadow=false;R.add(o);A.orb=o;const g1=glowSpr(col,r*4.4,.8);R.add(g1);A.glow=g1;for(let i=0;i<3;i++){const t=sph(r*(.45-i*.1),MT(col,{e:col,ei:1.6,tr:.6}),1,1,1,0,-r*.5-i*r*.5,-i*r*.3,8);t.castShadow=false;R.add(t)}eyes(R,1,r*.55,r*.25,'#103028',.8,0);break}
 case'ghost':{const b=cap(r*.55,r*.8,MT('#c8d4ff',{tr:.62,e:'#7a8aff',ei:.7,r:.3}),0,0,0);R.add(b);const sk=cone(r*.75,r*1.3,MT('#a8b8ff',{tr:.45,e:'#6a7aff',ei:.6}),0,-r*.9,0,10);sk.rotation.x=Math.PI;R.add(sk);A.sk=sk;eyes(R,r*.3,r*.5,r*.25,'#10104a',1,0);for(const k of[-1,1]){const e=sph(1.5,MT('#fff'),1,1.6,.5,k*r*.25,r*.3,r*.52,6);e.castShadow=false;R.add(e)}const hd=cap(1.6,r*1.1,MT('#a8b8ff',{tr:.5,e:'#7a8aff'}),0,0,0);for(const k of[-1,1]){const a=cap(1.7,r*.9,MT('#a8b8ff',{tr:.5,e:'#6a7aff',ei:.6}),k*r*.65,-r*.2,r*.3);a.rotation.z=k*.4;R.add(a)}const gl=glowSpr('#8aa0ff',r*3.4,.35);R.add(gl);break}
 case'mudgolem':case'stonegolem':{const mud=type==='mudgolem',s=r/26,sm=MT(col,{r:.95,fl:1});const tor=sph(15*s,sm,1.1,1.1,.85,0,26*s,0,8);R.add(tor);A.torso=tor;const hd=sph(7.5*s,sm,1,.9,.9,0,44*s,2*s,7);R.add(hd);A.head=hd;eyes(R,45*s,8*s,3.4*s,mud?'#ffd060':'#60d8ff',1.2);A.arms=[];for(const k of[-1,1]){const ar=new THREE.Group();ar.position.set(k*18*s,34*s,0);ar.add(sph(8*s,sm,1,1.1,1,0,-10*s,0,7));ar.add(sph(7*s,sm,1,1,1,0,-26*s,2*s,7));R.add(ar);A.arms.push(ar)}A.legs=[];for(const k of[-1,1]){const l=new THREE.Group();l.position.set(k*8*s,16*s,0);l.add(cap(6*s,8*s,sm,0,-4*s,0));R.add(l);A.legs.push(l)}for(let i=0;i<6;i++)R.add(box(6*s,6*s,6*s,MT(mud?'#4a8a3a':'#4a6a3a',{r:.9}),(Math.sin(i*2.3)*12)*s,(30+i*3)*s,-7*s)).rotation.set(i,i*1.3,0);if(!mud){const rn=MT('#60d8ff',{e:'#40c0ff',ei:2});R.add(box(1.6*s,10*s,1,rn,0,30*s,10.5*s));R.add(box(8*s,1.6*s,1,rn,0,31*s,10.5*s))}break}
 case'knight':{const h=makeHuman({skin:'#8a8a9a',hair:'#111',hairStyle:'bald',outfit:'#3a3a5a',accent:'#8a40c0',armor:1,armorCol:'#4a4a62',weapon:'sword',wcol:'#6a5a8a',glow:0x9a40ff,scale:r/16,cape:'#2a1a3a',eye:'#c060ff',eyeGlow:0xa040ff,belt:'#222'});h.userData.P.head.add(sph(5.3,MT('#3c3c52',{r:.35,m:.8}),1,1.02,1,0,.4,0));h.userData.P.head.add(box(.9,3,.5,MT('#a040ff',{e:'#a040ff',ei:2}),0,.4,4.8));R.add(h);A.human=h;break}
 case'gargoyle':{const s=r/18,sm=MT(col,{r:.75,fl:1});const b=sph(9*s,sm,1,1.2,.9,0,0,0,7);R.add(b);const hd=sph(6*s,sm,1,.9,1,0,12*s,2*s,7);R.add(hd);for(const k of[-1,1]){R.add(cone(2*s,8*s,sm,k*4*s,18*s,0,4)).rotation.z=k*-.4}eyes(R,13*s,6*s,2.6*s,'#ff5a2a',1);A.wings=[];for(const k of[-1,1]){const w=new THREE.Group();w.position.set(k*7*s,5*s,-3*s);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(26*s,12*s);sh.lineTo(22*s,-2*s);sh.lineTo(26*s,-12*s);sh.lineTo(10*s,-8*s);sh.lineTo(0,-12*s);const wm=new THREE.Mesh(new THREE.ShapeGeometry(sh),MT('#3a3a48',{ds:1,r:.8}));wm.scale.x=k;w.add(wm);R.add(w);A.wings.push(w)}R.add(cone(2*s,14*s,sm,0,-14*s,-3*s,5)).rotation.x=3;break}
 default:{const b=sph(r,m,1,1,1,0,r,0);R.add(b)}}
 R.traverse(o=>{if(o.isMesh)o.castShadow=true});return R}
function animEnemy(R,e,t,mv){const A=R.userData.A,ty=e.type,ph=e.ph||0,w=t*(mv?10:2);
 if(ty==='slime'){const j=e.state==='jump'||e.st_&&0;const s=1+Math.sin(t*4+ph)*.06+(mv?Math.sin(t*11)*.12:0);A.body.scale.set(1/s,.78*s,1/s)}
 else if(ty==='wolf'||ty==='alpha'){A.legs.forEach((l,i)=>l.rotation.x=Math.sin(w+(i%2?0:Math.PI)+(i>1?1.6:0))*(mv?.8:.05));A.tail.rotation.y=Math.sin(t*5)*.4;A.head.rotation.x=Math.sin(t*2)*.05}
 else if(ty==='sprout'){A.arms.forEach((a,i)=>a.rotation.x=Math.sin(w+i*3)*(mv?.5:.12));A.crown.rotation.y=Math.sin(t)*.1}
 else if(ty==='shroom'){A.feet.forEach((f,i)=>f.position.z=2+Math.sin(w*1.4+i*Math.PI)*(mv?2.4:0));A.cap.scale.setScalar(1+Math.sin(t*6)*.03+(e.exploding?.25:0))}
 else if(ty==='toad'){const s=1+Math.sin(t*3)*.05;A.body.scale.set(1.1/s,.8*s,1.15)}
 else if(ty==='wisp'){A.orb.scale.setScalar(1+Math.sin(t*8+ph)*.12);A.glow.material.opacity=.65+Math.sin(t*5)*.2}
 else if(ty==='ghost'){A.sk.rotation.y=t*2;}
 else if(ty==='mudgolem'||ty==='stonegolem'){A.arms.forEach((a,i)=>a.rotation.x=Math.sin(w*.7+i*Math.PI)*(mv?.4:.04));A.legs.forEach((l,i)=>l.rotation.x=Math.sin(w*.7+i*Math.PI)*(mv?.4:0));A.torso.rotation.z=Math.sin(w*.35)*(mv?.06:.01)}
 else if(ty==='gargoyle'){A.wings.forEach((wg,i)=>wg.rotation.z=(i?-1:1)*Math.sin(t*9)*.5)}
 else if(A.human){poseHuman(A.human,{t,mv:mv?1:0,st:e.state==='wind'?'atk':'',ap:e.windMax?1-e.wind/e.windMax:0,sp:.8})}
 /* fenêtre d'attaque : léger gonflement */
 if(e.state==='wind'&&e.windMax){const p=1-e.wind/e.windMax;R.scale.setScalar(1+p*.12)}else R.scale.setScalar(1)}
/* ---------- Boss ---------- */
function makeBossModel(type){const d=BOSS[type],R=new THREE.Group(),A={};R.userData.A=A;
 if(type==='oak'){const bark=MT('#4a3320',{r:.95,fl:1}),lf=MT('#5a9a2a',{r:.8}),lf2=MT('#3e7a22',{r:.8});const tr=cyl(28,36,60,bark,0,30,0,9);R.add(tr);const up=cyl(22,28,40,bark,0,75,0,9);R.add(up);A.up=up;
  for(let i=0;i<14;i++){const a=i/14*TAU,rr=34,x=Math.cos(a)*rr,z=Math.sin(a)*rr;const rt=cone(8,30,bark,x,10,z,5);rt.rotation.set(Math.sin(a)*1.1,0,-Math.cos(a)*1.1);R.add(rt)}
  const crown=new THREE.Group();crown.position.y=108;R.add(crown);A.crown=crown;for(let i=0;i<16;i++){const a=i/16*TAU,rr=i%2?36:24;crown.add(sph(26-i%3*3,i%2?lf:lf2,1,.8,1,Math.cos(a)*rr,(i%3)*6,Math.sin(a)*rr,10))}crown.add(sph(30,lf,1,.8,1,0,12,0,12));
  eyes(R,78,26,10,'#ffd040',3,1);const mouth=box(14,5,2,MT('#120a04'),0,62,26);R.add(mouth);A.arms=[];for(const k of[-1,1]){const ar=new THREE.Group();ar.position.set(k*34,90,4);const up=cap(8,40,bark,k*16,-8,0);up.rotation.z=k*1.0;ar.add(up);const fi=new THREE.Group();fi.position.set(k*38,-24,0);ar.add(fi);for(let j=0;j<4;j++){const f=cone(2.5,16,bark,(j-1.5)*4,-6,0,5);f.rotation.x=Math.PI;fi.add(f)}ar.userData.f=fi;R.add(ar);A.arms.push(ar)}
  const gl=glowSpr('#a0e040',150,.25);gl.position.y=70;R.add(gl);for(let i=0;i<9;i++){const c=cone(3,12,MT('#a050ff',{e:'#a050ff',ei:1.4}),Math.cos(i*1.9)*22,95+i*5,Math.sin(i*1.9)*22,4);c.rotation.z=.3;R.add(c)}}
 else if(type==='marsh'){const robe=MT('#2a5a6a',{r:.5,e:'#106070',ei:.3,tr:.92}),sk=MT('#a8d8d0',{r:.4});const sk1=cone(34,92,robe,0,46,0,14);R.add(sk1);A.skirt=sk1;const sk2=cone(44,40,MT('#3a7a8a',{r:.5,tr:.7}),0,20,0,16);R.add(sk2);A.sk2=sk2;
  const tor=sph(18,robe,1,1.2,.8,0,96,0,14);R.add(tor);const hd=new THREE.Group();hd.position.y=124;R.add(hd);A.head=hd;hd.add(sph(12,sk,.9,1.1,.95));hd.add(sph(13.5,MT('#1a3a48',{r:.7}),1,.9,1.05,0,3,-3));eyes(hd,2,10,4.6,'#a0fff0',2.2);for(let i=0;i<5;i++){const c=cone(2.5,14+i%2*6,MT('#e8f4f0',{e:'#90e0d0',ei:.8}),(i-2)*5.5,14,-2,5);hd.add(c)}
  A.arms=[];for(const k of[-1,1]){const ar=new THREE.Group();ar.position.set(k*20,106,0);ar.add(cap(4.5,34,robe,k*10,-14,0));ar.children[0].rotation.z=k*.9;ar.add(sph(7,sk,1,1,1,k*28,-28,0));R.add(ar);A.arms.push(ar)}
  A.orbs=[];for(let i=0;i<6;i++){const o=sph(5,MT('#c0fff4',{e:'#60e0d0',ei:2.2,tr:.9}),1,1,1,0,0,0,10);o.castShadow=false;R.add(o);A.orbs.push(o)}const gl=glowSpr('#60e0d0',210,.3);gl.position.y=80;R.add(gl);}
 else if(type==='heart'){const dr=makeDragon(2.4,'#5a2a7a','#c060ff');R.add(dr);A.dr=dr;A.ring=mesh(new THREE.TorusGeometry(120,2,6,48),MT('#c070ff',{e:'#a040ff',ei:1.6,tr:.5}),0,4,0);A.ring.rotation.x=Math.PI/2;R.add(A.ring)}
 else{const st=MT('#4a3a5a',{r:.7,fl:1});const core=sph(30,MT('#d080ff',{e:'#9a30e0',ei:2.8,r:.2,tr:.95}),1,1.1,1,0,70,0,16);core.castShadow=false;R.add(core);A.core=core;const gl=glowSpr('#b050ff',220,.55);gl.position.y=70;R.add(gl);A.glow=gl;
  A.rings=[];for(let i=0;i<3;i++){const rg=mesh(new THREE.TorusGeometry(44+i*12,2.4+i*.4,6,36),MT('#6a4a8a',{m:.5,r:.4,e:'#8a40d0',ei:.6}),0,70,0);R.add(rg);A.rings.push(rg)}
  for(let i=0;i<8;i++){const a=i/8*TAU;const sp=cone(8,46+i%2*20,st,Math.cos(a)*64,20,Math.sin(a)*64,5);sp.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2);R.add(sp)}
  const base=cyl(60,70,12,st,0,6,0,10);R.add(base);A.crys=[];for(let i=0;i<6;i++){const a=i/6*TAU,c=mesh(new THREE.OctahedronGeometry(8),MT('#c070ff',{e:'#a040ff',ei:1.8}),Math.cos(a)*52,96,Math.sin(a)*52);c.scale.y=2;R.add(c);A.crys.push(c)}
  const eye=sph(10,MT('#fff0ff',{e:'#ff80ff',ei:2.4}),1,1,.5,0,70,28,10);eye.castShadow=false;R.add(eye);R.add(sph(4,MT('#200030'),1,1.6,.5,0,70,32,8))}
 R.traverse(o=>{if(o.isMesh)o.castShadow=true});R.userData.big=1.35;return R}
function animBoss(R,e,t){const A=R.userData.A,ty=e.type,k=Math.sin(t*1.5);
 if(ty==='oak'){A.crown.rotation.y=Math.sin(t*.5)*.08;A.crown.scale.setScalar(1+Math.sin(t*1.2)*.02);A.arms.forEach((a,i)=>{a.rotation.x=(e.state==='wind'?-1.4*(1-e.wind/Math.max(.01,e.windMax||1)):Math.sin(t*1.6+i*2)*.12)})}
 else if(ty==='marsh'){R.children[0].position.y=46+Math.sin(t*1.4)*3;A.head.rotation.y=Math.sin(t*.8)*.25;A.arms.forEach((a,i)=>a.rotation.z=(i?-1:1)*(.15+Math.sin(t*1.3+i)*.1+(e.state==='wind'?.7:0)));A.orbs.forEach((o,i)=>{const a=t*1.1+i/6*TAU;o.position.set(Math.cos(a)*46,80+Math.sin(t*2+i)*10,Math.sin(a)*46)});R.position.y+=Math.sin(t*1.4)*3}
 else if(ty==='heart'){animDragon(A.dr,t,e.state==='chase'||e.state==='move',e.state==='wind');A.ring.rotation.z=t*.5;A.dr.position.y=Math.sin(t*1.4)*4}
 else{A.rings.forEach((r,i)=>{r.rotation.x=t*(.5+i*.3)+i;r.rotation.y=t*(.4-i*.2)});A.crys.forEach((c,i)=>{c.position.y=96+Math.sin(t*2+i)*6;c.rotation.y=t*1.5});A.core.scale.setScalar(1+Math.sin(t*3)*.05+(e.enr?.12:0));A.glow.material.opacity=.45+Math.sin(t*3)*.12}
 if(e.state==='wind'&&e.windMax){const p=1-e.wind/e.windMax;R.scale.setScalar((R.userData.big||1)*(1+p*.06))}else R.scale.setScalar(R.userData.big||1)}
/* ---------- Dragon (Gardien Ancien) ---------- */
function makeDragon(scale=1,col='#a83a3a',glow='#ff7a2a'){if(window.GX&&GX.dragon){const d=GX.dragon(col,{glow});d.scale.setScalar(scale*1.1);d.userData.A={gx:1};return d}const R=new THREE.Group(),A={},sk=MT(col,{r:.55,fl:0}),bl=MT('#e8c898',{r:.6}),hn=MT('#eadcc0',{r:.5}),gm=MT(glow,{e:glow,ei:2});R.userData.A=A;
 const body=sph(26,sk,1.5,.95,.9,0,34,0,16);R.add(body);const belly=sph(24,bl,1.5,.7,.75,0,28,5,12);R.add(belly);
 const neck=new THREE.Group();neck.position.set(32,44,0);R.add(neck);A.neck=neck;const seg=[];let par=neck;for(let i=0;i<4;i++){const s=new THREE.Group();s.position.set(i?11:0,i?4:0,0);par.add(s);s.add(sph(11-i*1.5,sk,1.2,1,1,5,0,0,10));seg.push(s);par=s}A.seg=seg;
 const hd=new THREE.Group();hd.position.set(14,3,0);par.add(hd);A.head=hd;hd.add(sph(10,sk,1.35,.9,.95,3,0,0,14));hd.add(sph(6,sk,1.4,.8,.8,15,-2,0,10));hd.add(sph(5.5,bl,1.3,.5,.8,14,-5,0,8));
 for(const z of[-1,1]){const h=cone(3,18,hn,-3,8,z*7,6);h.rotation.set(z*.2,0,.9);hd.add(h);hd.add(sph(2.6,gm,1,1,.6,8,4,z*7.2,8)).castShadow=false;const ho=cone(1.6,6,hn,12,-5.5,z*3.4,5);ho.rotation.z=Math.PI;hd.add(ho)}
 const spk=[];for(let i=0;i<5;i++){const c=cone(2.4,7,hn,-6-i*0,6,0,4);hd.add(c);c.position.set(-4-i*0,9,0)}
 const tail=new THREE.Group();tail.position.set(-34,32,0);R.add(tail);A.tail=[];let tp=tail;for(let i=0;i<6;i++){const s=new THREE.Group();s.position.set(i?-11:0,0,0);tp.add(s);s.add(sph(14-i*2,sk,1.3,.95,.95,-5,0,0,10));if(i<5)s.add(cone(3.4-i*.4,9-i,hn,-4,10-i,0,4));A.tail.push(s);tp=s}
 A.legs=[];for(const[x,z]of[[16,-17],[16,17],[-18,-17],[-18,17]]){const l=new THREE.Group();l.position.set(x,28,z);l.add(cap(7,14,sk,0,-12,0));l.add(sph(6,sk,1.3,.6,1,2,-26,0,8));for(let j=-1;j<=1;j++)l.add(cone(1.4,5,hn,7,-27,j*3,4)).rotation.z=-1.4;R.add(l);A.legs.push(l)}
 A.wings=[];for(const z of[-1,1]){const w=new THREE.Group();w.position.set(0,52,z*14);const arm=cap(2.6,52,sk,0,0,z*26);arm.rotation.x=z*1.2;w.add(arm);const mem=new THREE.Shape();mem.moveTo(0,0);mem.lineTo(-40,10);mem.lineTo(-30,-18);mem.lineTo(-52,-30);mem.lineTo(-24,-34);mem.lineTo(0,-22);const mm=new THREE.Mesh(new THREE.ShapeGeometry(mem),new THREE.MeshStandardMaterial({color:'#7a2a3a',side:THREE.DoubleSide,roughness:.7,emissive:'#401018',emissiveIntensity:.4}));mm.rotation.set(Math.PI/2,0,0);mm.scale.set(.9,z*1.6,1);mm.rotation.x=Math.PI/2;mm.position.set(0,0,0);const wp=new THREE.Group();wp.add(mm);wp.rotation.x=z*-.2;w.add(wp);R.add(w);A.wings.push(w)}
 for(let i=0;i<9;i++){const c=cone(3,8,hn,-30+i*7,60-Math.abs(i-4)*2.4,0,4);R.add(c)}
 R.scale.setScalar(scale);R.rotation.y=-Math.PI/2;const O=new THREE.Group();O.add(R);O.userData.A=A;O.traverse(o=>{if(o.isMesh)o.castShadow=true});return O}
function animDragon(R,t,mv,fly){if(R.userData.gx)return GX.animDragon(R,t,fly,mv,false);const A=R.userData.A;A.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(fly?Math.sin(t*7)*.7:Math.sin(t*1.3)*.08+.55));A.tail.forEach((s,i)=>s.rotation.y=Math.sin(t*2.2-i*.5)*.18);A.neck.rotation.z=Math.sin(t*1.2)*.06+.5;A.seg.forEach((s,i)=>s.rotation.z=-.22);A.head.rotation.z=-.3+Math.sin(t*1.6)*.05;A.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*9+(i%2?0:Math.PI))*(mv&&!fly?.5:0))}
/* ---------- Familiers ---------- */
function makeFamModel(id){const d=FAMS[id],R=new THREE.Group(),col=d.col,m=MT(col,{r:.5}),A={};R.userData.A=A;
 if(id==='lueur'){const o=sph(4,MT('#fffbd0',{e:'#fff2a0',ei:2.6}),1,1,1,0,0,0,12);o.castShadow=false;R.add(o);R.add(glowSpr('#fff2a0',34,.8));for(const k of[-1,1]){const w=mesh(new THREE.CircleGeometry(4,8),MT('#ffffff',{tr:.6,ds:1}),k*5,1,0);w.scale.set(.6,1.3,1);w.rotation.y=k*1.1;R.add(w);(A.w=A.w||[]).push(w)}}
 else if(id==='dragonnet'){const dr=makeDragon(.2,'#e04a6a','#ffb04a');R.add(dr);A.dr=dr}
 else if(id==='aiglon'){R.add(sph(4.5,MT('#fff'),1,1,1.4,0,0,0));R.add(sph(3,MT('#fff'),1,1,1,0,2,4.5));R.add(cone(1.2,3,MT('#ffc030'),0,1.8,7.2,4)).rotation.x=Math.PI/2;A.w=[];for(const k of[-1,1]){const w=mesh(new THREE.BoxGeometry(14,.8,6),m,k*9,1,0);R.add(w);A.w.push(w)}}
 else{const s=id==='yeti'?1.15:1;R.add(sph(5*s,m,1,.95,1.15,0,5,0));R.add(sph(4*s,m,1,1,1,0,10.5*s,2.4));for(const k of[-1,1]){R.add(cone(1.5,3,m,k*2.8,14*s,2,4));R.add(sph(.7,MT('#101010'),1,1,1,k*1.8,11,5.4,6))}if(id==='renard'||id==='louveteau'||id==='chat'){R.add(cone(1.6,4,MT('#fff'),0,9.6,6.2,5)).rotation.x=Math.PI/2;const t=cone(2,10,m,0,6,-6,6);t.rotation.x=-2;R.add(t);A.tail=t}if(id==='grenouille'){R.add(sph(2,MT('#fff'),1,1,1,-2.5,13,3));R.add(sph(2,MT('#fff'),1,1,1,2.5,13,3))}if(id==='chat'){const gl=glowSpr('#ffe14a',22,.5);gl.position.y=6;R.add(gl)}if(id==='renard'){const t=sph(3,MT('#ff7a2a',{e:'#ff5a10',ei:1.2}),1,1,1.6,0,6,-9);R.add(t)}}
 R.traverse(o=>{if(o.isMesh)o.castShadow=true});return R}
function animFam(R,id,t,fl){const A=R.userData.A;if(A.w)A.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*(id==='aiglon'?8:20))*.6);if(A.dr)animDragon(A.dr,t,0,true);if(A.tail)A.tail.rotation.z=Math.sin(t*6)*.3}
/* ---------- coffres, butin, nœuds ---------- */
function makeChest(open){const R=new THREE.Group(),wd=MT('#8a5a2a',{r:.8}),go=MT('#d8b050',{r:.3,m:.9});R.add(box(26,14,18,wd,0,7,0));const lid=new THREE.Group();lid.position.set(0,14,-9);const lm=cyl(9,9,26,wd,0,0,9,10);lm.rotation.z=Math.PI/2;lm.scale.set(1,1,1);lid.add(lm);R.add(lid);R.userData.lid=lid;for(const x of[-9,9]){R.add(box(2.6,15,19.4,go,x,7,0));}R.add(box(4,5,1.4,go,0,12,9.6));const gl=glowSpr('#ffd060',40,.5);gl.position.y=14;R.add(gl);R.userData.gl=gl;R.userData.setOpen=o=>{lid.rotation.x=o?-1.8:0;gl.visible=!o};R.userData.setOpen(!!open);R.traverse(o=>{if(o.isMesh)o.castShadow=true});return R}
function makePickup(p){const R=new THREE.Group(),it=IT[p.item]||{},rc=it.r?(RAR[it.r]||{col:'#fff'}).col:(p.kind==='gold'?'#ffd84a':'#bff');let core;if(p.kind==='gold'){core=cyl(4.4,4.4,1.4,MT('#ffd040',{m:1,r:.25,e:'#a07000',ei:.5}),0,0,0,12);core.rotation.x=Math.PI/2}else{core=mesh(new THREE.OctahedronGeometry(5),MT(rc,{e:rc,ei:1.2,r:.3}),0,0,0)}R.add(core);R.userData.core=core;const gl=glowSpr(rc,it.r?34:20,.7);R.add(gl);if(it.r){const b=cyl(1.4,3,90,MT(rc,{e:rc,ei:2,tr:.28}),0,45,0,8);b.castShadow=false;R.add(b)}return R}
function makeNode(p){const R=new THREE.Group(),it=IT[p.item]||{},ore=p.item==='minerai'||p.item==='pierre'||p.item==='cristal';if(ore){const c=ore&&p.item==='cristal'?'#7ad8ff':'#a8b0c0';for(let i=0;i<4;i++){const cr=mesh(new THREE.OctahedronGeometry(5+i%2*2),MT(c,{e:c,ei:.7,r:.25,fl:1}),(i-1.5)*5,5+i%2*3,(i%2)*3);cr.scale.y=1.8;cr.rotation.y=i;R.add(cr)}}else{for(let i=0;i<5;i++)R.add(cone(1.6,10+i%2*5,MT('#5ac05a',{r:.7}),(i-2)*2.4,5,(i%2)*2,4)).rotation.z=(i-2)*.12;R.add(sph(1.6,MT('#ff8ac8',{e:'#ff4a98',ei:.7}),1,1,1,1,13,0,6))}const gl=glowSpr(ore?'#9ad8ff':'#8affb0',32,.55);gl.position.y=8;R.add(gl);return R}

/* ===== GFX 3 : synchronisation scène, effets, caméra, étiquettes ===== */
const SY={ents:new Map(),npcs:new Map(),chests:new Map(),pk:new Map(),fams:new Map(),proj:new Map(),tele:new Map(),slash:new Map(),aoe:new Map(),hero:null,heroSig:'',ringP:[],lbl:new Map(),arrow:null,lock:null,sh:0,yaw:0,camT:new THREE.Vector3(),zoom:.82,boltP:[],spawnT:0};
const V3=new THREE.Vector3();
function gY(o,add=0){return hAt(o.x,o.y)+add}
function place(m,x,y,add=0,rot){m.position.set(x,hAt(x,y)+add,y);if(rot!==undefined)m.rotation.y=rot}
function faceRot(a){return Math.atan2(Math.cos(a),Math.sin(a))}
function elc(el){return(EL[el]&&EL[el].col)||'#ffffff'}
/* ---------- particules ---------- */
function initFx3(){const N=900,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('size',new THREE.BufferAttribute(new Float32Array(N),1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{sc:{value:600},map:{value:glowTex()}},vertexShader:'attribute float size;attribute vec3 color;varying vec3 vC;uniform float sc;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*sc/-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC*t.a*1.4,t.a);}'});
 const p=new THREE.Points(g,m);p.frustumCulled=false;R3.scene.add(p);R3.pts=p;R3.ptN=N;
 /* ciel : pluie */
 const RN=900,rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RN*6),3));const rl=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.45,depthWrite:false}));rl.frustumCulled=false;rl.visible=false;R3.scene.add(rl);R3.rain=rl;R3.rainN=RN;R3.rainS=Float32Array.from({length:RN*3},(_,i)=>Math.random());
 /* anneau + flèche de quête + lock */
 const lk=mesh(new THREE.TorusGeometry(1,.06,6,40),MT('#ff4a4a',{e:'#ff2020',ei:2}),0,0,0);lk.rotation.x=Math.PI/2;lk.castShadow=false;lk.visible=false;R3.scene.add(lk);SY.lock=lk;
 const ar=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(0,22);sh.lineTo(15,-8);sh.lineTo(5,-3);sh.lineTo(5,-22);sh.lineTo(-5,-22);sh.lineTo(-5,-3);sh.lineTo(-15,-8);sh.closePath();const am=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:4,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffe070,depthTest:false,transparent:true,opacity:.95}));am.rotation.x=-Math.PI/2;am.position.y=1;am.renderOrder=20;ar.add(am);
 const am2=am.clone();am2.material=new THREE.MeshBasicMaterial({color:0x000000,depthTest:false,transparent:true,opacity:.35});am2.scale.set(1.25,1.25,1.1);am2.position.y=.5;am2.renderOrder=19;ar.add(am2);ar.visible=false;R3.scene.add(ar);SY.arrow=ar;
 const bm=cyl(3,3,900,MT('#ffe070',{e:'#ffd040',ei:2.5,tr:.35}),0,450,0,8);bm.castShadow=false;bm.visible=false;R3.scene.add(bm);SY.beacon=bm;
 const lay=document.createElement('div');lay.id='lbl';lay.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2';document.body.appendChild(lay);SY.lay=lay;
 const sc=R3.scene;SY.heroGrp=new THREE.Group();sc.add(SY.heroGrp)}
function emit(o,i,col,size,x,y,z){const P=R3.pts.geometry,pa=P.attributes.position.array,ca=P.attributes.color.array,sa=P.attributes.size.array;pa[i*3]=x;pa[i*3+1]=y;pa[i*3+2]=z;ca[i*3]=col.r;ca[i*3+1]=col.g;ca[i*3+2]=col.b;sa[i]=size}
const _pc=new THREE.Color();
function updateParticles(tm){const P=R3.pts.geometry,N=R3.ptN;let i=0;const sa=P.attributes.size.array;
 for(const f of G.fx){if(f.k==='ring'||i>=N)continue;const a=clamp(f.life/f.max,0,1);_pc.set(f.col||'#fff');const age=1-a;const h=hAt(f.x,f.y)+10+age*(f.k==='g'?4:30)+(f.g>0?-age*age*25:0)-((f.vy||0)*.0);emit(0,i++,_pc.clone().multiplyScalar(a*1.1),Math.max(3,f.sz*(f.k==='g'?3.4:3)*(.4+a*.8)),f.x,h,f.y)}
 /* lucioles / poussières ambiantes autour du héros */
 const hp=G.p;if(hp&&G.mode==='play'){for(let k=0;k<26&&i<N;k++){const a=k*2.399+tm*.05,r=40+((k*53)%260);const x=hp.x+Math.cos(a+k)*r+Math.sin(tm*.7+k)*14,y=hp.y+Math.sin(a*1.3+k)*r*.8+Math.cos(tm*.6+k*2)*14;_pc.set(G.zk==='ruines'?'#c8a0ff':G.zk==='marais'?'#a0ffd8':'#fff2a0');const tw=.35+.65*(.5+.5*Math.sin(tm*2+k*1.7));emit(0,i++,_pc.clone().multiplyScalar(tw*.55),4+tw*2,x,hAt(x,y)+14+Math.sin(tm+k)*8+k%5*7,y)}}
 for(let k=i;k<N;k++)sa[k]=0;P.attributes.position.needsUpdate=P.attributes.color.needsUpdate=P.attributes.size.needsUpdate=true;P.setDrawRange(0,Math.max(i,1))}
/* anneaux */
function getRing(){let r=SY.ringP.find(x=>!x.visible);if(!r){if(SY.ringP.length>40)return null;r=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.renderOrder=6;R3.scene.add(r);SY.ringP.push(r)}r.visible=true;return r}
function updateRings(){SY.ringP.forEach(r=>r.visible=false);for(const f of G.fx){if(f.k!=='ring')continue;const a=clamp(f.life/f.max,0,1),r=getRing();if(!r)break;const R=Math.max(4,f.sz*(1-a*.6));r.scale.set(R,R,1);r.position.set(f.x,hAt(f.x,f.y)+3,f.y);r.material.color.set(f.col||'#fff');r.material.opacity=a*.85}}
/* slashes */
function updateSlashes(){const seen=new Set();for(const s of G.slash){seen.add(s);let m=SY.slash.get(s);if(!m){let g;if(s.spear){g=new THREE.PlaneGeometry(1,1);g.translate(.5,0,0)}else{g=new THREE.RingGeometry(.35,1,28,1,-s.a-s.arc/2,s.arc)}g.rotateX(-Math.PI/2);if(s.spear)g.rotateY(-s.a);m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:s.col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.renderOrder=7;R3.scene.add(m);SY.slash.set(s,m)}
  const p=s.t/s.dur;m.position.set(s.x,hAt(s.x,s.y)+22+p*6,s.y);m.material.opacity=(1-p)*.95;if(s.spear){m.scale.set(s.r*(.5+p*.8),8*(1-p),1)}else{const k=s.r*(.7+p*.45);m.scale.set(k,1,k)}}
 for(const[s,m]of SY.slash){if(!seen.has(s)){R3.scene.remove(m);m.geometry.dispose();m.material.dispose();SY.slash.delete(s)}}}
/* éclairs */
function updateBolts(){SY.boltP.forEach(b=>b.visible=false);let n=0;const get=()=>{let b=SY.boltP[n++];if(!b){b=mesh(new THREE.CylinderGeometry(1,1,1,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),0,0,0);b.castShadow=false;b.frustumCulled=false;R3.scene.add(b);SY.boltP.push(b)}b.visible=true;return b};
 for(const bl of G.bolts){if(bl.t<0)continue;const pts=bl.pts,l=pts[pts.length-1],f=pts[0],vert=Math.abs(l[1]-f[1])>240&&Math.abs(l[0]-f[0])<110;const a=1-bl.t/.25,w=(bl.big?3.2:2)*(.5+a*.5);
  const P3=pts.map(p=>vert?new THREE.Vector3(p[0],hAt(l[0],l[1])+(l[1]-p[1])*1.0,l[1]+(p[0]-l[0])*0):new THREE.Vector3(p[0],hAt(p[0],p[1])+20+Math.sin(p[0]*.1)*0,p[1]));
  for(let i=0;i<P3.length-1;i++){const A=P3[i],B=P3[i+1],b=get();b.material.color.set(bl.col||'#fff');b.material.opacity=a;const d=V3.subVectors(B,A);const len=d.length();b.position.copy(A).addScaledVector(d,.5);b.scale.set(w,len+1,w);b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}
  if(vert&&bl.t<.06){R3.flash=Math.max(R3.flash||0,.5)}}}
/* télégraphes et zones */
function mkTele(t){const col=0xff3a2a;let g;if(t.kind==='circle'){g=new THREE.CircleGeometry(1,40)}else if(t.kind==='cone'){g=new THREE.CircleGeometry(1,28,-t.a-t.arc/2,t.arc)}else if(t.kind==='ringd'){g=new THREE.RingGeometry(.88,1.1,48)}else{g=new THREE.PlaneGeometry(1,1);g.translate(.5,0,0)}g.rotateX(-Math.PI/2);if(t.kind==='line'&&0)g.rotateY(0);
 const gr=new THREE.Group(),m1=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide})),m2=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff5a3a,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide}));m1.renderOrder=4;m2.renderOrder=5;gr.add(m1,m2);gr.userData={m1,m2};
 if(t.kind==='circle'||t.kind==='cone'){const rg=new THREE.Mesh(new THREE.RingGeometry(.96,1,48),new THREE.MeshBasicMaterial({color:0xff9a6a,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.renderOrder=5;if(t.kind==='circle')gr.add(rg)}
 R3.scene.add(gr);return gr}
function updateTele3(){const seen=new Set();for(const t of G.tele){if(t.t<0)continue;seen.add(t);let g=SY.tele.get(t);if(!g){g=mkTele(t);SY.tele.set(t,g)}const p=clamp(t.t/t.dur,0,1),y=hAt(t.x,t.y)+2.2;
  if(t.kind==='line'){const o=t.owner;if(o&&!o.dead){t.x=o.x;t.y=o.y}const L=(t.r||210);g.position.set(t.x,hAt(t.x,t.y)+2.2,t.y);g.rotation.y=-(t.a||0)+0;g.rotation.y=-(o&&o.atkA!==undefined?o.atkA:t.a);const w=14*p+6;g.scale.set(L,1,w);g.userData.m2.scale.set(p,1,1)}
  else{g.position.set(t.x,y,t.y);g.scale.set(t.r,1,t.r);g.userData.m2.scale.set(p,1,p);if(t.kind==='ringd'){g.userData.m2.scale.set(1,1,1)}}
  g.userData.m1.material.opacity=.2+.12*Math.sin(R3.UT.value*18);g.userData.m2.material.opacity=.25+p*.35}
 for(const[t,g]of SY.tele)if(!seen.has(t)){R3.scene.remove(g);g.traverse(o=>{if(o.geometry&&o.geometry!==g.userData.m1.geometry)o.geometry.dispose()});SY.tele.delete(t)}}
function updateAoes3(){const seen=new Set();for(const a of G.aoes){if(a.single)continue;seen.add(a);let g=SY.aoe.get(a);if(!g){const c=a.own==='p'?elc(a.el):'#ff5a3a';g=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));g.rotation.x=-Math.PI/2;g.renderOrder=5;R3.scene.add(g);const d=new THREE.Mesh(new THREE.CircleGeometry(1,36),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));d.rotation.x=-Math.PI/2;d.renderOrder=4;g.add(d);g.userData.d=d;SY.aoe.set(a,g)}
  const act=a.t>=0;g.position.set(a.x,hAt(a.x,a.y)+2.5,a.y);const r=a.r;g.scale.set(r,r,r);g.material.opacity=act?.8:.35+.1*Math.sin(R3.UT.value*14);g.userData.d.material.opacity=act?.22+.12*Math.sin(R3.UT.value*20):.06;
  g.children[0].scale.set(1,1,1)}
 for(const[a,g]of SY.aoe)if(!seen.has(a)){R3.scene.remove(g);g.geometry.dispose();g.children[0].geometry.dispose();SY.aoe.delete(a)}}
/* projectiles */
function updateProj3(){const seen=new Set();for(const p of G.proj){seen.add(p);let g=SY.proj.get(p);if(!g){g=new THREE.Group();const c=p.col||'#fff';if(p.arrow){const sh=cyl(.5,.5,20,MT('#d8c8a0'),0,0,0,5);sh.rotation.z=Math.PI/2;g.add(sh);const hd=cone(1.6,5,MT('#c0c8d0',{m:.7}),10,0,0,5);hd.rotation.z=-Math.PI/2;g.add(hd)}else{const o=sph(Math.max(3,p.rad*.55),MT(c,{e:c,ei:2.6,r:.2}),1,1,1,0,0,0,10);o.castShadow=false;g.add(o);const gl=glowSpr(c,Math.max(16,p.rad*3.6),.85);g.add(gl);if(p.wave){o.scale.set(.5,.5,3)}}R3.scene.add(g);SY.proj.set(p,g)}
  g.position.set(p.x,hAt(p.x,p.y)+(p.fly?18:16),p.y);g.rotation.y=faceRot(p.a)-Math.PI/2*0;if(p.arrow)g.rotation.set(0,-p.a,0);else g.rotation.y=faceRot(p.a)}
 for(const[p,g]of SY.proj)if(!seen.has(p)){R3.scene.remove(g);SY.proj.delete(p)}}
/* ---------- étiquettes DOM ---------- */
function lblFor(key,cls){let d=SY.lbl.get(key);if(!d){d=document.createElement('div');d.className=cls;d.style.cssText='position:absolute;left:0;top:0;transform:translate(-50%,-100%);will-change:transform;white-space:nowrap';SY.lay.appendChild(d);d.__k=1;SY.lbl.set(key,d)}d.__s=SY.frame;return d}
function proj2(x,y,z){V3.set(x,y,z).project(R3.cam);if(V3.z>1)return null;return[(V3.x*.5+.5)*R3.W,(-V3.y*.5+.5)*R3.H]}
function setLbl(d,x,y){d.style.transform='translate('+(x|0)+'px,'+(y|0)+'px) translate(-50%,-100%)'}
function updateLabels(tm){const fr=SY.frame=(SY.frame||0)+1;const P=G.p;
 for(const e of G.ents){if(e.dead||e.state==='sleep'||e.boss)continue;const dd=Math.hypot(e.x-P.x,e.y-P.y);if(dd>620)continue;const pr=proj2(e.x,hAt(e.x,e.y)+e.r*2.5+(e.fly?24:8),e.y);if(!pr)continue;
  const hurt=e.hp<e.mhp;if(!hurt&&!e.elite&&!e.rare&&G.lock!==e)continue;const d=lblFor(e,'hpl');if(!d.firstChild){d.innerHTML='<div class="nmx"></div><div class="hpbar"><i></i></div>'}
  d.children[0].textContent=(e.elite?'★ ':e.rare?'✦ ':'')+(e.nm||(EN[e.type]?EN[e.type].n:''))+(e.rare?' (rare)':'');d.children[0].style.color=e.elite?'#ffd84a':e.rare?'#ffe070':'#fff';d.children[1].firstChild.style.width=(clamp(e.hp/e.mhp,0,1)*100)+'%';d.children[1].firstChild.style.background=e.elite?'linear-gradient(#ffc060,#d07010)':'linear-gradient(#ff7a7a,#c02030)';
  d.children[1].style.display=hurt||G.lock===e?'block':'none';setLbl(d,pr[0],pr[1])}
 for(const n of G.npcs){const dd=Math.hypot(n.x-P.x,n.y-P.y);if(dd>360)continue;const pr=proj2(n.x,hAt(n.x,n.y)+62,n.y);if(!pr)continue;const d=lblFor(n,'npl');const dn=NPC[n.id];const hasQ=QUESTS.find(q=>q.giver===n.id&&(qAvail(q)||(G.sv.q[q.id]&&G.sv.q[q.id].s==='ready')));const rd=QUESTS.some(q=>q.giver===n.id&&G.sv.q[q.id]&&G.sv.q[q.id].s==='ready');const html=(hasQ?'<b class="qm" style="color:'+(rd?'#ffe070':'#7ad8ff')+'">'+(rd?'?':'!')+'</b>':'')+dn.n;if(d.__h!==html){d.innerHTML=html;d.__h=html}setLbl(d,pr[0],pr[1])}
 for(const t of G.txt){const pr=proj2(t.x,hAt(t.x,t.y)+30+t.t*40,t.y);if(!pr)continue;const d=lblFor(t,'dmt');if(!d.textContent){d.textContent=t.s;d.style.color=t.col;d.style.fontSize=(t.sz*(innerWidth<700?.95:1.15))+'px'}d.style.opacity=clamp(1-(t.t/t.life-.6)*2.5,0,1);setLbl(d,pr[0],pr[1])}
 for(const[k,d]of SY.lbl)if(d.__s!==fr){d.remove();SY.lbl.delete(k)}}
/* ---------- synchronisation des entités ---------- */
function buildZoneDyn(){SY.ents.forEach(v=>R3.scene.remove(v));SY.ents.clear();SY.npcs.forEach(v=>R3.scene.remove(v));SY.npcs.clear();SY.chests.forEach(v=>R3.scene.remove(v));SY.chests.clear();SY.pk.forEach(v=>R3.scene.remove(v));SY.pk.clear();SY.fams.forEach(v=>R3.scene.remove(v.m));SY.fams.clear();SY.proj.forEach(v=>R3.scene.remove(v));SY.proj.clear();SY.tele.forEach(v=>R3.scene.remove(v));SY.tele.clear();SY.aoe.forEach(v=>R3.scene.remove(v));SY.aoe.clear();SY.lbl.forEach(d=>d.remove());SY.lbl.clear();
 for(const n of G.npcs){const m=makeNPC(n.id);R3.scene.add(m);SY.npcs.set(n,m);m.position.set(n.x,hAt(n.x,n.y),n.y)}
 for(const c of G.chests){const m=makeChest(c.open);R3.scene.add(m);SY.chests.set(c,m);m.position.set(c.x,hAt(c.x,c.y),c.y);m.rotation.y=(c.x*.01)%TAU}
 SY.heroSig=''}
function mkEnt(e){let m;if(e.boss){m=makeBossModel(e.type)}else{m=makeEnemyModel(e.type);if(e.elite||e.rare){m.scale.multiplyScalar(e.rare?.9:1.25);m.userData.base=m.scale.x;if(e.rare)m.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive&&o.material.color){o.material=o.material.clone();o.material.emissive.set('#ffc020');o.material.emissiveIntensity=.55}})}}m.userData.base=m.userData.base||1;if(m.userData.big){m.userData.base=m.userData.big;m.scale.setScalar(m.userData.big)}R3.scene.add(m);return m}
function syncEnts(dt,tm){const P=G.p,seen=new Set();
 for(const e of G.ents){if(e.state==='sleep'&&!e.boss&&Math.hypot(e.x-P.x,e.y-P.y)>900)continue;seen.add(e);let m=SY.ents.get(e);if(!m){m=mkEnt(e);SY.ents.set(e,m);m.userData.lx=e.x;m.userData.ly=e.y}
  const u=m.userData,mv=Math.hypot(e.x-u.lx,e.y-u.ly)/Math.max(dt,.001)>12;const ang0=Math.atan2(e.y-u.ly,e.x-u.lx);if(mv&&Math.hypot(e.x-u.lx,e.y-u.ly)>.3)u.ry=faceRot(ang0);if(e.state==='wind'&&e.atkA!==undefined)u.ry=faceRot(e.atkA);else if(!mv&&!u.ry)u.ry=faceRot(Math.atan2(P.y-e.y,P.x-e.x));
  u.lx=e.x;u.ly=e.y;let y=hAt(e.x,e.y)+(e.fly?(e.boss?0:22+Math.sin(tm*2+e.ph)*5):0);
  if(e.dead){e.fade=(e.fade||0)+dt;m.rotation.x=Math.min(1.4,e.fade*4);y+=0;m.scale.setScalar(Math.max(.01,1-Math.max(0,e.fade-.4)*1.6)*(u.base||1))}
  m.position.set(e.x,y,e.y);m.rotation.y=lerpAng(m.rotation.y,u.ry||0,Math.min(1,dt*12));
  if(!e.dead){e.boss?animBoss(m,e,tm):animEnemy(m,e,tm,mv)}
  const fz=e.st&&e.st.freeze>0;if(fz!==u.fz){u.fz=fz;m.traverse(o=>{if(o.isMesh){if(fz){o._em=o.material;o.material=o.material.clone();o.material.color.lerp(new THREE.Color('#8ad8ff'),.6);o.material.emissive=new THREE.Color('#4aa8ff');o.material.emissiveIntensity=.5}else if(o._em){o.material=o._em;o._em=null}}})}
  if(e.flash>0){if(!u.fl){u.fl=1;m.traverse(o=>{if(o.isMesh&&o.material.emissive&&!o._fe){o._fe=o.material.emissive.getHex();o._fi=o.material.emissiveIntensity}});}m.traverse(o=>{if(o.isMesh&&o._fe!==undefined&&!o._em){o.material.emissive.setHex(0xffffff);o.material.emissiveIntensity=.8}})}else if(u.fl){u.fl=0;m.traverse(o=>{if(o.isMesh&&o._fe!==undefined&&!o._em){o.material.emissive.setHex(o._fe);o.material.emissiveIntensity=o._fi}})}}
 for(const[e,m]of SY.ents)if(!seen.has(e)||(e.dead&&e.fade>1.2)){R3.scene.remove(m);SY.ents.delete(e)}}
function lerpAng(a,b,t){let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*t}
function syncNPCs(dt,tm){const P=G.p;for(const[n,m]of SY.npcs){if(n.hx!==undefined)m.position.set(n.x,hAt(n.x,n.y),n.y);const near=Math.hypot(n.x-P.x,n.y-P.y);const want=faceRot(Math.atan2(P.y-n.y,P.x-n.x));m.rotation.y=lerpAng(m.rotation.y,n.mvv?faceRot(n.rot):(near<260?want:(n.rot!==undefined?faceRot(n.rot):0)),dt*5);poseHuman(m,{t:tm+(n.ph||0),mv:n.mvv?1:0,st:near<130?'':'' });m.userData.P.head.rotation.y=near<260?0:Math.sin(tm*.4+(n.ph||0))*.4}}
function syncChests(){for(const[c,m]of SY.chests){if(m.userData.o!==!!c.open){m.userData.o=!!c.open;m.userData.setOpen(!!c.open)}}}
function syncPickups(tm){const seen=new Set();for(const p of G.pk){seen.add(p);let m=SY.pk.get(p);if(!m){m=p.kind==='node'?makeNode(p):makePickup(p);R3.scene.add(m);SY.pk.set(p,m)}const b=p.kind==='node'?0:10+Math.sin(tm*4+(p.x||0))*3;m.position.set(p.x,hAt(p.x,p.y)+b,p.y);if(m.userData.core)m.userData.core.rotation.y=tm*3}
 for(const[p,m]of SY.pk)if(!seen.has(p)){R3.scene.remove(m);SY.pk.delete(p)}}
function syncFams(dt,tm){const seen=new Set();for(const f of G.fents){seen.add(f);let o=SY.fams.get(f);if(!o){const m=makeFamModel(f.id);R3.scene.add(m);o={m,lx:f.x,ly:f.y,ry:0};SY.fams.set(f,o)}const fl=f.id==='lueur'||f.id==='aiglon'||f.id==='dragonnet';const mv=Math.hypot(f.x-o.lx,f.y-o.ly)>.5;if(mv)o.ry=faceRot(Math.atan2(f.y-o.ly,f.x-o.lx));o.lx=f.x;o.ly=f.y;const lv=famLvl(f.id),sc=lv>=10?1.35:1;o.m.scale.setScalar(sc*(f.id==='dragonnet'?(lv>=10?1.8:1.2):1));o.m.position.set(f.x,hAt(f.x,f.y)+(fl?26+Math.sin(tm*3+f.ph)*5:0),f.y);o.m.rotation.y=lerpAng(o.m.rotation.y,o.ry,Math.min(1,dt*10));animFam(o.m,f.id,tm,fl)}
 for(const[f,o]of SY.fams)if(!seen.has(f)){R3.scene.remove(o.m);SY.fams.delete(f)}}
/* héros */
function syncHero(dt,tm){const P=G.p,sv=G.sv,sig=heroSig(sv);if(sig!==SY.heroSig||!SY.hero){if(SY.hero)SY.heroGrp.remove(SY.hero);SY.hero=makeHero(sv);SY.heroGrp.add(SY.hero);SY.heroSig=sig;SY.hero.userData.ry=0}
 const m=SY.hero,u=m.userData;let st='';if(P.state==='atk')st=P.heavy?'atk':'atk';else if(P.state==='cast')st='cast';else if(P.state==='guard')st='guard';else if(P.state==='dodge')st='dash';else if(P.state==='dead'||!P.alive)st='dead';else if(P.charging)st='charge';
 const ap=P.state==='atk'||P.state==='cast'?clamp((P.stT||0)/(P.atkDur||.4),0,1):0;
 const want=faceRot(P.face);u.ry=lerpAng(u.ry||0,want,Math.min(1,dt*(P.state==='free'||P.state==='move'?18:30)));m.rotation.y=u.ry;
 const y=hAt(P.x,P.y);SY.heroGrp.position.set(P.x,y,P.y);
 poseHuman(m,{t:tm,mv:P.moving&&P.state!=='guard'&&P.alive&&!G.mounted?1:0,st,ap,combo:P.combo,sp:P.run?1.25:1.1,roll:P.state==='dodge'?-((P.stT||0)*18):0,baseY:G.mounted?26:0});if(window.horseSync)horseSync(dt,tm);
 if(P.state!=='dodge')m.rotation.x=0;
 const buf=P.buf||{};const aura=(buf.atkup||buf.defup||buf.haste||buf.awaken);if(!SY.aura){SY.aura=glowSpr('#ffffff',90,.0);SY.aura.position.y=28;SY.heroGrp.add(SY.aura)}SY.aura.material.color.set(buf.awaken?elCol(sv.cls):buf.atkup?'#ff7a3a':buf.defup?'#7ac8ff':'#9bf');SY.aura.material.opacity=aura?.55+.2*Math.sin(tm*8):(P.hurt>0?.5:0);if(P.hurt>0&&!aura)SY.aura.material.color.set('#ff3030');
 if(P.inv>0&&P.state!=='dodge'&&Math.floor(tm*20)%2===0)m.visible=false;else m.visible=true;
 if(P.state==='guard'){if(!SY.shield){SY.shield=new THREE.Mesh(new THREE.SphereGeometry(24,16,10,0,Math.PI),new THREE.MeshBasicMaterial({color:0x7ac8ff,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));SY.shield.position.y=26;SY.heroGrp.add(SY.shield)}SY.shield.visible=true;SY.shield.rotation.y=SY.hero.rotation.y;SY.shield.material.color.set(P.gt<.22?0xffffff:0x7ac8ff)}else if(SY.shield)SY.shield.visible=false;
 if(R3.plight){R3.plight.position.set(P.x,y+60,P.y);R3.plight.intensity=0}}
/* ---------- caméra ---------- */
function updateCam(dt){const P=G.p,cam=R3.cam;if(G.gearView){gearCam(dt);return}let tx=P.x,tz=P.y,dz=1;if(G.lock&&!G.lock.dead){tx=lerp(tx,G.lock.x,.28);tz=lerp(tz,G.lock.y,.28)}
 let ty=hAt(P.x,P.y)+24;if(G.dlg){tx=G.dlg.x;tz=G.dlg.y;ty=hAt(tx,tz)+30;dz=.2}
const k=1-Math.pow(dz<1?.0000001:.0008,dt);SY.camT.x+=(tx-SY.camT.x)*k;SY.camT.z+=(tz-SY.camT.z)*k;SY.camT.y+=(ty-SY.camT.y)*k;
 const asp=R3.W/R3.H,z=dz<1?dz*(asp<1.2?1.3:1):(asp<1.2?1.35:1)*SY.zoom*(G.boss&&G.boss.state!=='sleep'?1.12:1);SY.zNow=lerp(SY.zNow||z,z,Math.min(1,dt*(dz<1?5:2)));
 const sx=G.shake>0&&G.sv.opt.shake!==false?rnd(-G.shake,G.shake)*.8:0,sy=G.shake>0&&G.sv.opt.shake!==false?rnd(-G.shake,G.shake)*.8:0;
 cam.position.set(SY.camT.x+sx,SY.camT.y+300*SY.zNow+sy,SY.camT.z+250*SY.zNow);{const Z=G.z;cam.position.x=clamp(cam.position.x,90,Z.w-90);cam.position.z=clamp(cam.position.z,90,Z.h-90)}cam.position.y=Math.max(cam.position.y,hAt(cam.position.x,cam.position.z)+90);cam.lookAt(SY.camT.x,SY.camT.y,SY.camT.z-10);
 /* soleil suit le joueur (ombres) */
 const s=R3.sun;s.position.set(SY.camT.x-260,SY.camT.y+520,SY.camT.z+200);s.target.position.set(SY.camT.x,SY.camT.y,SY.camT.z);s.target.updateMatrixWorld();R3.sky.position.copy(cam.position);R3.clouds.position.x=cam.position.x;R3.clouds.position.z=cam.position.z;
 if(R3.pts)R3.pts.material.uniforms.sc.value=R3.H*.9}
/* ---------- environnement : toujours de jour, sans brouillard ---------- */
function updateEnv(dt,tm){const D=DAYC.day,z=G.z,wx=G.wx||{rain:0,fl:0},rn=wx.rain||0;R3.UT.value=tm;
 let top=new THREE.Color(D.top),hor=new THREE.Color(D.hor);const tint={clairiere:0,marais:1,ruines:2}[G.zk]||0;
 if(tint===1){top.lerp(new THREE.Color(0x4a8a90),.3);hor.lerp(new THREE.Color(0xc4e8d8),.3)}if(tint===2){top.lerp(new THREE.Color(0x5a5aa0),.3);hor.lerp(new THREE.Color(0xd8c8e8),.3)}
 const gray=new THREE.Color(0x8a98a8);top.lerp(gray,rn*.45);hor.lerp(new THREE.Color(0xb0bcc8),rn*.45);const u=R3.sky.material.uniforms;u.top.value.copy(top);u.hor.value.copy(hor);u.night.value=0;u.sunDir.value.set(-.5,.85,.4).normalize();
 R3.scene.fog=null;R3.scene.background=hor;R3.clouds.material.uniforms.cover.value=.42+rn*.4;R3.clouds.material.uniforms.dark.value.setRGB(.7-rn*.25,.74-rn*.25,.82-rn*.25);
 const fl=Math.max(wx.fl||0,R3.flash||0);R3.flash=Math.max(0,(R3.flash||0)-dt*3);
 R3.hemi.intensity=(1.25-rn*.25)+fl*1.4;R3.sun.intensity=(2.5-rn*1.0)+fl*2;R3.sun.color.setHex(D.sun);R3.hemi.color.setHex(D.hemiS);R3.hemi.groundColor.setHex(D.hemiG);
 if(R3.winMat)R3.winMat.emissiveIntensity=.12;if(R3.lampMat)R3.lampMat.emissiveIntensity=.2;
 if(R3.runes)R3.runes.material.opacity=.55+.2*Math.sin(tm*2);if(R3.altarCrystal){R3.altarCrystal.rotation.y=tm;R3.altarCrystal.position.y=62+Math.sin(tm*2)*3;R3.altarLight.intensity=1.5}
 if(R3.portals)R3.portals.forEach(o=>{const open=!o.p.key||G.sv.bosses[o.p.key];if(open!==o.open){o.open=open}});
 /* pluie */
 const rl=R3.rain;rl.visible=rn>.08;if(rl.visible){const a=rl.geometry.attributes.position.array,S=R3.rainS,N=R3.rainN,c=R3.cam.position,n=Math.floor(N*Math.min(1,rn));for(let i=0;i<N;i++){const k=i*3;if(i>=n){a[i*6+1]=a[i*6+4]=-9999;continue}const x=c.x+(S[k]-.5)*900,zz=c.z+(S[k+1]-.5)*700-120,y=((S[k+2]*520-tm*620)%520+520)%520+c.y-420;a[i*6]=x;a[i*6+1]=y;a[i*6+2]=zz;a[i*6+3]=x-3;a[i*6+4]=y+22;a[i*6+5]=zz}rl.geometry.attributes.position.needsUpdate=true}}
/* ---------- boucle de rendu 3D ---------- */
function sync3D(dt,tm){syncHero(dt,tm);syncEnts(dt,tm);syncNPCs(dt,tm);syncChests();syncPickups(tm);syncFams(dt,tm);updateProj3();updateTele3();updateAoes3();updateSlashes();updateBolts();updateRings();updateParticles(tm);updateLabels(tm);updateCam(dt);updateEnv(dt,tm);updateQuestArrow(tm);updateLock(tm);
 const P=G.p;if(R3.portals)R3.portals.forEach(o=>{o.g.children.forEach(c=>{if(c.isMesh&&c.material.isShaderMaterial){}})})}
function updateLock(tm){const l=SY.lock,t=G.lock;if(t&&!t.dead){l.visible=true;const r=t.r+10+Math.sin(tm*6)*2;l.scale.set(r,r,r);l.position.set(t.x,hAt(t.x,t.y)+2,t.y)}else l.visible=false}
function updateQuestArrow(tm){const a=SY.arrow,b=SY.beacon,P=G.p;let tg=null;try{tg=questTarget()}catch(e){}if(!tg||!P.alive||G.mode!=='play'){a.visible=false;b.visible=false;return}
 const dx=tg.x-P.x,dy=tg.y-P.y,d=Math.hypot(dx,dy);if(d<90){a.visible=false;b.visible=true;b.position.set(tg.x,hAt(tg.x,tg.y)+450,tg.y);return}
 const A=Math.atan2(dy,dx);const r=Math.min(90,d*.5);a.visible=true;a.position.set(P.x+Math.cos(A)*r,hAt(P.x+Math.cos(A)*r,P.y+Math.sin(A)*r)+6+Math.sin(tm*5)*3,P.y+Math.sin(A)*r);a.rotation.y=Math.atan2(-Math.cos(A),-Math.sin(A))+Math.PI;a.rotation.y=-A+Math.PI/2*0+Math.PI/2*0;a.rotation.y=Math.atan2(dx,dy)-Math.PI;a.rotation.y=Math.atan2(dx,dy)+Math.PI*0;
 b.visible=d>260;b.position.set(tg.x,hAt(tg.x,tg.y)+450,tg.y);G.qArrow={d:Math.round(d/10),l:tg.l}}

/* ===== GFX 4 : rendu héroïque — armures, boucliers, armes, ennemis détaillés, lumière (Construit par Samuel) ===== */
const GX={};window.GX=GX;
(function(){
const PI=Math.PI,T2=PI*2;
/* ---------- fusion de géométries (peu de draw calls) ---------- */
function MB(){const L=[];const o={
 add(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){L.push({geo,mat,x,y,z,rx,ry,rz,sx,sy,sz});return o},
 build(parent,castShadow=true){const by=new Map(),out=[];
  for(const p of L){let g=p.geo.index?p.geo.toNonIndexed():p.geo.clone();
   const m=new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y,p.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx,p.ry,p.rz)),new THREE.Vector3(p.sx,p.sy,p.sz));g.applyMatrix4(m);
   if(!by.has(p.mat))by.set(p.mat,[]);by.get(p.mat).push(g)}
  for(const[mat,gs]of by){let n=0;gs.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let i=0;
   for(const g of gs){const c=g.attributes.position.count;pos.set(g.attributes.position.array,i*3);nor.set(g.attributes.normal.array,i*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,i*2);i+=c;g.dispose()}
   const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(pos,3));G2.setAttribute('normal',new THREE.BufferAttribute(nor,3));G2.setAttribute('uv',new THREE.BufferAttribute(uv,2));
   const me=new THREE.Mesh(G2,mat);me.castShadow=castShadow;if(parent)parent.add(me);out.push(me)}
  return out}};return o}
GX.MB=MB;
/* géométries partagées */
const GC={};const gg=(k,f)=>GC[k]||(GC[k]=f());
const SPH=(r=1,w=14,h=10)=>new THREE.SphereGeometry(r,w,h),BOXG=(w,h,d)=>new THREE.BoxGeometry(w,h,d),CYL=(a,b,h,s=10,o=false)=>new THREE.CylinderGeometry(a,b,h,s,1,o),CONE=(r,h,s=6)=>new THREE.ConeGeometry(r,h,s),TOR=(R,r,a=T2,s=14)=>new THREE.TorusGeometry(R,r,6,s,a);
GX.G={SPH,BOXG,CYL,CONE,TOR};
/* fusionne les meshes directs d'un os (même matériau) → 3× moins de draw calls */
GX.bakeKids=function(b,skip){const by=new Map(),rm=[];
 const list=[],gone=[];const walk=(n,M)=>{for(const c of n.children){if(c===skip||c.userData.nobake)continue;c.updateMatrix();if(c.isMesh)list.push([c,M.clone().multiply(c.matrix)]);else if(c.userData.flat){gone.push(c);walk(c,M.clone().multiply(c.matrix))}}};walk(b,new THREE.Matrix4());
 for(const[c,M]of list){let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();g.applyMatrix4(M);const m0=c.material,k=m0.uuid&&(m0.color?m0.color.getHex():0)+'|'+m0.roughness+'|'+m0.metalness+'|'+(m0.emissive?m0.emissive.getHex():0)+'|'+m0.emissiveIntensity+'|'+m0.side+'|'+(m0.map?m0.map.uuid:'')+'|'+m0.type;let e=by.get(k);if(!e){e={mat:m0,gs:[]};by.set(k,e)}e.gs.push(g);rm.push(c)}
 for(const c of rm)c.parent.remove(c);for(const c of gone)c.parent&&c.parent.remove(c);
 for(const{mat,gs}of by.values()){let n=0;gs.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let i=0;
  for(const g of gs){const c=g.attributes.position.count;pos.set(g.attributes.position.array,i*3);nor.set(g.attributes.normal.array,i*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,i*2);i+=c}
  const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(pos,3));G2.setAttribute('normal',new THREE.BufferAttribute(nor,3));G2.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const me=new THREE.Mesh(G2,mat);me.castShadow=true;b.add(me)}};
GX.bake=function(R){const P=R.userData.P;if(!P)return;const gs=[];R.traverse(o=>{if(o.isGroup||o===R)gs.push(o)});gs.forEach(g=>GX.bakeKids(g,P.cape));[P.head,...P.arms.map(a=>a.hand)].forEach(b=>b.children.forEach(c=>{if(c.isMesh)c.castShadow=false}))};

const steel=(c='#aab4c4')=>MT(c,{r:.3,m:.85}),gold=()=>MT('#d8b050',{r:.28,m:.9}),leather=(c='#5a3a1e')=>MT(c,{r:.7}),cloth=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,side:THREE.DoubleSide});
const _cl={};const clothM=c=>_cl[c]||(_cl[c]=cloth(c));
GX.steel=steel;GX.gold=gold;GX.leather=leather;GX.clothM=clothM;
/* bouclier héroïque (écu) */
function shieldGeo(w,h,d,bev){const s=new THREE.Shape();s.moveTo(-w,h*.8);s.quadraticCurveTo(0,h*1.05,w,h*.8);s.lineTo(w,h*.1);s.bezierCurveTo(w,-h*.5,w*.3,-h*.8,0,-h);s.bezierCurveTo(-w*.3,-h*.8,-w,-h*.5,-w,h*.1);s.closePath();
 return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:8})}
function makeShield(o){const g=new THREE.Group(),mb=MB();const face=steel(o.shieldCol||'#b8c0cc'),au=gold();
 mb.add(shieldGeo(7.2,10.5,.8,.5),face,0,0,0);mb.add(shieldGeo(7.9,11.3,.5,.4),au,0,0,-.6);
 mb.add(SPH(2.3,12,8),au,0,1.5,1.9,0,0,0,1,1,.55);
 for(let i=0;i<10;i++){const a=i/10*T2;mb.add(CONE(.55,i%2?3.2:4.6,4),au,Math.cos(a)*(i%2?3.6:4.2),1.5+Math.sin(a)*(i%2?3.6:4.2),1.7,0,0,a-PI/2,1,1,.5)}
 mb.add(TOR(5.4,.35,T2,18),au,0,1.5,1.5);
 mb.build(g);return g}
GX.makeShield=makeShield;
/* casques */
function helm(kind,col,trim){const mb=MB(),st=steel(col||'#9aa4b4'),au=gold(),dk=MT('#14141a',{r:.5});
 const prof=[[0,6.2],[2.6,5.9],[4.3,4.6],[5.1,2.4],[5.3,-.2],[5.1,-2.4],[4.8,-3.4]].map(p=>new THREE.Vector2(p[0],p[1]));
 if(kind==='open'){mb.add(new THREE.LatheGeometry(prof,18,.85,T2-1.7),st,0,.4,0);mb.add(BOXG(.9,5.2,.6),st,0,-.4,4.9);mb.add(TOR(5.1,.45,T2,18),au,0,3.6,0,PI/2,0,0,1,1,1);
  mb.add(CYL(.5,.5,3,6),au,0,6.2,0);mb.add(CONE(1.4,6,6),MT('#c03030',{r:.8}),0,9.5,-.5,.35,0,0)}
 else if(kind==='horned'||kind==='great'){mb.add(new THREE.LatheGeometry(prof,18),st,0,.4,0);mb.add(BOXG(8.6,1.1,1),dk,0,.8,4.9);mb.add(BOXG(1,4.6,1),dk,0,-1.4,4.9);
  mb.add(TOR(5.2,.55,T2,18),au,0,3.4,0,PI/2,0,0,1,1,1);
  if(kind==='horned')for(const s of[-1,1]){const hn=MT('#e8dcc0',{r:.5});mb.add(CONE(1.6,7,6),hn,s*5.4,4.2,0,0,0,-s*.9);mb.add(CONE(1.1,6,6),hn,s*9.4,7.9,0,0,0,-s*.35)}
  else mb.add(CONE(1.2,5,6),st,0,8.6,0)}
 else if(kind==='hood'){}
 const g=new THREE.Group();mb.build(g);return g}
GX.helm=helm;
/* armes */
function bladeGeo(len,w,th){const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(-w*.95,len*.82);s.lineTo(0,len);s.lineTo(w*.95,len*.82);s.lineTo(w,0);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:th*.35,bevelThickness:th*.35,bevelSegments:1}).translate(0,0,-th/2)}
const _mw=makeWeapon;
makeWeapon=function(t,col,glow){const g=new THREE.Group(),mb=MB(),mc=MT(col||'#c8ccd8',{r:.22,m:.9,e:glow||0x000000,ei:glow?.5:1}),wd=MT('#5a3a20',{r:.75}),au=gold(),lt=leather('#3a2a1c');
 if(t==='sword'){mb.add(CYL(1.2,1.4,8,8),lt,0,0,0);mb.add(SPH(1.9,10,8),au,0,-4.6,0);mb.add(BOXG(13,1.8,2.4),au,0,4.6,0);mb.add(SPH(1.5,8,6),au,-6.6,4.6,0);mb.add(SPH(1.5,8,6),au,6.6,4.6,0);
  mb.add(bladeGeo(34,2.9,1.1),mc,0,5.4,0);mb.add(BOXG(.5,20,1.3),MT('#8890a0',{r:.3,m:.9}),0,16,0);
  if(glow)mb.add(BOXG(.5,24,1.4),MT(glow,{e:glow,ei:2.2}),0,17,0);mb.build(g);g.userData.len=40;return g}
 if(t==='greatsword'){mb.add(CYL(1.4,1.6,12,8),lt,0,2,0);mb.add(SPH(2.2,10,8),au,0,-5,0);mb.add(BOXG(17,2.2,3),MT('#4a4a58',{r:.3,m:.9}),0,8.6,0);mb.add(bladeGeo(50,3.8,1.5),mc,0,9.6,0);mb.add(BOXG(.7,34,1.8),MT('#70788a',{r:.3,m:.9}),0,26,0);
  if(glow)mb.add(BOXG(.7,38,1.9),MT(glow,{e:glow,ei:2}),0,28,0);mb.build(g);g.userData.len=58;return g}
 if(t==='axe'){mb.add(CYL(1.6,1.8,48,8),wd,0,14,0);mb.add(SPH(2.6,10,8),au,0,39,0);mb.add(CYL(2.4,2.4,5,8),steel('#6a6a76'),0,33,0);
  const sh=new THREE.Shape();sh.moveTo(0,-9);sh.quadraticCurveTo(15,-12,15,0);sh.quadraticCurveTo(15,12,0,9);sh.lineTo(1.5,0);sh.closePath();
  const ag=new THREE.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:true,bevelSize:.7,bevelThickness:.5,bevelSegments:1}).translate(0,0,-.8);
  mb.add(ag,mc,2.2,33,0);mb.add(ag,mc,-2.2,33,0,0,PI,0);mb.add(CONE(1.3,8,5),mc,0,45,0);
  mb.add(TOR(2.2,.4,T2,8),au,0,8,0,PI/2,0,0);mb.build(g);g.userData.len=46;return g}
 if(t==='club'){mb.add(CYL(1.5,2.2,44,8),wd,0,12,0);mb.add(CYL(4.4,3,18,8),wd,0,36,0);  for(let i=0;i<14;i++){const a=i*2.4,y=29+i%5*3.4;mb.add(CONE(1.1,4.2,4),steel('#8a8a94'),Math.cos(a)*4,y,Math.sin(a)*4,Math.sin(a)*1.3,0,-Math.cos(a)*1.3)}
  mb.build(g);g.userData.len=48;return g}
 if(t==='dagger'){mb.add(CYL(1,1.1,6,6),lt,0,0,0);mb.add(BOXG(6,1.4,2),au,0,3.4,0);mb.add(bladeGeo(15,1.9,.8),mc,0,4,0);if(glow)mb.add(BOXG(.4,13,1),MT(glow,{e:glow,ei:2.6}),0,10,0);mb.build(g);g.userData.len=19;return g}
 if(t==='bomb'){mb.add(SPH(4,12,10),MT('#1a1a1e',{r:.4,m:.4}),0,3,0);mb.add(CYL(.5,.5,4,5),wd,0,7.5,0);mb.add(SPH(1.6,8,6),MT('#ffb030',{e:'#ff8010',ei:3}),0,10,0);mb.build(g);g.userData.len=8;return g}
 if(t==='crossbow'){mb.add(BOXG(2.4,3,22),wd,0,0,4);mb.add(TOR(11,.9,PI,10),wd,0,0,9,0,PI/2,0,1,.55,1);mb.add(BOXG(.3,.3,22),MT('#eee'),0,0,9);mb.build(g);g.userData.len=20;return g}
 return _mw(t,col,glow)};
})();
/* ===== GFX 4b : humains détaillés (armures, bouclier, robes, carquois, fourrure) + héros + ennemis ===== */
(function(){
const PI=Math.PI,T2=PI*2,{MB,G:GE,steel,gold,leather,clothM}=GX,{SPH,BOXG,CYL,CONE,TOR}=GE;
/* habillage d'un humanoïde déjà construit */
function dress(R,o){const P=R.userData.P;if(!P)return;const torso=P.torso,A=P.arms,L=P.legs,head=P.head;
 const stc=o.armorCol||'#9aa4b4',st=steel(stc),au=gold(),dk=steel('#5a6070');
 /* ---- armure lourde ---- */
 if(o.armor){const mb=MB(),tab=o.tabard||o.cape||'#2a4a98';
  mb.add(SPH(8.2,16,12),st,0,10.5,.5,0,0,0,1.02,1.02,.74);
  mb.add(CYL(7.9,7.3,5,16,true),st,0,-1.6,0,0,0,0,1,1,.74);
  for(const s of[-1,1]){mb.add(BOXG(3.2,6,.9),st,s*5.2,-4.4,2.2,0,0,s*.14);mb.add(BOXG(3.2,6,.9),st,s*5.2,-4.4,-2.2,0,0,s*.14)}
  mb.add(CYL(3.3,3.6,3.2,10),st,0,19.6,0);
  mb.build(torso);
  const cf=new THREE.Mesh(BOXG(9.6,19,.7),clothM(tab));cf.position.set(0,1.6,5.4);cf.castShadow=true;torso.add(cf);
  const cb=new THREE.Mesh(BOXG(9.6,21,.7),clothM(tab));cb.position.set(0,.6,-5.2);torso.add(cb);
  const mb2=MB();mb2.add(CYL(2.7,2.7,.4,16),au,0,9.2,5.9,PI/2,0,0);
  for(let i=0;i<8;i++){const a=i/8*T2;mb2.add(CONE(.6,2.6,4),au,Math.cos(a)*3.9,9.2+Math.sin(a)*3.9,5.9,0,0,a-PI/2,1,1,.4)}
  mb2.add(BOXG(9.9,.9,.8),au,0,-6,5.4);mb2.add(BOXG(9.9,.9,.8),au,0,-5.6,-5.2);mb2.add(TOR(3.4,.35,T2,12),au,0,9.2,5.7);
  mb2.build(torso);
  /* épaulières à lames */
  for(const s of[-1,1]){const pm=MB();
   pm.add(SPH(4.7,14,10),st,0,0,0,0,0,0,1.05,.75,1.0);pm.add(SPH(4.3,12,8),st,0,-2.1,0,0,0,0,1.12,.5,1.05);pm.add(SPH(3.9,12,8),st,0,-3.6,0,0,0,0,1.12,.42,1.05);
   pm.add(TOR(3.7,.42,T2,14),au,0,1.9,0,PI/2,0,0,1.15,1.15,1);
   const pg=new THREE.Group();pg.position.set(s*9.2,17.6,0);pg.rotation.z=s*.3;pg.userData.flat=1;torso.add(pg);pm.build(pg)}
  /* brassards, coudières, gantelets */
  for(const a of A){const m1=MB();m1.add(CYL(3.1,2.8,6.5,10),st,0,-5.2,0);m1.build(a.sh);
   const m2=MB();m2.add(SPH(2.9,10,8),st,0,0,0);m2.add(CYL(2.9,2.5,7,10),st,0,-4.8,0);m2.add(TOR(2.9,.45,T2,10),au,0,-1.8,0,PI/2,0,0);m2.add(CYL(3,3,1.2,10),au,0,-8.4,0);m2.build(a.el);
   const m3=MB();m3.add(SPH(2.8,10,8),st,0,-.4,0,0,0,0,1,1.05,1.1);m3.build(a.hand)}
  /* jambières, genouillères, bottes plates */
  for(const l of L){const m1=MB();m1.add(SPH(3.8,10,8),st,0,-12.4,.6,0,0,0,1,1,.95);m1.add(BOXG(6.4,7,1),st,0,-4.4,2.7);m1.build(l.th);
   const m2=MB();m2.add(CYL(3.3,3,10.5,10),st,0,-5.2,0);m2.add(CYL(3.5,3.5,1.1,10),au,0,-1.6,0);m2.add(SPH(3.4,10,8),st,0,-12.6,1.5,0,0,0,1,.8,1.35);m2.build(l.sh)}
  if(o.helm){const hg=GX.helm(o.helm,stc);hg.userData.flat=1;head.add(hg)}
 }
 /* ---- fourrure (nain/barbare/orc) ---- */
 if(o.fur){const mb=MB(),fc=MT(o.furCol||'#6a4a2a',{r:.95});
  for(let i=0;i<12;i++){const a=i/12*T2;mb.add(SPH(2.7,8,6),fc,Math.cos(a)*6.4,19.6+Math.sin(i*3)*.5,Math.sin(a)*4.6,0,0,0,1,.75,1)}
  mb.build(torso);for(const s of[-1,1]){const m=MB();for(let i=0;i<5;i++)m.add(SPH(2.8,8,6),fc,(i-2)*1.7,Math.sin(i*2)*.7,(i%2)*1.6-.8,0,0,0,1,.7,1);const g=new THREE.Group();g.position.set(s*10,19.5,0);g.userData.flat=1;torso.add(g);m.build(g)}}
 /* ---- robe de mage ---- */
 if(o.robe){const rc=o.robeCol||o.outfit||'#4a3aa0',tr=gold(),mb=MB();
  const prof=[[7.4,0],[8.6,-6],[9.6,-13],[10.6,-21],[10.8,-26.5]].map(p=>new THREE.Vector2(p[0],p[1]));
  const lg=new THREE.LatheGeometry(prof,20);const rm=new THREE.Mesh(lg,clothM(rc));rm.castShadow=true;rm.scale.z=.8;P.hip.add(rm);
  mb.add(TOR(10.7,.55,T2,20),tr,0,-26.2,0,PI/2,0,0,1,.8,1);mb.add(TOR(7.8,.6,T2,18),tr,0,-.4,0,PI/2,0,0,1,.8,1);
  for(let i=0;i<14;i++){const a=i/14*T2;mb.add(SPH(.55,5,4),MT('#ffe9a0',{e:'#ffd060',ei:1.2}),Math.sin(a)*(9.5+i%3*.3)*1,-12-i%4*3.4,Math.cos(a)*(9.2+i%3*.3)*.8+0)}
  mb.build(P.hip);
  for(const a of A){const sl=new THREE.Mesh(new THREE.ConeGeometry(4.6,10,10,1,true),clothM(rc));sl.position.set(0,-4.2,0);sl.rotation.x=PI;sl.castShadow=true;a.el.add(sl)}
  /* sacoche, potions, parchemin à la ceinture */
  const pb=MB();pb.add(BOXG(4.6,4.4,2.4),leather('#6a4426'),5.8,-.6,3.6);
  pb.add(SPH(1.3,8,6),MT('#c050e0',{r:.2,e:'#a030d0',ei:.6}),-5,-1.4,4.8);pb.add(SPH(1.2,8,6),MT('#40d890',{r:.2,e:'#20b070',ei:.6}),-2.8,-1.6,5.1);pb.add(SPH(1.1,8,6),MT('#e04040',{r:.2,e:'#c02020',ei:.6}),-7,-1.2,4.2);
  pb.add(CYL(.9,.9,7,8),MT('#e8dcc0',{r:.8}),-1,-1,-5.4,0,0,PI/2);pb.build(torso)}
 /* ---- carquois ---- */
 if(o.quiver){const mb=MB();mb.add(CYL(2.4,2.1,15,9),leather('#5a3a1e'),0,0,0,0,0,0);mb.add(TOR(2.4,.4,T2,9),au,0,6.5,0,PI/2,0,0);
  for(let i=0;i<6;i++){const a=i/6*T2;mb.add(CYL(.25,.25,6,4),MT('#c8b890'),Math.cos(a)*1.1,9.4,Math.sin(a)*1.1);mb.add(CONE(.8,2.2,3),MT('#e8e8f0'),Math.cos(a)*1.1,12.5,Math.sin(a)*1.1)}
  const g=new THREE.Group();g.position.set(-3.4,12,-6.6);g.rotation.z=.35;g.userData.flat=1;torso.add(g);mb.build(g)}
 /* ---- bouclier ---- */
 if(o.shield){const sh=GX.makeShield(o);sh.position.set(-2.8,-6.4,2.6);sh.rotation.set(.1,.55,.15);sh.scale.setScalar(.95);A[0].el.add(sh);sh.userData.flat=1;P.shield=sh}
 /* ---- masque / bandeau / cache-œil ---- */
 if(o.mask){const m=new THREE.Mesh(new THREE.CylinderGeometry(4.7,4.7,3.2,14,1,true,PI*.5-.9,1.8*.0+T2),clothM(o.mask));m.position.set(0,-2.5,0);m.rotation.y=0;head.add(m)}
 if(o.patch){const m=MB();m.add(SPH(1.4,8,6),MT('#101010',{r:.5}),-1.9,.7,4.2,0,0,0,1,1,.35);m.add(BOXG(10,.5,.4),MT('#101010',{r:.5}),0,2.2,3.6,0,0,.2);m.build(head)}
 if(o.scar){const m=MB();m.add(BOXG(.35,4,.3),MT('#a06060',{r:.6}),2,.4,4.35,0,0,.35);m.build(head)}
 if(o.tusks){const m=MB(),iv=MT('#efe6cc',{r:.4});for(const s of[-1,1]){m.add(CONE(.8,3.8,5),iv,s*1.9,-2.4,4.2,-.25,0,s*.15)}m.build(head)}
 if(o.ears){const m=MB(),sk=MT(o.skin||'#7fa044',{r:.7});for(const s of[-1,1])m.add(CONE(1.7,8,5),sk,s*5.7,1.2,0,0,0,-s*1.35);m.build(head)}
 if(o.pointEars){const m=MB(),sk=MT(o.skin||'#f0c8a0',{r:.55});for(const s of[-1,1])m.add(CONE(.95,4.6,5),sk,s*4.7,.8,-.2,0,0,-s*1.25);m.build(head)}
 if(o.circlet){const m=MB();m.add(TOR(4.6,.35,T2,18),gold(),0,2.4,0,PI/2,0,0);m.add(SPH(.8,8,6),MT('#60b0ff',{e:'#3080ff',ei:1}),0,2.4,4.7);m.build(head)}
 if(o.cowl){const m=new THREE.Mesh(new THREE.ConeGeometry(5.2,11,12,1,true),clothM(o.cowl));m.position.set(0,2.5,-1.5);m.rotation.x=-.5;head.add(m)}
 if(o.pauldronL&&0){}
 /* bijou de cape */
 if(P.cape){const m=MB();m.add(SPH(.9,8,6),au,-3.6,18.4,3.7);m.add(SPH(.9,8,6),au,3.6,18.4,3.7);m.build(torso)}
}
GX.dress=dress;

/* ---- visage + cheveux réalistes ---- */
function faceHair(R,o){const P=R.userData.P,head=P.head;if(!head)return;
 for(let i=1;i<=4;i++){const c=head.children[i];if(c)c.scale.multiplyScalar(.8)}
 const skin=MT(o.skin||'#f0c8a0',{r:.55}),skd=MT(new THREE.Color(o.skin||'#f0c8a0').multiplyScalar(.82).getStyle(),{r:.6}),hm=MT(o.hair||'#4a2f1c',{r:.5,e:o.hairGlow||0x000000,ei:o.hairGlow?1.2:1}),dk=MT('#2a1a14',{r:.6});
 const f=MB();
 f.add(SPH(.95,8,6),skd,0,-1,4.75,0,0,0,1,1.4,.9);
 f.add(BOXG(2.3,.28,.4),MT('#9a5a50',{r:.5}),0,-3,4.2);
 for(const s of[-1,1]){f.add(SPH(1,8,6),skin,s*4.55,-.2,0,0,0,0,.5,1.15,.85);f.add(BOXG(2.5,.55,.5),hm,s*1.95,2.55,4.2,0,0,s*.14);f.add(BOXG(2.1,.32,.45),dk,s*1.95,1.55,4.1)}
 f.build(head,false);
 const hs=o.hairStyle||'short';if(hs==='bald')return;const mb=MB();
 mb.add(SPH(4.95,18,12),hm,0,1,-.35,0,0,0,1,.93,1.04);
 if(hs==='long'||hs==='longf'){mb.add(SPH(4.4,12,10),hm,0,-4.4,-3,0,0,0,1,2.1,.8);mb.add(CONE(3.7,10,8),hm,0,-13,-3.4,PI,0,0);
  for(const s of[-1,1]){mb.add(CYL(1.4,.5,10,6),hm,s*4.6,-3.6,1.2,.1,0,s*.06)}mb.add(SPH(4.4,12,8),hm,0,3.7,2.1,.5,0,0,1,.42,.6);
  mb.add(SPH(3.2,10,8),hm,-2.6,3.4,2.6,.5,0,-.5,1,.45,.7)}
 else{mb.add(SPH(3.9,12,8),hm,0,4.2,-.9,0,0,0,1.1,.7,1.3);mb.add(SPH(4.4,12,8),hm,0,3.5,2.2,.55,0,0,1,.4,.62);mb.add(SPH(4.5,10,8),hm,0,-.6,-3.1,0,0,0,1,1.05,.7);
  for(const s of[-1,1])mb.add(BOXG(1,3.6,1.5),hm,s*4.6,-.4,1.2);
  if(hs==='spiky')for(let i=0;i<7;i++){const a=i/7*T2;mb.add(CONE(1.3,6.5,5),hm,Math.cos(a)*2.9,4.8,-.6+Math.sin(a)*2.6,-1.25,0,0)}}
 if(o.beard){mb.add(SPH(3.7,12,8),hm,0,-3.5,2.1,0,0,0,1,.95,.85);for(const s of[-1,1])mb.add(SPH(1.4,8,6),hm,s*1.3,-1.6,4.1,0,0,0,1.4,.5,.6);
  if(o.longBeard)mb.add(CONE(3.2,11,8),hm,0,-9,2.4,PI+.15,0,0)}
 mb.build(head)}
GX.faceHair=faceHair;
const _ph=poseHuman;poseHuman=function(R,st){_ph(R,st);const P=R.userData.P;if(P&&P.lift)P.hip.position.y+=P.lift};
function proportions(R){const P=R.userData.P;P.torso.scale.set(.9,1,.9);for(const l of P.legs){l.th.scale.y=1.16;}P.lift=4.2;R.userData.h*=1.08}
const _mh2=makeHuman;
makeHuman=function(o){const R=_mh2(Object.assign({},o,{hairStyle:'bald'}));try{faceHair(R,o);dress(R,o);proportions(R);GX.bake(R);if(o.wide)R.scale.x*=o.wide;if(o.headS)R.userData.P.head.scale.multiplyScalar(o.headS)}catch(e){console.warn('dress',e)}return R};
/* ---- options héros ---- */
const _ho=heroOpts;
heroOpts=function(sv){const o=_ho(sv),a=sv.arch||'guerrier',c=CLASSES[sv.cls]||{};
 if(a==='guerrier'){o.armor=1;o.tabard=c.col2||'#2a4a98';o.shield=1;o.shieldCol=o.armorCol;o.armorCol=o.armorCol||'#aab4c4';o.cape=c.col2||o.cape;o.circlet=0;o.beard=o.beard}
 else if(a==='lancier'){o.armor=1;o.tabard=c.col2||'#8a2a2a';o.helm='open';o.cape=c.col2||o.cape}
 else if(a==='archer'){o.armor=0;o.quiver=1;o.cape='#2f6a3a';o.hood=null;o.cowl='#2f6a3a';o.pointEars=0;o.fur=0;o.sleeve=1}
 else if(a==='mage'){o.armor=0;o.robe=1;o.robeCol=o.outfit;o.circlet=1;o.cape=null}
 else if(a==='assassin'){o.mask='#1c1c26';o.cowl='#22222e'}
 return o};
})();
/* ===== GFX 4c : lumière héroïque — environnement (reflets métal), soleil chaud, ciel ===== */
(function(){
/* mini-scène de ciel peinte → PMREM : donne de vrais reflets aux armures et aux écailles */
GX.makeEnv=function(r){try{const sc=new THREE.Scene();
 const g=new THREE.SphereGeometry(50,24,16),m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 sky=mix(vec3(.78,.86,.95),vec3(.32,.55,.9),smoothstep(0.,.9,h));vec3 gr=mix(vec3(.42,.38,.28),vec3(.22,.3,.16),smoothstep(0.,-.8,h));vec3 c=h>0.?sky:gr;float s=max(dot(d,normalize(vec3(.5,.7,.35))),0.);c+=vec3(1.,.9,.7)*(pow(s,40.)*5.+pow(s,6.)*.5);gl_FragColor=vec4(c,1.);}'});
 sc.add(new THREE.Mesh(g,m));const pm=new THREE.PMREMGenerator(r);const rt=pm.fromScene(sc,0,.1,200);pm.dispose();return rt.texture}catch(e){console.warn('env',e);return null}};
const _ig=initGfx;
initGfx=function(){_ig();try{const t=GX.makeEnv(R3.r);if(t){R3.scene.environment=t;R3.scene.environmentIntensity=.55;R3.hemi.intensity=.55;R3.r.toneMappingExposure=1.18;R3.sun.color.set(0xffe6bc);R3.sun.intensity=2.6}}catch(e){console.warn(e)}};
})();
/* ===== GFX 4d : ennemis humanoïdes détaillés (orcs, gobelins, mercenaires, assassins, sorciers, seigneur de guerre) + loup ===== */
(function(){
Object.assign(EN,{
 orc:{n:'Orc pillard',hp:300,atk:30,spd:84,xp:70,g:[26,44],el:'none',r:24,pat:'slam',col:'#5a7a30',dr:[['pain',.3],['hp1',.2],['sw1',.03],['ar2',.02]]},
 goblin:{n:'Gobelin artificier',hp:62,atk:15,spd:128,xp:20,g:[8,16],el:'fire',r:12,pat:'shoot',col:'#7fa044',dr:[['pain',.3],['hp1',.1]]},
 hexer:{n:'Sorcier maudit',hp:140,atk:30,spd:80,xp:70,g:[30,50],el:'dark',r:17,pat:'shoot',col:'#3a2a58',dr:[['essence',.4],['cristal',.15]]}});
const H={
 mercenary:{skin:'#c89870',hair:'#2a1a10',hairStyle:'short',beard:1,outfit:'#6a4a30',accent:'#3a3a3a',armor:1,armorCol:'#6a6670',tabard:'#6a2a20',fur:1,patch:1,scar:1,weapon:'axe',wcol:'#b0b4c0',eye:'#c04030',belt:'#2a1a10',sc:16},
 bandit:{skin:'#d8b090',hair:'#2a1a10',hairStyle:'short',outfit:'#8a4a2a',accent:'#2a2a2a',hood:'#4a2a1a',cowl:'#4a2a1a',mask:'#3a2a1a',weapon:'bow',wcol:'#9a6a3a',eye:'#c04030',sc:16,scar:1,quiver:1},
 mbandit:{skin:'#c8a888',hair:'#2a1a10',hairStyle:'short',outfit:'#5a6a2a',accent:'#2a2a2a',hood:'#3a4a1a',cowl:'#3a4a1a',mask:'#2a3a14',weapon:'bow',wcol:'#7a6a3a',eye:'#c0a030',sc:16,quiver:1},
 assassin:{skin:'#c8a080',hair:'#101014',hairStyle:'short',outfit:'#2a2030',accent:'#40e870',hood:'#1e1626',cowl:'#1e1626',mask:'#14101a',weapon:'claw',wcol:'#a0b0b8',glow:0x40ff80,eye:'#40ff80',eyeGlow:0x30ff70,cape:'#1a1222',sc:16},
 pyromancer:{skin:'#d8a880',hair:'#601810',hairStyle:'long',outfit:'#9a2e12',robe:1,robeCol:'#8a2410',accent:'#ffb040',cowl:'#6a1a0a',weapon:'staff',wcol:'#6a3a1a',glow:0xff7a20,eye:'#ffb040',eyeGlow:0xff8020,sc:16},
 hexer:{skin:'#8a9a8a',hair:'#d0d0d0',hairStyle:'bald',outfit:'#2a1a48',robe:1,robeCol:'#2a1844',accent:'#a050e0',cowl:'#201236',weapon:'staff',wcol:'#4a3a2a',glow:0x40ff80,eye:'#60ff90',eyeGlow:0x30ff60,pointEars:0,cape:null,sc:16},
 warlord:{skin:'#a08068',hair:'#201008',hairStyle:'bald',beard:1,outfit:'#3a2a44',accent:'#b03030',armor:1,armorCol:'#6e6e7c',tabard:'#6a1a1a',cape:'#7a1a1a',helm:'horned',fur:1,furCol:'#2a2020',weapon:'greatsword',wcol:'#a0a6b4',eye:'#ff6040',belt:'#222',sc:19},
 orc:{skin:'#6a8a3a',hair:'#1a1a10',hairStyle:'bald',outfit:'#5a4430',accent:'#3a2a1a',armor:1,armorCol:'#6a6a70',tabard:'#4a3220',fur:1,furCol:'#4a3a2a',tusks:1,weapon:'club',eye:'#ffc030',eyeGlow:0xffa010,belt:'#2a1a10',sc:18,wide:1.26,headS:1.12,scar:1},
 goblin:{skin:'#7fa044',hair:'#1a1a10',hairStyle:'bald',outfit:'#5a4a30',accent:'#3a2a1a',ears:1,hood:'#4a3a28',weapon:'bomb',wcol:'#222',eye:'#ffe040',eyeGlow:0xffd020,belt:'#2a1a10',sc:17,headS:1.3}};
const _me=makeEnemyModel;
makeEnemyModel=function(type){const d=EN[type];
 if(H[type]){const o=Object.assign({},H[type]),r=d.r,R=new THREE.Group(),A={};R.userData.A=A;o.scale=r/o.sc;delete o.sc;if(type==='warlord'||type==='orc')o.scale*=1.02;
  const h=makeHuman(o);R.add(h);A.human=h;if(type==='goblin'){h.userData.P.legs.forEach(l=>l.th.scale.y=.85)}
  if(type==='warlord'||type==='orc'||type==='mercenary'){const hd=h.userData.P.head;hd.scale.multiplyScalar(type==='orc'?1:1)}
  R.traverse(m=>{if(m.isMesh)m.castShadow=true});return R}
 const R=_me(type);
 if(type==='knight'){try{const h=R.userData.A.human,P=h.userData.P;const g=GX.helm('great','#4a4a62');g.scale.setScalar(1.03);P.head.add(g)}catch(e){}}
 if(type==='wolf'||type==='alpha'){try{wolfFx(R,type==='alpha')}catch(e){console.warn(e)}}
 return R};
function wolfFx(R,al){const A=R.userData.A,s=EN[al?'alpha':'wolf'].r/17,hd=A.head,{MB}=GX,G2=GX.G;
 /* collier clouté + fourrure hérissée + crocs */
 const mb=MB(),st=GX.steel('#6a6a74'),fur=MT(al?'#2a1a3a':'#3a3446',{r:.95});
 mb.add(G2.TOR(5.6*s,.9*s,Math.PI*2,12),GX.leather('#2a1a10'),0,-1.5*s,-3*s,Math.PI/2,0,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;mb.add(G2.CONE(.7*s,2.6*s,4),st,Math.cos(a)*5.9*s,-1.5*s+Math.sin(a)*0,-3*s+Math.sin(a)*5.9*s,0,0,0)}
 mb.build(hd);
 const mb2=MB();for(let i=0;i<11;i++)mb2.add(G2.CONE(2.6*s,7*s,4),fur,(i%2?1:-1)*1.4*s,24*s,(14-i*3.4)*s,-.35,0,(i%2?-.25:.25));mb2.add(G2.CONE(.7*s,3*s,4),MT('#f4f0e0',{r:.4}),-2*s,-3.4*s,9*s,PI,0,0);mb2.add(G2.CONE(.7*s,3*s,4),MT('#f4f0e0',{r:.4}),2*s,-3.4*s,9*s,PI,0,0);
 mb2.build(R);hd.add(...(()=>{const m=MB();m.add(G2.CONE(.7*s,3*s,4),MT('#f4f0e0',{r:.4}),-2*s,-3.4*s,9*s,PI,0,0).add(G2.CONE(.7*s,3*s,4),MT('#f4f0e0',{r:.4}),2*s,-3.4*s,9*s,PI,0,0);const g=new THREE.Group();m.build(g);return g.children})())}
const PI=Math.PI;
/* nouveaux ennemis dans le monde ouvert */
function addSpawns(){try{const add=(k,t,w)=>{const z=ZONES[k];if(z&&z.spawn&&!z.spawn.some(q=>q[0]===t))z.spawn.push([t,w])};
 add('clairiere','goblin',5);add('marais','goblin',4);add('marais','hexer',3);add('ruines','orc',8);add('ruines','hexer',4);
 for(const k of Object.keys(ZONES)){if(k==='collines'||k==='givre'){add(k,'orc',6);add(k,'goblin',5);add(k,'mercenary',3);add(k,'hexer',3)}}}catch(e){console.warn(e)}}
addSpawns();
})();
/* ===== GFX 4e : dragon héroïque — écailles texturées, ventre à bandes, cornes courbes, ailes membraneuses à doigts, queue articulée ===== */
(function(){
const NP=[-.32,-.18,-.06,.1,.2];const PI=Math.PI,T2=PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* textures procédurales (écailles) */
let _tx=null;
function scaleTex(){if(_tx)return _tx;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#b9b9b9';x.fillRect(0,0,256,256);
 const rows=8,cols=8,w=256/cols,h=256/rows;
 for(let r=-1;r<rows+1;r++)for(let q=-1;q<cols+1;q++){const cx=q*w+(r%2?w/2:0),cy=r*h*.9+h/2;const g=x.createRadialGradient(cx,cy-h*.1,1,cx,cy,w*.62);g.addColorStop(0,'#ececec');g.addColorStop(.7,'#bcbcbc');g.addColorStop(1,'#6a6a6a');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,w*.54,h*.62,0,0,T2);x.fill();x.strokeStyle='rgba(30,30,30,.55)';x.lineWidth=1.4;x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.repeat.set(3,2);return _tx=t}
let _bx=null;
function bellyTex(){if(_bx)return _bx;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#d8d0b8';x.fillRect(0,0,64,128);for(let i=0;i<16;i++){const y=i*8;const g=x.createLinearGradient(0,y,0,y+8);g.addColorStop(0,'#f4ecd0');g.addColorStop(.8,'#c0b490');g.addColorStop(1,'#6a6048');x.fillStyle=g;x.fillRect(0,y,64,7)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1,1);return _bx=t}
/* géométrie d'un tronc de cône entre deux points */
function between(a,b,r0,r1,seg=8){const d=b.clone().sub(a),len=d.length();const g=new THREE.CylinderGeometry(r1,r0,len,seg,1);g.rotateX(PI/2);const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.clone().normalize());g.applyQuaternion(q);g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
function tubeChain(mb,mat,pts,r0,r1,seg=7){const n=pts.length-1;for(let i=0;i<n;i++){const ra=r0+(r1-r0)*i/n,rb=r0+(r1-r0)*(i+1)/n;mb.add(between(pts[i],pts[i+1],ra,rb,seg),mat);if(i<n-1)mb.add(new THREE.SphereGeometry(rb,seg,6),mat,pts[i+1].x,pts[i+1].y,pts[i+1].z)}}
function curve(pts,n){const c=new THREE.CatmullRomCurve3(pts);return c.getPoints(n)}
GX.dragon=function(colStr,o={}){o=o||{};const col=new THREE.Color(colStr||'#4aa860'),young=!!o.young,{MB}=GX,G2=GX.G;
 const tx=scaleTex();
 const skin=new THREE.MeshStandardMaterial({color:col,map:tx,bumpMap:tx,bumpScale:1.8,roughness:.5,metalness:.1});
 const dk=new THREE.MeshStandardMaterial({color:col.clone().multiplyScalar(.62),map:tx,bumpMap:tx,bumpScale:1.4,roughness:.55,metalness:.08});
 const bel=new THREE.MeshStandardMaterial({color:col.clone().lerp(new THREE.Color('#f2e2b4'),.78),map:bellyTex(),roughness:.7});
 const memC=col.clone().lerp(new THREE.Color('#a8663a'),.6).multiplyScalar(.9);
 const mem=new THREE.MeshStandardMaterial({color:memC,side:THREE.DoubleSide,roughness:.72,emissive:memC.clone().multiplyScalar(.18),metalness:0});
 const horn=MT('#eadfc0',{r:.42}),claw=MT('#d8cca8',{r:.4}),eyeM=new THREE.MeshStandardMaterial({color:'#ffb52e',emissive:o.glow||'#ff9a10',emissiveIntensity:1.7,roughness:.2}),mouth=MT('#6a1a1a',{r:.6}),dark=MT('#12100e',{r:.5});
 const R=new THREE.Group();R.userData.gx=1;
 /* ----- tronc ----- */
 const prof=[[0,6],[6,11],[16,14.5],[30,15.5],[44,13.5],[56,10.5],[62,8.4]].map(p=>new THREE.Vector2(p[1],p[0]));
 const mk=(mat,ph0,ph1,sc)=>{const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p.x*sc*1.14,p.y)),26,ph0,ph1);g.scale(1,1,.92);g.rotateX(PI/2);g.translate(0,0,-28);return new THREE.Mesh(g,mat)};
 const torso=mk(skin,0,T2,1);torso.position.y=34;torso.castShadow=true;R.add(torso);
 const belly=mk(bel,-1.05,2.1,1.012);belly.position.y=34;belly.position.y-=.0;belly.castShadow=true;R.add(belly);
 /* ----- épines dorsales ----- */
 const sp=MB();for(let i=0;i<13;i++){const z=-24+i*4.7,yy=34+13.8*Math.sin(Math.min(1,(i+1)/13*PI*.95+.2))+1,h=(young?4.6:6)+Math.sin(i/12*PI)*3.2;sp.add(G2.CONE(1.8,h,5),horn,0,yy+h*.35,z,-.2,0,0)}sp.build(R);
 /* ----- cou ----- */
 const neck=new THREE.Group();neck.position.set(0,41,30);R.add(neck);const segs=[];let par=neck;const NL=10.5,pitch=NP;
 for(let i=0;i<5;i++){const s=new THREE.Group();if(i)s.position.z=NL;s.rotation.x=pitch[i];par.add(s);const r0=11.5-i*1.0,r1=r0-1.0,m=MB();
  m.add(between(V(0,0,0),V(0,0,NL),r0,r1,12),skin);m.add(new THREE.SphereGeometry(r1,12,8),skin,0,0,NL);
  m.add(between(V(0,-r0*.7,1),V(0,-r1*.8,NL-1),r0*.32,r1*.3,8),bel,0,-r0*.25,0).add(G2.CONE(1.4,5,5),horn,0,r1+1.3,NL*.5,-.15,0,0);m.build(s);segs.push(s);par=s}
 /* ----- tête ----- */
 const head=new THREE.Group();head.position.z=NL;par.add(head);const hs=young?1.5:1.28;head.scale.setScalar(hs);
 const hm=MB();hm.add(new THREE.SphereGeometry(8.6,16,12),skin,0,0,3,0,0,0,1,.86,1.22);
 hm.add(new THREE.SphereGeometry(5.6,14,10),skin,0,-1.1,13,0,0,0,.86,.64,1.65);hm.add(new THREE.SphereGeometry(3.1,10,8),skin,0,.8,21.4,0,0,0,1.1,.8,1);
 for(const s of[-1,1]){hm.add(new THREE.SphereGeometry(.7,6,5),dark,s*1.9,1.2,24.4,0,0,0,1,.7,.7);
  hm.add(new THREE.SphereGeometry(3.3,10,8),dk,s*5.2,3.7,7.8,0,0,s*.2,1.5,.6,1.1);hm.add(new THREE.SphereGeometry(1.75,10,8),eyeM,s*6.2,2.3,8.3,0,0,0,.8,1,1);hm.add(new THREE.SphereGeometry(.7,6,5),dark,s*6.5,2.3,9.6,0,0,0,.4,1.5,.5);
  hm.add(G2.CONE(1.4,6,5),horn,s*8,-.5,3.2,PI/2+.2,0,-s*.2);hm.add(G2.CONE(1.2,5,5),horn,s*7.6,-2.6,.4,PI/2+.15,0,-s*.2);
  const hp=curve([V(s*3.6,5.8,0),V(s*6.2,9.6,-5),V(s*8.2,11.6,-12),V(s*9.4,10.4,-18.5)],10);tubeChain(hm,horn,hp,2.3,.35,7);
  const hp2=curve([V(s*7.2,3,2),V(s*10,3.6,-3),V(s*12,2.6,-8)],5);tubeChain(hm,horn,hp2,1.3,.3,6)}
 for(let i=0;i<5;i++)hm.add(G2.CONE(1.3-i*.12,5-i*.3,5),horn,0,6.3-i*.3,-1-i*3.1,-1.2+i*.05,0,0);
 hm.build(head);
 const jaw=new THREE.Group();jaw.position.set(0,-3.4,6);head.add(jaw);const jm=MB();jm.add(new THREE.SphereGeometry(5,12,8),dk,0,-.9,7,0,0,0,.85,.36,1.7);jm.add(new THREE.SphereGeometry(4.5,10,8),mouth,0,.35,7,0,0,0,.72,.18,1.5);
 for(let i=0;i<5;i++)for(const s of[-1,1])jm.add(G2.CONE(.5,2,4),claw,s*(3-i*.12),1.4,3.6+i*2.5,0,0,0);jm.build(jaw);
 const tm=MB();for(let i=0;i<6;i++)for(const s of[-1,1])tm.add(G2.CONE(.55,2.6-i*.1,4),claw,s*(3.1-i*.18),-2.5,9+i*2.5,PI,0,0);tm.add(new THREE.SphereGeometry(4.6,10,8),mouth,0,-2.8,12,0,0,0,.7,.2,1.5);tm.build(head);
 /* ----- queue ----- */
 const tail=new THREE.Group();tail.position.set(0,34,-27);R.add(tail);const tl=[];let tp=tail;
 for(let i=0;i<9;i++){const s=new THREE.Group();if(i)s.position.z=-8.6;tp.add(s);const r0=7.4*(1-i/10.5)+1.2,r1=7.4*(1-(i+1)/10.5)+1.2,m=MB();m.add(between(V(0,0,0),V(0,0,-8.6),r0,r1,10),i%2?skin:skin);m.add(new THREE.SphereGeometry(r1,10,7),skin,0,0,-8.6);
  m.add(G2.CONE(1.4*(1-i/12),(young?3.6:5)*(1-i/14)+1.2,5),horn,0,r0+.5,-4.3,.15,0,0);if(i===8){m.add(G2.CONE(2.6,10,5),horn,0,0,-12,-PI/2,0,0);for(const t of[-1,1])m.add(G2.CONE(1.5,6,4),horn,t*2.4,.4,-7,-PI/2+.4,0,t*.5)}
  if(i<5)m.add(G2.CONE(1.1,3,4),horn,0,-r0*.8,-4,PI,0,0);m.build(s);tl.push(s);tp=s}
 /* ----- jambes ----- */
 const legs=[];for(const[x,z,big]of[[-11,14,0],[11,14,0],[-11.5,-16,1],[11.5,-16,1]]){const l=new THREE.Group();l.position.set(x,31,z);R.add(l);const m=MB(),k=big?1.18:1;
  m.add(new THREE.SphereGeometry(7.4*k,12,9),skin,Math.sign(x)*1.2,-3,0,0,0,0,.9,1.5,1.15);
  tubeChain(m,skin,[V(Math.sign(x)*1.4,-12*k,1),V(Math.sign(x)*1.6,-19*k,big?-3.5:3),V(Math.sign(x)*1.6,-28.5,big?-1:1.5)],4.2*k,2.6,8);
  m.add(new THREE.SphereGeometry(4.6,10,7),dk,Math.sign(x)*1.6,-29.2,big?1.5:4,0,0,0,1.05,.5,1.7);
  for(let j=-1;j<=1;j++)m.add(G2.CONE(.95,4.6,5),claw,Math.sign(x)*1.6+j*2.1,-29.3,(big?1.5:4)+7.5,PI/2+.5,0,0);m.build(l);legs.push(l)}
 /* ----- ailes ----- */
 const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*10.5,45,14);R.add(w);const m=MB();
  const K=.86,S=V(0,0,0),E=V(s*25*K,15*K,7*K),W=V(s*47*K,27*K,0),F=[V(s*96*K,38*K,-6*K),V(s*92*K,8*K,-27*K),V(s*72*K,-15*K,-40*K),V(s*47*K,-24*K,-42*K)],B=V(s*5,-9,-32*K);
  tubeChain(m,dk,[S,E,W],2.9,2.0,8);F.forEach((f,i)=>{const mid=W.clone().lerp(f,.5);mid.y+=(i?0:4);tubeChain(m,dk,[W,mid,f],1.8-i*.1,.35,6)});
  m.add(G2.CONE(1.8,8,5),claw,W.x,W.y+3,W.z+2,-.5,0,-s*.4);m.add(new THREE.SphereGeometry(2.4,8,6),dk,W.x,W.y,W.z);
  const pos=[],tri=(a,b,c)=>pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
  for(let i=0;i<3;i++){const a=F[i],b=F[i+1],mid=a.clone().lerp(b,.5).lerp(W,.2);tri(W,a,mid);tri(W,mid,b)}tri(W,F[3],B);tri(S,W,B);tri(E,W,S);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const uv=[];for(let i=0;i<pos.length/3;i++)uv.push((pos[i*3]*s)/100,(pos[i*3+2]+45)/90);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const mm=new THREE.Mesh(g,mem);mm.castShadow=true;w.add(mm);m.build(w);w.userData.s=s;wings.push(w)}
 R.userData.head=head;R.userData.jaw=jaw;R.userData.tail=tl;R.userData.wings=wings;R.userData.neck=segs;R.userData.legs=legs;R.userData.col=colStr;
 R.traverse(x=>{if(x.isMesh)x.castShadow=true});return R};
/* animation unique (sol / vol / souffle) */
GX.animDragon=function(m,tm,fly,moving,breath){const u=m.userData;if(!u.wings)return;const sp=fly?7:1.6;
 u.wings.forEach(w=>{const s=w.userData.s;const phi=fly?Math.sin(tm*sp)*.85+.12:.62+Math.sin(tm*sp)*.05;w.rotation.z=s*phi;w.rotation.y=s*(fly?.12+Math.sin(tm*sp-1)*.1:.55);const open=fly?1:.52+Math.sin(tm*1.2)*.02;w.scale.set(open,1,1)});
 u.tail.forEach((t,i)=>{t.rotation.y=Math.sin(tm*(fly?3:1.8)-i*.55)*(.1+i*.02)*(moving?1.5:1);t.rotation.x=(fly?.03:0)+Math.sin(tm*1.4-i*.4)*.025});
 u.neck.forEach((s,i)=>{const base=NP[i];s.rotation.x=base+(breath?.05:0)+Math.sin(tm*1.1+i*.5)*.03;s.rotation.y=Math.sin(tm*.7+i*.4)*.04});
 u.head.rotation.x=breath?-.16+Math.sin(tm*18)*.03:Math.sin(tm*1.2)*.05;u.jaw.rotation.x=breath?.62:Math.max(0,Math.sin(tm*1.1))*.1;
 u.legs.forEach((l,i)=>{l.rotation.x=fly?-.35:(moving?Math.sin(tm*8+(i%2?0:PI)+(i>1?PI:0))*.5:0)})};
})();
/* ===== GFX 4f : arme rengainée dans le dos + loup blanc en armure ===== */
(function(){
const BACK=['sword','greatsword','axe','club','spear','staff'];
const _sh=syncHero;
syncHero=function(dt,tm){_sh(dt,tm);try{const m=SY.hero,P=m&&m.userData.P,p=G.p;if(!P||!P.weapon||!P.torso||G.gearView)return;
 if(BACK.indexOf(P.wt)<0)return;
 const fight=p.state==='atk'||p.state==='cast'||p.state==='guard'||p.charging;
 if(fight)P.sheT=tm+3.5;
 const sheath=!(P.sheT&&tm<P.sheT)&&!G.mounted;const w=P.weapon,want=sheath?P.torso:P.arms[1].hand;
 if(w.parent!==want){want.add(w);
  if(sheath){w.position.set(-2,15,-6.5);w.rotation.set(0,0,Math.PI-.62)}else{w.rotation.set(Math.PI/2,0,0);w.position.set(0,-1,1.5)}}
}catch(e){}};
/* ---- loup blanc blindé ---- */
function build(){const R=makeEnemyModel('wolf');R.scale.setScalar(1.25);
 const wm=new THREE.MeshStandardMaterial({color:0xf2f4f8,roughness:.65,metalness:.05});
 const steel=new THREE.MeshStandardMaterial({color:0xaab4c8,roughness:.28,metalness:.9}),gold=new THREE.MeshStandardMaterial({color:0xd8b050,roughness:.3,metalness:.9}),
  glow=new THREE.MeshStandardMaterial({color:0x66ccff,emissive:0x44aaff,emissiveIntensity:2.2});
 R.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){const c=o.material.color,l=c.r+c.g+c.b;if(l>.25&&l<2.6&&o.material.metalness<.5&&!o.material.emissive.getHex()){o.material=wm}}});
 try{const A=R.userData.A,G2=GX.G;
  const pl=(g,m,x,y,z,sx,sy,sz,rx)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.scale.set(sx,sy,sz);if(rx)k.rotation.x=rx;k.castShadow=true;R.add(k);return k};
  pl(G2.BOXG,steel,0,28,4,16,3,22);pl(G2.BOXG,gold,0,29.8,4,3,1.2,24);pl(G2.BOXG,steel,0,24,-12,14,6,8);
  for(let i=0;i<4;i++)pl(G2.BOXG,glow,i%2?-8.3:8.3,22+(i>1?1:0),-4+i*3,.8,4,1.6);
  pl(G2.BOXG,glow,0,31,6,1,1,1.2);
  if(A.head){const mk=(g,m,x,y,z,sx,sy,sz)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.scale.set(sx,sy,sz);A.head.add(k)};
   mk(G2.BOXG,steel,0,3.5,3,9,2,10);mk(G2.BOXG,gold,0,4.8,3,1.6,.8,11);mk(G2.BOXG,glow,0,0,8.5,1.5,1.5,1.5)}
 }catch(e){console.warn('wolf4f',e)}
 return R}
let W=null,ox=0,oy=0,ry=0;
const _s3=sync3D;
sync3D=function(dt,tm){_s3(dt,tm);try{const P=G.p;if(!P||G.mode!=='play'||!(G.sv&&G.sv.ul&&G.sv.ul.wolf)){if(W)W.visible=false;return}
 if(!W){W=build();R3.scene.add(W);ox=P.x-36;oy=P.y+14}
 const fl=G.flying||G.dragonMode||G.mountDragon;W.visible=!fl&&P.alive!==false;
 const d=Math.hypot(P.x-ox,P.y-oy);if(d>420){ox=P.x-36;oy=P.y+14}
 const f=P.face||0,tx=P.x-Math.cos(f)*38+Math.sin(f)*26,ty=P.y-Math.sin(f)*38-Math.cos(f)*26,dx=tx-ox,dy=ty-oy,dd=Math.hypot(dx,dy);let mv=0;
 if(dd>14){const sp=Math.min(dd*3.2,230)*dt;ox+=dx/dd*sp;oy+=dy/dd*sp;mv=1;ry=Math.atan2(dy,dx)}
 W.position.set(ox,hAt(ox,oy),oy);W.rotation.y=lerpAng(W.rotation.y,faceRot(mv?ry:(P.face||0)),Math.min(1,dt*8));
 animEnemy(W,{type:'wolf',ph:0,state:''},tm,mv)}catch(e){}};
})();
/* ===== GFX 4g : heure dorée permanente (coucher de soleil, jamais de nuit, jamais de brouillard) ===== */
(function(){
const DAY0=Object.assign({},DAYC.day);
const GOLD={top:0x4a78c4,hor:0xffc58a,fog:0xffc58a,sun:0xff9a48,hemiS:0xffc690,hemiG:0x6a4a34,sI:2.9,hI:.95};
GX.light='gold';
GX.setLight=function(k){GX.light=k==='day'?'day':'gold';Object.assign(DAYC.day,k==='day'?DAY0:GOLD);R3.so=k==='day'?[-260,520,200]:[-470,300,260];
 try{if(R3.scene)R3.scene.environmentIntensity=k==='day'?.55:.7;if(R3.r)R3.r.toneMappingExposure=k==='day'?1.18:1.12}catch(e){}};
let k='gold';try{k=(G.sv&&G.sv.opt&&G.sv.opt.lite)||localStorage.getItem('sam.lite')||'gold'}catch(e){}
GX.setLight(k==='day'?'day':'gold');
const _ue=updateEnv;
updateEnv=function(dt,tm){_ue(dt,tm);if(GX.light!=='gold')return;try{
 const u=R3.sky.material.uniforms;u.sunDir.value.set(-.5,.2,.4).normalize();
 const cl=R3.clouds.material.uniforms;cl.dark.value.lerp(new THREE.Color(1,.62,.45),.5);
 R3.hemi.intensity*=.85;R3.sun.intensity*=1.25}catch(e){}};
const _ig=initGfx;initGfx=function(){_ig();GX.setLight(GX.light)};
})();
