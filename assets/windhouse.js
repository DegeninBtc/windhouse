
const HILLS="assets/hills.png", CAD="assets/plan.png";
const T=THREE,$=id=>document.getElementById(id),canvas=$('world');
let seed=1593;function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene(), main=new T.Group(), shell=new T.Group(), ceiling=new T.Group(), deco=new T.Group();
scene.add(main,shell,ceiling,deco)
function group(p,x=0,y=0,z=0,a=0){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;(p||main).add(g);return g}
const colorMap={wood:'#b77746',oak:'#dca66c',walnut:'#704431',brass:'#be8846',cream:'#fff0cc',sage:'#82987e',terra:'#b65537',light:'#ffde8d',fire:'#ff8d30',plaster:'#ffefcf',panel:'#91a388',caramel:'#925636',bread:'#f7ca7e',teak:'#995936',sky:'#93cfdb'}
const meshMat=new T.MeshBasicMaterial(),geos=new Map()
function cached(key,b){if(!geos.has(key))geos.set(key,b());return geos.get(key)}
function put(p,x,y,z,geo,m,sx=1,sy=1,sz=1){
 const v=new T.Mesh(geo,meshMat);v.position.set(x,y,z);v.scale.set(sx,sy,sz);v.userData.paint=m;(p||main).add(v);return v
}
function box(p,x,y,z,w,h,d,m,r=0){
 let geo=cached('b',()=>new T.BoxGeometry());
 if(r>.09&&Math.min(w,h,d)>.25){
  r=Math.min(r,w*.498,h*.498,d*.498)
  geo=cached([w,h,d,r].join(','),()=>{
   const n=r>2.6?5:3,g=new T.BoxGeometry(w,h,d,n,n,n),v=g.attributes.position,norm=g.attributes.normal;
   for(let i=0;i<v.count;i++){
    let a=new T.Vector3().fromBufferAttribute(v,i),b=new T.Vector3(),f=new T.Vector3();
    for(let [k,s] of [['x',w],['y',h],['z',d]]){
     b[k]=Math.sign(a[k])*(s*.5-r);
     f[k]=Math.sign(a[k])*Math.max(0,(Math.abs(a[k])/s-.5/n)*2*n/(n-1))
    }
    f.normalize();b.addScaledVector(f,r);v.setXYZ(i,b.x,b.y,b.z);norm.setXYZ(i,f.x,f.y,f.z)
   }return g
  });return put(p,x,y,z,geo,m)
 }
 return put(p,x,y,z,geo,m,w,h,d)
}
function cyl(p,x,y,z,t,b,h,m,n=16){
 let r=Math.max(.001,t,b),a=t/r,c=b/r;return put(p,x,y,z,cached('c'+[a,c,n],()=>new T.CylinderGeometry(a,c,1,n)),m,r,h,r)
}
function ball(p,x,y,z,a,b,c,m){let n=Math.max(a,b,c)>7?16:10;return put(p,x,y,z,cached('s'+n,()=>new T.SphereGeometry(1,n,n/2+1)),m,a,b,c)}
function rod(p,a,b,r,m){let d=new T.Vector3(...b).sub(new T.Vector3(...a)),g=cyl(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,d.length(),m,8);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return g}
function torus(p,x,y,z,r,t,m){let g=put(p,x,y,z,cached('t'+[r,t],()=>new T.TorusGeometry(r,t,6,r<5?16:28)),m);g.rotation.x=Math.PI/2;return g}
function plant(p,x,y,z,h){
 const g=group(p,x,y,z,rng()*6.2),b=h*.28,r=h*.144,m=['#ab583f','#d7844d','#fbdbab','#628c7c'][Math.floor(rng()*4)]
 cyl(g,0,b/2,0,r,r*.7,b,m);cyl(g,0,b*.9,0,r*1.09,r*1.06,b*.17,m);cyl(g,0,b+.02,0,r*.92,r*.92,.18,'#593d27')
 for(let i=0;i<(h<25?9:16);i++){
  let a=i*2.4,t=i/16,L=h*(.18+rng()*.08),e=h*(.12+t*.20)*(.52+rng()*.48),dy=h*(.8-t*.48);
  let q=group(g,0,0,0,a);rod(q,[0,b*.7,0],[e*.8,dy,0],Math.max(.16,h*.008),'#56692e')
  let leaf=ball(q,e,dy,0,L*.23,L*.72,L*.33,['#365e3d','#759536','#89aa43','#4c7937','#abc04d'][i%5]);leaf.rotation.z=-.54-t*1.42;leaf.rotation.y=rng()*.65;
 }
 return g
}
function books(p,x,y,z,w,h,d){
 let g=group(p,x,y,z),u=-w/2;
 while(u<w/2-1.5){
 let a=Math.min(w/2-u,h*(.14+rng()*.23)),b=h*(.62+.36*rng()),q=d*(.83+.17*rng()),c=['#bf6539','#748e88','#92453b','#d2a658','#39545c','#628362','#bc8150','#e7cba4'][Math.floor(rng()*8)];
 box(g,u+a/2,y*0+b/2,0,a*.98,b,q,c);
 if(rng()>.28)box(g,u+a/2,b*.72,q/2,a*.85,b*.045,.2,'#f6d799');u+=a+.12
 }return g
}
function mug(p,x,y,z,c='cream'){
 let g=group(p,x,y,z,rng()*1.5-.75);cyl(g,0,2.7,0,2.9,2.35,5.4,c);cyl(g,0,5.42,0,2.46,2.5,.035,'#582e1e');torus(g,0,5.4,0,2.72,.24,c);torus(g,3.02,3,0,1.66,.52,c).rotation.x=0;return g
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
function bake(parts,volume){
 parts.updateMatrixWorld(true);let nv=0,ni=0;
 parts.traverse(m=>{if(m.isMesh){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index?.count||m.geometry.attributes.position.count}})
 let ps=new Float32Array(nv*3),ns=new Float32Array(nv*3),cs=new Float32Array(nv*4),ind=new Uint32Array(ni),n=0,k=0;
 const normal=new T.Matrix3(),v=V(),col=new T.Color(),bounds=new T.Box3();
 parts.traverse(m=>{
  if(!m.isMesh)return
  let geo=m.geometry,p=geo.attributes.position,no=geo.attributes.normal,mat=m.userData.paint||'cream',code=colorMap[mat]||mat;
  let kind=m.userData.mode??(['wood','walnut','oak','teak','caramel'].includes(mat)?1:mat==='brass'?2:mat==='light'?3:mat==='fire'?4:mat==='plaster'?5:0);
  col.set(code).convertLinearToSRGB();let jitter=1+(rng()-.5)*.042;normal.getNormalMatrix(m.matrixWorld);
  bounds.makeEmpty()
  for(let i=0;i<p.count;i++){
   let j=n+i;v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);v.toArray(ps,j*3);bounds.expandByPoint(v);
   v.fromBufferAttribute(no,i).applyNormalMatrix(normal).toArray(ns,j*3);
   cs[j*4]=col.r*jitter;cs[j*4+1]=col.g*jitter;cs[j*4+2]=col.b*jitter;cs[j*4+3]=kind
  }
  if(volume&&kind!==3&&kind!==4)occlude(bounds);
  if(geo.index)for(let i=0;i<geo.index.count;i++)ind[k++]=n+geo.index.array[i];else for(let i=0;i<p.count;i++)ind[k++]=n+i;
  n+=p.count;
 })
 let g=new T.BufferGeometry();for(let [id,data,size] of [['position',ps,3],['normal',ns,3],['tone',cs,4]])g.setAttribute(id,new T.BufferAttribute(data,size))
 g.setIndex(new T.BufferAttribute(ind,1));parts.clear();let mesh=new T.Mesh(g,paintMat);parts.add(mesh);return mesh
}
const vx=320,vy=48,vz=264,vol=new Uint8Array(vx*vy*vz);
function occlude({min:a,max:b}){
 let f=Math.floor,X=f(a.x/4),Y=Math.max(0,f((a.y+6)/4)),Z=f(a.z/4),A=f(b.x/4),B=Math.min(vy-1,f((b.y+6)/4)),C=f(b.z/4);
 if(A-X+C-Z+B-Y<3||X<0||A>=vx||Z<0||C>=vz)return;
 for(let z=Z;z<=C;z++)for(let y=Y;y<=B;y++){
  let i=(z*vy+y)*vx;vol.fill(255,i+X,i+A+1)
 }
}

const collisions=[],pi=Math.PI;
function block(x1,z1,x2,z2){collisions.push([x1,z1,x2,z2])}
function apt(){
const plank=(x1,z1,x2,z2,m='wood')=>{
 box(main,(x1+x2)/2,-6,(z1+z2)/2,x2-x1,10.9,z2-z1,'walnut');
 let c=0;
 for(let i=x1;i<x2;){
  let w=Math.min(x2-i,m=='wood'?12:20);
  for(let j=z1;j<z2;){
   let h=Math.min(z2-j,m=='wood'?(j==z1?34+(c*41)%97:95+rng()*60):20)
   let col=m=='wood'?['#c48451','#ce9059','#d59861','#c78955','#d99f69','#d09562'][Math.floor(rng()*6)]:m=='tile'?['#d8caa7','#e0cfb1'][(Math.round((j-z1)/20)+c)%2]:['#c7c8ad','#dbd4b7'][Math.round(rng())]
   box(main,i+w/2,-.31,j+h/2,w-.10,.62,h-.09,col).userData.mode=m=='wood'?6:0
   j+=h
  }i+=w;c++
 }
}
plank(92,618,296,905);plank(182,344,296,618,'tile');plank(296,370,944,905);plank(296,138,670,370,'tile');plank(296,23,478,138,'tile')
plank(670,90,890,370);plank(890,90,1031,263,'bath');plank(890,263,1031,370);plank(1031,90,1258,370);plank(944,370,1150,551);plank(1150,370,1258,551,'bath')
plank(944,551,1023,731);plank(1023,551,1258,705,'bath');plank(1023,705,1232,731,'bath');plank(937,731,1232,1013)
function line(x1,z1,x2,z2,t=14,what=0,span=1) {
 const h=Math.hypot(z2-z1,x2-x1),x=(x1+x2)*.5,z=(z1+z2)*.5,isZ=x1===x2,g=group(shell,x,0,z,isZ?-pi/2:0)
 if(what!==1)block(Math.min(x1,x2)-(isZ?t/2:0),Math.min(z1,z2)-(isZ?0:t/2),Math.max(x1,x2)+(isZ?t/2:0),Math.max(z1,z2)+(isZ?0:t/2))
 if(!what){
  box(g,0,89,0,h,178,t,'plaster')
  box(g,0,4.7,0,h+.14,9.4,t+2,'teak',.35)
  box(g,0,10,0,h+.15,1.45,t+2.3,'oak')
  box(g,0,172.5,0,h+.3,11,t+3.3,'wood')
  box(g,0,166,0,h+.2,2,t+5,'walnut')
  for(let i=0;i<Math.ceil(h/155);i++)
   box(g,-h/2+4+i*h/Math.ceil(h/155),88,0,Math.min(h,7.3),176,t+1.35,'wood')
 }else if(what==1){
  box(g,0,161.5,0,h,33,t,'plaster');box(g,0,144,0,h,5,t+2,'walnut')
  for(let s of [-1,1]){
   box(g,s*(h/2-1.3),73,0,3.6,146,t+2.3,'teak')
   box(g,s*(h/2-1.5),140,0,5.4,10,t+3,'wood',.6)
   box(g,s*(h/2-1.5),7.4,0,5.3,14.8,t+2.5,'walnut')
  }box(g,0,.5,0,h,1,t-1,'oak')
 }else{
  let b=what==2?8:66, H=162-b;
  box(g,0,b/2,0,h,b,t,'plaster');box(g,0,b,0,h+1,3,t+4,'wood');
  box(g,0,169.5,0,h,17,t,'teak')
  box(g,0,160.5,0,h,3,t+2,'oak')
  let n=Math.max(2,Math.round(h/68))
  for(let i=0;i<=n;i++){
   const u=(i-n/2)*(h-4)/n;
   box(g,u,b+H/2,0,4,H,t*.62,'teak')
   box(g,u,b+H/2,0,1.9,H,t*.80,'oak')
   if(i>0)box(g,u-(h-4)/n/2,b+H/2,0,1.4,H,2,'wood')
  }
  for(let y of [b+H*.8,b+.18*H])box(g,0,y,0,h,2.6,4.5,'teak')
  if(what==2&&h>88){
   rod(g,[-h*.5,164,span*9],[h*.5,164,span*9],1.1,'brass')
   let count=Math.max(2,Math.floor(h/205)+1)
   for(let i=0;i<count;i++){
    let u=(i/(count-1)-.5)*(h-23)
    for(let j=-3;j<=3;j++){
     let f=group(g,u+j*4,0,(10+1.3*Math.sin(j*1.8))*span)
     box(f,-j*.6,111,0,4.7,101,3.8,j%2===0?'#f4d9a8':'#fff3d4',1.8).rotation.z=-j*.013
     box(f,-j*.28,33,0,4.95,59,3.9,j%2===0?'#f4d9a8':'#fff3d4',1.65).rotation.z=j*.026
     torus(f,0,163,0,2.4,.44,'brass').rotation.z=pi/2
    }
    box(g,0+u,61,10*span,21,5,9,'#a4603a',1.9)
   }
  }
 }
 return g
}
const H=(z,a,b,t=14,k=0,s=1)=>line(a,z,b,z,t,k,s), D=(x,a,b,t=14,k=0,s=1)=>line(x,a,x,b,t,k,s)
D(99,618,905);H(625,106,196);D(189,344,618);H(351,196,296);
H(898,106,296,14,2,-1);D(303,730,905);D(303,664,730);H(665,189,236,9);H(665,236,290,9,1);H(665,290,310,9);
D(333,475,585,8);H(477,196,337,8);H(585,196,235,8);H(585,235,290,8,1);H(585,290,337,8);
D(303,23,151);D(303,151,292,14,3,-1);D(303,292,378);H(30,310,463,14,3);D(470,23,144);
H(138,310,355);H(138,355,416,12,1);H(138,416,531);H(138,531,631,14,3);H(138,631,666);H(371,310,350)
D(670,90,378);H(97,677,883,14,2);H(97,883,983,14,3);H(97,983,1038);H(97,1038,1215,14,2);H(97,1215,1258)
D(890,104,270);D(890,270,323,14,1);D(890,323,374);H(371,677,951);H(371,951,1017,12,1);H(371,1017,1082);H(371,1082,1134,12,1);H(371,1134,1244)
H(260,897,954,9);H(260,954,1000,9,1);H(260,1000,1024,9);D(1030,104,270);D(1030,270,323,14,1);D(1030,323,551)
D(1251,104,387);D(1251,387,500,14,3);D(1251,500,562);D(1251,562,655,14,3);D(1251,655,706);
D(1148,379,439,9);D(1148,439,489,9,1);D(1148,489,545,9);H(484,1152,1186,6,1);H(484,1186,1244,6)
H(551,911,961);H(551,961,1017,14,1);H(551,1017,1244)
D(1027,558,610,9);D(1027,610,658,9,1);D(1027,658,731,9);H(660,1032,1065,7);H(660,1065,1116,7,1);D(1116,663,724,7);H(660,1116,1168,7,1);H(660,1168,1244,7);H(727,1032,1231,9)
H(698,1223,1250);D(1224,705,1013);H(1006,951,1190,14,2,-1);H(1006,1190,1217);D(944,852,1013);D(910,474,898,8);H(478,910,951,8);D(948,480,547,8);
H(898,310,761,14,2,-1);H(898,761,913,14,2,-1);H(898,913,945);D(941,552,865,12);H(854,910,941,9);
for(let [x,z,w,d] of [[92,618,211,287],[182,344,121,274],[303,23,174,114],[303,137,368,235],[303,372,641,533],[671,90,587,282],[944,372,314,333],[944,705,288,308]]){
 box(ceiling,x+w/2,181,z+d/2,w,6,d,'#fff1d4')
}
// Retracted kitchen panels on a timber lintel.
box(ceiling,485,161,370,284,10,11,'wood')
for(let x of [349,645]){
 let panel=group(shell,x,0,369);
 for(let y of [5,35,92,136,153])box(panel,0,y,0,37,y===5?7:3,4.5,'teak')
 for(let u of [-17,0,17])box(panel,u,78,0,3.5,156,4.8,'teak')
 box(panel,0,18,0,34,29,3,'oak')
 box(panel,x===349?16:-16,64,3,2.3,15,3,'brass',.7)
 block(x-18,366,x+18,372)
}
function beam(x,z,w,d){box(ceiling,x,171,z,w,14,d,'teak',.65);box(ceiling,x,164,z,w+.3,1.5,d+.3,'wood')}
for(let x of [350,550,762,904])beam(x,632,12,516)
for(let z of [382,650,876])beam(610,z,612,10)
for(let [x,z,w] of [[785,222,205],[1138,237,208],[1084,771,265],[1084,958,265],[489,201,356],[488,360,356],[198,748,190]])beam(x,z,w,8)
for(let [x,z] of [[343,431],[801,412],[976,460],[977,660],[259,615],[976,303],[394,827]]){
 cyl(ceiling,x,176,z,9,9,3,'brass');ball(ceiling,x,174,z,7.2,3,7.2,'light')
}
for(let z of [705,776,847]){
 let g=group(main,310,0,z,pi*.5)
 box(g,0,58,1,71,116,2,'walnut')
 for(let u of [-34,34])box(g,u,58,13,2.8,116,26,'teak')
 for(let j=0;j<6;j++){
  box(g,0,j*22+4,13,71,2.6,26.2,'wood')
  if(j<5){books(g,-13,5.4+j*22,13,35,18,15)
   if((j+z)%3===0)plant(g,18,5.4+j*22,13,20);else books(g,17,5.4+j*22,11,22,18,13)}
 }if(z==776)plant(g,11,116,13,43)
}
function art(x,y,z,w,h,rot,theme=0){
 let g=group(shell,x,y,z,rot);
 box(g,0,0,0,w,h,2.2,'walnut',.6);box(g,0,0,1.2,w-3,h-3,.5,'cream');box(g,0,0,1.55,w-10,h-10,.5,theme?'#586e76':'#9cbfc3')
 let k=ball(g,w*.19,h*.12,2,w*.076,w*.076,.32,'#ffdfa2')
 for(let i=0;i<4;i++){
  let xx=(i%2==0?-1:1)*.14*w;
  ball(g,xx,(-.125-i*.043)*h,2+i*.33,w*.26,h*(.18-i*.02),.35,['#506573','#598673','#c0c579','#d7a462'][i])
 }
 for(let j=0;j<7;j++){let u=w*(rng()-.5)*.6;box(g,u,h*(-.22),3.38,1,10,.5,'walnut');ball(g,u,-h*.10,3.6,1.8+rng()*1.5,rng()*6+4,.4,'#355743')}
}
art(787,96,379,72,48,0)
for(let x of [721,853]){
 let g=group(shell,x,0,379);
 box(g,0,92,2,6,18,4,'walnut',.8);rod(g,[0,92,2],[0,93,11],1.35,'brass')
 cyl(g,0,99,11,5.4,8.3,11,'light');torus(g,0,93.5,11,8.25,.54,'brass')
}
art(302,99,758,72,52,-pi*.5,1)
art(898,92,180,48,44,pi*.5)
art(1021,98,444,72,49,-pi*.5,1)
art(948,101,649,80,51,pi*.5)
for(let j=0;j<10;j++){
 let z=495+j*36;
 box(shell,927,83,z,24,166,35.8,'wood');
 box(shell,939.5,87,z,1.5,144,30,'oak')
 box(shell,940.5,87,z,1.5,139,26,'teak')
}
block(918,481,951,856)
block(310,664,337,888);block(912,474,949,852)
}

