import { loadInfinityDragonoidAssembly } from "./InfinityDragonoidAssembly.js";
import { infinityDragonoidPose } from "./InfinityDragonoidRig.js";
import { TIGRERRA_MODEL_DATA } from "./TigrerraModels.js";

const VS=`#version 300 es
in vec3 aPosition; in vec3 aNormal; uniform mat4 uMvp; uniform mat4 uModel; out vec3 vNormal; out vec3 vWorld;
void main(){vec4 w=uModel*vec4(aPosition,1.0);vWorld=w.xyz;vNormal=mat3(uModel)*aNormal;gl_Position=uMvp*vec4(aPosition,1.0);}`;
const FS=`#version 300 es
precision highp float; in vec3 vNormal; in vec3 vWorld; uniform vec3 uColor; uniform vec3 uLight; uniform vec3 uCamera; uniform vec3 uFogColor; uniform float uRoughness; uniform float uMetallic; uniform float uAlpha; out vec4 outColor;
void main(){vec3 n=normalize(vNormal),l=normalize(uLight),v=normalize(uCamera-vWorld);float d=max(dot(n,l),0.0);float toon=d>.72?1.0:d>.34?.78:.58;float ndv=max(dot(n,v),0.0);float gloss=mix(72.0,7.0,clamp(uRoughness,0.0,1.0));float s=pow(max(dot(reflect(-l,n),v),0.0),gloss);float rim=pow(1.0-ndv,2.4)*.20;float metal=clamp(uMetallic,0.0,1.0);vec3 f0=mix(vec3(.045),uColor,metal);vec3 color=uColor*toon*(1.0-metal)+f0*(s*.32)+vec3(rim);float fog=smoothstep(34.0,82.0,length(uCamera-vWorld));color=mix(color,uFogColor,fog);outColor=vec4(color,uAlpha);}`;
function makeShader(gl,t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;}
function makeProgram(gl){const p=gl.createProgram(),v=makeShader(gl,gl.VERTEX_SHADER,VS),f=makeShader(gl,gl.FRAGMENT_SHADER,FS);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function matMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}

function pivotRotation(axis,angle,pivot){
 const [x0,y0,z0]=axis,l=Math.hypot(x0,y0,z0)||1,x=x0/l,y=y0/l,z=z0/l,c=Math.cos(angle),s=Math.sin(angle),t=1-c;
 const r=new Float32Array([
  t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,
  t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,
  t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,
  0,0,0,1
 ]);
 const to=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,pivot[0],pivot[1],pivot[2],1]);
 const from=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,-pivot[0],-pivot[1],-pivot[2],1]);
 return matMul(matMul(to,r),from);
}
function infinityPartModel(x,y,z,scale,joint){
 const world=model(x,y,z,scale,scale,scale);
 return matMul(world,pivotRotation(joint.axis,joint.angle,joint.pivot));
}

function perspective(fovy,aspect,n,f){const q=1/Math.tan(fovy/2),nf=1/(n-f);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]);}
function lookAt(eye,center,up){const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]);const z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x.reduce((s,v,i)=>s+v*eye[i],0),-y.reduce((s,v,i)=>s+v*eye[i],0),-z.reduce((s,v,i)=>s+v*eye[i],0),1]);}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function model(x,y,z,sx,sy,sz){return new Float32Array([sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]);}
function rollingModel(x,y,z,r,axisX,axisZ,angle){
 // Rodrigues rotation about the horizontal axis perpendicular to the travel direction.
 const len=Math.hypot(axisX,axisZ)||1,ax=axisX/len,az=axisZ/len,c=Math.cos(angle),sn=Math.sin(angle),t=1-c;
 const m00=c+ax*ax*t,m02=ax*az*t,m20=ax*az*t,m22=c+az*az*t;
 const m10=az*sn,m01=-az*sn,m12=-ax*sn,m21=ax*sn;
 return new Float32Array([m00*r,m10*r,m20*r,0,m01*r,c*r,m21*r,0,m02*r,m12*r,m22*r,0,x,r,z,1]);
}
function sphereData(){const p=[],n=[],lat=40,lon=56;for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const v=(iy,ix)=>{const a=-Math.PI/2+Math.PI*iy/lat,b=2*Math.PI*ix/lon,c=Math.cos(a);return [c*Math.cos(b),Math.sin(a),c*Math.sin(b)]},a=v(y,x),b=v(y+1,x),c=v(y,x+1),d=v(y+1,x+1);for(const q of [a,c,b,c,d,b]){p.push(...q);n.push(...q);}}return [p,n];}

