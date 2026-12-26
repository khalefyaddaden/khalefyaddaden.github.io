// Calculator for products of braids with four strands, used by _includes/braids.liquid.
// Created using Claude (https://claude.ai). Requires three.js r147 and its OrbitControls.
(()=>{
'use strict';
const $=i=>document.getElementById('bz-'+i), R=.12, MAX=32;   // radius of the strands, maximal length of the expanded word
const racine=document.getElementById('braids');
// Generators: {i,j,e} for x_ij^e, {i,e} for sigma_i^e
const gens={};
for(const e of [1,-1]){for(const [i,j] of [[1,2],[2,3],[3,4],[1,3],[2,4],[1,4]])gens[`x${i}${j}${e<0?'-':''}`]={i,j,e};for(const i of [1,2,3])gens[`s${i}${e<0?'-':''}`]={i,e}}
const inverse=k=>k.endsWith('-')?k.slice(0,-1):k+'-';
const html=k=>{const g=gens[k];return `<i>${g.j?'x':'σ'}</i><sub>${g.i}${g.j||''}</sub>${g.e<0?'<sup>−1</sup>':''}`};
let W=['x12','x13','x23'];   // the word expanded in the generators, from bottom to top
const pas=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(10-15*u+6*u*u)};
// Plane curve (x,z) through given points, parametrised by arc length
const chemins={};
function lacet(i,j){
  if(chemins[[i,j]])return chemins[[i,j]];
  const Z=.66, P=j===i+1?[[j,0],[i+.7,-.5],[i,-Z],[i-.5,0],[i,Z],[i+.7,.5],[j,0]]
    :[[j,0],[j-.4,-.55],...(j-i>2?[[j-1,-Z]]:[]),[i+1,-Z],[i,-Z],[i-.5,0],[i,Z],[i+.5,0],[i+1,-Z],...(j-i>2?[[j-1,-Z]]:[]),[j-.4,-.55],[j,0]];
  const at=k=>P[Math.min(P.length-1,Math.max(0,k))], pts=[];
  for(let k=0;k<P.length-1;k++)for(let q=0;q<40;q++){const t=q/40;pts.push([0,1].map(c=>{const [a,b,d,f]=[at(k-1)[c],at(k)[c],at(k+1)[c],at(k+2)[c]];return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-f)*t*t+(3*b-a-3*d+f)*t*t*t)}))}
  pts.push(P[P.length-1]);
  const L=[0];for(let k=1;k<pts.length;k++)L.push(L[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
  return chemins[[i,j]]=u=>{const l=u*L[L.length-1];let k=1;while(k<L.length-1&&L[k]<l)k++;const v=(l-L[k-1])/(L[k]-L[k-1]);return [0,1].map(c=>pts[k-1][c]+v*(pts[k][c]-pts[k-1][c]))};
}
// Position (x,z), at height t in [0,1], of the strand starting at position p (1..4)
function brin(p,k,t){
  const {i,j,e}=gens[k];
  if(j){ if(p!==j)return [p-2.5,0]; const u=Math.min(1,Math.max(0,(t-.05)/.9)),v=.35*pas(u)+.65*u*u*(3-2*u),[x,z]=lacet(i,j)(e>0?v:1-v); return [x-2.5,z]; }
  if(p!==i&&p!==i+1)return [p-2.5,0];
  const a=e*Math.PI*pas((t-.08)/.84), g=p===i?-1:1;
  return [i-2+g*.5*Math.cos(a),-g*.6*Math.sin(a)];
}
const arrivee=(p,k)=>{const g=gens[k];return g.j?p:p===g.i?p+1:p===g.i+1?p-1:p};
// L[n][k]: position of strand k+1 when it enters factor n; the last row is the top
const niveaux=()=>{const L=[[1,2,3,4]];for(const k of W)L.push(L[L.length-1].map(p=>arrivee(p,k)));return L};

// Product braid: the strands are shortened, with fixed endpoints, and are not allowed to
// come closer than dm at equal height. No strand crosses another one: this is an isotopy.
function tension(){
  const dm=.68, L=niveaux(), m=W.length, X=[];
  // enough levels for successive positions of a strand to stay close, even in x_14
  for(let q=0;q<m;q++){const g=gens[W[q]],c=g.j?[48,80,96][g.j-g.i-1]:32;for(let n=q?1:0;n<=c;n++)X.push([0,1,2,3].flatMap(k=>brin(L[q][k],W[q],n/c)))}
  if(!m)for(let n=0;n<3;n++)X.push([0,1,2,3].map(k=>[k-1.5,0]).flat());
  const T={X,it:0,deb:0,fin:!m};
  // Every other level is dropped only if the strands move little between levels,
  const alleger=()=>{let X=T.X,N=X.length-1;
    // and levels are added as soon as a strand jumps too far from one level to the next
    if(X.some((x,n)=>n&&[0,2,4,6].some(c=>Math.hypot(x[c]-X[n-1][c],x[c+1]-X[n-1][c+1])>.2))){
      T.X=X.flatMap((x,n)=>n?[x.map((v,c)=>(v+X[n-1][c])/2),x]:[x]);T.deb=T.it;return}
    if(N<=64||N%2)return;
    for(let n=2;n<=N;n+=2)for(let c=0;c<8;c+=2)if(Math.hypot(X[n][c]-X[n-2][c],X[n][c+1]-X[n-2][c+1])>.12)return;
    T.X=X.filter((x,n)=>n%2===0);T.deb=T.it};
  const tour=(X,w)=>{const N=X.length-1;let d=0;for(let q=1;q<N;q++){
    const n=T.it%2?q:N-q, x=X[n], a=X[n-1], b=X[n+1], y0=x[0], y1=x[2], y2=x[4], y3=x[6];
    for(let c=0;c<8;c++)x[c]+=w*((a[c]+b[c])/2-x[c]);
    for(let r=0;r<3;r++)for(let k=0;k<3;k++)for(let l=k+1;l<4;l++){
      const u=x[2*l]-x[2*k], v=x[2*l+1]-x[2*k+1], h=Math.hypot(u,v);
      if(h<dm){const f=.5*(dm-h)/h;x[2*k]-=f*u;x[2*k+1]-=f*v;x[2*l]+=f*u;x[2*l+1]+=f*v}
    }
    d=Math.max(d,Math.abs(x[0]-y0),Math.abs(x[2]-y1),Math.abs(x[4]-y2),Math.abs(x[6]-y3));
  }T.it++;return d};
  T.avancer=ms=>{   // works for at most ms milliseconds
    const t=performance.now();
    while(!T.fin&&performance.now()-t<ms){
      if(T.it%20===19)alleger();
      const N=T.X.length-1;
      if(tour(T.X,1.7)<2e-5&&T.it>50||T.it-T.deb>14*N){   // final refinement
        const Y=[];for(let n=0;n<=2*N;n++)Y.push([0,1,2,3].flatMap(k=>lire2(T.X,k,n/2/N)));
        for(let r=0;r<40;r++)tour(Y,1);T.X=Y;T.fin=true;
      }
    }
  };
  return T;
}
const lire2=(X,k,t)=>{const N=X.length-1,s=Math.min(N-1e-6,Math.max(0,t*N)),n=Math.floor(s),v=s-n,g=m=>X[Math.min(N,Math.max(0,m))];
  return [0,1].map(c=>{const o=2*k+c,a=g(n-1)[o],b=g(n)[o],d=g(n+1)[o],f=g(n+2)[o];return .5*(2*b+(d-a)*v+(2*a-5*b+4*d-f)*v*v+(3*b-a-3*d+f)*v*v*v)})};

// ---- editing the product ----
// The expression is a tree: {id,k,e} for a generator, {id,g:[...],h:[...],e} for a commutator.
let num0=0, arbre=[], sel=null, actif=null, passe=[], redessiner=()=>{};   // actif: active slot {id,c:'g'|'h',auto}, or null (the product itself)
const noeud=k=>k==='com'?{id:++num0,g:[],h:[],e:1}:{id:++num0,k,e:1};
const inv=w=>w.map(inverse).reverse();
const dev=l=>l.flatMap(n=>{let w;if(n.k)w=[n.k];else{const g=dev(n.g),h=dev(n.h);w=[...g,...h,...inv(g),...inv(h)]}return n.e<0?inv(w):w});   // (g,h) = g h g^-1 h^-1
const trouver=(id,l=arbre)=>{for(const n of l){if(n.id===id)return {n,l};if(!n.k){const r=trouver(id,n.g)||trouver(id,n.h);if(r)return r}}return null};
const liste=ref=>{if(!ref)return arbre;const t=trouver(ref.id);return t?t.n[ref.c]:arbre};
arbre=W.map(noeud);
const moins=n=>n.e<0?'<sup>−1</sup>':'';
const vueListe=(l,ref)=>`<span class="bz-l${(ref?actif&&actif.id===ref.id&&actif.c===ref.c:0)?' act':''}" data-l="${ref?ref.id+ref.c:''}">${l.map(vueNoeud).join('')}</span>`;
const vueNoeud=n=>`<span class="bz-f${n.k?'':' co'}${n.id===sel?' sel':''}" role="button" tabindex="0" aria-pressed="${n.id===sel}" data-n="${n.id}">${n.k?`<span>${html(n.k)}${moins(n)}</span>`:`<b>(</b>${vueListe(n.g,{id:n.id,c:'g'})}<b>,</b>${vueListe(n.h,{id:n.id,c:'h'})}<b>)${moins(n)}</b>`}</span>`;
function afficher(msg){
  const m=W.length, f=niveaux()[m], vu={}, cy=[];
  for(let p=1;p<=4;p++){if(vu[p])continue;const c=[];let q=p;while(!vu[q]){vu[q]=1;c.push(q);q=f[q-1]}if(c.length>1)cy.push(`(${c.join(' ')})`)}
  $('etat').textContent=cy.length?`Permutation ${cy.join('')}: this braid is not pure.`:'Trivial permutation: this braid is pure.';
  $('nb').textContent=`length ${m} (at most ${MAX})`;
  if(sel&&!trouver(sel))sel=null; if(actif&&!trouver(actif.id))actif=null;
  $('mot').innerHTML=vueListe(arbre,null);
  $('msg').textContent=msg||(actif?`The next factor will go into ${actif.c}.`:arbre.length?'Drag a factor to move it, or out of the box to remove it.':'Empty product: trivial braid. Click on a button or drag it here.');
  $('inv').disabled=$('sup').disabled=!sel; $('ann').disabled=!passe.length; $('vid').disabled=!arbre.length;
}
function installer(){const V=dev(arbre), ch=V.join()!==W.join(); W=V; return ch}
function changer(f){   // applies f to the tree, or cancels it if the word becomes too long
  const av=JSON.stringify(arbre), ac=actif; f();
  if(JSON.stringify(arbre)===av){afficher();return true}
  const n=dev(arbre).length;
  if(n>MAX){arbre=JSON.parse(av);actif=ac;afficher(`Not possible: the expanded word would have ${n} factors, and the maximum is ${MAX}.`);return false}
  passe.push(av); const ch=installer(); afficher(); if(ch)redessiner(); return true;
}
const poserNoeud=k=>changer(()=>{   // click on a button: append to the active slot
  const n=noeud(k), ref=actif; liste(ref).push(n); sel=n.id;
  if(k==='com')actif={id:n.id,c:'g',auto:1,suite:ref};
  else if(ref&&ref.auto)actif=ref.c==='g'?{...ref,c:'h'}:ref.suite||null;
});
const retirer=id=>changer(()=>{const t=trouver(id);if(t)t.l.splice(t.l.indexOf(t.n),1)});
const bouton=k=>`<button type="button" data-g="${k}">${html(k)}</button>`;
$('pA').innerHTML=['x12','x23','x34','x13','x24','x14'].map(bouton).join('');
$('pS').innerHTML=['s1','s2','s3'].map(bouton).join('');
$('inv').onclick=()=>changer(()=>{trouver(sel).n.e*=-1});
$('sup').onclick=()=>retirer(sel);
$('vid').onclick=()=>changer(()=>{arbre=[];actif=null});
$('ann').onclick=()=>{arbre=JSON.parse(passe.pop());actif=null;const ch=installer();afficher();if(ch)redessiner()};

// ---- drag and drop (mouse, pen, touch) ----
let gd=null, avale=false;
const marque=document.createElement('i'); marque.className='ins';
const refDe=el=>{const t=el.dataset.l;return t?{id:parseInt(t),c:t.slice(-1)}:null};
function cible(x,y){
  const z=$('mot').getBoundingClientRect(); if(x<z.left-12||x>z.right+12||y<z.top-12||y>z.bottom+12)return null;
  let el=document.elementFromPoint(x,y), li=el&&$('mot').contains(el)?el.closest('.bz-l'):null;
  while(li&&gd.el&&gd.el.contains(li))li=li.parentElement.closest('.bz-l');   // never into itself
  li=li||$('mot').firstElementChild;
  const fa=[...li.children].filter(c=>c.dataset.n&&c!==gd.el);
  let i=0; for(const c of fa){const b=c.getBoundingClientRect();if(y>b.bottom+3||(y>=b.top-3&&x>(b.left+b.right)/2))i++;else break}
  return {li,i,av:fa[i]||null};
}
document.addEventListener('pointerdown',e=>{
  avale=false; if(e.button||gd)return;
  const f=e.target.closest('#bz-mot .bz-f'), g=e.target.closest('#braids [data-g]'); if(!f&&!g)return;
  gd={pid:e.pointerId,x:e.clientX,y:e.clientY,el:f,k:g&&g.dataset.g,src:f||g,id:f&&+f.dataset.n};
});
document.addEventListener('pointermove',e=>{
  if(!gd||e.pointerId!==gd.pid)return;
  const x=e.clientX,y=e.clientY;
  if(!gd.f){
    if(Math.hypot(x-gd.x,y-gd.y)<6)return;
    const c=document.createElement('span');c.id='bz-fant';c.className='bz-f m';c.innerHTML=gd.el?gd.el.innerHTML:gd.k==='com'?'<span>(<i>g</i>, <i>h</i>)</span>':gd.src.innerHTML;
    racine.append(c);gd.f=c;if(gd.el)gd.el.classList.add('pris');document.body.style.cursor='grabbing';
  }
  e.preventDefault();
  const z=$('mot'),b=z.getBoundingClientRect();if(x>b.left&&x<b.right){if(y<b.top+18)z.scrollTop-=6;else if(y>b.bottom-18)z.scrollTop+=6}
  gd.f.style.transform=`translate(${x+8}px,${y-46}px)`;
  gd.c=cible(x,y); gd.f.classList.toggle('jeter',!gd.c&&!!gd.el);
  if(gd.c)gd.c.li.insertBefore(marque,gd.c.av);else marque.remove();
  $('msg').textContent=gd.c?'Release to place the factor here.':gd.el?'Release to remove the factor.':'Drag it to the box to insert it.';
});
function finir(e,ok){
  if(!gd||e&&e.pointerId!==gd.pid)return;
  const d=gd; gd=null; marque.remove();
  if(!d.f)return;
  d.f.remove(); document.body.style.cursor=''; if(d.el)d.el.classList.remove('pris');
  avale=true; setTimeout(()=>{avale=false},0);   // ignore the click that follows a drag
  if(!ok){afficher();return}
  if(!d.c){if(d.el)retirer(d.id);else afficher();return}
  const ref=refDe(d.c.li), i=d.c.i;
  changer(()=>{
    let n; const l=liste(ref);
    if(d.el){const t=trouver(d.id);n=t.n;t.l.splice(t.l.indexOf(n),1)}else{n=noeud(d.k);if(d.k==='com')actif={id:n.id,c:'g',auto:1,suite:null}}
    l.splice(i,0,n); sel=n.id;
  });
}
document.addEventListener('pointerup',e=>finir(e,true));
document.addEventListener('pointercancel',e=>finir(e,false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gd)finir(null,false)});
document.addEventListener('click',e=>{
  if(avale){avale=false;return}
  const g=e.target.closest('#braids [data-g]'); if(g){poserNoeud(g.dataset.g);$('mot').scrollTop=1e4;return}
  if(!e.target.closest('#bz-mot'))return;
  const x=e.target.closest('.bz-f,.bz-l');
  if(x&&x.dataset.n){sel=+x.dataset.n;actif=null}else{actif=x?refDe(x):null;sel=actif?actif.id:null}
  afficher();
});
$('mot').addEventListener('keydown',e=>{
  const x=e.target.closest('.bz-f'); if(!x)return; const id=+x.dataset.n, d={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(e.key==='Enter'||e.key===' '){sel=id;actif=null;afficher()}
  else if(e.key==='Delete'||e.key==='Backspace')retirer(id);
  else if(d)changer(()=>{const {n,l}=trouver(id),i=l.indexOf(n),j=i+d;if(j>=0&&j<l.length){l.splice(i,1);l.splice(j,0,n)}sel=id});
  else return;
  e.preventDefault(); const y=$('mot').querySelector(`[data-n="${id}"]`);if(y)y.focus();
});
afficher();

let gl;
try{gl=new THREE.WebGLRenderer({antialias:true})}catch(e){$('err').hidden=false;$('aide').hidden=true}
if(gl){
const box=$('scene'), sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(32,1,.5,600);
box.prepend(gl.domElement); gl.setPixelRatio(Math.min(devicePixelRatio,2));
const ctl=new THREE.OrbitControls(cam,gl.domElement); ctl.enableDamping=true; ctl.dampingFactor=.12; ctl.minDistance=3;
// The wheel zooms only after a click in the view, so that it does not block the scrolling of the page.
ctl.enableZoom=false;
gl.domElement.addEventListener('pointerdown',()=>{ctl.enableZoom=true},true);
gl.domElement.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ctl.enableZoom=false});
sc.add(new THREE.HemisphereLight(0xffffff,0x8a8090,.85)); const sun=new THREE.DirectionalLight(0xffffff,.45); cam.add(sun); sun.position.set(-3,4,6); sc.add(cam);