// Furnishings for the eastern bedrooms. Local +Z always points away from the headboard.
function buildEast(){
  const root=group(null,0,0,0), pi=Math.PI, S=Math.sin,C=Math.cos;
  const bedlinen='#ffefd3', milk='#fff5db', leaf='#647850', cedar='#88482e',
    sea='#375261', ink='#344654', honey='#edb85b', clay='#c16a55',
    mint='#829a75', porcelain='#faf1d9', glass='#b0ccbf', greenTile='#739993';
  const B=box,E=ball,Y=cyl,T=torus,R=rod,G=group;
  const frame=(p,x,y,z,w,h,c='walnut',r=1.9,d=1.6)=>{
    for(const a of [-1,1]){
      B(p,x+a*(w-r)/2,y,z,r,h,d,c,.24);
      B(p,x,y+a*(h-r)/2,z,w-r*2,r,d,c,.24);
    }
  };
  const disk=(p,x,y,z,r,c,t=.58)=>{
    const o=Y(p,x,y,z,r,r,t,c,24); o.rotation.x=pi/2;
    return o;
  };
  function stems(p,x,y,z,k=1){
    const g=G(p,x,y,z); g.scale.set(k,k,k);
    E(g,0,5,0,5.1,5.3,5.1,'#86a495'); Y(g,0,9,0,2.3,2.9,5,'#88a899');
    T(g,0,11.5,0,2.3,.47,'brass'); T(g,0,5,0,5.08,.26,milk);
    for(let i=0;i<6;i++){
      let a=i*2.4,dx=S(a)*((i%3)*3+2),dz=C(a)*4.5,h=19+rng()*9;
      R(g,[0,8.9,0],[dx,h,dz],.26,leaf);
      const leaflet=E(g,dx*.8+(i%2?2:-2),h*.76,dz*.79,1.4,3.75,1.2,i%2?leaf:mint);
      leaflet.rotation.z=i%2?-.85:.94;
      const f=G(g,dx,h,dz,a*.52);
      const col=[milk,'#ec9170','#f5d289'][i%3];
      for(let j=0;j<5;j++){
        const u=2*pi*j/5;
        E(f,S(u)*1.55,C(u)*1.55,0,1.13,1.53,.8,col).rotation.z=-u;
      }
      E(f,0,0,.68,.92,.92,.72,'#cb773a');
    }
  }
  function bookPile(p,x,y,z,n=3){
    let y0=y;
    for(let j=0;j<n;j++){
      const g=G(p,x+S(j*2),y0,z,(j%2?-.11:.14)+j*.05);
      let cl=[sea,cedar,leaf,clay][j%4],h=1.4+rng()*.94;
      B(g,0,h*.5+.3,0,13,h,9,bedlinen,.25);
      B(g,-6.55,h*.5+.3,0,.95,h+.48,9.35,cl,.34);
      for(const q of [0,h+.43]) B(g,0,q+.12,0,13.8,.36,9.55,cl,.15);
      y0+=h+.65;
    }
  }
  function lamp(p,x,y,z,k=1){
    const g=G(p,x,y,z);g.scale.set(k,k,k);
    Y(g,0,1,0,5.8,6.6,2,'walnut');Y(g,0,2.4,0,4.6,5.5,1.1,'brass');
    E(g,0,7.5,0,5.1,6.2,5.1,greenTile);T(g,0,7,0,5.1,.25,milk);
    Y(g,0,15,0,1.32,1.45,9,'brass');
    Y(g,0,22,0,6.8,11,12,'light',20);
    for(const [y1,a] of [[16,11],[28,6.8]]) T(g,0,y1,0,a,.56,'brass');
    for(let j=0;j<10;j++){
      let a=j*pi/5; R(g,[6.8*S(a),27.96,6.8*C(a)],[11*S(a),16,11*C(a)],.16,'#d99e59');
    }
    Y(g,0,28,0,.57,.57,4,'brass');E(g,0,30,0,1.03,1.23,1.03,'brass');
    R(g,[4.1,18,0],[4.1,11,0],.2,'brass');E(g,4.1,10.9,0,.63,1,.63,'brass');
  }
  function nightstand(p,x,z,style=0){
    const g=G(p,x,0,z);
    for(const s of [-1,1])for(const t of [-1,1]) Y(g,s*12.3,4.2,t*11.8,1.35,.91,8,'walnut');
    B(g,0,17,0,31,21,29,'wood',1.35); B(g,0,28,0,33.2,2.6,31.2,'walnut',1.15);
    for(const y of [12,22]){
      B(g,0,y,14.7,27.5,8.9,1.45,'oak',.7);
      E(g,0,y,16.3,1.25,1.12,1.35,'brass');
    }
    if(style===1)stems(g,0,29.4,0);
    else lamp(g,-2.5,29.4,-1.9);
    if(!style)bookPile(g,8.2,29.4,9.35,2);
    if(style===2)mug(g,8,29.45,9.5,'cream');
  }
  function landscape(p){
    const g=G(p,0,99,5.6);
    B(g,0,0,0,91,52,2.3,'walnut',.85);
    B(g,0,0,1.24,87.5,48.5,.6,'#f4dfbd');
    frame(g,0,0,1.84,88,49,'brass',.92,1.16);
    B(g,0,0,1.7,80,41,.52,'#90bdc3');
    disk(g,-20,10.5,2.14,6.2,'#ffe296',.47);
    for(let i=0;i<4;i++){
      const x=-29+i*15.2,y=7+i%3*4;
      E(g,x,y,2.45,8.9,1.24,.36,bedlinen); E(g,x+2,y+1.3,2.44,4.8,1.8,.4,bedlinen);
    }
    for(const [x,y,r,h,color,z] of [
      [-17,-9,22.5,12,'#668e8c',2.75],[10,-7,18,13,'#5d8580',2.81],[27,-9,12.6,13,'#708e7d',2.95],
      [-27,-11,12.9,11.5,'#88a372',3.1],[-5,-10,21,10,'#98ad68',3.3],
      [19,-13,20.6,10,'#d8b14e',3.55],[-18,-15.2,21.8,6.6,'#628853',3.9],[13,-17,25,4.9,'#72904e',4.05]
    ])E(g,x,y,z,r,h,.52,color);
    // Mat covers the curved hill edges, like a picture behind a cut paper mount.
    B(g,0,-23.1,4.22,85,6.1,.65,'#f4dfbd');
    for(const a of [-1,1])B(g,a*41.4,-6,4.15,3.72,32,.58,'#f4dfbd');
    frame(g,0,0,4.6,81.2,41.5,'wood',1.25,.8);
    frame(g,0,0,4.65,91,52,'walnut',2.3,1.2);
    for(const [x,y,h] of [[-31,-8,12],[-26,-6,14],[-8,-9,8],[-4,-8,10],[24,-11,16],[29,-12,18],[34,-12,12]]){
      B(g,x,y+h*.28,4.77,.68,h*.67,.66,cedar);
      E(g,x,y+h*.63,4.75,2.1,h*.42,.64,leaf);
    }
    B(g,11,-7.2,4.8,12,6,.8,milk);B(g,14,-1.25,4.72,1.5,5,.59,cedar);
    B(g,11,-3.4,4.9,14,2.45,.86,clay);
    B(g,11,-1.9,4.98,9,1.8,.78,cedar);
    B(g,10,-8.4,5.46,2.24,3.8,.4,cedar);
    for(const x of [6.8,14.4])B(g,x,-6.9,5.55,1.55,2,.4,honey);
  }
  function stars(p){
    const g=G(p,0,100,1.8);
    B(g,0,0,0,73,52,2.72,'wood',.95);
    B(g,0,0,1.47,69,48,.52,'#213f55');
    frame(g,0,0,1.97,68,47,'brass',.69,.86);
    for(let i=0;i<29;i++)disk(g,rng()*63-31.5,rng()*42-21,2.07,.25+rng()*.38,i%2?milk:honey,.36);
    disk(g,-20,10,2.45,7.1,'light');
    disk(g,-17.2,12.1,3.04,6.55,'#213f55');
    const points=[[-23,-3],[-15,-9],[-6,-8],[1,0],[8,8],[23,9],[20,-3],[1,0]];
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];
      if(i)R(g,[points[i-1][0],points[i-1][1],2.39],[x,y,2.39],.24,'#bdd4bf');
      if(i<7)disk(g,x,y,2.67,1.11,honey);
    }
    for(const x of [-2,23]){
      B(g,x,-15,2.33,.51,5,.48,bedlinen); B(g,x,-15,2.34,4,.56,.48,bedlinen);
    }
  }
  function meadow(p){
    for(let j=-1;j<=1;j++){
      const g=G(p,j*30,95+(j===0?6:0),1);
      B(g,0,0,0,26.8,41,1.89,'walnut',.54);
      B(g,0,0,1.1,24,38,.6,bedlinen);
      frame(g,0,0,1.67,21.3,35,'oak',.75,.65);
      const c=['#cc795c','#e4a84a','#b57872'][j+1];
      for(const [dx,dy] of [[-5,2],[2,10],[5,0]]){
        R(g,[0,-14,1.8],[dx,dy,1.8],.31,leaf);
        E(g,dx*.49+1.7,-6+dy*.44,2.08,1.2,3.67,.42,mint).rotation.z=-.62;
        E(g,dx*.49-1.86,-7+dy*.44,2.22,1.1,3.4,.41,leaf).rotation.z=.67;
        for(let i=0;i<5;i++){
          let a=i*2*pi/5;
          E(g,dx+S(a)*2.05,dy+C(a)*2.05,2.41,1.19,2.22,.49,c).rotation.z=-a;
        }
        E(g,dx,dy,2.93,1.27,1.31,.5,honey);
      }
    }
  }
  function bed(p,w,L,kind){
    const col=[mint,'#426677','#c1775e'][kind], stripe=['#bbcb9b','#7d9b9a','#e4ac80'][kind],
      accent=[honey,honey,'#779469'][kind],a=w/2;
    // Bedstead with hand-turned end posts, paneled head and a double welt mattress.
    for(const i of [-1,1]){
      for(const j of [6,L-7])Y(p,i*(a-5),7,j,2.84,2.27,14,'walnut');
      Y(p,i*(a-2.5),31,4,2.5,2.9,61,'walnut');
      E(p,i*(a-2.5),62.3,4,3.27,3.9,3.27,'oak');
      T(p,i*(a-2.5),58.3,4,2.74,.65,'brass');
    }
    B(p,0,34.5,4,w-6,47,4.94,'wood',2.25);
    B(p,0,58.2,4,w-1,4.37,6.7,'walnut',1.91);
    for(let j=-1;j<=1;j++){
      const width=(w-15)/3,x=j*(width+1);
      B(p,x,42,6.62,width-1,25.5,1.53,'oak',.76);
      frame(p,x,42,7.36,width-1.2,25.3,'walnut',1.2,1.07);
    }
    B(p,0,14,L/2+3,w,12,L-4,'walnut',3.21);
    B(p,0,17,L/2+4,w+1.9,4,L-4,'wood',1.71);
    B(p,0,24.8,L/2+3,w-5,12.8,L-7,bedlinen,5.3);
    B(p,0,23,L*.5+3,w-4,1.1,L-6,'#dec7a6',.54);
    B(p,0,31.7,L*.5+21,w+1.3,12,L-40,milk,5.97);
    B(p,0,35.7,51,w+2,8.2,18.4,'#f1ddbd',3.96);
    B(p,0,39.6,55,w-6,.88,1.3,'#d8b697',.4);
    for(let i of [-1,1]){
      let q=G(p,i*(a*.46),40,20,i*.065);
      B(q,0,0,0,w*.44,16,28,milk,7.86).rotation.x=.51;
      B(q,0,-.85,9.36,w*.39,12.5,23,bedlinen,6.15).rotation.x=.46;
      const cushion=G(p,i*a*.31,43,34,i*.15);
      B(cushion,0,0,0,22,20,10,i<0?col:accent,4.91).rotation.x=-.27;
      E(cushion,0,0,4.96,.99,.95,.53,'brass');
    }
    const z0=L-26, span=36;
    B(p,0,38.4,z0,w+3,4.2,span,col,1.97);
    // Woven cross-stripes wrap down the sides of the quilt.
    for(const i of [-1,1]){
      B(p,(a+.98)*i,32.4,z0,2.72,15.1,span,col,1.27);
      for(let j=0;j<11;j++) Y(p,i*(a+1.09),23.65,z0-15+j*3,.52,.82,3.11,bedlinen,7);
    }
    for(let x=0;x<=w*.5-2;x+=10){
      for(let i=x?-1:1;i<=1;i+=2) B(p,x*i,40.51,z0,1.48,.34,span-.8,stripe,.13);
    }
    for(const dz of [-15,-12,-4,4,12,15]){
      let c=Math.abs(dz)===15?bedlinen:stripe;
      B(p,0,40.72,z0+dz,w+3,.27,1.18,c,.12);
      for(const sign of [-1,1]) B(p,(a+2.38)*sign,32.19,z0+dz,.33,14.2,1.16,c,.14);
    }
    if(kind===0) landscape(p);
    if(kind===1) stars(p);
    if(kind===2) meadow(p);
  }
  function chair(p,x,z,rot,clr,accent){
    const g=G(p,x,0,z,rot);
    for(const s of [-1,1])for(const t of [-1,1]) R(g,[s*17,1,t*16],[s*14,16,t*13],2.15,'walnut');
    B(g,0,16,0,44,14,42,clr,6.72);
    B(g,0,35,-16.4,47,49,13,clr,6.4).rotation.x=-.16;
    B(g,0,23,3.1,37,10.7,33.4,'#f6d9a2',5.31);
    for(const q of [-1,1]){
      B(g,q*20.2,28.8,0,11,23,43,clr,5.4);
      B(g,q*20.2,39.7,0,11.5,4,39,'wood',1.88);
    }
    B(g,1,37,-5,24,22,10,accent,4.85).rotation.set(-.36,-.09,.22);
    E(g,1,37,.25,1.22,1.24,.72,honey);
    for(let i of [-1,0,1])E(g,10*i,51,-12.1,.98,.97,.5,'walnut');
  }
  function mat(p,x,z,w,d,c,trim){
    B(p,x,.65,z,w,1.12,d,c,.52);
    for(const s of [-1,1]){
      B(p,x+s*(w/2-4),1.3,z,2,.36,d-6,trim);
      B(p,x,1.3,z+s*(d/2-4),w-10,.36,2,trim);
      B(p,x+s*(w/2-8),1.29,z,.55,.24,d-16,trim);
      B(p,x,1.29,z+s*(d/2-8),w-17,.24,.55,trim);
      for(let i=-5;i<=5;i++)B(p,x+i*w*.079,1.22,z+s*(d*.5-13),3.72,.42,3.72,trim).rotation.y=pi/4;
    }
  }
  function wardrobe(p,w,h,d,n,c='wood'){
    const dx=w/n;
    B(p,0,h/2,0,w,h,d,'walnut',.85);
    B(p,0,h-1.2,0,w+2.35,4.3,d+2.3,'wood',.93);
    B(p,0,h-5,d/2,w+1,2.1,3,'oak',.42);
    B(p,0,4,d/2,w+1,4.1,2.4,'wood',.62);
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*dx;
      B(p,x,h*.5,d*.5,dx-1,h-12,2.74,c,.59);
      for(const [y,b] of [[h*.64,h*.53],[h*.205,h*.24]]){
        frame(p,x,y,d*.5+1.36,dx-6,b,'oak',1.39,1.3);
      }
      const u=x+(i%2?-1:1)*(dx*.5-5);
      R(p,[u,h*.38,d*.5+3.7],[u,h*.46,d*.5+3.7],.76,'brass');
      for(const y of [h*.38,h*.46])R(p,[u,y,d*.5],[u,y,d*.5+3.7],.8,'brass');
    }
  }
  // Master bedroom. A quiet place by the picture windows.
  const main=G(root,1212,0,850,-pi/2);
  mat(root,1084,849,171,196,'#a9aa81','#f1dcaf');
  bed(main,116,138,0);
  nightstand(main,-77.8,16.7);nightstand(main,77.8,16.7,2);
  chair(root,997,951,2.34,'#ca8757',leaf);
  const tea=G(root,1040,0,963);
  Y(tea,3,2,0,10,11,3,'walnut'); Y(tea,3,14,0,2.21,3.15,24,'wood');
  Y(tea,3,26,0,15,14,3.2,'wood',30); T(tea,3,26.6,0,14.66,.58,'brass');
  bookPile(tea,3,27.65,5,2); mug(tea,6,27.7,-5,'cream');
  plant(root,1170,0,967,79);
  // Small reading light with a bent neck.
  const standing=G(root,975,0,920,.46);
  Y(standing,0,1.6,0,8.2,9.3,3.1,'walnut');Y(standing,0,47,0,1.16,1.58,92,'brass');
  R(standing,[0,88,0],[12,99,0],1.24,'brass');R(standing,[12,99,0],[22,99,0],1.24,'brass');
  Y(standing,22,96,0,1.36,1.7,7.7,'brass'); Y(standing,22,87,0,7.17,14.1,14.55,'light',24);
  T(standing,22,79.75,0,14.12,.58,'wood');T(standing,22,94.3,0,7.17,.47,'brass');
  // The astronomer's bedroom.
  const sky=G(root,682,0,230,pi/2);
  mat(root,785,202,114,154,'#658485','#d7b978');
  bed(sky,96,131,1);nightstand(sky,-69.8,17.6,2);
  const desk=G(root,700,0,145,pi/2);
  B(desk,0,44,0,67,4.4,32,'wood',1.5);
  for(let s of [-1,1])for(let t of [-1,1])B(desk,30*s,21,12*t,3.56,42,3.67,'walnut',.54);
  B(desk,0,37,0,62,9,29,'wood',.84);
  for(let i of [-1,1]){
    B(desk,i*15.2,37,14.7,29,7.85,1.14,'oak',.37);
    E(desk,i*15.2,37,16,1.29,.94,1.43,'brass');
    B(desk,i*6.6,46.68,4.6,13,1.02,15,bedlinen,.42).rotation.z=i*.05;
    for(let j=-1;j<=2;j++)B(desk,i*6.66,47.31,4+j*2,8.4,.22,.39,'#967158');
  }
  bookPile(desk,22,46.45,-5);
  Y(desk,-21,51,5,3.97,3.14,9,'terra');
  for(let j=-2;j<=2;j++)R(desk,[-21,50,5],[-21+2*j,61+rng()*4,5+S(j)*3],.55,j%2?leaf:honey);
  Y(desk,0,26,32,13,13,4,'wood',24);
  for(let j=0;j<3;j++)R(desk,[9*S(j*2.1),25,32+9*C(j*2.1)],[12*S(j*2.1),0,32+12*C(j*2.1)],1.48,'walnut');
  const telescope=G(root,785,0,147,-.48);
  for(let i=0;i<3;i++){
    const a=pi*2*i/3;
    R(telescope,[S(a)*3,67,C(a)*3],[S(a)*23,1.5,C(a)*23],1.74,'wood');
    R(telescope,[0,31,0],[S(a)*14,31,C(a)*14],.85,'brass');
    E(telescope,S(a)*23,1.4,C(a)*23,2.15,1.35,2.15,ink);
  }
  Y(telescope,0,66,0,5.92,7,6,'brass');
  for(const sign of [-1,1])B(telescope,sign*5,72,0,2.76,11,4,'brass',1);
  const scope=G(telescope,0,77,0);scope.rotation.x=-1.08;
  Y(scope,0,0,0,6.7,5.3,39,sea,24);Y(scope,0,-23,0,3.3,2.7,14,'brass');
  Y(scope,0,-30,0,3.2,3.49,3,ink);Y(scope,0,19,0,7.62,7.62,4,'brass');
  Y(scope,0,21,0,6.4,6.4,1.1,glass);
  for(const y of [-16,-8,11])Y(scope,0,y,0,6.25+y*.035,6.25+y*.035,2.2,'brass');
  wardrobe(G(root,780,0,345,pi),128,149,31,4);
  const rack=G(root,697,0,345,pi);
  for(let i=0;i<5;i++){
    B(rack,0,5+i*26,0,33,2,30,'wood',.67);
    if(i<3)books(rack,0,6+i*26,4,28,17,12);
    if(i===3)bookPile(rack,1,84,2);
  }
  for(const sign of [-1,1])B(rack,sign*15.5,55,0,2,108,30,'walnut',.6);
  plant(rack,0,110,2,33);
  // Botanical guest bedroom.
  const guest=G(root,1206,0,168,-pi/2);
  mat(root,1126,199,130,151,'#cd906d','#f5d7a7');
  B(root,1225,70,192,33,140,93,'wood',1.25);
  B(root,1208,70,175,3.8,140,131,'wood',1.1);
  B(root,1208,139,175,6.4,4.2,133,'walnut',.87);
  bed(guest,95,134,2);nightstand(guest,68,17.2,1);
  wardrobe(G(root,1226,0,300,-pi/2),116,146,31,4);
  chair(root,1161,306,-2.22,'#8e9b70','#d7876d');
  const side=G(root,1115,0,302);
  Y(side,0,15,0,7,11,29,'wood');Y(side,0,30,0,15,14,2.6,'walnut',24);
  lamp(side,1,31.38,-1.7,1.17);plant(root,1066,0,258,77);

  // Tiled wet rooms. Fixture coordinates refer to the face of the wall.
  function vanity(g,w,n){
    B(g,0,32,15,w-2,30,28,greenTile,1.1);
    B(g,0,48.5,16,w,3.5,32,'#ebd9b5',1.33);
    B(g,0,54,1.7,w,8,2.7,'#e3cbac',.72);
    for(let j=0;j<n;j++){
      let a=w/n,x=(j+.5)*a-w/2;
      for(const s of [-1,1]){
        let u=x+s*a/4;
        B(g,u,32,29.5,a*.5-2,27,2,greenTile,.67);
        frame(g,u,32,30.4,a*.5-5,23,'#9cbaa5',1,1);
        E(g,x+s*4,35,31.7,1,1.1,1.44,'brass');
      }
      B(g,x,51.7,17.85,32,4.8,21,porcelain,2.28);
      B(g,x,54.12,17.85,27.3,.41,15.8,'#a7c1b6',.19);
      Y(g,x,54.42,17.85,1.1,1.1,.25,'brass');
      Y(g,x,56.4,5.7,.85,1.16,12,'brass');
      R(g,[x,62.2,5.7],[x,62.2,13.4],1,'brass');
      B(g,x,94,2.4,39,55,3.5,'wood',1.52);
      B(g,x,94,4.21,34.2,50,.7,glass,.31);
      frame(g,x,94,4.82,35,51,'brass',1.06,.78);
      for(const d of [0,5])B(g,x-4,98+d,4.72,24,1.25,.46,'#dae5cd',.22).rotation.z=.72;
      R(g,[x,128,1],[x,128,10],1,'brass');
      E(g,x,127,9,4.1,4,4.1,'light');
      Y(g,x,130,9,1.7,5.2,3.1,'brass');
      Y(g,x-20,54.9,8,2.81,2.47,9,'#bd7849');
      Y(g,x-20,60.1,8,1,1,2.2,'walnut');
      R(g,[x-20,61.33,8],[x-17,61.33,8],.65,'walnut');
    }
    plant(g,w*.5-6.3,50.32,22,21);
  }
  function toilet(g){
    B(g,0,22,6.7,21,35,10,porcelain,3);
    B(g,0,39,6.7,22,2,10.9,'#f5e9cf',.97);
    Y(g,0,40.12,6.7,2,2,.4,'brass');
    Y(g,0,9,21,9,7,18,porcelain);
    E(g,0,19,23,11.6,8.6,15.7,porcelain);
    E(g,0,26,23,11.8,1.66,15.6,'#b9c8b6');
    E(g,0,27.9,23,11.9,1.55,15.6,porcelain);
  }
  function shower(g,w){
    B(g,0,49,1.26,w,95,2,'#dbd9bf',.5);
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      let m=['#749890','#799f91','#8fa997','#91b3a3','#7fa195'][Math.floor(rng()*5)];
      B(g,w*((i+.5)/5-.5),8+j*13.5,2.61,w/5-.74,12.76,1.22,m,.55);
    }
    B(g,0,97,2.2,w+1,2.3,4.4,'wood',.62);
    Y(g,0,95,5.65,.88,.88,71,'brass');
    R(g,[0,130,5.65],[0,130,23],.96,'brass');
    Y(g,0,128,23,2.2,9.23,4.1,'brass',24);
    Y(g,0,125.8,23,8.83,8.83,.47,ink,24);
    R(g,[-7,62,6],[7,62,6],1.78,'brass');
    for(const s of [-1,1])R(g,[s*5,62,2.5],[s*5,62,8],1.56,'brass');
    B(g,-15,77,6,14,1.4,7.9,'wood',.6);
    for(let i=0;i<2;i++){
      Y(g,-18+6*i,82.4,6.5,2.32,2.63,9.22,i?bedlinen:cedar);
      Y(g,-18+6*i,87.42,6.5,1.5,1.51,1.86,'brass');
    }
    B(g,0,1,24,w-1,1.85,47,'#e7debf',.79);
    Y(g,0,2.05,31,2.64,2.64,.38,'walnut');
  }
  vanity(G(root,1022,0,144,-pi/2),74,1);
  toilet(G(root,925,0,254,pi));
  shower(G(root,1022,0,220,-pi/2),61);
  plant(root,926,0,132,70);
  wardrobe(G(root,1055,0,443,pi/2),115,151,32,4);
  wardrobe(G(root,1100,0,525,pi),81,150,31,3,'oak');
  mat(root,1103,439,47,102,'#c89172','#e9cfa6');
  vanity(G(root,1204,0,379),72,1);
  toilet(G(root,1242,0,459,-pi/2));
  shower(G(root,1242,0,516,-pi/2),51);
  vanity(G(root,1100,0,559),130,2);
  toilet(G(root,1209,0,559));
  mat(root,1101,619,87,32,'#b9ac89',milk);
  shower(G(root,1033,0,693,pi/2),54);
  B(root,1171,15,694,87,29,46,porcelain,10.8);
  B(root,1171,29.7,694,89,4.5,49,porcelain,2.17);
  B(root,1171,31.97,694,79,1.27,39,'#83acac',.62);
  for(let j=0;j<12;j++)E(root,1140+rng()*23,32.45,683+rng()*21,2.64,1.31,2.39,'#d5ebda');
  Y(root,1176,39,719,1.32,1.35,17,'brass');
  R(root,[1176,47,719],[1176,47,705],1.34,'brass');
  plant(root,1225,0,636,47);
  for (const bounds of [
    [683,185,811,275], [684,288,712,313], [685,116,716,174], [726,136,740,154],
    [776,138,795,155], [681,331,843,360],
    [1075,124,1206,213], [1178,224,1205,248], [1209,114,1241,357],
    [1150,290,1176,320], [1106,294,1124,311], [1059,249,1071,264],
    [1076,795,1211,905], [1184,759,1210,784], [1183,915,1210,939], [1161,960,1179,977],
    [982,936,1010,966], [1033,952,1054,971], [971,916,979,924],
    [992,111,1021,178], [915,219,935,253], [919,123,933,141],
    [1040,388,1070,500], [1063,510,1137,540], [1170,381,1238,410], [1207,450,1242,468],
    [1038,560,1162,590], [1200,561,1218,594], [1129,672,1211,717], [1219,631,1232,643]
  ]) block(...bounds);
}