// A segmented mechanical shell for the closed Pyrus Dragonoid ball.
// These are original procedural game meshes, not the user's supplied STL geometry.
function shellPatchData(phi0,phi1,lat0,lat1){
 const p=[],n=[],steps=10,rings=8,rad=.493;
 for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){
  const a=phi0+(phi1-phi0)*i/steps,b=phi0+(phi1-phi0)*(i+1)/steps;
  const v0=lat0+(lat1-lat0)*j/rings,v1=lat0+(lat1-lat0)*(j+1)/rings;
  const point=(u,v)=>[rad*Math.cos(v)*Math.cos(u),rad*Math.sin(v),rad*Math.cos(v)*Math.sin(u)];
  const A=point(a,v0),B=point(b,v0),C=point(a,v1),D=point(b,v1);
  for(const q of [A,B,C,B,D,C]){p.push(...q);const m=Math.hypot(...q)||1;n.push(q[0]/m,q[1]/m,q[2]/m);}
 }
 return {p,n};
}
function goldRidgeData(){
 const p=[],n=[],segments=48,major=.505,minor=.012;
 for(let i=0;i<segments;i++){
  const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
  for(let j=0;j<8;j++){
   const u=j/8*Math.PI*2,v=(j+1)/8*Math.PI*2;
   const point=(t,q)=>[(major+minor*Math.cos(q))*Math.cos(t),minor*Math.sin(q),(major+minor*Math.cos(q))*Math.sin(t)];
   const A=point(a,u),B=point(b,u),C=point(a,v),D=point(b,v);
   for(const q of [A,B,C,B,D,C]){p.push(...q);const m=Math.hypot(q[0]/major,q[1]/minor,q[2]/major)||1;n.push(q[0]/major/m,q[1]/minor/m,q[2]/major/m);}
  }
 }
 return {p,n};
}

