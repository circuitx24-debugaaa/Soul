(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(RM)gsap.globalTimeline.timeScale(4);
// ---------- state ----------
let saved={};try{saved=JSON.parse(localStorage.ouSettings||'{}')}catch(e){}
const cfg=Object.assign({},window.CONFIG,saved);
const MS=$('#mediaSlots').dataset;['music','voice','song'].forEach(k=>{if(!cfg[k])cfg[k]=MS[k]||''});
const media={photos:(cfg.photos||[]).map(p=>({...p})),voice:cfg.voice,song:cfg.song};
const save=()=>{try{localStorage.ouSettings=JSON.stringify({letter:cfg.letter,reasons:cfg.reasons,future:cfg.future,secret:cfg.secret,date:cfg.date,memories:cfg.memories})}catch(e){}};
const toast=m=>{const t=$('#toast');t.textContent=m;gsap.killTweensOf(t);gsap.fromTo(t,{opacity:0},{opacity:1,duration:.8,yoyo:true,repeat:1,repeatDelay:3.5})};
const say=h=>{const c=$('#cap');c.innerHTML=h;gsap.killTweensOf(c);gsap.fromTo(c,{opacity:0},{opacity:h?1:0,duration:1.5})};
const ov=(id,on)=>$(id).classList.toggle('on',on);
const hideAll=()=>$$('.ov').forEach(o=>{if(o.id!=='intro')o.classList.remove('on')});
// ---------- three basics ----------
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,2000),look=new THREE.Vector3();cam.position.set(0,0,30);
const rs=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();
sc.add(new THREE.AmbientLight(0x6070a0,.7));const sun=new THREE.DirectionalLight(0xfff0d0,1.4);sun.position.set(30,15,25);sc.add(sun);
const GT={};const glowTex=c=>GT[c]||(GT[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.3,`rgba(${c},.35)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(k)})());
const glow=(c,s,o=1)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o}));p.scale.set(s,s,1);return p};
const heartPt=(t,s=1)=>[16*Math.pow(Math.sin(t),3)*s,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*s];
// stars + nebula (persistent)
const NS=5000,sg=new THREE.BufferGeometry(),sp=new Float32Array(NS*3),scol=new Float32Array(NS*3);
for(let i=0;i<NS;i++){const r=150+Math.random()*600,a=Math.random()*6.283,b=Math.acos(2*Math.random()-1);sp.set([r*Math.sin(b)*Math.cos(a),r*Math.sin(b)*Math.sin(a),r*Math.cos(b)],i*3);const c=new THREE.Color().setHSL(.55+Math.random()*.2,.4,.7+Math.random()*.3);scol.set([c.r,c.g,c.b],i*3)}
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(scol,3));
const starM=new THREE.PointsMaterial({size:1.8,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false});
const stars=new THREE.Points(sg,starM);sg.setDrawRange(0,0);sc.add(stars);
const neb=[['90,40,170',500,-300,60],['40,70,190',460,260,-40],['150,60,130',380,0,-380],['30,50,120',560,-200,300]].map(([c,s,x,y],i)=>{const n=glow(c,s,0);n.position.set(x*1.2,y,-420+i*40);sc.add(n);return n});
const W=new THREE.Group();sc.add(W);let tick=null,pick=[],curTl=null,warp=0;
// fx particles (click hearts, notes, fireworks)
const fx=[];
function burst(p,n=14,col='255,200,120',spd=4,life=1.2,heart=false){for(let i=0;i<n;i++){const s=glow(col,heart?.8:.9);s.position.copy(p);let v;if(heart){const h=heartPt(i/n*6.283,.22);v=new THREE.Vector3(h[0],h[1],(Math.random()-.5)*2)}else{v=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(spd*(.4+Math.random()))}s.userData={v,l:life,L:life};sc.add(s);fx.push(s)}}
// ---------- audio ----------
let AC,an,fd;
function hook(el){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();an=AC.createAnalyser();an.fftSize=256;fd=new Uint8Array(an.frequencyBinCount);an.connect(AC.destination)}if(!el._s){el._s=AC.createMediaElementSource(el);el._s.connect(an)}AC.resume()}
const level=()=>{if(!an)return 0;an.getByteFrequencyData(fd);let s=0;for(let i=0;i<fd.length;i++)s+=fd[i];return s/fd.length/255};
const vAud=new Audio(),sAud=new Audio();[vAud,sAud].forEach(a=>{a.preload='auto';a.crossOrigin='anonymous'});
if(media.voice)vAud.src=media.voice;if(media.song)sAud.src=media.song;sAud.loop=true;sAud.volume=.8;
// background music: starts after the first click, softens while voice/song play
const bgm=new Audio();bgm.loop=true;bgm.volume=.35;if(cfg.music)bgm.src=cfg.music;let bgmOn=true;
const duck=()=>gsap.to(bgm,{volume:bgmOn&&vAud.paused&&sAud.paused?.35:0,duration:1});
[vAud,sAud].forEach(a=>{a.addEventListener('play',duck);a.addEventListener('pause',duck)});
const bgmPlay=()=>{if(bgm.src&&bgmOn)bgm.play().catch(()=>{})};
$('#bgm').onclick=()=>{bgmOn=!bgmOn;$('#bgm').style.opacity=bgmOn?1:.4;bgmOn?(bgmPlay(),duck()):bgm.pause()};
$('#mfile').onchange=e=>{const f=e.target.files[0];if(!f)return;bgm.src=URL.createObjectURL(f);bgmOn=true;$('#bgm').style.opacity=1;duck();bgmPlay();toast('Background music set')};
[vAud,sAud,bgm].forEach(a=>a.addEventListener('error',()=>{if(a.getAttribute('src')&&!a.getAttribute('src').startsWith('blob:'))a.removeAttribute('src')}));
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
function bind(root,a){const pb=$(root+' .play'),sk=$(root+' .seek'),tm=$(root+' .tm');
 pb.onclick=()=>{if(!a.src){toast('Choose an audio file first');return}hook(a);a.paused?a.play().catch(()=>toast('Could not play this file')):a.pause()};
 a.addEventListener('play',()=>pb.textContent='❚❚');a.addEventListener('pause',()=>pb.textContent='▶');
 a.addEventListener('timeupdate',()=>{sk.value=a.duration?a.currentTime/a.duration*1000:0;tm.textContent=fmt(a.currentTime)+' / '+fmt(a.duration)});
 a.addEventListener('loadedmetadata',()=>tm.textContent='0:00 / '+fmt(a.duration));
 sk.oninput=()=>{if(a.duration)a.currentTime=sk.value/1000*a.duration}}
bind('#voice',vAud);bind('#song',sAud);
const loadFile=(inp,a,after)=>$(inp).onchange=e=>{const f=e.target.files[0];if(!f)return;a.src=URL.createObjectURL(f);a.load();after&&after(f);toast('Ready — press play')};
loadFile('#vfile',vAud,()=>$('#vhint').textContent='Press play ♥');
loadFile('#sfile',sAud,f=>$('#stitle').textContent=f.name.replace(/\.[^.]+$/,''));
$('#vol').oninput=e=>sAud.volume=+e.target.value;
$('#stitle').textContent=cfg.songTitle||MS.songtitle||'Our Song';
// ---------- helpers ----------
const fly=(p,l,d=2)=>{gsap.to(cam.position,{...p,duration:d,ease:'power2.inOut'});gsap.to(look,{...l,duration:d,ease:'power2.inOut'})};
function makeEnv(){const g=new THREE.Group(),m=(c)=>new THREE.MeshStandardMaterial({color:c,metalness:.4,roughness:.5,side:THREE.DoubleSide,emissive:0x3a2a08});
 const body=new THREE.Mesh(new THREE.BoxGeometry(6,4,.2),m(0xc9a24e));
 const letter=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.6),new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffe9b0,emissiveIntensity:.6}));letter.position.z=.02;
 const sh=new THREE.Shape();sh.moveTo(-3,0);sh.lineTo(3,0);sh.lineTo(0,-2.2);const flap=new THREE.Mesh(new THREE.ShapeGeometry(sh),m(0xe0b85c));flap.position.set(0,2,.12);
 const l=new THREE.PointLight(0xffd9a0,2,30);l.position.z=3;g.add(letter,body,flap,l,glow('255,210,140',16,.5));
 return{g,body,open(cb){gsap.to(g.rotation,{y:Math.PI*2,x:0,duration:1.6,ease:'power2.inOut'});gsap.to(flap.rotation,{x:Math.PI,duration:1.2,delay:1.2});gsap.to(letter.position,{y:1.7,z:.5,duration:1.2,delay:2.2,onComplete:cb})}}}
// ---------- intro ----------
const introG=new THREE.Group();sc.add(introG);
const cv=(w,h,fn)=>{const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'),w,h);return new THREE.CanvasTexture(k)};
const earthTex=cv(1024,512,(x,w,h)=>{x.fillStyle='#0a3a78';x.fillRect(0,0,w,h);for(let i=0;i<140;i++){x.fillStyle=`hsl(${90+Math.random()*40},45%,${22+Math.random()*16}%)`;x.beginPath();x.ellipse(Math.random()*w,h*.15+Math.random()*h*.7,10+Math.random()*60,8+Math.random()*34,Math.random()*3,0,6.3);x.fill()}x.fillStyle='#e8f0f5';x.fillRect(0,0,w,18);x.fillRect(0,h-18,w,18)});
const cloudTex=cv(1024,512,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<220;i++){x.fillStyle=`rgba(255,255,255,${.1+Math.random()*.25})`;x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,15+Math.random()*70,4+Math.random()*14,0,0,6.3);x.fill()}});
const earthG=new THREE.Group(),earth=new THREE.Mesh(new THREE.SphereGeometry(5,64,48),new THREE.MeshStandardMaterial({map:earthTex,roughness:.8,transparent:true,opacity:0})),clouds=new THREE.Mesh(new THREE.SphereGeometry(5.08,48,32),new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,opacity:0,depthWrite:false})),atm=new THREE.Mesh(new THREE.SphereGeometry(5.5,48,32),new THREE.MeshBasicMaterial({color:0x4a90ff,transparent:true,opacity:0,side:THREE.BackSide,blending:THREE.AdditiveBlending}));
earthG.add(earth,clouds,atm);earthG.position.set(-11,-3,0);earthG.scale.setScalar(.01);
const moonTex=cv(256,128,(x,w,h)=>{x.fillStyle='#9a9a9a';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(60,60,60,${Math.random()*.5})`;x.beginPath();x.arc(Math.random()*w,Math.random()*h,2+Math.random()*10,0,6.3);x.fill()}});
const moonG=new THREE.Group(),moon=new THREE.Mesh(new THREE.SphereGeometry(1.2,32,24),new THREE.MeshStandardMaterial({map:moonTex,roughness:1,transparent:true,opacity:0}));moon.position.x=10;moonG.add(moon);earthG.add(moonG);
const hc=[];for(let i=0;i<90;i++){const h=heartPt(i/90*6.283,1.3);hc.push(new THREE.Vector3(h[0],h[1]+8,-40))}
const hStars=new THREE.Points(new THREE.BufferGeometry().setFromPoints(hc),new THREE.PointsMaterial({color:0xffe2a8,size:5,sizeAttenuation:false,transparent:true,opacity:0,map:glowTex('255,226,168'),depthWrite:false,blending:THREE.AdditiveBlending}));
const hLine=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(hc),new THREE.LineBasicMaterial({color:0xe8c27a,transparent:true,opacity:0}));
const hGlow=glow('255,150,170',70,0);hGlow.position.set(0,8,-42);
introG.add(earthG,hStars,hLine,hGlow);
const I={n:0};
const itl=gsap.timeline({paused:true,onUpdate(){sg.setDrawRange(0,Math.floor(I.n))}});
itl.to(starM,{opacity:1,duration:2},.5).to(I,{n:NS,duration:8,ease:'power2.in'},.5)
 .to(neb.map(n=>n.material),{opacity:.38,duration:7,stagger:.8},2)
 .to(earthG.scale,{x:1,y:1,z:1,duration:5,ease:'power2.out'},6).to([earth.material,clouds.material],{opacity:1,duration:4},6).to(atm.material,{opacity:.28,duration:4},7)
 .to(moon.material,{opacity:1,duration:3},10)
 .to(hStars.material,{opacity:1,duration:3},13).to(hLine.material,{opacity:.55,duration:4},14).to(hGlow.material,{opacity:.35,duration:4},14)
 .to('#t1',{opacity:1,duration:2},14).to('#t2',{opacity:1,duration:2},16.5).to('#t1,#t2',{opacity:0,duration:1.5},21)
 .to('#t3',{opacity:1,duration:2.5},22.5).to('#t4',{opacity:1,duration:2},24.5).to('#enter',{opacity:1,duration:1.5},26.5);