const col=[0,1,2,3].map(()=>({plein:new THREE.MeshStandardMaterial({roughness:.55}),
  // second pass: draws only what is hidden by another strand
  fantome:new THREE.MeshBasicMaterial({transparent:true,opacity:.5,depthFunc:THREE.GreaterDepth,depthWrite:false})}));
const halo=new THREE.MeshBasicMaterial({side:THREE.BackSide}), trait=new THREE.LineBasicMaterial(), voile=new THREE.MeshBasicMaterial({transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});
const lire=v=>{const s=document.createElement('span');s.style.color=`var(${v})`;racine.append(s);const c=getComputedStyle(s).color;s.remove();return new THREE.Color(c)};
function theme(){
  col.forEach((m,k)=>{const c=lire('--c'+(k+1));m.plein.color=c;m.fantome.color=c});
  const b=lire('--bg');halo.color=b;gl.setClearColor(b);trait.color=lire('--soft');voile.color=lire('--soft');
}
theme();
const obs=new MutationObserver(theme);obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});


const gauche=new THREE.Group(), prod=new THREE.Group(); sc.add(gauche,prod);
class Courbe extends THREE.Curve{constructor(f,n){super();this.f=f;this.arcLengthDivisions=Math.max(200,n)}getPoint(t,o=new THREE.Vector3()){return o.set(...this.f(t))}}
const rect=new THREE.PlaneGeometry(4.1,1.5).rotateX(-Math.PI/2), bord=new THREE.EdgesGeometry(rect), bille=new THREE.SphereGeometry(R*1.35,24,16);
const vider=G=>{G.traverse(o=>{if(o.userData.jet)o.geometry.dispose()});G.clear()};
function ajouter(G,k,f,h,seg){   // strand of colour k, f(t) -> (x,z), height h
  const pt=t=>{const [x,z]=f(t);return [x,t*h,z]}, c=new Courbe(pt,seg);
  for(const [geo,mat] of [[new THREE.TubeGeometry(c,seg,R,16),col[k].plein],[new THREE.TubeGeometry(c,seg,R*1.6,10),halo]]){
    const m=new THREE.Mesh(geo,mat);m.userData.jet=1;G.add(m);
    if(mat!==halo){const x=new THREE.Mesh(geo,col[k].fantome);x.name='rx';x.visible=$('rx').checked;G.add(x)}
  }
  for(const t of [0,1]){const m=new THREE.Mesh(bille,col[k].plein);m.position.set(...pt(t));G.add(m)}
}
function plans(G,h){for(const y of [0,h]){const v=new THREE.Mesh(rect,voile),l=new THREE.LineSegments(bord,trait);v.position.y=l.position.y=y;if(!y)v.name=l.name='joint';G.add(v,l)}}