function bushData(){
 const p=[],n=[],lat=12,lon=16;
 const lobes=[
  {x:0,y:.42,z:0,sx:.78,sy:.58,sz:.70},
  {x:-.48,y:.32,z:.08,sx:.52,sy:.46,sz:.52},
  {x:.45,y:.34,z:-.12,sx:.55,sy:.48,sz:.56},
  {x:.06,y:.35,z:.43,sx:.54,sy:.47,sz:.50},
  {x:.02,y:.72,z:-.08,sx:.48,sy:.43,sz:.48}
 ];
 for(const l of lobes)for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){
  const v=(iy,ix)=>{const a=-Math.PI/2+Math.PI*iy/lat,b=2*Math.PI*ix/lon,c=Math.cos(a);return [l.x+c*Math.cos(b)*l.sx,l.y+Math.sin(a)*l.sy,l.z+c*Math.sin(b)*l.sz];};
  const a=v(y,x),b=v(y+1,x),c=v(y,x+1),d=v(y+1,x+1);
  for(const q of [a,c,b,c,d,b]){p.push(...q);const nx=(q[0]-l.x)/(l.sx*l.sx),ny=(q[1]-l.y)/(l.sy*l.sy),nz=(q[2]-l.z)/(l.sz*l.sz),m=Math.hypot(nx,ny,nz)||1;n.push(nx/m,ny/m,nz/m);}
 }
 return {p,n};
}
function pathStripData(points,width=3.8){
 const p=[],n=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,nx=-dz/len*width*.5,nz=dx/len*width*.5;
  const A=[a[0]+nx,-.035,a[1]+nz],B=[a[0]-nx,-.035,a[1]-nz],C=[b[0]+nx,-.035,b[1]+nz],D=[b[0]-nx,-.035,b[1]-nz];
  for(const q of [A,B,C,B,D,C]){p.push(...q);n.push(0,1,0);}
 }
 return {p,n};
}
function pointSegmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clampWorld(((x-a[0])*dx+(z-a[1])*dz)/l,0,1);
 return Math.hypot(x-(a[0]+dx*t),z-(a[1]+dz*t));
}
function nearTravelPath(x,z,path,radius){
 for(let i=0;i<path.length;i++)if(pointSegmentDistance(x,z,path[i],path[(i+1)%path.length])<radius)return true;
 return false;
}
function planeData(){return {p:[-1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0,-1,1,0,1],n:[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]};}
function leafData(){const p=[],n=[];const rows=[[-.02,0],[-.34,.28],[-.46,.58],[-.32,.82],[0,1],[.32,.82],[.46,.58],[.34,.28],[.02,0]];for(let i=0;i<rows.length-1;i++){const [x0,y0]=rows[i],[x1,y1]=rows[i+1];const z0=(1-Math.abs(x0))*.055,z1=(1-Math.abs(x1))*.055;p.push(x0,y0,0,x1,y1,0,0,(y0+y1)/2,.07,x0,y0,0,0,(y0+y1)/2,.07,x1,y1,0);for(let k=0;k<6;k++)n.push(0,0,1);}return {p,n};}
function mergedGrassData(items){
 const base=leafData(),p=[],n=[];
 for(const g of items)for(let b=0;b<4;b++){
  const a=g.phase+b*Math.PI/2,c=Math.cos(a),sn=Math.sin(a),s=g.scale;
  for(let i=0;i<base.p.length;i+=3){
   const x=base.p[i]*.34*s,z=base.p[i+2]*.18*s;
   p.push(g.x+x*c+z*sn,base.p[i+1]*1.35*s+.02,g.z-x*sn+z*c);
   const nx=base.n[i]*c+base.n[i+2]*sn,nz=-base.n[i]*sn+base.n[i+2]*c;
   n.push(nx,base.n[i+1],nz);
  }
 }
 return {p,n};
}
function rotY(x,y,z,sx,sy,sz,a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1]);}
function rootData(){
 const p=[],n=[],segments=16,rings=[{x:0.25,ry:.72,rz:.78},{x:1.15,ry:.48,rz:.58},{x:2.55,ry:.22,rz:.34},{x:4.15,ry:.035,rz:.08}];
 for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1];for(let j=0;j<segments;j++){const t=j/segments,u=(j+1)/segments,ang=t*Math.PI*2,ang2=u*Math.PI*2;
 const v=(q,k)=>[q.x,Math.cos(k*Math.PI*2)*q.ry,Math.sin(k*Math.PI*2)*q.rz];
 const A=v(a,t),B=v(a,u),C=v(b,t),D=v(b,u);
 for(const q of [A,C,B,B,C,D]){p.push(...q);const nx=0,ny=Math.cos(ang),nz=Math.sin(ang);n.push(nx,ny,nz);}
 }}
 return {p,n};
}
function infinityPartColors(primary,secondary,attribute="PYRUS"){
 // Keep the toy's mechanical structure readable; attribute colors are armor accents,
 // while joints and exposed inner mechanisms remain neutral metal.
 const metal=[.48,.52,.55],darkMetal=[.12,.14,.17];
 const gold=attribute==="PYRUS"?[.92,.66,.12]:secondary.map(v=>Math.min(1,v*.82+.12));
 return {
  inside_hinge:darkMetal,neck:metal,
  left_foot:gold,right_foot:gold,
  left_wing:secondary,right_wing:secondary,
  right_head:primary,left_head:primary,
  right_body:primary,left_body:primary,
  horn:gold
 };
}
function infinityActorMatrix(bounds,x,z,yaw,attack=0,scaleFactor=1){
 const scale=bounds.scale*scaleFactor,center=bounds.center;
 const lunge=attack*.34,lift=attack*.10,tilt=attack*-.16;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 // T(world) * RY(facing) * RX(attack recoil) * S * T(-source center)
 const sx=scale,syScale=scale,sz=scale;
 const r=[
  cy*sx,st*sy*sx,ct*sy*sx,0,
  0,ct*syScale,-st*syScale,0,
  -sy*sz,st*cy*sz,ct*cy*sz,0,
  x+Math.sin(yaw)*lunge-center[0]*scale,
  .49+lift-center[1]*scale,
  z+Math.cos(yaw)*lunge-center[2]*scale,1
 ];
 return new Float32Array(r);
}
function drawInfinityAssembly(renderer,parts,bounds,x,z,primary,secondary,attribute,vp,scaleFactor=1){
 const fit=bounds,scale=fit.scale*scaleFactor,center=fit.center;
 const partModel=new Float32Array([
  scale,0,0,0, 0,scale,0,0, 0,0,scale,0,
  x-center[0]*scale,.49-center[1]*scale,z-center[2]*scale,1
 ]);
 const colors=infinityPartColors(primary,secondary,attribute);
 for(const [name,mesh] of Object.entries(parts)){
  renderer.draw(mesh,partModel,colors[name]??primary,vp,{roughness:.3,metallic:.38});
 }
}
function clampWorld(v,a,b){return Math.max(a,Math.min(b,v));}
function worldTreeSeeds(){const trees=[];for(let i=0;i<14;i++){const a=i*2.399,r=10+(i%5)*6;trees.push({x:Math.cos(a)*r,z:Math.sin(a)*r});}return trees;}
function rand(seed){let x=seed|0;return ()=>{x=(x*1664525+1013904223)|0;return (x>>>0)/4294967296;};}
export class GameRenderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext("webgl2",{alpha:false,antialias:true});if(!gl){this.fallback=true;this.ctx=canvas.getContext("2d");if(!this.ctx)throw Error("Neither WebGL 2 nor Canvas 2D is available.");this.resize();return;}this.program=makeProgram(gl);gl.useProgram(this.program);this.loc={mvp:gl.getUniformLocation(this.program,"uMvp"),model:gl.getUniformLocation(this.program,"uModel"),color:gl.getUniformLocation(this.program,"uColor"),light:gl.getUniformLocation(this.program,"uLight"),camera:gl.getUniformLocation(this.program,"uCamera"),fog:gl.getUniformLocation(this.program,"uFogColor"),roughness:gl.getUniformLocation(this.program,"uRoughness"),metallic:gl.getUniformLocation(this.program,"uMetallic"),alpha:gl.getUniformLocation(this.program,"uAlpha")};this.sphere=this.upload(...sphereData());this.infinityParts=null;this.infinityBounds=null;this.infinityLoadState="loading";
 loadInfinityDragonoidAssembly().then(parts=>{
  const names=Object.keys(parts),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const mesh of Object.values(parts))for(let i=0;i<mesh.positions.length;i+=3)for(let k=0;k<3;k++){const v=mesh.positions[i+k];if(v<min[k])min[k]=v;if(v>max[k])max[k]=v;}
  const center=min.map((v,k)=>(v+max[k])*.5),extent=Math.max(...max.map((v,k)=>v-min[k]));
  if(!Number.isFinite(extent)||extent<1e-5)throw new Error("Infinity Dragonoid STL assembly has invalid dimensions.");
  this.infinityBounds={center,scale:1.55/extent};
  this.infinityParts={};for(const [name,mesh] of Object.entries(parts))this.infinityParts[name]=this.upload(mesh.positions,mesh.normals);
  this.infinityLoadState="ready";
 }).catch(error=>{this.infinityModelError=error;this.infinityLoadState="error";console.error("Infinity Dragonoid load failed",error);});
 // Eight curved shell panels leave dark mechanical seams visible while rolling.
 this.ballPanels=[];
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.035,b=(i+1)*Math.PI/4-.035;this.ballPanels.push(this.upload(...Object.values(shellPatchData(a,b,-1.18,1.18))));}
 this.ballCapTop=this.upload(...Object.values(shellPatchData(0,Math.PI*2,1.20,Math.PI/2-.025)));
 this.ballCapBottom=this.upload(...Object.values(shellPatchData(0,Math.PI*2,-Math.PI/2+.025,-1.20)));
 this.ballRidge=this.upload(...Object.values(goldRidgeData()));const q=planeData();this.plane=this.upload(q.p,q.n);const lf=leafData();this.leaf=this.upload(lf.p,lf.n);const rt=rootData();this.root=this.upload(rt.p,rt.n);const bush=bushData();this.bush=this.upload(bush.p,bush.n);
 // Green Valley is scaled as a world for hand-sized Bakugan: tall trees, boulders and dense ground cover.
 const r=rand(7319);this.grass=[];this.rocks=[];this.bushes=[];
 for(let i=0;i<230;i++){this.grass.push({x:(r()-.5)*88,z:(r()-.5)*88,scale:.9+r()*1.35,phase:r()*6.28});}this.grassMesh=this.upload(...Object.values(mergedGrassData(this.grass)));
 for(let i=0;i<86;i++){this.bushes.push({x:(r()-.5)*86,z:(r()-.5)*86,s:.75+r()*1.15,rot:r()*6.28,tone:r()});}
 for(let i=0;i<52;i++){this.rocks.push({x:(r()-.5)*84,z:(r()-.5)*84,sx:.55+r()*1.25,sy:.35+r()*.8,sz:.55+r()*1.2,rot:r()*6.28});}
 // The travel corridor is kept clear of generated rocks and shrubs.
 this.pathClearance=3.4;
 // Collision circles use the same positions and dimensions as the rendered obstacles.
 this.collisionObstacles=[];
 for(const t of worldTreeSeeds())this.collisionObstacles.push({x:t.x,z:t.z,r:5.25});
 for(const q of this.rocks)this.collisionObstacles.push({x:q.x,z:q.z,r:Math.max(q.sx,q.sz)+.48});
 for(const b of this.bushes)this.collisionObstacles.push({x:b.x,z:b.z,r:b.s*.88+.48});
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.40,.66,.78,1);this.resize();}
 movePlayer(world,dx,dz){
  const p=world.player,obstacles=this.collisionObstacles??[];
  // Sweep movement in short increments so a fast frame cannot tunnel through an obstacle.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10)),sx=dx/steps,sz=dz/steps;
  const resolve=(x,z)=>{
   let rx=x,rz=z;
   for(let pass=0;pass<6;pass++){
    let changed=false;
    for(const o of obstacles){
     const ox=rx-o.x,oz=rz-o.z,min=o.r+.50,d2=ox*ox+oz*oz;
     if(d2<min*min){
      const d=Math.sqrt(d2)||.0001,scale=min/d;
      rx=o.x+ox*scale;rz=o.z+oz*scale;changed=true;
     }
    }
    if(!changed)break;
   }
   return [clampWorld(rx,-42,42),clampWorld(rz,-42,42)];
  };
  for(let i=0;i<steps;i++){
   // Axis-separated resolution preserves sliding along rocks and tree trunks.
   const xOnly=resolve(p.x+sx,p.z);
   const zOnly=resolve(xOnly[0],p.z+sz);
   p.x=zOnly[0];p.z=zOnly[1];
  }
 }
 drawTigrerraBakugan(enemy,world,vp){
  const palette=enemy.palette??{primary:enemy.color,secondary:[.82,.82,.72]};
  const primary=palette.primary,secondary=palette.secondary;
  const ball=model(enemy.x,.48,enemy.z,.48,.48,.48);
  if(!world.combat||world.activeEnemyId!==enemy.id){
   this.ballPanels.forEach((mesh,i)=>this.draw(mesh,ball,i%2?secondary:primary,vp,{roughness:.27,metallic:.3}));
   this.draw(this.ballCapTop,ball,secondary,vp,{roughness:.25,metallic:.34});
   this.draw(this.ballCapBottom,ball,primary,vp,{roughness:.25,metallic:.34});
   this.draw(this.ballRidge,ball,[.76,.68,.34],vp,{roughness:.25,metallic:.45});
   return;
  }
  const parts=TIGRERRA_MODEL_DATA[enemy.species];
  if(!parts)return;
  const tigrerraYaw=Math.atan2(world.player.x-enemy.x,world.player.z-enemy.z);
  const c=Math.cos(tigrerraYaw),s=Math.sin(tigrerraYaw);
  const base=new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,enemy.x,0,enemy.z,1]);
  const blade=enemy.species==="Blade Tigrerra";
  const scale=blade?.76:.82;
  const mat={
   primary,secondary,metal:[.46,.50,.55],
   accent:blade?[.82,.72,.28]:[.72,.62,.34],
   dark:[.12,.13,.16],
   glow:enemy.attribute==="HAOS"?[.25,.88,1]:secondary
  };
  for(const [,pos,size,role] of parts){
   const local=model(pos[0],pos[1],pos[2],size[0],size[1],size[2]);
   const worldPart=matMul(base,matMul(model(0,0,0,scale,scale,scale),local));
   this.draw(this.sphere,worldPart,mat[role]??primary,vp,{roughness:.32,metallic:role==="metal"?.55:.24});
  }
 }
 upload(p,n){const gl=this.gl,vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const [data,name] of [[p,"aPosition"],[n,"aNormal"]]){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const a=gl.getAttribLocation(this.program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);}gl.bindVertexArray(null);return {vao,count:p.length/3};}
 resize(){const d=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(this.canvas.clientWidth*d)),h=Math.max(1,Math.floor(this.canvas.clientHeight*d));this.canvas.width=w;this.canvas.height=h;if(this.fallback){this.ctx.setTransform(d,0,0,d,0,0);return;}const gl=this.gl;gl.viewport(0,0,w,h);this.proj=perspective(Math.PI/3,w/h,.1,180);}
 draw(mesh,mdl,color,vp,material={}){const gl=this.gl;gl.uniformMatrix4fv(this.loc.mvp,false,matMul(vp,mdl));gl.uniformMatrix4fv(this.loc.model,false,mdl);gl.uniform3f(this.loc.color,...color);gl.uniform1f(this.loc.roughness,material.roughness??.82);gl.uniform1f(this.loc.metallic,material.metallic??0);gl.uniform1f(this.loc.alpha,material.alpha??1);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);}
 drawSeasonOneOpenForm(species,x,z,yaw,primary,secondary,vp,attack=0,scale=1){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const part=(lx,ly,lz,sx,sy,sz,color=primary,metal=.24)=>{
   const wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;
   this.draw(this.sphere,model(wx,.02+ly*scale,wz,sx*scale,sy*scale,sz*scale),color,vp,{roughness:.34,metallic:metal});
  };
  const dark=[.12,.14,.18],metal=[.48,.53,.58],gold=[.92,.68,.18];
  const wing=(side,color=secondary)=>{part(side*.67,1.02,-.02,.16,.58,.09,metal,.5);part(side*.98,1.22,-.04,.43,.42,.07,color,.32);part(side*1.17,.88,.02,.30,.22,.07,color,.32);};
  const humanoid=(opts={})=>{
   part(0,.78,0,.32,.43,.24,opts.body??primary,.38);
   part(0,1.31,.02,.23,.25,.22,opts.head??primary,.32);
   part(-.43,.78,0,.13,.38,.14,opts.limbs??metal,.45);part(.43,.78,0,.13,.38,.14,opts.limbs??metal,.45);
   part(-.20,.27,.02,.15,.30,.17,opts.limbs??primary,.35);part(.20,.27,.02,.15,.30,.17,opts.limbs??primary,.35);
   part(-.51,.39,.05,.12,.13,.15,opts.limbs??metal,.45);part(.51,.39,.05,.12,.13,.15,opts.limbs??metal,.45);
   if(opts.wings){wing(-1);wing(1);}
   if(opts.horns){part(-.13,1.59,0,.065,.22,.07,gold,.5);part(.13,1.59,0,.065,.22,.07,gold,.5);}
   if(opts.tail){for(let i=0;i<4;i++)part(0,.42-i*.06,-.34-i*.22,.10,.10,.15,opts.tailColor??secondary,.35);}
  };
  const beast=()=>{
   part(0,.63,0,.48,.34,.68,primary,.34);part(0,.96,.46,.30,.28,.30,primary,.32);
   for(const side of [-1,1]){part(side*.34,.28,.36,.13,.28,.14,secondary,.3);part(side*.34,.28,-.38,.13,.28,.14,secondary,.3);}
   part(0,.98,.70,.08,.07,.08,gold,.5);
  };
  const bird=()=>{
   part(0,.78,0,.30,.38,.28,primary,.32);part(0,1.18,.12,.23,.22,.22,primary,.32);
   wing(-1);wing(1);part(0,1.12,.40,.08,.08,.28,gold,.45);
   part(-.18,.28,0,.09,.28,.09,metal,.45);part(.18,.28,0,.09,.28,.09,metal,.45);
   part(0,.62,-.54,.12,.12,.40,secondary,.3);
  };
  const serpent=()=>{
   for(let i=0;i<7;i++){const a=i/6*Math.PI*1.45;part(Math.sin(a)*.40,.38+i*.055,Math.cos(a)*.34,.16,.16,.22-i*.012,primary,.3);}
   part(0,.92,.72,.24,.20,.30,primary,.32);part(-.12,.98,.92,.045,.045,.04,gold,.5);part(.12,.98,.92,.045,.045,.04,gold,.5);
   part(0,.22,-.48,.12,.12,.20,secondary,.3);
  };
  const insect=()=>{
   part(0,.70,0,.30,.42,.25,primary,.48);part(0,1.13,.14,.22,.20,.20,secondary,.4);
   for(const side of [-1,1]){part(side*.50,.82,.08,.36,.09,.10,metal,.55);part(side*.68,.48,.10,.34,.07,.08,primary,.45);part(side*.42,.26,-.12,.10,.28,.10,metal,.55);}
   part(0,1.43,.22,.05,.24,.05,gold,.5);
  };
  const aquatic=()=>{
   part(0,.70,0,.32,.48,.24,primary,.3);part(0,1.22,.10,.25,.23,.22,secondary,.32);
   for(const side of [-1,1]){part(side*.48,.74,0,.30,.12,.08,secondary,.3);part(side*.32,.24,-.05,.11,.25,.11,metal,.45);}
   part(0,.68,-.52,.12,.16,.35,secondary,.3);
  };
  const robot=()=>{
   humanoid({limbs:metal,body:primary,head:secondary});
   part(0,.78,.26,.24,.22,.06,gold,.65);
   part(-.34,1.02,.04,.12,.12,.12,metal,.65);part(.34,1.02,.04,.12,.12,.12,metal,.65);
  };
  const birdNames=["Skyress","Falconeer","Ravenoid","Griffon","El Condor","Harpus","Monarus"];
  const serpentNames=["Serpenoid","Wormquake"];
  const insectNames=["Mantris","Stinglash","Bee Striker","Centipoid","Limulus","Terrorclaw"];
  const aquaticNames=["Preyas","Sirenoid","Tentaclear"];
  const robotNames=["Robotallion","Siege","Laserman","Fourtress"];
  if(species==="Serpenoid"||species==="Wormquake")serpent();
  else if(birdNames.includes(species))bird();
  else if(insectNames.includes(species))insect();
  else if(aquaticNames.includes(species))aquatic();
  else if(robotNames.includes(species))robot();
  else if(["Tigrerra","Blade Tigrerra","Tuskor","Saurus","Juggernoid","Manion"].includes(species))beast();
  else humanoid({wings:["Reaper","Gargonoid","Ravenoid","Fear Ripper","Hynoid"].includes(species),horns:["Reaper","Gargonoid","Hydranoid","Dual Hydranoid","Naga","Cycloid","Saurus"].includes(species),tail:["Dragonoid","Infinity Dragonoid","Delta Dragonoid","Hydranoid","Dual Hydranoid","Naga","Gorem","Gargonoid"].includes(species)});
 }
 renderPreview(world){
  if(this.fallback){const ctx=this.ctx,d=Math.min(window.devicePixelRatio||1,1.5),w=this.canvas.width/d,h=this.canvas.height/d;ctx.clearRect(0,0,w,h);ctx.fillStyle="#102331";ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2,h*.56);ctx.scale(Math.min(w,h)/240,Math.min(w,h)/240);const ball=!world.formOpen;ctx.fillStyle=world.attributeColor?"rgb("+world.attributeColor.map(v=>Math.round(v*255)).join(",")+")":"#e54b27";ctx.strokeStyle="#d6e5ed";ctx.lineWidth=3;if(ball){ctx.beginPath();ctx.arc(0,0,66,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle="#e9b65e";ctx.beginPath();ctx.arc(0,0,68,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(-50,-42);ctx.lineTo(50,42);ctx.moveTo(50,-42);ctx.lineTo(-50,42);ctx.stroke();}else{ctx.fillRect(-28,-28,56,70);ctx.beginPath();ctx.moveTo(-25,-20);ctx.lineTo(-70,-70);ctx.lineTo(-95,-48);ctx.lineTo(-55,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(25,-20);ctx.lineTo(70,-70);ctx.lineTo(95,-48);ctx.lineTo(55,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-50,28,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillRect(-55,38,28,40);ctx.fillRect(27,38,28,40);}ctx.restore();ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText(world.playerSpecies+" · "+(world.formOpen?"OPEN FORM":"BALL FORM"),w/2,20);return;}
  const gl=this.gl,w=this.canvas.width,h=this.canvas.height;gl.viewport(0,0,w,h);gl.clearColor(.035,.075,.11,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniform3f(this.loc.light,-.35,.85,.4);gl.uniform3f(this.loc.fog,.035,.075,.11);
  const eye=[0,2.0,5.2],center=[0,.85,0],vp=matMul(perspective(Math.PI/4,w/Math.max(1,h),.1,50),lookAt(eye,center,[0,1,0]));gl.uniform3f(this.loc.camera,...eye);
  const primary=world.attributeColor??[.88,.18,.08],secondary=world.secondaryAttributeColor??[1,.78,.10],previewWorld={...world,player:{x:0,z:0},combat:true,activeEnemyId:"preview"};
  if(world.formOpen){
   if(world.playerSpecies==="Tigrerra"||world.playerSpecies==="Blade Tigrerra"){const fake={id:"preview",species:world.playerSpecies,x:0,z:0,palette:{primary,secondary},attribute:world.attribute??"PYRUS"};this.drawTigrerraBakugan(fake,previewWorld,vp);}
   else if(this.infinityParts&&this.infinityBounds){const actor=infinityActorMatrix(this.infinityBounds,0,0,0,0,1.05),colors=infinityPartColors(primary,secondary,world.attribute);for(const [name,mesh] of Object.entries(this.infinityParts))this.draw(mesh,actor,colors[name]??primary,vp,{roughness:.3,metallic:.38});}
   else this.draw(this.sphere,model(0,.85,0,.62,.62,.62),[.25,.28,.32],vp);
  }else{const ball=model(0,.72,0,.72,.72,.72);this.ballPanels.forEach((mesh,i)=>this.draw(mesh,ball,i%2?secondary:primary,vp,{roughness:.26,metallic:.34}));this.draw(this.ballCapTop,ball,secondary,vp,{roughness:.24,metallic:.32});this.draw(this.ballCapBottom,ball,primary,vp,{roughness:.24,metallic:.32});this.draw(this.ballRidge,ball,[.82,.58,.12],vp,{roughness:.25,metallic:.48});}
  gl.bindVertexArray(null);
 }
 render(world){if(this.fallback){this.renderFallback(world);return;}if(world.travelPath&&this.activePathRef!==world.travelPath){this.travelPathMesh=this.upload(...Object.values(pathStripData(world.travelPath,4.2)));this.activePathRef=world.travelPath;const path=world.travelPath;world.trees=world.trees.filter(t=>!nearTravelPath(t.x,t.z,path,5.8));this.rocks=this.rocks.filter(q=>!nearTravelPath(q.x,q.z,path,4.1));this.bushes=this.bushes.filter(b=>!nearTravelPath(b.x,b.z,path,3.8));// Rebuild collision data from the exact scenery that remains visible after clearing the path.
 this.collisionObstacles=[];
 for(const t of world.trees)this.collisionObstacles.push({x:t.x,z:t.z,r:5.25});
 for(const q of this.rocks)this.collisionObstacles.push({x:q.x,z:q.z,r:Math.max(q.sx,q.sz)+.48});
 for(const b of this.bushes)this.collisionObstacles.push({x:b.x,z:b.z,r:b.s*.88+.48});
 }const gl=this.gl;const isVestroia=world.currentMap==="VESTROIA";gl.clearColor(isVestroia ? 0.20 : 0.40,isVestroia ? 0.29 : 0.66,isVestroia ? 0.43 : 0.78,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniform3f(this.loc.light,isVestroia ? 0.15 : -0.35,.85,isVestroia ? -0.25 : 0.4);const p=world.player,cameraYawLocal=world.cameraYaw;const back=[Math.sin(cameraYawLocal),Math.cos(cameraYawLocal)],distance=8*(world.cameraZoom??1),eye=[p.x-back[0]*distance,5.2*(world.cameraZoom??1),p.z-back[1]*distance],center=[p.x,0.2,p.z+back[1]*1.8],vp=matMul(this.proj,lookAt(eye,center,[0,1,0]));gl.uniform3f(this.loc.camera,eye[0],eye[1],eye[2]);gl.uniform3f(this.loc.fog,...(isVestroia?[.30,.42,.58]:[.53,.72,.78]));this.draw(this.plane,model(0,-.08,0,90,1,90),isVestroia?[.20,.25,.39]:[.22,.39,.25],vp);
 if(this.travelPathMesh)this.draw(this.travelPathMesh,model(0,0,0,1,1,1),isVestroia?[.34,.40,.56]:[.48,.36,.22],vp,{roughness:.95});
 // Giant forest trees: broad trunks, spreading buttress roots and high-poly crowns.
 for(const t of world.trees){const h=21+(Math.abs(t.x*7+t.z*3)%8),tr=1.65+(Math.abs(t.x+t.z)%0.75),c=6.5+(Math.abs(t.x-t.z)%2.2);
   this.draw(this.sphere,model(t.x,h*.49,t.z,tr,h*.52,tr),isVestroia?[.30,.36,.48]:[.25,.135,.075],vp);
   // Six large roots radiate from each trunk, leaving rolling-sized channels between them.
   for(let j=0;j<6;j++){const a=j*Math.PI/3+(t.x+t.z)*.025,rx=t.x+Math.cos(a)*1.55,rz=t.z+Math.sin(a)*1.55;this.draw(this.root,rotY(rx,.02,rz,1.15,1.0,1.05,a),isVestroia?[.38,.43,.58]:[.28,.155,.085],vp);}
   // Layered leaf clusters sit well above the ground; the trunk and roots dominate at Bakugan height.
   for(let j=0;j<12;j++){const a=j*2.399+(t.x+t.z)*.07,rad=c*(.28+(j%4)*.17),x=t.x+Math.cos(a)*rad,z=t.z+Math.sin(a)*rad,y=h+1.5+(j%4)*1.45;this.draw(this.leaf,rotY(x,y,z,c*.95,c*.31,c*.22,a),(isVestroia?(j%3===0?[.22,.32,.62]:j%3===1?[.30,.42,.72]:[.42,.34,.68]):(j%3===0?[.10,.32,.11]:j%3===1?[.13,.39,.14]:[.17,.36,.11])),vp);}
 }
 // Dense grass and low plants fill the gaps between shrubs and tree roots.
 this.draw(this.grassMesh,model(0,0,0,1,1,1),isVestroia?[.20,.42,.48]:[.16,.38,.11],vp);
 // Shrubs are one reusable low-poly mesh; keep nearby ground cover visible without loading the scene with distant draw calls.
 for(const b of this.bushes){const dx=b.x-p.x,dz=b.z-p.z;if(dx*dx+dz*dz>46*46)continue;const tone=b.tone;const color=isVestroia?(tone<.33?[.18,.38,.58]:tone<.66?[.26,.46,.62]:[.34,.38,.62]):(tone<.33?[.12,.34,.12]:tone<.66?[.17,.42,.16]:[.22,.38,.12]);this.draw(this.bush,rotY(b.x,.02,b.z,b.s,b.s,b.s,b.rot),color,vp);}
 // Rounded boulders and smaller stones scattered through the clearing.
 for(const q of this.rocks){const dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz>52*52)continue;this.draw(this.sphere,model(q.x,q.sy*.78,q.z,q.sx,q.sy,q.sz),isVestroia?[.38,.42,.56]:[.37,.39,.36],vp);}
 // Closed Ball Form uses a stable spherical shell. The supplied STL assembly is an
 // Open Form source; its undocumented hinge pivots must NOT be guessed for closure.
 if(world.playerSpecies==="Tigrerra"||world.playerSpecies==="Blade Tigrerra"){
  const fake={id:"player-preview",species:world.playerSpecies,x:p.x,z:p.z,palette:{primary:world.attributeColor??[.88,.18,.08],secondary:world.secondaryAttributeColor??[.82,.82,.72]},attribute:world.attribute??"PYRUS"};
  if((world.formOpen??0)>.5)this.drawTigrerraBakugan(fake,{...world,combat:true,activeEnemyId:fake.id},vp);
  else{
   const ball=model(p.x,.49,p.z,.493,.493,.493);
   this.ballPanels.forEach((mesh,i)=>this.draw(mesh,ball,i%2?[.82,.82,.72]:(world.attributeColor??[.88,.18,.08]),vp,{roughness:.26,metallic:.34}));
   this.draw(this.ballCapTop,ball,world.secondaryAttributeColor??[.82,.82,.72],vp,{roughness:.24,metallic:.32});
   this.draw(this.ballCapBottom,ball,world.attributeColor??[.88,.18,.08],vp,{roughness:.24,metallic:.32});
   this.draw(this.ballRidge,ball,[.82,.58,.12],vp,{roughness:.25,metallic:.48});
  }
 }else{
 const primary=world.attributeColor??[.88,.18,.08];
 const secondary=world.secondaryAttributeColor??[1,.72,.12];
 const form=clamp01(world.formOpen??(world.combat?1:0));
 const playerFacingYaw=world.activeEnemy?Math.atan2(world.activeEnemy.x-p.x,world.activeEnemy.z-p.z):world.cameraYaw;
 const attack=world.playerAttackTimer>0?Math.sin(clamp01(1-world.playerAttackTimer/.48)*Math.PI):0;
 if(form<.999){
  const ball=model(p.x,.49,p.z,.493,.493,.493);
  this.ballPanels.forEach((mesh,i)=>this.draw(mesh,ball,i%2?secondary:primary,vp,{roughness:.26,metallic:.34}));
  this.draw(this.ballCapTop,ball,secondary,vp,{roughness:.24,metallic:.32});
  this.draw(this.ballCapBottom,ball,primary,vp,{roughness:.24,metallic:.32});
  this.draw(this.ballRidge,ball,[.82,.58,.12],vp,{roughness:.25,metallic:.48});
 }
 if(form>.08&&this.infinityParts&&this.infinityBounds){
  // Scale-in is an explicit transition placeholder until verified CAD pivots are supplied.
  const opening=clamp01((form-.08)/.92);
  const actorModel=infinityActorMatrix(this.infinityBounds,p.x,p.z,playerFacingYaw,attack,.08+.92*opening);
  const colors=infinityPartColors(primary,secondary,world.attribute);
  for(const [name,mesh] of Object.entries(this.infinityParts)){
   this.draw(mesh,actorModel,colors[name]??primary,vp,{roughness:.3,metallic:.38});
  }
 }

 }
 for(const e of world.enemies){
  if(!e.alive)continue;
  if(e.species==="Tigrerra"||e.species==="Blade Tigrerra"){
   this.drawTigrerraBakugan(e,world,vp);
  }else if(world.combat&&world.activeEnemyId===e.id&&this.infinityParts&&this.infinityBounds){
   const palette=e.palette??{primary:e.color,secondary:[1,.78,.18]};
   const enemyFacingYaw=Math.atan2(p.x-e.x,p.z-e.z);
   const attack=world.enemyAttackTimer>0?Math.sin(clamp01(1-world.enemyAttackTimer/.52)*Math.PI):0;
   const enemyModel=infinityActorMatrix(this.infinityBounds,e.x,e.z,enemyFacingYaw,attack,.72);
   const pose=infinityDragonoidPose(1);
   if(attack>0){
    if(pose.left_wing)pose.left_wing.angle-=attack*.16;
    if(pose.right_wing)pose.right_wing.angle+=attack*.16;
    if(pose.left_head)pose.left_head.angle-=attack*.12;
    if(pose.right_head)pose.right_head.angle-=attack*.12;
   }
   const colors=infinityPartColors(palette.primary,palette.secondary,e.attribute);
   for(const [name,mesh] of Object.entries(this.infinityParts)){
    const joint=pose[name];
    const partModel=joint?matMul(enemyModel,pivotRotation(joint.axis,joint.angle,joint.pivot)):enemyModel;
    this.draw(mesh,partModel,colors[name]??palette.primary,vp,{roughness:.3,metallic:.38});
   }
  }else{
   const ball=model(e.x,.48,e.z,.48,.48,.48);
   this.draw(this.sphere,ball,e.color,vp,{roughness:.32,metallic:.28});
   this.ballPanels.forEach((mesh,i)=>this.draw(mesh,ball,i%2?e.palette?.secondary??[1,.78,.18]:e.color,vp,{roughness:.26,metallic:.34}));
  }
 }
 gl.bindVertexArray(null);}
}