function startIntro(){introG.visible=true;hideAll();ov('#intro',true);$('#nav').classList.remove('on');say('');W.clear();tick=null;pick=[];if(curTl)curTl.kill();cam.position.set(0,0,30);look.set(0,0,0);$('#skip').style.display='';gsap.set('#intro p,#intro h1,#intro h2,#enter',{opacity:0});I.n=0;gsap.set(starM,{opacity:0});itl.restart();$('#intro').style.pointerEvents=''}
$('#skip').onclick=()=>{itl.progress(1);$('#skip').style.display='none'};
$('#enter').onclick=()=>{bgmPlay();$('#skip').style.display='none';$('#enter').style.pointerEvents='none';
 const tl=gsap.timeline();tl.to('#intro',{opacity:0,duration:1}).to(cam.position,{x:0,y:8,z:-30,duration:4.5,ease:'power3.in'},0).to(look,{x:0,y:8,z:-60,duration:2},0).to(hGlow.scale,{x:400,y:400,duration:4.5,ease:'power3.in'},0).to({},{duration:4.5,onUpdate(){warp=this.progress()*.6}},0).to('#flash',{opacity:1,duration:.9},3.7).call(()=>{ov('#intro',false);gsap.set('#intro',{opacity:1});hGlow.scale.set(70,70,1);warp=0;go(0)})};