// HTML labels following the projection
let et=[]; const creer=(cls,h,c=0)=>{const s=document.createElement('span');s.className='et m '+cls;s.innerHTML=h;box.append(s);const o={s,p:new THREE.Vector3(),c,g:!!cls};et.push(o);return o};
const num=c=>[0,1,2,3].map(k=>{const o=creer('',k+1,c);o.s.style.color=`var(--c${k+1})`;return o});
const bas=[num(0),num(1)], haut=[num(0),num(1)]; let noms=[];

let HF=3.4, T=6.8, blocs=[], ten=null, vuIt=0, ecart=0;   // height of a factor, total height
const dessinerProduit=()=>{vider(prod);const X=ten.X;for(let k=0;k<4;k++)ajouter(prod,k,t=>lire2(X,k,t),T,Math.max(60,70*W.length));plans(prod,T);prod.position.y=-T/2};
function construire(){
  const m=Math.max(1,W.length), L=niveaux();
  T=m<3?m*3.4:6.8+2*Math.min(14,m-2)+1.3*Math.max(0,m-16); HF=T/m;
  vider(gauche); blocs=[]; noms.forEach(o=>o.s.remove()); et=et.filter(o=>!o.g);
  for(let n=0;n<m;n++){
    const G=new THREE.Group(), g=gens[W[n]];
    for(let k=0;k<4;k++){const p=L[n][k], fixe=!g||(g.j?p!==g.j:p!==g.i&&p!==g.i+1);
      ajouter(G,k,t=>g?brin(p,W[n],t):[p-2.5,0],HF,fixe?1:g.j?200:90)}
    plans(G,HF); blocs.push(G); gauche.add(G);
  }
  noms=W.map(k=>creer('g',html(k)));
  ten=tension(); ten.avancer(60); dessinerProduit(); vuIt=performance.now();
  placer();
}
function placer(){
  const m=blocs.length, pas=HF+ecart*.4*HF, tot=pas*(m-1)+HF, s=T/tot, f=niveaux()[W.length];   // the total height is kept constant
  gauche.scale.setScalar(s);
  blocs.forEach((G,n)=>{G.position.y=-tot/2+n*pas;if(n)G.children.forEach(o=>{if(o.name==='joint')o.visible=ecart>.01});if(noms[n])noms[n].p.set(2.5*s,s*(-tot/2+n*pas+HF/2),0)});
  const e=.03*T+.22;
  for(let k=0;k<4;k++)for(const c of [0,1]){const z=c?1:s;bas[c][k].p.set((k-1.5)*z,-T/2-e,0);haut[c][k].p.set((f[k]-2.5)*z,T/2+e,0)}
}
const vues={v0:[.42,.24],v1:[0,0]};
let vol=null, touche=false, vueCour=vues.v0;
const dist=()=>{const t=Math.tan(cam.fov*Math.PI/360),hp=box.clientHeight||400,d=Math.max((T/2+.03*T+.35)/(t*Math.max(.5,1-84/hp)),3/(t*cam.aspect))+.8;ctl.maxDistance=3*d;return d};
function poser(az,el){const d=dist();ctl.target.set(0,0,0);cam.position.set(d*Math.sin(az)*Math.cos(el),d*Math.sin(el),d*Math.cos(az)*Math.cos(el))}
ctl.addEventListener('start',()=>{touche=true;vol=null});
gl.domElement.addEventListener('wheel',()=>{if(ctl.enableZoom)touche=true},{passive:true});
const mq=matchMedia('(prefers-reduced-motion:reduce)');
function aller(az,el){
  if(mq.matches){poser(az,el);return}
  vol={t:performance.now(),a0:ctl.getAzimuthalAngle(),e0:Math.PI/2-ctl.getPolarAngle(),az,el,d0:cam.position.distanceTo(ctl.target),c0:ctl.target.clone()};
}
for(const id in vues)$(id).onclick=()=>{touche=false;vueCour=vues[id];aller(...vueCour)};
const taille=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;gl.setSize(w,h);cam.aspect=w/2/h;cam.updateProjectionMatrix();if(!touche&&!vol)poser(...vueCour)};
const ro=new ResizeObserver(taille);ro.observe(box);