function buildWest(){
  const p=group(null),G=group,B=box,C=cyl,E=ball,R=rod,T=torus,PI=Math.PI,half=PI/2;
  const milk='#ffefd0',enamel='#f9e0b5',copper='#c76938',iron='#3d443b',indigo='#2f5764',green='#699278',dark='#476956',celadon='#a4bc96',rouge='#b64127',gold='brass',tea='teak',oak='oak',nut='walnut';
  const row=(n,f)=>{for(let i=0;i<n;i++)f(i)};
  function disc(g,x,y,z,r,h,m){return C(g,x,y,z,r,r,h,m,24)}
  function loop(g,x,y,z,r,t,m){let o=T(g,x,y,z,r,t,m);o.rotation.x=0;return o}
  function coin(g,x,y,z,r,h,m){let o=disc(g,x,y,z,r,h,m);o.rotation.x=half;return o}
  function frame(g,x,y,z,w,h,m,face,tr=1.5){
    B(g,x,y,z,w,h,1.5,m,.4);
    B(g,x,y,z+.84,w-2*tr,h-2*tr,.32,face,.14)
  }
  function shaker(g,x,y,z,w,h,m,fill){
    frame(g,x,y,z,w,h,m,fill,2.2);
    if(h<17)B(g,x,y,z+1.65,8,1.1,1.45,gold,.52);
    else E(g,x+(w/2-5)*(x>0?-1:1),y+h/2-5,z+1.5,1.15,1.15,1.13,gold)
  }
  function tile(g,x,y,z,w,h){
    B(g,x,y,z,w,h,.65,'#ab9376');
    let nx=Math.round(w/8),ny=Math.round(h/8),dx=w/nx,dy=h/ny;
    row(nx,i=>row(ny,j=>{
      const X=x+(i-(nx-1)/2)*dx,Y=y+(j-(ny-1)/2)*dy;
      B(g,X,Y,z+.54,dx-.36,dy-.36,.77,[milk,'#f0deb5','#f4e7d2','#e4dfbd'][Math.floor(rng()*4)],.31);
      if(j==1 && i%3==1) B(g,X,Y,z+1.02,3.9,3.9,.22,'#67958b').rotation.z=.785
    }))
  }
  function counter(g,w,n,side=0){
    B(g,0,26,19,w,42,34,dark);B(g,0,3,17,w-4,6,32,nut);
    row(n,i=>{
      let x=w*((i+.5)/n-.5);
      shaker(g,x,21.7,36.6,w/n-.7,30.6,green,'#799c80');shaker(g,x,42.8,36.6,w/n-.7,10.2,green,'#85a284');
    });
    B(g,0,49,19.6,w,2,39.2,tea);
    B(g,0,51.5,20,w+.5,3,40,enamel,1.1);
    if(side)tile(g,0,59,.43,w,12);
    if(side===1)tile(g,-46,79.5,.43,106,29);
    if(!side)tile(g,0,73,.43,w,40)
  }
  function shelf(g,x,y,z,w,d){
    B(g,x,y,z+d/2,w,2.4,d,tea,.65);
    for(let s of [-1,1]){
      const u=x+s*(w/2-6);
      B(g,u,y-7,z+1,2.5,13,2,nut,.42);
      R(g,[u,y-12,z+1],[u,y-1,z+d-2],1.06,tea)
    }
  }
  function jar(g,x,y,z,r,h,color,lid=oak){
    C(g,x,y+h*.48,z,r,r*.96,h*.96,color);disc(g,x,y+h,z,r*1.04,1.2,lid);E(g,x,y+h+.83,z,r*.28,.75,r*.28,lid);
    B(g,x,y+h*.49,z+r*.977,r*1.2,h*.39,.42,milk,.16);
    B(g,x,y+h*.5,z+r*1.04,r*.79,.57,.34,tea)
  }
  function bottle(g,x,y,z,c){
    disc(g,x,y+5,z,2.25,10,c);C(g,x,y+11,z,1.04,2.24,2.1,c);disc(g,x,y+14,z,1,4,c);
    disc(g,x,y+16,z,1.22,1.4,'brass');disc(g,x,y+5,z,2.32,4,milk)
  }
  function bouquet(g,x,y,z){
    const a=G(g,x,y,z);
    E(a,0,5,0,4.4,5.45,4.4,indigo);C(a,0,9,0,2.6,3.2,4,indigo);
    T(a,0,11,0,2.58,.46,enamel);T(a,0,4.45,0,4.38,.24,enamel);
    row(7,i=>{
      let v=G(a,0,0,0,i*2.39),q=5+rng()*3,f=17+rng()*7;
      R(v,[0,8,0],[q,f,0],.32,dark);
      E(v,q*.76,13.4,0,3.6,1,.87,'#5d883f').rotation.z=.58;
      E(v,q,f,0,2,1.97,2,[milk,'#f9bb39','#e45d3e'][i%3]);
      E(v,q+1.42,f+.7,0,.88,.88,.88,'#faa923')
    });
  }
  function light(g,x,z,r,y,m){
    const a=G(g,x,y,z);
    disc(a,0,175-y,0,4,4,nut);
    R(a,[0,9,0],[0,176-y,0],.58,iron);
    disc(a,0,10,0,2.4,7,gold);E(a,0,4.5,0,r*.61,5,r*.61,m);
    C(a,0,2.8,0,r*.44,r,5.6,m,24);T(a,0,0,0,r,.69,gold);
    E(a,0,-.7,0,r*.87,1.44,r*.87,'light');E(a,0,-1,0,3.5,4,3.5,'light')
  }
  function faucet(g,x,y,z){
    let v=G(g,x,y,z);
    disc(v,0,1,0,2.45,2,gold);
    R(v,[0,0,0],[0,15,0],1.12,gold);
    R(v,[0,15,0],[0,18,3],1.09,gold);R(v,[0,18,3],[0,18,9],1.09,gold);
    R(v,[0,18,9],[0,15,12],1.09,gold);disc(v,0,14.2,12,1.39,2,gold);
    for(let s of [-1,1]){disc(v,s*5,2,0,1.18,4,gold);B(v,s*6,4,0,5,1.43,1.48,milk,.69)}
  }
  function bread(g,x,y,z,a=0){
    const b=G(g,x,y,z,a);
    E(b,0,2.8,0,10,4.2,5.1,'#b8652a');E(b,0,3.9,0,9.68,3.4,5,'#dd893b');
    for(let s of [-1,0,1]){
      let v=G(b,s*4.75,s?6.61:7.22,0,.45);
      E(v,0,0,0,1.08,.45,3.55,'bread')
    }
  }
  function stool(g,x,y,z,h){
    const v=G(g,x,y,z);
    row(4,i=>{let a=G(v,0,0,0,.785+half*i);R(a,[11.7,.51,0],[7.3,h-2,0],1.55,tea)});
    T(v,0,h*.33,0,10.21,.82,gold);
    disc(v,0,h-2.8,0,12.3,3.4,nut);
    E(v,0,h-.97,0,12.1,2.01,12.1,'#ba7736')
  }
  function basket(g,x,y,z){
    const a=G(g,x,y,z);
    C(a,0,2.55,0,11.1,7.9,5.1,'#c69850');
    row(4,i=>T(a,0,1.53*i+.64,0,8.19+i*.94,.57,[oak,'#996232'][i%2]));
    row(7,i=>{
      let b=G(a,0,0,0,i*1.05),u=i==6?0:6.4,k=i==6?9.9:6.2;
      E(b,u,k,0,3.4,3.25,3.52,[rouge,'#ed9922','#a5b730'][i%3]);R(b,[u,k+2,0],[u+.49,k+4,0],.27,nut);
      E(b,u-1,k+3.66,0,1.86,.48,.94,'#50753a').rotation.z=-.31
    });
  }
  // Northern scullery, cream Belfast sink under a jar shelf.
  const n=G(p,522,0,145);counter(n,198,6,1);
  B(n,-26,46,37,54,17,8,milk,2.6);B(n,-26,53.68,23,54,2.16,29,milk,1.08);
  B(n,-26,54.83,23,48,.35,23,'#748f89');B(n,-26,55.03,23,44,.24,19,'#adc2a9');
  disc(n,-26,55.22,23,2.1,.23,iron);faucet(n,-26,53,5.7);
  shelf(n,-46.5,96,1,98,16);shelf(n,-46.5,122,1,98,16);
  row(5,i=>jar(n,-87+12.5*i,97.24,10,5.01,10+3*(i%3),[indigo,milk,copper,green,rouge][i]));
  books(n,-69,123.24,8.7,42,20,12);plant(n,-29,123.24,11,26);
  for(let s of [-1,1]){
    const u=-12+s*5.2;
    row(4,i=>C(n,u,98.36+i*1.7,10,4.7,2.8,2.25,i%2?indigo:milk))
  }
  B(n,-82,64,5.7,16,22,2.4,oak,1.1).rotation.z=.14;B(n,-82.9,75.7,5.7,4,7,2.4,oak,1);
  plant(n,-68,53,16,24);bottle(n,-89,53,17,dark);
  B(n,27,54,21,39,2,23,oak,.81);
  for(let i=0;i<6;i++){let x=13+i*4;let a=coin(n,x,62,20,8.6,1.25,i%2?milk:celadon);a.rotation.y=half;a.rotation.z=.22}
  for(let s of [-1,1])B(n,27,57,21+s*9,36,2.2,2,tea,.9);
  plant(n,77,53,14,36);bottle(n,58,53,11,indigo);bottle(n,64,53,17,green);
  // Range with an enamel cooker, a copper kettle and hanging pans.
  const e=G(p,662,0,272,-half);counter(e,174,5);
  B(e,-22,54,20,54,2.4,34,iron,1.2);
  for(let s of [-1,1])for(let t of [-1,1]){
    T(e,-22+13*s,55.8,20+t*8,6.6,.65,'#191e20');
    T(e,-22+13*s,55.86,20+t*8,4.8,.24,gold)
  }
  for(let i=0;i<4;i++)coin(e,-41+i*12.6,44,38.8,2.31,2,iron);
  const pan=G(e,-35,56,22);
  disc(pan,0,5.3,0,10.8,10.6,rouge);E(pan,0,10.8,0,11.7,2.51,11.7,rouge);T(pan,0,10.6,0,11.34,.57,iron);
  E(pan,0,14.1,0,2.36,1.56,2.36,iron);for(let s of [-1,1])B(pan,12*s,8,0,5,1.7,5.6,iron,.75);
  const k=G(e,-10,56,26);
  E(k,0,5.9,0,7.5,6.5,7.5,copper);disc(k,0,11,0,4.9,1.29,gold);loop(k,0,10,0,7.35,.83,iron);
  R(k,[5,5,0],[11,12,0],1.66,copper);E(k,0,13,0,1.51,1.59,1.51,iron);
  B(e,-22,141,14,36,73,27,green);
  const hood=G(e,-22,106,19);hood.scale.z=.74;C(hood,0,0,0,22,38,25,dark,4).rotation.y=.785;
  B(e,-22,94,21,60,6,43,green,1);B(e,-22,91,21,59.7,1.5,42.6,gold,.51);
  B(e,-22,90,23,47,1.2,23,'light');coin(e,-22,102,41.8,4.16,1,gold);
  shelf(e,48,106,2,70,15);plant(e,24,107.3,10,27);
  jar(e,46,107.3,10,6.3,15,indigo);jar(e,64,107.3,10,6,11,milk);
  R(e,[13,94,8],[80,94,8],1.07,gold);
  row(4,i=>{
    let x=21+i*16;
    R(e,[x,95,9],[x,78,9],.94,iron);
    loop(e,x,92.4,8,2.25,.44,gold).rotation.y=half;
    coin(e,x,73,9,7.4,3.4,i%2?iron:copper);
    coin(e,x,73,10.83,5.4,.44,i%2?'#59615a':'#f59059');
  });
  bottle(e,15,53,17,dark);bottle(e,21,53,11,green);jar(e,31,53,13,4.6,10,copper);
  B(e,52,54,23,24,2,17,oak,1);bread(e,52,55,23,.23);
  jar(e,74,53,14,6.4,11,indigo);
  // West larder.
  const w=G(p,310,0,209,half);counter(w,128,4,2);
  B(w,-37,66,21,37,26,30,indigo,2.45);frame(w,-37,64,36,31,17,gold,iron,1.42);B(w,-37,74.7,37,25,1.7,2,oak,.5);
  jar(w,49,53,15,6.34,17,milk);bottle(w,36,53,13,dark);basket(w,9,53,21);plant(w,-7,53,13,27);
  const fridge=G(p,310,0,305,half);
  B(fridge,0,59,20,56,115,38,dark,4);B(fridge,0,84,38,55,65,9,celadon,4);B(fridge,0,26.9,38,55,46,9,celadon,4);
  for(let y of [30,72])B(fridge,-20,y,44,2.25,20,3.22,gold,1);
  B(fridge,1,105,42.9,17,3.1,1,milk,.49);
  B(fridge,6,85,42.81,13,18,.56,milk).rotation.z=.16;
  B(fridge,6,87,43.23,10.3,9,.42,'#7eacac').rotation.z=.16;
  coin(fridge,4,92,43.83,1.94,1.12,rouge);coin(fridge,-9,76,43.2,2.27,.85,indigo);
  plant(fridge,9,116.7,25,34);
  const larder=G(p,310,0,349,half);B(larder,0,75,18,30,148,35,nut);shaker(larder,0,94,35,28,109,green,'sage');shaker(larder,0,21,35,28,34,green,'sage');
  // Breakfast island.
  const island=G(p,493,0,285);
  B(island,0,3,-5,122,6,44,nut);B(island,0,27,-5,129,44,48,tea);
  row(4,i=>shaker(island,(i-1.5)*31.8,27,19.6,30.8,40,'wood','caramel'));
  B(island,0,50.7,0,140,5.4,67,nut,1.8);B(island,0,53.34,0,139.4,.92,66.47,tea,.41);
  R(island,[-63,13,27],[63,13,27],1.13,gold);
  for(let s of [-1,1]){R(island,[s*60,13,17],[s*60,13,27],1.16,gold);B(island,s*66,24.1,-4,5,48,52,nut,1.2)}
  row(3,i=>{stool(island,(i-1)*34,0,50,38);light(island,(i-1)*43,-2,13,117,i==1?copper:dark)});
  let board=G(island,-33,53.86,-4,.19);
  B(board,0,.97,0,41,1.94,25,oak,.96);B(board,-22,.97,0,12,1.92,7,oak,.86);
  bread(board,-4,2,-4,.12);bread(board,-1,2,5,-.13);
  jar(board,14,2,-5,4.4,7.9,rouge,milk);
  bouquet(island,1,53.84,-14);basket(island,39,53.85,-8);
  B(island,20,54,14,29,.42,23,milk);
  for(let s of [-1,1])B(island,20+s*11,54.27,14,2.4,.2,23,rouge);
  disc(island,20,54.6,14,9,.56,enamel);T(island,20,54.9,14,8.45,.38,indigo);
  mug(island,20,55,14,indigo);mug(island,-31,53.83,19,'cream');
  // Laundry.
  const u=G(p,312,0,88,half);
  B(u,0,27,18,88,53,36,milk,1.2);B(u,0,55,18,89,3,38,oak,.8);
  for(let x of [-22,22]){
    coin(u,x,24,36,16.34,2,indigo);coin(u,x,24,37.2,12.86,1,iron);loop(u,x,24,38,14.25,1.1,enamel);
    coin(u,x+13,46,36.8,3.01,1.45,green);B(u,x-5,46,36.71,14,4,1.4,iron)
  }
  shelf(u,0,106,1,84,21);
  row(4,i=>jar(u,-32+20*i,107.2,11,7,14+i%3*3,[milk,green,indigo,rouge][i]));
  row(3,i=>B(u,-13,59+i*5,18,33,5,24,[milk,green,milk][i],2));plant(u,21,56.54,19,30);
  const wash=G(p,461,0,86,-half);
  B(wash,0,71,18,90,140,35,nut);row(3,i=>shaker(wash,(i-1)*29.7,72,35.7,29,135,green,'sage'));
  light(p,387,85,9,132,dark)
  // Vestibule with a rush mat, a straw hat and the green umbrella.
  const door=G(p,245,0,358);
  B(door,0,72,2,75,144,4,nut,1.2);
  B(door,0,72,4.36,67,141,1.47,tea,.7);
  for(let s of [-1,1]){
    B(door,s*37,72,4,5,145,8,'wood',.9);
    frame(door,s*14.6,37,5.92,26,54,nut,'wood');
    frame(door,s*14.6,102,5.92,26,63,nut,green);
    B(door,s*14.6,102,7.22,19,56,.63,'#e9c085');
    B(door,s*14.6,102,7.66,2.27,56,.92,tea);
    for(let y of [92,112])B(door,s*14.6,y,7.77,21,2.54,.93,tea)
  }
  B(door,0,145,4,83,6,10,tea,.89);
  B(door,0,3,5,70,5,2.81,gold,.8);
  B(door,30,61,7,4,17,2.4,gold,.91);
  E(door,30,65,10,2.72,2.8,2.93,gold);
  B(door,24,65,11,15,2.2,2.9,gold,1);
  const f=G(p,197,0,416,half);
  B(f,0,16,13,88,28,24,nut,1);B(f,0,3,12,82,6,19,tea);
  row(3,i=>shaker(f,(i-1)*28.4,16,25,27.6,26,tea,'wood'));
  B(f,0,31,13,91,3,28,oak,.94);B(f,-14,35,14,54,5.2,25,green,2.6);
  bouquet(f,29,32.65,13);
  shelf(f,0,135,0,88,16);books(f,-20,136.24,8,38,19,12);plant(f,28,136.24,9,26);
  B(f,0,111,1.3,78,8.4,2.5,'wood',1);
  for(let x of [-31,-14,0,14,31]){R(f,[x,110,2],[x,113,7],.79,gold);E(f,x,113,7,1.6,1.6,1.6,gold)}
  coin(f,-17,99,7,16.5,2.3,oak);E(f,-17,99,11,10.3,10.3,5.3,'#dca95c');loop(f,-17,99,11.5,9.98,1.15,rouge);
  const bag=G(f,17,0,7);
  loop(bag,0,98,0,9,1.22,tea).scale.y=1.65;
  B(bag,0,82,0,23,22,8,enamel,3);B(bag,0,84,4,11,8,1.46,green,1);
  let umb=G(p,212,0,465);
  C(umb,0,12,0,8.45,7.22,24,indigo);T(umb,0,24,0,8.48,.76,gold);
  T(umb,0,3,0,7.65,.74,milk);C(umb,0,31,0,4.64,2.41,18,green);disc(umb,0,46,0,.94,13,nut);loop(umb,3,52,0,3,1.02,tea);
  const threshold=G(p,250,0,383);
  B(threshold,0,.45,0,57,.9,32,tea);B(threshold,0,.99,0,53,.24,28,'#bd823f');
  row(8,i=>B(threshold,i*6-21,1.21,0,1.8,.2,26,'#dbac74'));
  const console=G(p,278,0,472,PI);
  B(console,0,23,10,73,42,19,green,1);
  for(let s of [-1,1])shaker(console,18*s,24,20,35,39,dark,green);
  B(console,0,45,11,77,3.7,22,nut,1);plant(console,24,46.9,12,37);
  disc(console,-15,48,13,7.45,2,oak);
  coin(console,0,99,2,27,2,nut);coin(console,0,99,3.24,24,1.44,'#a5bbaf');loop(console,0,99,4,25,1.4,gold);
  light(p,237,391,10,128,indigo);
  // Powder room
  const bath=G(p,263,0,481);
  B(bath,0,33,1.1,130,66,2,green);B(bath,0,67,2.1,130,2,3,tea,.73);
  B(bath,-24,26,15,74,44,27,tea,1);
  for(let s of [-1,1])shaker(bath,-24+18*s,26,29,35,40,green,'sage');
  B(bath,-24,48,16,77,3.44,31,enamel,1.11);
  E(bath,-24,53,18,16,5.5,10,milk);E(bath,-24,56.3,18,13.33,2.41,7.6,'#b2ccc0');faucet(bath,-24,50,4);
  coin(bath,-24,97,3,23,2.5,'#a4bfb6');loop(bath,-24,97,4,23,1.47,gold);
  plant(bath,-51,50,17,24);
  const wc=G(p,328,0,551,-half);
  B(wc,0,28,6,26,37,12,milk,2.42);disc(wc,0,47,6,2.4,.77,gold);
  E(wc,0,14,24,11.5,13.41,16.3,milk);E(wc,0,24,24,12.14,3.8,16.57,milk);
  shelf(wc,0,65,2,46,13);jar(wc,-12,66.25,9,4.1,9,green);
  for(let i=0;i<3;i++)B(wc,7,68.5+i*4.48,9,21,4.45,11,i===1?indigo:milk,2);
  light(p,264,532,10,134,dark);
  // Library and atlas cabinet.
  const lib=G(p,107,0,758,half);
  B(lib,0,78,2,240,154,3,nut);B(lib,0,19,14,242,36,27,tea);
  B(lib,0,37,15,244,3,31,'wood',.92);B(lib,0,155,13,243,5,26,tea,.78);
  B(lib,0,159,14,246,4,28,nut,.68);B(lib,0,4,15,244,7,30,nut,.74);
  for(let i=-2;i<=2;i++){
    const section=G(lib,i*47.4,0,0);
    for(let s of [-1,1])shaker(section,11.6*s,21,28,22.5,27,nut,tea);
    B(section,-23.7,96,11,2.74,115,22,tea);
    B(section,-23.7,96,22,4,115,2.46,'wood');
    B(section,-23.7,149,22,6.4,8,5.3,nut,.89);
    row(5,j=>{
      let y=j*22.76+38.7;
      if(i===0&&j>0&&j<4)return;
      if(j)B(section,0,y-1.4,11.6,45,2.41,22,tea);
      if(j===2&&i%2||j===0&&i===-2){
        books(section,-11,y,12,17,18,14);
        for(let h=0;h<4;h++){
          let g=G(section,10,y+3.5*h,12,rng()*.3-.15);
          B(g,0,1.72,0,19,3.4,13,[green,rouge,indigo,tea][h]);
          B(g,0,1.73,6.1,17,2.4,1,milk)
        }
      }else if(j===3&&i===2){
        plant(section,0,y,12,21);
      }else if(j===1&&i===-1){
        jar(section,-8,y,12,6.07,16.01,indigo);
        jar(section,8,y,12,5,11,milk);
      }else books(section,0,y,13,43,20,15.5)
    })
  }
  B(lib,118.5,96,11,3,114,22,tea);
  // Celestial chart, with a brass orrery.
  frame(lib,0,96,5,43,59,oak,indigo,1.8);
  for(let r of [6,11,16])loop(lib,0,99,6.5,r,.36,oak);
  coin(lib,0,99,6.45,3,.54,'light');
  for(let j=0;j<3;j++){
    let a=G(lib,0,99,6.9);a.rotation.z=j*2.22+.4;coin(a,6+j*5,0,0,1.72,.78,milk)
  }
  row(17,i=>coin(lib,(rng()-.5)*37,76+rng()*45,6.45,.36+rng()*.37,.39,milk));
  disc(lib,0,40,14,10.61,3,nut);disc(lib,0,46,14,2.3,11,gold);
  const globe=G(lib,0,61,14);globe.rotation.z=-.37;
  E(globe,0,0,0,10,10,10,'#6baba3');loop(globe,0,0,0,12.3,.68,gold);
  T(globe,0,0,0,10.24,.47,oak);R(globe,[0,-13,0],[0,13,0],.58,gold);
  row(7,j=>{let a=G(globe,0,0,0,j*2.4);let y=rng()*9-4.5;E(a,0,y,9-y*y*.05,3.31,3.73,1.91,'#c0bd69')});
  // Two upholstered reading chairs and a lamp.
  function armchair(x,z,angle,c){
    let a=G(p,x,0,z,angle);
    for(let s of [-1,1])for(let t of [-1,1])R(a,[s*19,.5,t*17],[s*16,13,t*14],2.3,nut);
    B(a,0,14,0,47,13,43,nut,4);B(a,0,21,0,44,13,42,c,6.4);
    B(a,0,38,-19,49,49,14,c,6.8).rotation.x=-.16;
    B(a,0,50,-12,42,17,7.89,c,3.84).rotation.x=-.17;
    for(let s of [-1,1]){
      B(a,22*s,26,0,9,24,45,c,4.4);B(a,22*s,37,0,10,4.5,46,tea,2.17);
      B(a,21*s,48,-15,9,25,14,c,4.46).rotation.x=-.25
    }
    let cushion=B(a,0,36,-4,27,20,10,enamel,4.83);cushion.rotation.x=-.25;cushion.rotation.z=.19;
    B(a,0,36.25,1.2,8,.64,1.8,gold)
  }
  const rug=G(p,197,0,755);
  B(rug,0,.65,0,114,1.3,155,indigo);B(rug,0,1.38,0,107,.19,148,oak);B(rug,0,1.52,0,102,.15,143,'#67867c');
  row(18,i=>{for(let s of [-1,1])B(rug,-54+i*6.3,.52,s*79,2.7,.95,6,milk)});
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++)B(rug,i*20,1.67,j*20,5,.19,5,'#dab077').rotation.y=.785;
  armchair(177,703,1.07,green);armchair(175,796,2.02,'#b86839');
  let end=G(p,164,0,750);
  disc(end,0,3,0,11,4,nut);disc(end,0,16,0,3,26,tea);disc(end,0,30,0,16,3.7,tea);
  mug(end,5,32,5,milk);B(end,-4,33,-3,12,2.3,16,indigo,.57).rotation.y=.19;
  const lamp=G(p,162,0,660);disc(lamp,0,2,0,11,4,nut);disc(lamp,0,50,0,1.35,96,gold);
  C(lamp,0,96,0,9,17,21,'light',12);T(lamp,0,85.5,0,17,.77,tea);T(lamp,0,106.45,0,9,.65,gold);
  // Window desk, manuscript and typewriter.
  const desk=G(p,230,0,861,PI);
  B(desk,0,44,0,102,4.12,39,tea,1.65);B(desk,0,39,0,99,6,33,nut,.85);
  for(let s of [-1,1])for(let t of [-1,1])R(desk,[s*47,.7,t*16],[s*44,39,t*13],2.57,tea);
  B(desk,-32,30,0,29,16,32,nut);shaker(desk,-32,30,16,27,14,tea,'wood');
  stool(desk,4,0,31,28);
  const type=G(desk,1,46.1,1,.03);
  B(type,0,2.6,0,30,5.2,20,indigo,2);B(type,0,7,-4,32,6,12,dark,2.54);
  R(type,[-17,11,-6],[17,11,-6],2.63,iron);
  B(type,0,16,-8,17,14,.48,milk).rotation.x=-.17;
  row(4,i=>B(type,0,14+i*1.77,-7.04-i*.31,11,.35,.29,nut));
  row(3,i=>row(9,j=>disc(type,(j-4)*2.77,5.44,i*2.35+2.6,.94,1.2,enamel)));
  B(type,0,5.86,9,13,1.44,1.4,milk,.52);
  bouquet(desk,-41,46.18,-6);mug(desk,30,46.18,7,green);
  row(4,i=>{const a=G(desk,34,46.18+3*i,-7,.22*rng());B(a,0,1.5,0,19,3,13,[indigo,green,tea,rouge][i]);B(a,0,1.5,6.5,18,2,.32,milk)});
  light(p,222,751,15,128,dark);
  plant(p,277,0,773,62);
  // First-person boundaries.
  if(typeof block==='function'){
    for(const rect of [[309,42,350,135],[423,42,463,136],[310,145,352,363],[422,144,661,185],[622,182,662,361],[423,251,563,318],[446,322,539,346],[197,369,224,470],[240,449,318,473],[198,481,278,511],[281,538,329,565],[107,634,138,879],[149,679,199,726],[150,733,178,765],[151,772,201,819],[178,840,282,882],[211,819,237,845],[270,766,285,780]])block(...rect)
  }
}