// ---------- scene router ----------
const NAMES=['Two stars, one heart','Memory constellation','A message from him','Photo galaxy','Our song','Our love letter','Little surprises','The grand finale'];let cur=0;
function go(i){i=(i+8)%8;cur=i;hideAll();say('');tick=null;pick=[];W.clear();introG.visible=false;if(curTl)curTl.kill();gsap.killTweensOf(cam.position);gsap.killTweensOf(look);cam.position.set(0,0,30);look.set(0,0,0);vAud.pause();if(i!==4)sAud.pause();
 [sMerge,sMem,sVoice,sPhotos,sSong,sLetter,sSur,sFin][i]();$('#lab').textContent=NAMES[i];$('#nav').classList.add('on');gsap.fromTo('#flash',{opacity:1},{opacity:0,duration:1.4})}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
addEventListener('keydown',e=>{if($('#ed').open)return;if(e.key==='ArrowRight'&&$('#nav').classList.contains('on'))go(cur+1);if(e.key==='ArrowLeft'&&$('#nav').classList.contains('on'))go(cur-1);if(e.key==='Escape')$$('.ov .x').forEach(b=>b.click())});
$$('.ov .x').forEach(b=>b.onclick=()=>{const p=b.parentElement;if(p.id==='card'){fly({x:0,y:0,z:30},{x:0,y:0,z:0})}if(p.id==='voice'||p.id==='letter')go(cur);p.classList.remove('on')});
// ---------- scenes ----------
function sMerge(){
 const K=glow('140,180,255',7),M=glow('255,205,140',7);W.add(K,M);
 const N=2600,g=new THREE.BufferGeometry(),st=new Float32Array(N*3),hp=new Float32Array(N*3),ip=new Float32Array(N*3),ps=new Float32Array(N*3),j=()=>(Math.random()-.5)*.8;
 for(let i=0;i<N;i++){const t=Math.random()*6.283,h=heartPt(t,.9),s=Math.sin(t),d=1+s*s,a=15,r=15+Math.random()*10,b=Math.random()*6.283;
  hp.set([h[0]+j(),h[1]+j(),j()*2],i*3);ip.set([a*Math.cos(t)/d+j(),a*s*Math.cos(t)/d*1.3+j(),j()*2],i*3);st.set([Math.cos(b)*r,(Math.random()-.5)*r,Math.sin(b)*r*.5],i*3)}
 g.setAttribute('position',new THREE.BufferAttribute(ps,3));
 const P=new THREE.Points(g,new THREE.PointsMaterial({size:.45,map:glowTex('255,220,150'),color:0xffe2a8,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));W.add(P);
 const u={r:14,o:0,m:0,i:0};
 tick=(dt,t)=>{const a=t*.9;K.position.set(Math.cos(a)*u.r,Math.sin(a)*u.r*.6,Math.sin(a*2)*4);M.position.copy(K.position).multiplyScalar(-1);
  P.material.opacity=u.o;for(let i=0;i<N*3;i++){const x=(st[i]*(1-u.m)+hp[i]*u.m)*(1-u.i)+ip[i]*u.i;ps[i]=x}g.attributes.position.needsUpdate=true;P.rotation.y=Math.sin(t*.4)*.25};
 curTl=gsap.timeline().to(u,{o:1,duration:3},3).call(()=>say('Two different journeys.'),null,5).to(u,{r:3,duration:6,ease:'power2.inOut'},5)
  .call(()=>say('One beautiful universe.'),null,11).to(u,{r:0,duration:1.5,ease:'power4.in'},11).to([K.material,M.material],{opacity:0,duration:.4},12.4)
  .to(u,{m:1,duration:2.5,ease:'power2.out'},12.4).to(u,{i:1,duration:3,ease:'power2.inOut'},17.5).call(()=>say('Forever connected.'),null,18).call(()=>toast('Tap ›  to continue'),null,23);
}
function sMem(){const M=cfg.memories||[],pts=[];say('Tap a star');
 M.forEach((m,i)=>{const a=i/Math.max(M.length,1)*5+.4,p=new THREE.Vector3(Math.cos(a)*13,(i%2?5:-4)+Math.sin(a*2)*3,Math.sin(a)*8);pts.push(p);const s=glow('255,225,160',4.5);s.position.copy(p);W.add(s);
  pick.push({o:s,fn:()=>{fly({x:p.x,y:p.y,z:p.z+10},{x:p.x,y:p.y,z:p.z},1.8);const c=$('#card'),im=media.photos[i];c.querySelector('h3').textContent=m.title;c.querySelector('time').textContent=m.date||'';c.querySelector('p').textContent=m.text;const I2=c.querySelector('img');I2.style.display=im?'block':'none';if(im)I2.src=im.src;setTimeout(()=>{ov('#card',true);gsap.fromTo('#card',{y:30,scale:.9},{y:0,scale:1,duration:.7,ease:'back.out(1.6)'})},900)}})});
 W.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xe8c27a,transparent:true,opacity:.4})));
 tick=(dt,t)=>{W.children.forEach((c,i)=>{if(c.isSprite)c.scale.setScalar(4.5+Math.sin(t*2+i)*.6)})}}