// after a change of the word: same angle, reframed to the new height
redessiner=()=>{const T0=T;construire();if(T!==T0){dist();aller(vol?vol.az:ctl.getAzimuthalAngle(),vol?vol.el:Math.PI/2-ctl.getPolarAngle())}};
$('rx').onchange=e=>[gauche,prod].forEach(G=>G.traverse(o=>{if(o.name==='rx')o.visible=e.target.checked}));
let jeu=null;
const regler=v=>{ecart=v;$('ecart').value=v;placer()};
$('ecart').oninput=e=>{jeu=null;ecart=+e.target.value;placer()};
const jouer=()=>{if(mq.matches){regler(0);return}regler(1);jeu=performance.now()};
$('rejouer').onclick=jouer;

const q=new THREE.Vector3(), lisse=u=>u*u*(3-2*u);
let visible=true; const io=new IntersectionObserver(l=>{visible=l[l.length-1].isIntersecting});io.observe(box);   // no drawing while off screen
function image(now){
  if(!visible)return;
  if(ten&&!ten.fin){ten.avancer(10);if(ten.fin||now-vuIt>200){dessinerProduit();vuIt=now}}
  if(jeu!==null){const u=Math.min(1,Math.max(0,(now-jeu-700)/1800));regler(1-lisse(u));if(u===1)jeu=null}
  if(vol){const u=Math.min(1,Math.max(0,(now-vol.t)/600)),s=lisse(u),az=vol.a0+(vol.az-vol.a0)*s,el=vol.e0+(vol.el-vol.e0)*s,d=vol.d0+(dist()-vol.d0)*s;
    ctl.target.copy(vol.c0).multiplyScalar(1-s);
    cam.position.set(d*Math.sin(az)*Math.cos(el),d*Math.sin(el),d*Math.cos(az)*Math.cos(el)).add(ctl.target);if(u===1)vol=null}
  ctl.update();
  const w=box.clientWidth,h=box.clientHeight;
  gl.setScissorTest(true);   // two views side by side, same camera
  for(const c of [0,1]){gauche.visible=!c;prod.visible=!!c;gl.setViewport(c*w/2,0,w/2,h);gl.setScissor(c*w/2,0,w/2,h);gl.render(sc,cam)}
  const u=h/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(ctl.target));   // pixels per unit
  const tn=Math.max(11,Math.min(19,u*.62)), tg=Math.max(9,Math.min(26,u*HF*.6,w/16)), serre=u*HF<9;
  for(const o of et){q.copy(o.p).project(cam);o.s.style.fontSize=(o.g?tg:tn)+'px';o.s.style.transform=`translate(${(q.x+1+2*o.c)*w/4}px,${(1-q.y)*h/2}px) translate(-50%,-50%)`;o.s.style.visibility=Math.abs(q.x)>.97||o.g&&serre?'hidden':''}
}
construire(); taille(); poser(...vues.v0);
gl.setAnimationLoop(image); jouer();
}
})();