// The hearth, the tea room and the indoor grove. Dimensions follow the plan.
function buildHall(){
 const hall=group(null),pi=Math.PI, sides=[-1,1], tea='#507568',jade='#405d50',wine='#a54833',ochre='#d59640',navy='#3d5868',oat='#f0d5a6',ivory='#ffedcb',iron='#473830',ink='#303847',paper='#f6d6a1';
 const arc=(p,x,y,z,r,start,end,n,t,c)=>{
   let dot=a=>[x+r*Math.cos(a),y+r*Math.sin(a),z]
   for(let i=0;i<n;i++) rod(p,dot(start+(end-start)*i/n),dot(start+(end-start)*(i+1.03)/n),t,c)
 }
 function roundTop(p,x,y,z,r,c='wood',h=2.5){
   cyl(p,x,y-h*.5,z,r,r-.25,h,c,32);
   cyl(p,x,y-h-.5,z,r-.8,r-1.6,1,'walnut',28);
 }
 function saucer(p,x,y,z,c='cream',r=5){
   cyl(p,x,y+.57,z,r,r*.68,1.14,c,20)
   cyl(p,x,y+1.17,z,r*.8,r*.77,.15,'#eacc9e',20)
   torus(p,x,y+1.17,z,r*.91,.17,'brass')
 }
 function teapot(p,x,y,z,c,ang=0){
   let q=group(p,x,y,z,ang)
   cyl(q,0,.7,0,4,3.3,1.4,c);ball(q,0,4.1,0,6,4.4,5.6,c)
   cyl(q,0,8,0,3.2,4.2,.8,'brass')
   ball(q,0,8.6,0,3.3,.85,3.3,c);ball(q,0,9.8,0,1.05,1.15,1.05,'brass')
   rod(q,[-4.1,3.3,0],[-8.4,6,0],1.64,c)
   rod(q,[-8.2,5.8,0],[-10,8.9,0],1.21,c)
   torus(q,6.1,4.8,0,3.42,.77,'brass').rotation.x=0
 }
 function bookStack(p,x,y,z,count=3,sz=1){
   let q=group(p,x,y,z,rng()*.4-.2)
   for(let i=0;i<count;i++){
     let b=group(q,0,i*sz*2.9,0,rng()*.3-.15),c=[navy,wine,tea,ochre,'walnut'][i%5]
     box(b,0,sz*1.43,0,sz*12,sz*2.7,sz*16,c,.38)
     box(b,sz*.55,sz*1.43,0,sz*11.4,sz*1.88,sz*15.61,paper)
     box(b,-sz*5.7,sz*1.43,0,sz*.52,sz*2.85,sz*16,c)
   }
 }
 function flowers(p,x,y,z,s=1,vase=navy){
   let q=group(p,x,y,z);q.scale.setScalar(s)
   cyl(q,0,4.3,0,4.55,3.9,8.6,vase);ball(q,0,7,0,4.66,4.5,4.66,vase)
   cyl(q,0,11,0,2.3,2.6,4,vase);torus(q,0,13,0,2.5,.42,'brass')
   torus(q,0,3,0,4.28,.4,ivory)
   for(let i=0;i<7;i++){
     let x=Math.cos(i*2.41)*(i+2),z=Math.sin(i*2.41)*(i+2),y=27-i*.92+rng()*2
     rod(q,[0,8,0],[x,y,z],.24,'#577040')
     let f=group(q,x,y,z,i*2.41)
     f.rotation.x=rng()-.5;f.rotation.z=rng()*1.28-.7
     if(i%2===0){
      for(let j=0;j<5;j++){
       let petal=group(f,0,0,0,j*1.2566);ball(petal,1.19,0,0,1.55,.62,.9,i%4===0?ivory:'#ec9b3f').rotation.z=.23
      }ball(f,0,.41,0,.91,.76,.91,'#973c24')
     }else ball(f,0,0,0,2,2.1,2,[wine,'#f5b04f','#ef6941'][i%3])
     ball(q,x*.91,16+rng()*3,z*.85,1.4,3.3,.7,'#74934b').rotation.z=x<0?.81:-.81
   }
 }
 function hanging(p,x,z,h,r,green=false){
   let q=group(p,x,0,z)
   cyl(q,0,176,0,5,4,4,'walnut')
   rod(q,[0,175,0],[0,h+r*.75,0],.68,iron)
   cyl(q,0,h+r*.77,0,r*.18,r*.21,6,'brass')
   if(green){
    cyl(q,0,h+r*.39,0,r*.26,r,r*.64,jade,24)
    torus(q,0,h+.068*r,0,r,.58,'brass')
    cyl(q,0,h+.03*r,0,r*.98,r*.92,1.15,'light',24)
    ball(q,0,h-1,0,3.5,3.8,3.5,'light')
   }else{
    ball(q,0,h,0,r,r*.77,r,'light')
    for(let i=-3;i<=3;i++){
      let a=i*.36;torus(q,0,h+Math.sin(a)*r*.77,0,Math.cos(a)*r,.35,'#ca8f58')
    }
    for(let s of sides)cyl(q,0,h+s*r*.72,0,r*.43,r*.43,1.7,'walnut')
   }
 }
 function tree(p,x,y,z,h,wide,base){
   let t=group(p,x,y,z,1.35);t.scale.set(wide/55,h/135,wide/55)
   let bark='#755035',bark2='#86613d'
   function limb(a,b,c,r,m){
    rod(t,a,b,r,m);ball(t,...b,r,r,r,m);rod(t,b,c,r*.69,m)
   }
   limb([0,0,0],[5,39,2],[-4,82,-4],6.8,bark)
   limb([0,65,0],[-5,98,0],[0,122,3],4,bark2)
   limb([0,5,0],[-8,40,4],[-10,70,11],3.6,bark2)
   for(let j=0;j<6;j++){
     let a=j*2.4;rod(t,[0,16,0],[16*Math.cos(a),0,16*Math.sin(a)],3.5,bark)
   }
   const colors=['#416942','#597c41','#71974a','#94ac50','#b7bf5b','#87a64d']
   for(let j=0;j<12;j++){
     let a=j*2.4,dist=j===11?3:35-j*1.26+rng()*7,dx=dist*Math.cos(a),dz=dist*Math.sin(a),Y=66+j*5.4
     let mid=[dx*.72,Y-17,dz*.65]
     limb([j<3?-2:-1,Y-32,2],mid,[dx,Y,dz],2.8-.12*j,bark)
     let bush=group(t,dx,Y,dz,-a)
     for(let k=0;k<4;k++){
       let ax=k*2.41+1,r=k?10:2,xx=r*Math.sin(ax),zz=r*Math.cos(ax),yy=k===0?3:-1+rng()*4
       let branch=group(bush,xx,yy,zz,ax)
       if(k===1||k===2)rod(bush,[0,-8,0],[xx,yy,zz],.87,bark2)
       let col=Math.min(3,Math.floor(rng()*2+j*.17))
       ball(branch,0,0,0,7+rng()*5,5+rng()*3,6+rng()*5,colors[col]).rotation.z=rng()-.5
       for(let v=0;v<13;v++){
        let sprig=group(branch,0,0,0,2.4*v+ax+.5);
        let rad=8+(v%4)*1.65, high=8-(v%7)*2.04
        let lf=ball(sprig,rad,high,0,4.45,.85,2.34,colors[Math.min(5,col+(high>1?1:0)+v%2)]);
        lf.rotation.x=v*.82;lf.rotation.z=.6*Math.sin(v+j)+.075*high
       }
       for(let v=0;v<(base?3:2);v++){
        let leaf=group(branch,0,0,0,2.4*v+ax)
        ball(leaf,6.6,4.2-v*1.9,0,6.2,2.1,3.6,colors[col+1+v%2]).rotation.z=(rng()-.5)*1.59
       }
     }
   }
 }
 // An indigo kilim. Stepped diamonds leave most of the weave visible between seats.
 {
  let p=group(hall,654,0,638),w=207,d=349
  box(p,0,.46,0,w,.86,d,navy,.35)
  for(let s of sides){
   for(let [inset,width,c] of [[3,2,ochre],[9,8,wine],[16,1.5,paper],[19,1.5,tea]]){
     box(p,s*(w*.5-inset),.91,0,width,.2,d-inset*2+width,c)
     box(p,0,.91,s*(d*.5-inset),w-2*inset-width,.2,width,c)
   }
   for(let i=-9;i<=9;i++)box(p,s*94.5,1.04,i*17,4.7,.22,4.7,i%2?'#db9d60':oat).rotation.y=.7854
   for(let i=-5;i<=5;i++)box(p,i*15.8,1.04,s*165,4.7,.22,4.7,i%2?'#db9d60':oat).rotation.y=.7854
   for(let i=-19;i<=19;i++)box(p,5.06*i,.45,s*176.6,1.65,.8,5,'#efd3a0')
  }
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
   if(Math.abs(j)===3&&Math.abs(i)<2)continue
   let x=i*31,z=j*42
   box(p,x,1.02,z,16,.25,16,(i+j)%2?wine:'#6b8a82').rotation.y=.7854
   box(p,x,1.19,z,9,.24,9,(i+j)%2?'#e8ac69':navy).rotation.y=.7854
   box(p,x,1.36,z,3.6,.26,3.6,(i+j)%2?navy:paper)
  }
 }
 function cushion(p,x,y,z,w,h,c,angle,tilt=-.18){
   let q=group(p,x,y,z,angle);q.rotation.x=tilt;q.rotation.z=rng()*.4-.2
   box(q,0,0,0,w,h,8.9,c,4.32)
   ball(q,0,0,4.5,.95,.95,.4,c===ivory?ochre:ivory)
   return q
 }
 function sofa(x,z,a,alternate){
  let p=group(hall,x,1.4,z,a)
  for(let s of sides)for(let v of sides)cyl(p,s*64,3,v*22,2.5,1.7,6,'walnut')
  box(p,0,6.25,0,138,3.3,53,'walnut',1.52)
  box(p,0,13,0,144,12.2,58,'#cb9860',4)
  box(p,0,15,.5,144.9,11,58.2,'#e2bb89',3.5)
  box(p,0,30,-24,143,35,12,'#dfb984',4.4).rotation.x=-.06
  for(let s of sides){
    box(p,s*66,24,1,14,29,59,oat,4.5)
    box(p,s*66,38,.5,15.5,6.2,59,oat,3.05)
    box(p,s*29.7,22.6,5,59,10.7,49,ivory,4.2)
    box(p,s*29.7,22.5,29.38,52,.66,.42,'#c5935c',.2)
    box(p,s*29.7,39.3,-13,59.8,29,14,'#f7e1b8',6.2).rotation.x=-.19
    for(let v of sides)ball(p,s*29.7+v*12,40,-6.03,.79,.75,.46,'#dbaa76')
  }
  cushion(p,-46,39,2,23,23,alternate?wine:tea,.44)
  cushion(p,-26,36,3.5,21,15,alternate?ochre:wine,.09,-.3)
  cushion(p,47,39,1,20,24,alternate?tea:ochre,-.41)
  if(!alternate)cushion(p,27,36,4,18,16,'#879351',-.23,-.36)
  // Hanging wool throw with a fringed hem
  let drape=group(p,alternate?30:-33,0,0),c=alternate?'#c17c50':'#7a8d6b'
  box(drape,0,28.65,17,24,1.75,28,c,.77)
  box(drape,0,19.7,30.7,24,18,1.9,c,.72).rotation.x=-.04
  for(let i=0;i<3;i++)box(drape,0,12.9+i*2,31.95,24,.79,.39,paper)
  for(let i=-5;i<=5;i++)rod(drape,[i*2.13,11,31.1],[i*2.14,8+rng()*1.4,31.67],.47,oat)
 }
 sofa(663,521,0,false);sofa(663,739,pi,true)
 function littleTable(x,z,r,h){
   let p=group(hall,x,0,z)
   cyl(p,0,1.5,0,r*.7,r*.8,3,'walnut',24)
   cyl(p,0,h*.5,0,r*.17,r*.24,h-4,'wood')
   for(let s of sides)ball(p,0,h*.5+s*h*.27,0,4.6,4,4.6,'wood')
   roundTop(p,0,h,0,r);return p
 }
 function lamp(p,x,y,z,h,r){
   let q=group(p,x,y,z)
   cyl(q,0,1.4,0,r*.57,r*.68,2.8,iron,24)
   rod(q,[0,2,0],[0,h-5,0],1.12,'brass')
   ball(q,0,4,0,3.9,4.9,3.9,'brass')
   cyl(q,0,h-r*.73,0,r*.54,r,r*1.35,'light',24)
   for(let s of sides)torus(q,0,h-r*.73+s*r*.68,0,s===1?r*.54:r,.59,'#976338')
   ball(q,0,h+.75,0,1.67,1.9,1.67,'brass')
   rod(q,[r*.43,h-r*1.4,0],[r*.43,h-r*1.97,0],.27,'walnut')
   ball(q,r*.43,h-r*2,0,.82,1.22,.82,'brass')
 }
 {
  let side=littleTable(570,504,16,34)
  lamp(side,-2,34,-2,31,10);mug(side,6,34,8,tea)
  lamp(hall,765,0,495,99,15)
  plant(hall,796,0,501,60)
  for(let [x,z,h,r] of [[640,612,24,34],[691,639,19,24]]){
   let p=group(hall,x,1.55,z)
   for(let i=0;i<3;i++){
    let v=group(p,0,0,0,2.094*i+.3)
    rod(v,[r*.71,0,0],[r*.5,h-2,0],2.15,'walnut')
   }
   roundTop(p,0,h,0,r,'wood',3)
   if(h>20){
     bookStack(p,-15,h,4,2,1.06);flowers(p,2,h,-10,.8,ivory)
     saucer(p,10,h,10);mug(p,10,h+1.25,10,tea)
   }else{
     teapot(p,4,h,-4,'#498075',-.5);saucer(p,-6,h,6);mug(p,-6,h+1.23,6,ivory)
   }
  }
  hanging(hall,654,624,130,24)
 }
 // Tea chairs and a broad high-back reading chair.
 function easyChair(x,z,a,s,c){
  let p=group(hall,x,0,z,a);p.scale.setScalar(s)
  for(let v of sides){
   rod(p,[v*19,0,17],[v*18,33,9],2.15,'walnut')
   rod(p,[v*20,0,-16],[v*18,33,-11],2.2,'walnut')
   box(p,v*18.6,33,0,5,3.6,38,'wood',1.7)
   rod(p,[v*18,18,-11],[v*18,51,-21],1.86,'wood')
  }
  box(p,0,17,0,40,4,36,'wood',1.9)
  box(p,0,22,2,36,8.2,37,c,4)
  box(p,0,37,-14,34,34,8.5,c,4).rotation.x=-.23
  for(let v of sides)ball(p,v*6.5,39,-10.28,.93,.93,.72,'#dfb876')
  return p
 }
 let lounge=easyChair(813,688,-2.16,1.18,tea)
 cushion(lounge,2,33,-3,25,14,ochre,-.19,-.32)
 let reading=littleTable(837,640,15,32)
 bookStack(reading,-2,32,-3,3,.93);mug(reading,5,32,8,'cream')
 let patio=littleTable(659,818,22,35)
 saucer(patio,7,35,4);mug(patio,7,36.3,4,navy)
 flowers(patio,-6,35,-5,.69,'terra')
 easyChair(611,822,1.91,.88,'#cf9357')
 let catChair=easyChair(710,822,-1.91,.88,'#cf9357')
 {
  let cat=group(catChair,0,26.3,3,1.46),ginger='#cb6e32'
  ball(cat,1,4,1,11.5,6,8.9,ginger)
  ball(cat,0,3,5,9,3.4,6,ivory)
  ball(cat,-6,6,7,6,5.3,5.1,ginger)
  for(let v of sides){
   cyl(cat,-6+v*3.97,10,7,0,2.52,5.6,ginger,5).rotation.z=-v*.38
   ball(cat,-6+v*1.36,4.87,11.24,1.7,1.41,1.2,ivory)
   ball(cat,-6+v*2.64,6.33,11.45,1.25,.25,.31,ink).rotation.z=v*.2
  }
  ball(cat,-6,5.36,12.21,.67,.44,.5,wine)
  ball(cat,7,3,8,3,2.88,6.27,ginger).rotation.y=.71
  ball(cat,4,3,11,4.97,2.58,2.71,ginger)
  ball(cat,-.5,3,11,2.85,2.46,2.3,ivory)
  for(let i=0;i<3;i++)ball(cat,2.6+i*2.8,9.5-i*.54,1,.77,.62,4.88,'#944829').rotation.z=-.3
 }
 // A ceramic-tiled wood stove with built-in bookcases, arched brass reveal and mantel.
 {
  let p=group(hall,910,0,600,-pi/2)
  box(p,0,87,2.6,246,174,4.4,'walnut')
  for(let s of sides){
   let q=group(p,s*89,0,0)
   box(q,0,75,4,65,149,5,'#674330')
   for(let t of sides) box(q,t*31.8,73,16,3.3,146,27,'wood',.33)
   for(let y of [3,37,60,82,104,126,147]){
    box(q,0,y,16,66,2.6,27,'wood',.36)
    box(q,0,y,29.6,66,2.1,1.3,'oak',.33)
   }
   box(q,0,149.7,16,69,3.14,30,'caramel',.53)
   for(let v of sides){
    box(q,v*15.15,20,26,29.9,31,5,'wood',.4)
    box(q,v*15.15,20,28.76,25,25,1.4,'teak',.2)
    box(q,v*15.15,20,29.4,22,22,1,'wood',.2)
    ball(q,v*5,26,31,1.54,1.54,1.54,'brass')
   }
   for(let k=0;k<5;k++){
    let y=38.3+22*k+(k?1:0),t=k%2?-1:1
    books(q,t*11,y,20,36,17+k%3,14)
    if((k+s)%3===0)bookStack(q,-t*18,y,20,4,.96)
    else if((k+s)%3===1)plant(q,-t*18,y,19,21)
    else {
     cyl(q,-t*18,y+6,19,5,7,11,k%2?tea:ivory)
     ball(q,-t*18,y+4.4,19,7.4,4.54,7.4,k%2?tea:ivory)
     cyl(q,-t*18,y+12,19,3.1,3,4,k%2?tea:ivory)
     torus(q,-t*18,y+14,19,3.2,.51,'brass')
    }
   }
   plant(q,s*16,151.3,16,26)
  }
  box(p,0,88,12,111,175,22,'#e5c997')
  box(p,0,2,29,113,4,58,'#8e7160',1)
  box(p,0,5,29,109,2.2,54,'#c89e74',.73)
  box(p,0,38,24,95,66,32,jade,.9)
  for(let v of sides){
   box(p,v*41.75,37,40,9,62,5,tea,.45)
   for(let i=0;i<6;i++)box(p,v*41.75,11+i*10,43.1,8.74,9.58,1.7,i%2?'#87a687':'#759981',.39)
   for(let y of [9,65])box(p,v*41.75,y,41,14,5,10,'#95a788',.62)
  }
  // Arch. Upper portion is a dark circular insert, lower portion a flat hearth face.
  cyl(p,0,32,40.3,29,29,1.3,iron,36).rotation.x=pi/2
  box(p,0,19.2,40.65,58,26,1.12,iron)
  arc(p,0,32,41.64,30,0,pi,22,1.42,'brass')
  for(let s of sides)rod(p,[30*s,7,41.65],[30*s,32.4,41.65],1.4,'brass')
  for(let i=0;i<17;i++){
    let a=(i+.5)*pi/17
    box(p,34.8*Math.cos(a),32+34.8*Math.sin(a),41.12,6.38,5.75,3,i%2?'#81a386':'#678d79',.45).rotation.z=a
  }
  for(let i=0;i<9;i++){
    let x=(i-4)*5.3,y=8+rng()*5,len=25-Math.abs(x)*.63+rng()*8
    ball(p,x,y+len*.32,43.9,4.2,len*.64,2.4,'#b63d15').rotation.z=rng()*.45-.24
    ball(p,x+1,y+len*.22,45.18,3.4,len*.52,2.1,'fire').rotation.z=rng()*.5-.24
    ball(p,x,y+len*.15,46.33,2.2,len*.31,1.5,'light').rotation.z=rng()*.55-.21
  }
  for(let s of sides)rod(p,[-21*s,9,49],[14*s,16,48+s],2.96,'walnut')
  for(let i=-4;i<=4;i++)rod(p,[i*5.5,6,51],[i*5.5,17,51],.91,iron)
  rod(p,[-25,13,51],[25,13,51],1.17,iron)
  box(p,0,70,29,102,5,33,'walnut',1)
  box(p,0,74,29,108,4.3,37,'wood',1)
  box(p,0,77,29,108.5,2,38,'teak',.79)
  flowers(p,38,78,32,1.06,tea);bookStack(p,-37,78,32,3)
  // A carved sunburst wall clock.
  let q=group(p,0,117,23)
  cyl(q,0,0,2,23.46,23.46,5,'walnut',40).rotation.x=pi/2
  cyl(q,0,0,5,20.5,20.5,2,paper,40).rotation.x=pi/2
  torus(q,0,0,5,21.74,1.42,'brass').rotation.x=0
  for(let i=0;i<12;i++){
    let a=i*pi/6
    box(q,17.5*Math.sin(a),17.5*Math.cos(a),6.3,i%3?1:2,i%3?3:4,.57,iron).rotation.z=-a
  }
  rod(q,[0,0,6.52],[-8.8,4.3,6.52],1.01,iron)
  rod(q,[0,0,6.76],[11.9,8.8,6.76],.72,iron)
  ball(q,0,0,7,1.52,1.52,.85,'brass')
  for(let s of sides){
   cyl(p,s*23,79,35,2.5,3.8,1.42,'brass')
   cyl(p,s*23,84,35,.89,1.14,10,'brass');ball(p,s*23,89,35,2.1,1.3,2.1,'brass')
   cyl(p,s*23,93,35,1.34,1.37,8,ivory)
   ball(p,s*23,98.75,35,.94,2.27,.94,'light')
  }
 }
 // The continuous dining and writing table is split around a fig tree.
 {
   let p=group(hall,464,0,0)
   for(let [a,b] of [[470,605],[653,824]]){
     let z=(a+b)*.5
     for(let v of sides){
      let Z=z+v*((b-a)*.5-11)
      for(let s of sides)rod(p,[s*22,0,Z],[s*18,42,Z],2.36,'walnut')
      box(p,0,10,Z,44,5,4,'teak',.7)
      box(p,v*21,39,z,3,7,b-a-12,'teak',.69)
     }
     box(p,0,11,z,3,4,b-a-18,'wood')
     box(p,0,43,z,56,4,b-a,'wood',1.73)
     box(p,0,45.19,z,15,.47,b-a+1,a<500?'#81906b':'#c5925c',.18)
     for(let v of sides){
       box(p,v*6.2,45.49,z,.68,.19,b-a,paper)
       box(p,0,39,z+v*((b-a)*.5),15,12,1.02,a<500?'#81906b':'#c5925c')
     }
   }
   for(let v of sides)box(p,v*25.6,42.7,629,5,4,51,'wood',1)
   cyl(p,0,21.75,629,23.8,17.1,43.5,'terra',28)
   cyl(p,0,42,629,24.6,24.6,5,'#cc7751',28)
   cyl(p,0,44.4,629,22.5,22.5,1,'#59462c',28)
   tree(p,0,44,629,103,36,false)
   for(let i=0;i<13;i++){
      let a=i*2.4;ball(p,15*Math.cos(a),45.44,629+15*Math.sin(a),6,3.1,4.4,i%2?'#779443':'#9fa944')
   }
   function chair(x,z,angle){
     let q=group(p,x,0,z,angle)
     for(let v of sides){
      for(let s of sides)rod(q,[s*11,.1,v*11],[s*10,24,v*10],1.38,'walnut')
      rod(q,[v*10,22,-10],[v*11.7,48,-14],1.41,'wood')
      rod(q,[v*3.5,22,-10],[v*4.2,47,-14],.85,'wood')
      rod(q,[-10,9,v*10],[10,9,v*10],1,'walnut')
     }
     box(q,0,24,0,26,3,26,'wood',1.4)
     box(q,0,26,0,24,2.7,24,'#b08b58',1.32)
     box(q,0,45,-13,26.7,6.8,3,'wood',1.35)
   }
   for(let v of sides){
     for(let z of [492,531,570]){
      chair(43*v,z,-v*pi*.5+rng()*.13-.06)
      box(p,16.3*v,45.19,z,19,.31,26,'#e7bd84',.14)
      saucer(p,16*v,45.4,z,ivory,7.5)
      cyl(p,16*v,46.72,z,5.7,5.8,.12,ivory)
      for(let s of sides)box(p,16*v,45.72,z+8.7*s,12,.71,.89,'brass',.29)
      if(v===1&&z===531)continue
      mug(p,v*9.6,45.42,z+12.4,v===1?tea:'cream')
     }
     let Z=v<0?712:764
     for(let s of sides)for(let t of sides)rod(p,[v*44+s*10,0,Z+t*33],[v*44+s*7,25,Z+t*32],1.64,'walnut')
     box(p,44*v,24,Z,21,4,79,'wood',1.82)
     box(p,44*v,27,Z,19,3,75,'#889777',1.44)
     chair(43*v,v<0?789:685,-v*pi*.5)
   }
   for(let z of [511,565,735])hanging(p,0,z,112,z===735?18:13,true)
   flowers(p,0,45.57,530,1.17,'#446a67')
   let bread=group(p,0,45.69,493,.13)
   box(bread,0,.69,0,11,1.38,25,'oak',.66)
   for(let v of sides){
    ball(bread,v*2.5,2.96,v,2.55,2.41,9.65,'#ce7731')
    for(let i=-2;i<=2;i++)ball(bread,v*2.5,5.12-.21*Math.abs(i),i*3.18+v,2.07,.51,.57,'#fee09c').rotation.y=-.54
   }
   let bowl=group(p,0,45.5,569)
   cyl(bowl,0,2,0,8.9,5.6,4,tea);torus(bowl,0,4,0,9,.5,'brass')
   for(let i=0;i<7;i++){
    let a=2.41*i,r=i===6?0:5
    ball(bowl,r*Math.cos(a),i===6?8:5,r*Math.sin(a),3,3,3,['#a9b343','terra','#e7a32a'][i%3])
   }
   bookStack(p,-12,45.34,680,4,1.18)
   lamp(p,4,45.58,670,30,9)
   let journal=group(p,-13,45.5,714,-1.8)
   for(let v of sides){
    box(journal,v*6,.5,0,11.9,1,16,ivory)
    for(let i=-2;i<=2;i++)box(journal,v*6,1.08,i*1.9,7.8,.21,.32,'#ab8554')
   }
   rod(journal,[1,1.6,-8],[9,1.6,5],.44,'walnut')
   mug(p,12,45.42,697,tea)
   box(p,3,46.12,764,27,1.38,37,'walnut',.65)
   teapot(p,5,46.84,762,tea,.65)
   for(let v of sides){
     saucer(p,-5,46.81,764+v*11)
     mug(p,-5,48,764+v*11,'cream')
   }
   plant(p,3,45.6,810,30)
   bookStack(p,13,45.33,790,2,.76)
 }
 {
   let p=group(hall,849,0,798)
   cyl(p,0,6,0,53,50,12,'#a67858',36);cyl(p,0,12,0,56,56,4,'#d6b88b',36)
   cyl(p,0,14,0,51,51,1,'#6b4d32',36)
   tree(p,0,14,0,148,57,true)
   for(let i=0;i<25;i++){
    let a=i*2.41,r=22+rng()*21
    ball(p,r*Math.sin(a),15,r*Math.cos(a),10,4+rng()*5,8,['#86903c','#5a823f','#a0a84b','#dab585','#617d47'][i%5])
   }
   for(let i=0;i<5;i++){
    let a=i*1.2566;plant(p,36*Math.cos(a),10,36*Math.sin(a),19+5*rng())
   }
 }
 for(let r of [[437,470,491,823],[410,481,518,584],[413,674,515,801],[592,491,734,550],[592,710,734,767],[556,491,581,516],[757,485,777,505],[611,584,668,639],[671,619,710,658],[793,665,835,709],[826,630,848,650],[594,806,625,837],[641,800,678,836],[697,806,727,837],[879,476,910,722],[860,548,884,651],[809,760,889,838],[797,782,902,815],[835,747,868,849]])block(...r)
}