function sVoice(){const e=makeEnv();W.add(e.g);say('A MESSAGE FROM HIM, JUST FOR YOU.');let opened=false;
 pick.push({o:e.body,fn:()=>{if(opened)return;opened=true;say('');e.open(()=>ov('#voice',true))}});
 tick=(dt,t)=>{if(!opened){e.g.position.y=Math.sin(t)*.6;e.g.rotation.y=Math.sin(t*.5)*.4}
  const l=level();$('#voice .pulse').style.setProperty('--s',1+l*.6);if($('#voice').classList.contains('on')){const c=$('#wave'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(an)an.getByteFrequencyData(fd);for(let i=0;i<64;i++){const v=an&&!vAud.paused?fd[i]/255:.04+.02*Math.sin(t*3+i/3);x.fillStyle='#e8c27a';x.fillRect(i*11.2+2,70-v*65,7,v*130+2)}}}}
function sPhotos(){const ph=media.photos,n=Math.max(ph.length,5),ring=new THREE.Group(),pts=[];W.add(ring);
 if(!ph.length)say('Add your photos with Edit');
 for(let i=0;i<n;i++){const a=i/n*6.283,g=new THREE.Group(),p=ph[i],mat=new THREE.MeshBasicMaterial({color:p?0xffffff:0x16204a});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),mat);if(p)new THREE.TextureLoader().load(p.src,tx=>{mat.map=tx;mat.needsUpdate=true;const r=tx.image.width/tx.image.height;m.scale.x=Math.min(r/(5/3.6),1.3);m.scale.y=m.scale.x>1?1/m.scale.x*1.0:1});
  const b=new THREE.Mesh(new THREE.PlaneGeometry(5.5,4.1),new THREE.MeshBasicMaterial({color:0xe8c27a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending}));b.position.z=-.05;
  g.add(b,m,glow('232,194,122',9,.35));g.position.set(Math.cos(a)*15,Math.sin(a*3)*3,Math.sin(a)*15-4);g.userData.ph=i;ring.add(g);pts.push(g.position.clone());if(p)pick.push({o:m,fn:()=>{const L=$('#lb');L.querySelector('img').src=p.src;L.querySelector('p').textContent=[p.caption,p.date].filter(Boolean).join(' — ');ov('#lb',true)}})}
 ring.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x9fb8ff,transparent:true,opacity:.3})));
 tick=(dt,t)=>{ring.rotation.y+=dt*.08;ring.children.forEach((c,i)=>{if(c.isGroup){c.lookAt(cam.position);c.position.y=Math.sin(t+i)*1.2}})}}
function sSong(){const v=new THREE.Group(),disc=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.2,64),new THREE.MeshStandardMaterial({color:0x08080e,metalness:.9,roughness:.25})),lab=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,.22,48),new THREE.MeshStandardMaterial({color:0xc9a24e,metalness:.5,roughness:.4,emissive:0x3a2a08}));
 v.add(disc,lab);for(let r=2.3;r<4.9;r+=.35){const g=new THREE.Mesh(new THREE.RingGeometry(r,r+.03,64),new THREE.MeshBasicMaterial({color:0x2a2a4a,side:THREE.DoubleSide}));g.rotation.x=Math.PI/2;g.position.y=.11;v.add(g)}
 v.rotation.x=.9;v.position.y=2;W.add(v,glow('150,100,255',20,.4));ov('#song',true);let nt=0;
 tick=(dt,t)=>{if(!sAud.paused)v.children[0].rotation.y+=dt*2,lab.rotation.y+=dt*2;v.position.y=2+Math.sin(t)*.5;const l=level();starM.size=1.8+l*3;
  nt+=dt;if(l>.2&&nt>.25){nt=0;burst(new THREE.Vector3((Math.random()-.5)*10,4,2),4,'255,220,150',3,1.8)}
  const c=$('#eq'),x=c.getContext('2d');x.clearRect(0,0,320,60);if(an)an.getByteFrequencyData(fd);for(let i=0;i<24;i++){const q=an&&!sAud.paused?fd[i*2]/255:.05;x.fillStyle='#e8c27a';x.fillRect(i*13,60-q*58,9,q*58+2)}}}