const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
const camera=new T.PerspectiveCamera(65,1,1.6,3100),ortho=new T.OrthographicCamera(-800,800,630,-630,1,5400)
camera.rotation.order='YXZ';
const aoTex=new T.Data3DTexture(vol,vx,vy,vz)
aoTex.format=T.RedFormat;aoTex.type=T.UnsignedByteType;aoTex.generateMipmaps=true;aoTex.minFilter=T.LinearMipmapLinearFilter;aoTex.magFilter=T.LinearFilter;
const panic=new T.TextureLoader().load(HILLS)
panic.wrapS=T.MirroredRepeatWrapping;panic.magFilter=T.LinearFilter
const paper=new Uint8Array(512*512);for(let i=0;i<paper.length;i++)paper[i]=rng()*255
const noiseTex=new T.DataTexture(paper,512,512,T.RedFormat)
noiseTex.magFilter=T.LinearFilter;noiseTex.minFilter=T.LinearMipMapLinearFilter;noiseTex.generateMipmaps=true;noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.needsUpdate=true
let lamps=[
 [465,116,543,1],[462,115,714,.73],[672,140,624,1.3],[803,41,605,1],[665,96,845,.75],
 [498,118,281,1.02],[246,133,422,.92],[190,109,782,.92],[833,128,399,.9],
 [974,133,564,1],[1076,124,843,1.18],[1177,75,767,.67],[1175,64,937,.67],[771,118,201,.95],
 [1127,115,222,1],[962,120,208,.73],[1124,117,594,1],[1158,120,457,.83],[295,103,600,.86],[355,133,159,.78]
].map(a=>new T.Vector4(...a))
const uni={rise:{value:1},uAO:{value:aoTex},noiseTex:{value:noiseTex},skyTex:{value:panic},night:{value:0},dusk:{value:0},pencil:{value:0},time:{value:0},lamps:{value:lamps},cut:{value:0},uShadow:{value:null},sc:{value:new T.Matrix4()},nShadow:{value:null},nc:{value:new T.Matrix4()},uPlan:{value:0}}
const vertexShader=`
 attribute vec4 tone; uniform float rise,cut;
 varying vec3 N,P; varying vec4 C;
 void main(){
 vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;
 N=mat3(modelMatrix)*normal;C=tone;
 p.y*=rise*(1.-.64*cut);gl_Position=projectionMatrix*viewMatrix*p;
 }
`
const common=`
 uniform sampler2D noiseTex;uniform float night,dusk,time,pencil,uPlan;
 float tx(vec2 st){return texture2D(noiseTex,(st+.5)/512.).r;}
 float wash(vec2 st){return (tx(st)*.5+tx(st*2.21)*.25+tx(st*4.6)*.16+tx(st*9.)*.09)-.5;}
 float grain(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;}
 vec3 finish(vec3 col){
 float g=grain();vec2 at=gl_FragCoord.xy;
 float l=dot(col,vec3(.24,.62,.14));
 float hatch=step(.68,fract((at.x+at.y+g*2.)*.176))*smoothstep(.68,.33,l)+step(.67,fract((at.x-at.y+g*2.)*.16))*smoothstep(.4,.13,l);
 vec3 pencilC=mix(vec3(.18,.165,.16),vec3(.997,.962,.866),smoothstep(-.08,.95,l))-.115*hatch;
 return mix(col,pencilC,pencil)+g*(.023+.055*pencil);
 }
`
const fragmentShader=`
 precision highp sampler3D;
 varying vec3 N,P;varying vec4 C;
 uniform sampler3D uAO;uniform float cut;
 uniform sampler2D uShadow, nShadow;
 uniform mat4 sc,nc;
 uniform vec4 lamps[20];
 ${common}
 float occlusion(vec3 n,float s,float lod){
  vec3 coord=(P+n*s+vec3(0.,6.,0.))/vec3(1280.,192.,1056.);
  return textureLod(uAO,coord,lod).r;
 }
 float shadow(sampler2D sh,mat4 m,vec3 n){
  vec3 u=(m*vec4(P+n*1.34,1.)).xyz*.5+.5;
  float s=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   float z=texture2D(sh,u.xy+vec2(float(i),float(j))*.00037).r;
   s+=smoothstep(-.00025,.0002,z-u.z+.0002);
  }
  return s/9.;
 }
 void main(){
 
 vec3 n=normalize(N);
 vec3 v=normalize(cameraPosition-P);
 vec3 albedo=C.rgb;
 float kind=C.a;
 vec3 an=abs(n);
 vec2 st=(an.y>.59?P.xz:an.x>.62?P.zy:P.xy);
 float w=wash(st*.15),b=wash(st*.035);
 float g=grain();
 albedo+=w*.034+b*.027;
 if(abs(kind-1.)<.2||kind>5.9){
  vec2 f=kind>5.9?st:an.y>.68?st.yx:st;
  float wav=f.x+.63*wash(f*.032)+.17*wash(f*.27);
  float c=wash(vec2(wav*.75,f.y*.042))*.2+.02*sin(wav*3.+w*2.)+wash(vec2(wav*2.,f.y*.06))*.08;
  albedo+=vec3(.63,.84,.86)*c;
 }else if(kind>4.8)albedo+=w*.035;
 float ao=clamp(1.-.21*occlusion(n,5.,.5)-.36*occlusion(n,9.,1.7)-.31*occlusion(n,20.,2.85)-.20*occlusion(n,41.,4.1),.42,1.);
 float north=step(P.z,358.);
 vec3 L=normalize(vec3(.46,.53,mix(1.,-1.,north)));
 float nl=max(0.,dot(n,L));
 float s=0.;
 if(nl>0.&&night<.999)s=north>.5?shadow(nShadow,nc,n):shadow(uShadow,sc,n);
 s*=smoothstep(0.,.22,nl)*(.77+.38*nl);
 float ws=wash((P.xz-vec2(.86,1.91)*P.y)*.089);
 float dap=smoothstep(-.23,.07,ws)*.75+.25;
 s*=mix(dap,1.,.22);
 float skyLight=.52+.38*n.y+.12*n.z+.09*n.x;
 vec3 warm=vec3(0.);
 float gloss=0.;
 for(int i=0;i<20;i++){
  vec3 ray=lamps[i].xyz-P;
  float inv=inversesqrt(1.+dot(ray,ray));
  float intensity=lamps[i].w*(i==3?.92+.11*sin(time*4.7)+.08*sin(time*6.3):1.);
  float d=clamp(1.-1./(inv*189.),0.,1.);
  float eff=d*d*(.29+.83*max(0.,dot(n,ray*inv)))*intensity;
  warm+=eff*(i==3?vec3(1.5,.57,.17):vec3(1.,.73,.43));
  if(kind>1.9&&kind<2.1)gloss+=pow(max(dot(reflect(-v,n),ray*inv),.0),19.)*d;
 }
 vec3 tint=mix(vec3(.695,.728,.773),vec3(.965,.95,.914),skyLight);
 vec3 day=albedo*tint*mix(vec3(1.06,1.015,.955),vec3(.84,.72,.7),dusk);
 day+=(.15+.30*albedo)*s*mix(vec3(1.,.84,.54),vec3(1.45,.76,.32),dusk);
 day+=warm*(.29+.4*dusk)*(.25+albedo*.86);
 vec3 moon=albedo*(vec3(.31,.348,.52)*(.75+.4*skyLight)+warm*1.24)+warm*.18;
 vec3 col=mix(day,moon,night);
 col+=vec3(.027,.004,-.016)*(.8-night);
 col+=(col-vec3(dot(col,vec3(.299,.587,.114))))*.10;
 col+=.04*(1.-night)*smoothstep(.02,.8,skyLight);
 col*=mix(vec3(.69,.6,.55),vec3(1.),ao)*ao;
 float rim=1.-abs(dot(n,v));
 col+=.043*smoothstep(.7,1.,rim)*(.42+nl)*albedo;
 if(kind>1.9&&kind<2.1)col+=.29*gloss+.135*rim;
 if(kind>2.9&&kind<3.1)col=vec3(1.,.89,.61)+vec3(.23,.13,.135)*n.y+vec3(.03,.022,.11)*s;
 if(kind>3.9&&kind<4.1)col=C.rgb+vec3(.4,.22,.052)*(.72+.3*sin(time*6.+P.x*.6+P.y*.3));
 float far=length(cameraPosition-P);
 col=mix(col,mix(vec3(1.,.89,.71),vec3(.29,.3,.46),night),min(.13,.00019*far)*(1.-uPlan));
 gl_FragColor=vec4(finish(col),1.);
 }`