function sLetter(){const e=makeEnv();W.add(e.g);say('Open it');let o=false;
 pick.push({o:e.body,fn:()=>{if(o)return;o=true;say('');e.open(()=>{ov('#letter',true);const el=$('#ltext');el.textContent='';let i=0;const L=cfg.letter||'';const iv=setInterval(()=>{el.textContent=L.slice(0,++i);el.scrollTop=el.scrollHeight;if(i>=L.length||!$('#letter').classList.contains('on'))clearInterval(iv)},RM?3:45)})}});
 tick=(dt,t)=>{if(!o)e.g.position.y=Math.sin(t)*.5}}
function sSur(){say('Touch the glowing stars');ov('#sur',true);
 (cfg.reasons||[]).slice(0,6).forEach((r,i)=>{const a=i/6*6.283,s=glow(['255,150,180','140,180,255','255,215,130','170,130,255','120,230,210','255,180,110'][i],4),p=new THREE.Vector3(Math.cos(a)*11,Math.sin(a)*7,-2);s.position.copy(p);W.add(s);pick.push({o:s,fn:()=>{burst(p,16,'255,215,150',5);toast(r)}})});
 const sec=glow('255,255,255',1.6,.7);sec.position.set(-24,13,-12);W.add(sec);pick.push({o:sec,fn:()=>{burst(sec.position,30,'255,255,255',6);toast(cfg.secret)}});
 const nextD=()=>{if(!cfg.date)return null;const d=new Date(cfg.date+'T00:00:00'),n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());let x=new Date(t.getFullYear(),d.getMonth(),d.getDate());if(x<t)x.setFullYear(x.getFullYear()+1);return{x,days:Math.round((x-t)/864e5)}};
 const nd=nextD();$('#cd').textContent=nd?(nd.days?nd.days+' days to your next anniversary':'Happy anniversary — today!'):'Set your date in Edit';
 $('#fut').innerHTML='';(cfg.future||[]).forEach(f=>{const li=document.createElement('li');li.textContent=f;$('#fut').appendChild(li)});
 const showCap=()=>{let c=null;try{c=JSON.parse(localStorage.ouCap||'null')}catch(e){}const o=$('#capOut');if(!c){o.textContent='';return}const open=new Date()>=new Date(c.opens);o.textContent=open?'Your capsule: '+c.msg:'Sealed until '+new Date(c.opens).toDateString()+'.'};
 $('#capSave').onclick=()=>{const m=$('#capIn').value.trim();if(!m)return toast('Write a message first');const n=nextD();try{localStorage.ouCap=JSON.stringify({msg:m,opens:(n?n.x:new Date(Date.now()+365*864e5)).toISOString()})}catch(e){}$('#capIn').value='';showCap();toast('Sealed in the stars')};showCap();
 tick=(dt,t)=>W.children.forEach((c,i)=>{if(c.isSprite&&c.scale.x>3)c.scale.setScalar(4+Math.sin(t*2+i)*.7)})}