const paintMat=new T.ShaderMaterial({uniforms:uni,vertexShader,fragmentShader})
const sky=new T.Mesh(new T.SphereGeometry(2100,52,26),new T.ShaderMaterial({uniforms:uni,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;void main(){ray=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`
 varying vec3 ray;uniform sampler2D skyTex;
 ${common}
 // The panorama spans exactly two mirrored pairs per revolution. Use the
 // tangent to the unit circle for mip selection instead of differencing atan
 // across its branch cut. A full turn now preserves both color and slope.
 void main(){
 vec3 r=normalize(ray);
 float az=atan(r.x,r.z);
 float u=.48+.63661977236758134*az-.02831*sin(2.*az);
 vec2 uv=vec2(u,asin(clamp(r.y,-1.,1.))*1.20+.535);
 vec2 jac=vec2(r.z,-r.x)*(.63661977236758134-.05662*cos(2.*az))/max(dot(r.xz,r.xz),.000001);
 vec2 du=vec2(dot(jac,dFdx(r.xz)),dFdx(uv.y));
 vec2 dv=vec2(dot(jac,dFdy(r.xz)),dFdy(uv.y));
 vec3 l=textureGrad(skyTex,uv,du,dv).rgb;
 l=mix(l,vec3(.53,.74,.84),smoothstep(.96,1.65,uv.y));
 vec3 d=mix(l*vec3(1.11,.73,.68),vec3(1.,.7,.41),.4*exp(-abs(uv.y-.6)*4.));
 vec3 nightSky=l*vec3(.26,.31,.46)+vec3(.01,.025,.097);
 nightSky+=smoothstep(.957,1.,tx((r.xz+vec2(r.y,.71*r.y))*349.))*.93*step(.58,uv.y);
 vec3 col=mix(mix(l*1.07+.045,d,dusk),nightSky,night);
 gl_FragColor=vec4(finish(col),1.);}`}))
sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky)
function makeShadow(side){
 let cam=new T.OrthographicCamera(-843,843,550,-550,80,2580),ctr=V(668,60,515)
 cam.position.copy(ctr).add(V(460,530,1000*side));cam.lookAt(ctr);cam.updateMatrixWorld(true)
 let tex=new T.WebGLRenderTarget(3072,2048);tex.depthTexture=new T.DepthTexture(3072,2048,T.UnsignedIntType)
 uni[side===1?'uShadow':'nShadow'].value=tex.depthTexture;uni[side===1?'sc':'nc'].value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 sky.visible=false;scene.overrideMaterial=meshMat;renderer.setRenderTarget(tex);renderer.render(scene,cam);renderer.setRenderTarget(null);scene.overrideMaterial=null;sky.visible=true;
}
function assemble(){
 apt();buildHall();buildWest();buildEast();
 const interior=bake(main,true),walls=bake(shell,true),top=bake(ceiling,true)
 walls.material=paintMat.clone();walls.material.uniforms={...uni,cut:{value:0}}
 aoTex.needsUpdate=true;makeShadow(1);makeShadow(-1);
 let pos=[];for(let i=0;i<850;i++)pos.push(125+1115*rng(),174*rng(),110+782*rng())
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 let dust=new T.Points(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,vertexShader:`
 uniform float time;varying float a;
 void main(){
 vec3 p=position;
 p.x+=sin(time*.28+position.z)*6.;p.y+=cos(time*.37+position.x)*4.;
 vec4 w=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;
 gl_PointSize=clamp(540./-w.z,1.,5.);a=(.5+.5*sin(time*1.51+p.z))*.55*smoothstep(440.,90.,-w.z);
 }`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(1.,.93,.63,a*smoothstep(.5,.18,length(gl_PointCoord-.5)));}`}))
 deco.add(dust);deco.frustumCulled=false;
 console.info('triangles', ...[interior,walls,top].map(m=>m.geometry.index.count/3))
}
const screenRT=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
const pass=new T.Scene(),passCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
 image:{value:screenRT.texture},z:{value:screenRT.depthTexture},size:{value:new T.Vector2()},night:uni.night,pencil:uni.pencil,plan:uni.uPlan
},vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`
 varying vec2 p;uniform sampler2D image,z;uniform vec2 size;uniform float plan,night,pencil;
 float D(vec2 q){float f=texture2D(z,q).r;return plan>.5?f:1.6/(3100.-3098.4*f);}
 void main(){
 vec2 dx=vec2(1./size.x,0),dy=vec2(0,1./size.y);
 vec3 col=texture2D(image,p).rgb;
 float d=D(p);float diff=max(abs(2.*d-D(p+dx)-D(p-dx)),abs(2.*d-D(p+dy)-D(p-dy)))/max(d,.00001);
 float ink=smoothstep(.032,.18,diff);
 float lightness=dot(col,vec3(.3,.55,.15));
 float alpha=ink*(.19+.08*lightness+.37*pencil)*mix(1.,.8,plan);
 col=mix(col,vec3(.20,.114,.062),alpha);
 vec3 shine=vec3(0.);
 for(int i=0;i<12;i++){
 float t=float(i)*2.4;
 vec3 a=texture2D(image,p+vec2(cos(t),sin(t))*(1.+float(i)*1.75)/size).rgb;
 shine+=max(vec3(0.),a-.68)*smoothstep(.72,.98,a.r);
 }
 col+=shine*(.029+.036*night)*(1.-pencil);
 float vignette=dot(p-.5,p-.5);
 col*=1.-vignette*(.22+night*.25)*(1.-plan);
 gl_FragColor=vec4(col,1.);
 }`})
pass.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
function draw(cam,target=null){
 const w=canvas.width,h=canvas.height;
 if(screenRT.width!==w||screenRT.height!==h){screenRT.setSize(w,h);post.uniforms.size.value.set(w,h)}
 renderer.setRenderTarget(screenRT);renderer.render(scene,cam);renderer.setRenderTarget(target);renderer.render(pass,passCam)
}

const stations=[
 ['玄关','穿过玄关，先看见远处壁炉里的火光。',[254,91,418,665,74,460],[397,92,418,678,70,521]],
 ['岛台厨房','到岛台边坐坐，面包刚好出炉。',[608,93,405,484,63,244],[544,84,369,471,58,253]],
 ['树下长桌','长桌这头摆早餐，绕过树，就是写字喝茶的地方。',[359,85,416,487,53,580],[374,87,538,490,55,677]],
 ['窗边书房','把打字机留给这扇窗。抬眼就能看见湖。',[264,90,685,153,63,790],[253,79,755,189,54,838]],
 ['起居室','两张沙发相对而放，坐下就能看见窗外的湖。',[533,99,396,700,57,689],[541,91,564,719,55,657]],
 ['观景茶座','靠窗的椅子已经被橘猫占了。我们轻点走。',[579,83,850,769,55,786],[682,54,861,711,30,820]],
 ['星图房','穿过短廊，到第一间卧室的窗边，用望远镜看看远山。',[868,90,308,737,62,188],[849,83,235,756,65,158]],
 ['花草房','隔壁这间卧室，把窗外的花也收进了床头的画框。',[1066,90,335,1174,56,182],[1086,78,262,1164,55,173]],
 ['湖景主卧','沿壁炉后的走廊回主卧，窗边留了把看晚霞的椅子。',[973,91,739,1122,47,888],[996,82,826,1144,53,867]],
 ['炉火入夜','天暗下来了。回到炉火旁，给自己倒一杯茶。',[545,77,710,822,58,608],[573,65,625,835,50,603]]
]
function between(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
function tourPose(i,t){let r=stations[i];let k=t*.52+.48*t*t*(3-2*t),p=between(r[2],r[3],k);
 if(i===5){
 let a=V(...r[2].slice(3)).sub(V(...r[2])).normalize(),b=V(...r[3].slice(3)).sub(V(...r[3])).normalize();
 let target=V(...p).addScaledVector(a.lerp(b,k),100)
 return [...p.slice(0,3),...target.toArray()]
 }
 return p}
const saturate=t=>Math.max(0,Math.min(1,t))
function setTime(t){
 uni.dusk.value=saturate(1-Math.abs(1-t))
 uni.night.value=saturate(t-1)
}
function setPose(pose){
 camera.position.set(...pose.slice(0,3));camera.lookAt(...pose.slice(3,6))
}
function guideLight(i,t){return i<5?.018:i===5?.09+.28*t:i===6?.25:i===7?.31+.24*t:i===8?.64+.52*t:1.73+.27*t}
function captureAt(t){
 let i=Math.min(9,Math.floor(t/6)),u=t/6-i;
 setPose(tourPose(i,u));setTime(guideLight(i,u));uni.time.value=t;
 draw(camera)
}

// Floor plan and live objects share the drawing's pixel coordinates in XZ.
const sheet=new T.TextureLoader().load(CAD)
const bookCam=new T.PerspectiveCamera(65,1,1.6,3100)
bookCam.rotation.order='YXZ'
const introOut=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
const inkStage=new T.Scene()
const titleArt=document.createElement('canvas')
titleArt.width=480;titleArt.height=1216
{
 let c=titleArt.getContext('2d')
 c.textAlign='center';c.textBaseline='middle'
 c.strokeStyle='#5d684c';c.lineWidth=4;c.lineCap='round'
 c.beginPath();c.moveTo(221,220);c.quadraticCurveTo(231,145,326,107);c.stroke()
 for(let [x,y,a,k,m] of [[244,173,-1.99,1,'#788459'],[266,149,-1.31,.95,'#8a9b61'],[291,128,-.31,.96,'#527456'],[257,159,.38,.87,'#b8a64d'],[232,192,.27,.78,'#859459']]){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.fillStyle=m;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(22,-24,61,2);c.quadraticCurveTo(24,23,0,0);c.fill();c.restore()
 }
 c.fillStyle='#2c4235';c.font='600 150px "Kaiti SC","STKaiti","Songti SC",serif'
 Array.from('风住的家').forEach((a,i)=>c.fillText(a,258,321+i*168))
 c.font='500 37px "Songti SC",serif';c.fillStyle='#7b684f'
 Array.from('湖畔大平层').forEach((a,i)=>c.fillText(a,110,590+i*57))
 c.strokeStyle='#ac6643';c.lineWidth=3;c.beginPath();c.moveTo(110,300);c.lineTo(110,533);c.stroke()
 c.translate(261,995);c.rotate(-.06);c.fillStyle='#ad5037';c.beginPath();c.roundRect(-43,-43,86,86,9);c.fill()
 c.strokeStyle='#ffefcf';c.lineWidth=4;c.beginPath();c.moveTo(-28,-2);c.lineTo(0,-27);c.lineTo(28,-2);c.moveTo(-19,-7);c.lineTo(-19,23);c.lineTo(19,23);c.lineTo(19,-7);c.moveTo(-5,22);c.lineTo(-5,8);c.lineTo(5,8);c.lineTo(5,22);c.stroke()
}
const labelTex=new T.CanvasTexture(titleArt)
const ink=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
 art:{value:introOut.texture},planImg:{value:sheet},title:{value:labelTex},ztex:{value:screenRT.depthTexture},
 tex:{value:noiseTex},sec:{value:0},extent:{value:new T.Vector4()},asp:{value:1}
},vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`
 varying vec2 p;uniform sampler2D art,planImg,title,ztex,tex;
 uniform vec4 extent;uniform float sec,asp;
 float ns(vec2 uv){return texture2D(tex,(uv+.5)/512.).r-.5;}
 float watercolor(vec2 uv){return .51*ns(uv)+.26*ns(uv*2.14)+.16*ns(uv*4.34)+.10*ns(uv*9.11)+.05*ns(uv*17.6);}
 void main(){
 vec2 xy=extent.xy+vec2(p.x-.5,.5-p.y)*extent.zw;
 vec2 cc=vec2(xy.x/1311.,1.-xy.y/1080.);
 float isPaper=step(.9999999,texture2D(ztex,p).r);
 vec3 col=texture2D(art,p).rgb;
 vec3 base=vec3(.985,.964,.895);
 float grain=ns(gl_FragCoord.xy*.85);
 vec2 q=vec2((p.x-.5)*asp,p.y-.5);
 base+=watercolor(q*8.)*.034+grain*.038-.026*dot(q,q);
 vec2 grid=abs(fract(xy/48.+.5)-.5);
 base-=.03*(1.-smoothstep(.002,.018,min(grid.x,grid.y)))*(1.-smoothstep(1.3,3.1,sec));
 float l=texture2D(planImg,cc).r;
 float inPage=step(0.,min(min(cc.x,cc.y),min(1.-cc.x,1.-cc.y)));
 vec3 cad=mix(base,vec3(.166,.208,.18),min(1.,(1.-l)*1.35)*inPage);
 float wi=watercolor(xy/88.)+.33*watercolor(xy/21.);
 float d=length((xy-vec2(471.,621.))*vec2(.90,1.04)) + 146.*wi;
 float edge=(sec-.6)*506.-d;
 float dye=smoothstep(-56.,66.,edge);
 float under=smoothstep(-154.,-40.,edge);
 float cut=smoothstep(2.22,2.53,sec);
 float bright=(1.-smoothstep(4.84,5.17,sec));
 vec3 paper=base*(1.-.056*smoothstep(1.8,3.9,sec)*smoothstep(.2,.93,length(q)));
 vec3 colored=mix(col,paper,isPaper*bright);
 vec3 sepia=mix(cad,colored,under*.72);
 sepia=mix(sepia,vec3(dot(sepia,vec3(.26,.65,.09)))*vec3(1.06,1.,.91),.72*under);
 vec3 v=mix(sepia,colored,max(dye,cut));
 float spark=exp(-abs(edge)*.091)*(1.-isPaper)*(.16+.72*watercolor(xy*.2))*(1.-cut);
 v+=vec3(1.,.69,.21)*spark;
 v+=vec3(.085,.052,.014)*exp(-abs(edge+11.)*.009)*(1.-cut)*(1.-isPaper);
 vec2 t=(q-vec2(-.668,.01))/vec2(.252,.638)+.5;
 vec4 a=texture2D(title,t);
 float titleAlpha=(1.-smoothstep(2.,2.85,sec))*smoothstep(1.45,1.61,asp);
 v=mix(v,a.rgb,a.a*titleAlpha);
 gl_FragColor=vec4(v,1.);
 }`})
inkStage.add(new T.Mesh(new T.PlaneGeometry(2,2),ink))
const ease=(a,b,t)=>{let x=saturate((t-a)/(b-a));return x*x*(3-2*x)}
// Monotone Hermite interpolation limits overshoot as we pass through the roof.
function keysAt(t,keys){
 const n=keys.length-1
 let k=0
 if(t<=keys[0][0])return keys[0][1]
 if(t>=keys[n][0])return keys[n][1]
 while(t>keys[k+1][0])k++
 let slope=j=>(keys[j+1][1]-keys[j][1])/(keys[j+1][0]-keys[j][0])
 function tangent(j){
  if(j===0||j===n)return 0
  let a=slope(j-1),b=slope(j);return a*b<=0?0:2*a*b/(a+b)
 }
 let len=keys[k+1][0]-keys[k][0],u=(t-keys[k][0])/len
 return keys[k][1]+(keys[k+1][1]-keys[k][1])*u*u*(3-2*u)+len*u*(u-1)*((u-1)*tangent(k)+u*tangent(k+1))
}
function clearIntro(){
 uni.rise.value=1
 ceiling.visible=deco.visible=sky.visible=true;uni.uPlan.value=0;shell.children[0].material.uniforms.cut.value=0
}
function opening(t){
 const aspect=canvas.width/canvas.height,entry=stations[0][2],dir=V(...entry.slice(3)).sub(V(...entry)).normalize()
 const aEnd=Math.atan2(dir.x,-dir.z),eEnd=-Math.asin(dir.y)
 const isWide=ease(1.45,1.61,aspect)
 const centerX=675-142*isWide
 const target=V(...entry).addScaledVector(dir,160)
 const x=keysAt(t,[[0,centerX],[2.18,centerX],[3.18,654],[3.8,598],[4.38,520],[4.89,443],[5.22,401],[5.63,403],[6.06,target.x+1]])
 const z=keysAt(t,[[0,540],[2.45,530],[3.52,503],[4.63,440],[5.3,430],[6,target.z]])
 const y=keysAt(t,[[0,0],[2.3,0],[3.73,44],[4.87,38],[5.24,34],[5.62,63],[6,target.y]])
 const e=keysAt(t,[[2.31,Math.PI/2],[3.73,1.002],[4.39,.904],[4.87,.79],[5.21,.675],[5.61,.256],[6,eEnd]])
 const a=keysAt(t,[[2.47,0],[3.68,.58],[4.56,1.343],[5.23,aEnd],[6,aEnd]])
 const fov=keysAt(t,[[2.53,0],[3.43,20],[4.4,54],[5.23,camera.fov]])
 const fit=Math.max(1,1.32/aspect)
 const h=keysAt(t,[[0,1176*fit],[2.4,1096*fit],[3.5,1081*fit],[3.95,899*fit],[4.44,538*fit],[4.91,333],[5.21,248],[5.61,218],[6,320*Math.tan(camera.fov*Math.PI/360)]])
 let cam=bookCam
 if(t<=2.53){
  ortho.left=-h*aspect/2;ortho.right=-ortho.left;ortho.top=h/2;ortho.bottom=-h/2;cam=ortho
 }
 const d=cam===ortho?2000:h*.5/Math.tan(Math.max(.045,fov)*Math.PI/360)
 cam.position.set(x-d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e))
 cam.rotation.set(-e,-a,0,'YXZ')
 if(cam!==ortho){cam.aspect=aspect;cam.fov=Math.max(.045,fov);cam.far=Math.max(3100,d+1630);cam.near=Math.max(1.6,d-1540)}
 cam.updateProjectionMatrix()
 let close=ease(4.41,5.18,t)
 uni.uPlan.value=1-close;uni.rise.value=.11+.89*ease(2.18,3.83,t)
 uni.time.value=t-6;uni.pencil.value=0;setTime(.018)
 sky.visible=t>4.8;deco.visible=t>4.91
 ceiling.visible=cam.position.y<163&&t>4.8
 shell.children[0].material.uniforms.cut.value=1-ease(3.74,4.72,t)
 if(t>5.18){draw(cam);return}
 if(introOut.width!==canvas.width||introOut.height!==canvas.height)introOut.setSize(canvas.width,canvas.height)
 draw(cam,introOut)
 ink.uniforms.sec.value=t;ink.uniforms.asp.value=aspect
 ink.uniforms.extent.value.set(x,z,h*aspect,h)
 renderer.setRenderTarget(null);renderer.render(inkStage,passCam)
}

let introTime=-1,introPaused=false
function openHouse(){
 if(!sheet.image||!panic.image){notify('正在载入图纸');return}
 manual=false;setStyle(false)
 song.currentTime=0;jump(0,true)
 introTime=0;introPaused=false
 body.classList.add('opening')
 $('stopOpening').textContent='暂停'
}
function leaveOpening(skip=false){
 if(introTime<0)return
 introTime=-1;introPaused=false;body.classList.remove('opening');clearIntro()
 if(skip&&Number.isFinite(song.duration))song.currentTime=6
 uni.time.value=0;lightAt(0,0,true);poseAt(0,0)
 if(mode==='auto'&&soundChoice!==false&&song.paused)playMusic(true)
}
function toggleOpening(){
 introPaused=!introPaused
 $('stopOpening').textContent=introPaused?'继续':'暂停'
 if(introPaused)song.pause()
 else if(soundChoice!==false)playMusic(true)
}
$('stopOpening').onclick=toggleOpening
$('skip').onclick=()=>{leaveOpening(true);$('skip').blur()}
const labels=[[262,418],[492,250],[463,600],[192,743],[640,585],[665,839],[763,222],[1155,225],[1081,867],[871,562]]
let room=2,elapsed=0,mode='ready',overview=false,manual=false,lightValue=0,targetLight=0,sketch=0,angle=0,elevation=1.432,zoom=1,fov=65,tipId,switchId,switched=false,soundChoice=null,started=false,insideMenu=false
function spaceTitle({x,z}){
 if(x<334&&z>479&&z<584)return '客卫'
 if(x<470&&z<138)return '家政间'
 if(x>890&&x<1031&&z<262)return '公卫'
 if(x>1030&&x<1149&&z>371&&z<552)return '更衣间'
 if(x>=1149&&z>371&&z<552)return '套房卫浴'
 if(x>1027&&z>=552&&z<729)return '主卫'
 if((x>946&&x<1026&&z>375&&z<732)||(x>890&&x<1031&&z>262&&z<370))return '走廊'
 if(x>777&&x<913&&z>742)return '窗前小庭'
 if(x<535&&x>339&&z>639)return '写字茶席'
 return stations[room][0]
}
const keys=new Set(),body=document.body, song=$('song'),isTouch=matchMedia('(pointer: coarse)').matches
song.volume=.46;song.preload='metadata'
const playIcon='<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>',pauseIcon='<svg viewBox="0 0 24 24"><path d="M5 3h4v18H5zm10 0h4v18h-4z"/></svg>'
const playLabel=(s,play=false)=>$('play').innerHTML=(play?pauseIcon:playIcon)+s
let pinNodes=[],bars=[]
stations.forEach(([name],i)=>{
 let btn=document.createElement('button');btn.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+name;btn.onclick=()=>jump(i);$('pins').appendChild(btn);pinNodes.push(btn);
 let b=document.createElement('button');b.setAttribute('aria-label',name);b.innerHTML='<i></i>';b.onclick=()=>jump(i);$('track').appendChild(b);bars.push(b)
})
function notify(s){clearTimeout(tipId);$('tip').textContent=s;$('tip').style.opacity=1;tipId=setTimeout(()=>$('tip').style.opacity=0,1750)}
function restore(){
 clearTimeout(switchId);$('curtain').style.opacity=0;switched=false
}
function menus(which=''){
 for(let [id,key] of [['guide','help'],['styleMenu','skyBtn']]){$(id).hidden=which!==id;$(key).classList.toggle('active',which===id)}
}
function describe(){
 body.classList.toggle('auto',mode==='auto')
 let playing=mode==='auto',first=mode==='ready',free=mode==='free';
 $('name').textContent=overview?'全屋俯瞰':stations[room][0]
 $('kicker').textContent=first?'湖畔大平层  ·  三维漫游':free?'自由漫步':String(room+1).padStart(2,'0')+'  /  10'
 $('desc').textContent=overview?'点房间进入，拖动画面旋转户型。':first?(isTouch?'拖动环顾四周，左侧摇杆行走。':'拖动环顾四周，按 WASD 或方向键行走。'):free?'打开「户型」可跳到其他房间。':stations[room][1]
 if(overview)playLabel('返回室内')
 else if(playing)playLabel('暂停导览',true)
 else if(first)playLabel('开始漫游')
 else if(mode==='done')playLabel('再走一遍')
 else if(mode==='free'||mode==='visit')playLabel('从这里导览')
 else playLabel('继续漫游')
}
function barsUpdate(){
 for(let i=0;i<10;i++)bars[i].style.setProperty('--pct',mode==='ready'?'0%':(i<room?100:i>room?0:Math.max(7,100*elapsed/6))+'%')
}
function size(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(2500000/(w*h))))
 renderer.setSize(w,h,false);camera.aspect=w/h
 camera.fov=fov+Math.max(0,(1.23-camera.aspect)*23);camera.updateProjectionMatrix()
 if(overview)placePlan()
}
function placePlan(){
 const w=innerWidth,h=innerHeight
 const span=(Math.abs(Math.cos(angle))*1190+Math.abs(Math.sin(angle))*1040+88)
 const length=((Math.abs(Math.cos(angle))*1040+Math.abs(Math.sin(angle))*1190+60)*Math.sin(elevation)+180*Math.cos(elevation))
 const pad=h<500?64:w<680?230:167
 const scale=Math.min((w-34)/span,Math.max(h*.58,h-pad)/length)*zoom
 let dx=w/scale/2,dy=h/scale/2
 ortho.left=-dx;ortho.right=dx;ortho.top=dy;ortho.bottom=-dy
 ortho.position.set(675+2000*Math.sin(angle)*Math.cos(elevation),68+2000*Math.sin(elevation),519+2000*Math.cos(angle)*Math.cos(elevation))
 ortho.lookAt(675,68,519);ortho.updateProjectionMatrix();ortho.updateMatrixWorld(true)
 labels.forEach(([x,z],i)=>{
  let q=V(x,60,z).project(ortho)
  pinNodes[i].style.left=(q.x*.5+.5)*w+'px';pinNodes[i].style.top=(.5-.5*q.y)*h+'px'
 })
}
function plan(flag){
 if(flag&&mode==='auto'){mode='pause';restore()}
 overview=flag;menus();$('pins').hidden=!flag;body.classList.toggle('over',flag);$('planBtn').classList.toggle('active',flag)
 sky.visible=ceiling.visible=deco.visible=!flag;
 uni.uPlan.value=flag?1:0;shell.children[0].material.uniforms.cut.value=flag?1:0
 renderer.setClearColor(0xfbf6eb,1)
 if(flag){angle=0;elevation=1.432;zoom=1;placePlan()}
 describe()
}
function lightAt(i,t,immediate=false){
 if(manual)return
 targetLight=guideLight(i,t);$('hours').value=Math.round(100*targetLight)
 if(immediate)lightValue=targetLight
}
function poseAt(i,dt){setPose(tourPose(i,dt/6));lightAt(i,dt/6)}
function jump(i,run=false){
 restore();menus()
 if(overview)plan(false)
 room=(i+10)%10;elapsed=0;mode=run?'auto':'visit';fov=65;size()
 lightAt(room,0,true);poseAt(room,0);describe();barsUpdate()
 if(run&&soundChoice!==false)playMusic(true)
}
function playMusic(on){
 if(on){song.play().then(()=>$('music').classList.add('active')).catch(()=>notify('请点音符开启配乐'))}
 else{song.pause();$('music').classList.remove('active')}
}
function start(){
 if(overview){plan(false);return}
 menus()
 if(mode==='auto'){mode='pause';restore();describe();song.pause();return}
 if(mode==='ready'||mode==='done'){openHouse();return}
 if(mode==='free'||mode==='visit'){song.currentTime=6+room*6;jump(room,true);return}
 mode='auto';if(soundChoice!==false)playMusic(true);describe()
}
function home(){
 manual=false;sketch=0;setStyle(false);jump(2);mode='ready';describe();barsUpdate()
}
function setStyle(pen){
 sketch=pen?1:0;$('pen').classList.toggle('active',pen);$('water').classList.toggle('active',!pen)
}
$('brand').onclick=home;$('prev').onclick=()=>jump(room-1,mode==='auto');$('next').onclick=()=>jump(room+1,mode==='auto');$('play').onclick=start
$('planBtn').onclick=()=>plan(!overview)
$('skyBtn').onclick=()=>menus($('styleMenu').hidden?'styleMenu':'')
$('help').onclick=()=>menus($('guide').hidden?'guide':'')
$('music').onclick=()=>{soundChoice=song.paused;playMusic(soundChoice)}
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>notify('浏览器未开启全屏权限'))}
if(!document.fullscreenEnabled)$('full').hidden=true
$('hours').oninput=()=>{manual=true;targetLight=+$('hours').value/100}
for(let btn of document.querySelectorAll('[data-hour]'))btn.onclick=()=>{$('hours').value=btn.dataset.hour;$('hours').oninput()}
$('water').onclick=()=>setStyle(false);$('pen').onclick=()=>setStyle(true)
function identify({x,z}){
 if(x<300&&z>632)return 3
 if(z<372&&x<667)return 1
 if(x<338&&z<632)return 0
 if(x>949&&z>551)return 8
 if(z<373&&x>=667)return x<1019?6:7
 if(x>1033)return 7
 if(x<528)return 2
 if(z>783)return 5
 if(x>765&&z>473)return 9
 return 4
}
function freeLook(moving=false){
 if(overview)return
 if(mode!=='free'){restore();mode='free';elapsed=0;describe();barsUpdate()}
 if(moving){let i=identify(camera.position);if(room!==i){room=i;describe();barsUpdate()}
 const local=spaceTitle(camera.position);if($('name').textContent!==local)$('name').textContent=local}
}
let drag=null,jx=0,jy=0
canvas.onpointerdown=e=>{
 if(e.button!==0||drag)return
 menus();canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY
 if(overview){
  angle-=x*.005;elevation=T.MathUtils.clamp(elevation+y*.004,.49,1.563);placePlan()
 }else if(x||y){
  freeLook();let speed=2.8/Math.max(540,innerHeight)
  camera.rotation.y+=x*speed;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+y*speed,-1.36,1.36)
 }
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{
 e.preventDefault()
 if(overview){zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.67,2.1);placePlan()}
 else{freeLook();fov=T.MathUtils.clamp(fov+e.deltaY*.034,38,80);size()}
}
function stick(e){
 let s=$('walk').getBoundingClientRect(),x=e.clientX-s.left-s.width/2,y=e.clientY-s.top-s.height/2,a=Math.max(27,Math.hypot(x,y))
 jx=x/a;jy=y/a;$('walk').firstChild.style.transform='translate('+jx*25+'px,'+jy*25+'px)'
}
$('walk').onpointerdown=e=>{$('walk').setPointerCapture(e.pointerId);stick(e)}
$('walk').onpointermove=e=>{if($('walk').hasPointerCapture(e.pointerId))stick(e)}
$('walk').onlostpointercapture=()=>{jx=jy=0;$('walk').firstChild.style.transform='none'}
window.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase()
 if(introTime>=0){
  if(k==='escape'||k==='enter'){e.preventDefault();leaveOpening(true)}
  else if(k===' '){e.preventDefault();if(!e.repeat)toggleOpening()}
  return
 }
 if(k==='escape'){menus();body.classList.remove('clean');if(overview)plan(false);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target.tagName==='INPUT'&&k.startsWith('arrow'))return
 if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!['play','prev','next'].includes(e.target.id))return
 if([' ','m','h','r'].includes(k)){
  e.preventDefault();if(e.repeat)return
  if(k===' ')start()
  if(k==='m')plan(!overview)
  if(k==='r')home()
  if(k==='h'){menus();body.classList.toggle('clean')}
 }
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){keys.add(k);e.preventDefault()}
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{keys.clear();jx=jy=0;drag=null})
function allowed(x,z){
 for(let [x1,z1,x2,z2] of collisions)if(x>x1-6.6&&x<x2+6.6&&z>z1-6.6&&z<z2+6.6)return false
 return x>=108&&x<=1241&&z>=39&&z<=996
}
function walk(dt){
 if(overview)return
 let x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+jx
 let z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+jy
 if(!x&&!z)return
 freeLook(true)
 let step=(keys.has('shift')?161:85)*dt/Math.max(1,Math.hypot(x,z))
 let p=camera.position,a=camera.rotation.y,dx=(x*Math.cos(a)+z*Math.sin(a))*step,dz=(z*Math.cos(a)-x*Math.sin(a))*step
 if(allowed(p.x+dx,p.z))p.x+=dx
 if(allowed(p.x,p.z+dz))p.z+=dz
 p.y+=(92-p.y)*(1-Math.exp(-3.7*dt))
}
let last=performance.now()
function loop(now){
 let dt=Math.min(.07,Math.max(0,(now-last)/1000));last=now
 if(!document.hidden){
  if(introTime>=0){
   if(!introPaused)introTime+=dt
   if(introTime<6){
    opening(introTime)
    requestAnimationFrame(loop);return
   }
   leaveOpening()
  }
  walk(dt)
  if(mode==='auto'){
   elapsed=Math.min(elapsed+dt,6)
   if(elapsed>=6&&room===9){mode='done';describe();if(!song.paused)playMusic(false)}
   else if(elapsed>=6){room++;elapsed=0;lightAt(room,0,true);describe()}
   poseAt(room,elapsed)
   $('curtain').style.opacity=.88*(room===9?0:saturate((elapsed-5.74)/.26))+.88*(room===0?0:saturate(1-elapsed/.3))
   barsUpdate()
  }
  uni.time.value+=dt
  lightValue+=(targetLight-lightValue)*(1-Math.exp(-4.8*dt));setTime(lightValue)
  uni.pencil.value+=(sketch-uni.pencil.value)*(1-Math.exp(-8*dt))
  draw(overview?ortho:camera)
 }
 requestAnimationFrame(loop)
}
assemble();home();window.addEventListener('resize',size)
function begin(){if(started||window.fallbackShown)return;started=true;last=performance.now();loop(last);window.ready=true;$('mask').style.opacity=0}
const textureReady=()=>{if(panic.image?.complete&&sheet.image?.complete)begin();else requestAnimationFrame(textureReady)}
textureReady()