function sFin(){const N=6500,g=new THREE.BufferGeometry(),ps=new Float32Array(N*3),st=new Float32Array(N*3),tg=new Float32Array(N*3);
 for(let i=0;i<N;i++){const r=60+Math.random()*160,a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),h=heartPt(Math.random()*6.283,1.15),k=Math.sqrt(Math.random());st.set([r*Math.sin(b)*Math.cos(a),r*Math.sin(b)*Math.sin(a),r*Math.cos(b)],i*3);tg.set([h[0]*(.55+.45*k),h[1]*(.55+.45*k)+1,(Math.random()-.5)*6*k],i*3)}
 g.setAttribute('position',new THREE.BufferAttribute(ps,3));const P=new THREE.Points(g,new THREE.PointsMaterial({size:.5,map:glowTex('255,215,150'),color:0xffd9a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));W.add(P,glow('255,120,150',60,.25));
 const u={c:0,fw:false};let nf=0;
 tick=(dt,t)=>{for(let i=0;i<N*3;i++)ps[i]=st[i]+(tg[i]-st[i])*u.c;g.attributes.position.needsUpdate=true;P.rotation.y=Math.sin(t*.3)*.3;if(u.fw){nf+=dt;if(nf>.7){nf=0;burst(new THREE.Vector3((Math.random()-.5)*60,(Math.random()-.2)*30,-10),36,['255,200,120','255,140,170','150,190,255'][Math.floor(Math.random()*3)],14,2.2)}}};
 gsap.set('#fin>*,#fnames',{opacity:0});ov('#fin',true);$('#replay').style.opacity=0;
 curTl=gsap.timeline().to(cam.position,{z:70,duration:12,ease:'power1.inOut'},0).to(u,{c:1,duration:9,ease:'power2.inOut'},1)
  .to('#fnames',{opacity:1,duration:3},10).to('#fnames',{opacity:0,duration:1.5},15).to('#f1',{opacity:1,duration:2},16).to('#f1',{opacity:0,duration:1},20).to('#f2',{opacity:1,duration:2},21)
  .call(()=>u.fw=true,null,21).to('#f3',{opacity:1,duration:2},23.5).to('#f2,#f3',{opacity:.9,duration:.1},26).to('#flash',{opacity:.9,duration:4,onStart(){$('#flash').style.background='#04050d'}},30).to('#replay',{opacity:1,duration:1.5},33)}
$('#replay').onclick=()=>{$('#flash').style.background='#fff7e0';gsap.set('#flash',{opacity:0});I.n=0;startIntro()};
// ---------- interaction (raycast + click hearts) ----------
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
$('#c').addEventListener('pointerdown',e=>{mv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mv,cam);
 const hit=ray.intersectObjects(pick.map(p=>p.o),false)[0];if(hit){const p=pick.find(q=>q.o===hit.object);p&&p.fn();return}
 burst(ray.ray.origin.clone().addScaledVector(ray.ray.direction,22),18,'255,150,180',0,1.6,true);burst(ray.ray.origin.clone().addScaledVector(ray.ray.direction,22),10,'255,215,150',4,1.2)});
$('#c').style.cursor='pointer';
// ---------- edit panel ----------
const ed=$('#ed');
function fillEd(){$('#eDate').value=cfg.date||'';$('#eLetter').value=cfg.letter||'';$('#eReasons').value=(cfg.reasons||[]).join('\n');$('#eFuture').value=(cfg.future||[]).join('\n');$('#eSecret').value=cfg.secret||'';$('#eMem').value=(cfg.memories||[]).map(m=>[m.title,m.date,m.text].join(' | ')).join('\n');plist()}
function plist(){const L=$('#plist');L.innerHTML='';media.photos.forEach((p,i)=>{const d=document.createElement('div');d.className='pi';d.innerHTML='<img alt=""><input placeholder="Caption"><input placeholder="Date" style="max-width:6rem"><button>↑</button><button>↓</button><button>✕</button>';d.querySelector('img').src=p.src;const[c,dt]=d.querySelectorAll('input'),[u,dn,rm]=d.querySelectorAll('button');c.value=p.caption||'';dt.value=p.date||'';c.oninput=()=>p.caption=c.value;dt.oninput=()=>p.date=dt.value;
 u.onclick=()=>{if(i>0){[media.photos[i-1],media.photos[i]]=[media.photos[i],media.photos[i-1]];plist()}};dn.onclick=()=>{if(i<media.photos.length-1){[media.photos[i+1],media.photos[i]]=[media.photos[i],media.photos[i+1]];plist()}};rm.onclick=()=>{media.photos.splice(i,1);plist()};L.appendChild(d)})}
$('#pfile').onchange=e=>{[...e.target.files].forEach(f=>media.photos.push({src:URL.createObjectURL(f),caption:'',date:''}));e.target.value='';plist()};
$('#editBtn').onclick=()=>{fillEd();ed.showModal()};
$('#edClose').onclick=()=>{cfg.date=$('#eDate').value;cfg.letter=$('#eLetter').value;cfg.reasons=$('#eReasons').value.split('\n').filter(Boolean);cfg.future=$('#eFuture').value.split('\n').filter(Boolean);cfg.secret=$('#eSecret').value;
 cfg.memories=$('#eMem').value.split('\n').filter(Boolean).map(l=>{const p=l.split('|').map(s=>s.trim());return{title:p[0]||'Memory',date:p[1]||'',text:p.slice(2).join(' | ')}});save();ed.close();go(cur)};
// ---------- loop ----------
const clk=new THREE.Clock();
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;
 stars.rotation.y+=dt*(.004+warp*.4);earth.rotation.y+=dt*.12;clouds.rotation.y+=dt*.16;moonG.rotation.y+=dt*.35;if(introG.visible)hStars.material.size=5+Math.sin(t*2)*.8;
 tick&&tick(dt,t);
 for(let i=fx.length-1;i>=0;i--){const s=fx[i],d=s.userData;s.position.addScaledVector(d.v,dt);d.l-=dt;s.material.opacity=Math.max(d.l/d.L,0);if(d.l<=0){sc.remove(s);s.material.dispose();fx.splice(i,1)}}
 cam.lookAt(look);R.render(sc,cam)})();
// ---------- boot ----------
const slots=[...document.querySelectorAll('#mediaSlots img')],tmo=ms=>new Promise(r=>setTimeout(r,ms));
const photosReady=Promise.all(slots.map(i=>new Promise(r=>{if(i.complete)r();else{i.onload=i.onerror=r}})));
Promise.all([Promise.race([document.fonts.ready,tmo(2500)]),Promise.race([photosReady,tmo(5000)])]).then(()=>{
 if(!media.photos.length)slots.filter(i=>i.naturalWidth>0).forEach(i=>media.photos.push({src:i.getAttribute('src'),caption:i.dataset.caption||'',date:i.dataset.date||''}));gsap.to('#load',{opacity:0,duration:1.2,onComplete:()=>$('#load').remove()});startIntro()});
})();
