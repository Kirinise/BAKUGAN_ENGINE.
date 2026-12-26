import { mat4Multiply, mat4Perspective, mat4RotationX, mat4RotationY, mat4RotationZ, mat4Translation, mat4Scale } from "./Math.js";
import { DRAGONOID_COMPONENTS } from "../models/Dragonoid.js";

const VS = `#version 300 es
in vec3 aPosition; in vec3 aNormal;
uniform mat4 uMvp; uniform mat4 uModel; out vec3 vNormal; out vec3 vWorld;
void main(){vec4 world=uModel*vec4(aPosition,1.0);vWorld=world.xyz;vNormal=mat3(uModel)*aNormal;gl_Position=uMvp*vec4(aPosition,1.0);}`;
const FS = `#version 300 es
precision highp float; in vec3 vNormal; in vec3 vWorld; uniform vec3 uColor; out vec4 outColor;
void main(){
 vec3 n=normalize(vNormal),l=normalize(vec3(-0.45,0.8,0.55)),v=normalize(vec3(0.0,0.0,4.0)-vWorld);
 float diffuse=max(dot(n,l),0.0),spec=pow(max(dot(reflect(-l,n),v),0.0),36.0);
 float rim=pow(1.0-max(dot(n,v),0.0),3.0)*0.10;
 vec3 base=uColor*(0.52+diffuse*0.48);
 outColor=vec4(base+vec3(spec*0.30+rim),1.0);
}`;
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
function program(gl){const p=gl.createProgram(),v=shader(gl,gl.VERTEX_SHADER,VS),f=shader(gl,gl.FRAGMENT_SHADER,FS);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.deleteShader(v);gl.deleteShader(f);return p;}
function mesh(gl,pos,norm){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buffers=[];for(const [data,name] of [[pos,"aPosition"],[norm,"aNormal"]]){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const loc=gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM),name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);}gl.bindVertexArray(null);return{vao,buffers,count:pos.length/3};}
function pushTri(p,n,a,b,c,normal){for(const q of [a,b,c]){p.push(...q);n.push(...normal);}}
function ellipsoid(gl){const p=[],n=[],lat=28,lon=36;const v=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const a=-Math.PI/2+Math.PI*y/lat,b=-Math.PI/2+Math.PI*(y+1)/lat,c=2*Math.PI*x/lon,d=2*Math.PI*(x+1)/lon,A=v(a,c),B=v(b,c),C=v(a,d),D=v(b,d);for(const q of [A,C,B,C,D,B]){p.push(...q);n.push(...q);}}return mesh(gl,p,n);}
function taper(gl){const p=[],n=[],steps=28,rings=[[0,.88],[.22,.82],[.72,.34],[1,.025]];for(let j=0;j<rings.length-1;j++)for(let i=0;i<steps;i++){const a=2*Math.PI*i/steps,b=2*Math.PI*(i+1)/steps,[y0,r0]=rings[j],[y1,r1]=rings[j+1],v=(y,t,r)=>[Math.cos(t)*r,y*2-1,Math.sin(t)*r],A=v(y0,a,r0),B=v(y1,a,r1),C=v(y0,b,r0),D=v(y1,b,r1);for(const q of [A,C,B,C,D,B]){p.push(...q);const z=[q[0],.3,q[2]],m=Math.hypot(...z);n.push(z[0]/m,z[1]/m,z[2]/m);}}return mesh(gl,p,n);}
function shell(gl){const p=[],n=[],rows=24,cols=32,lat0=-.82,lat1=.82,lon0=-1.12,lon1=1.12;const v=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=lat0+(lat1-lat0)*y/rows,b=lat0+(lat1-lat0)*(y+1)/rows,c=lon0+(lon1-lon0)*x/cols,d=lon0+(lon1-lon0)*(x+1)/cols,A=v(a,c),B=v(b,c),C=v(a,d),D=v(b,d);for(const q of [A,B,C,C,B,D]){p.push(...q);n.push(...q);}}return mesh(gl,p,n);}
// Swept, tapered curved armor fin. The outer edge rises and curls slightly backward.
function wingPanel(gl){
 const p=[],n=[],outline=[[0,-.50,0],[.28,-.34,0],[.78,-.18,0],[1,.22,0],[.55,.16,0],[.30,.50,0],[.05,.42,0],[-.12,.12,0]];
 const thickness=.075;
 const normal=(a,b,c)=>{const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...q)||1;return q.map(v=>v/l);};
 const tri=(a,b,c)=>{const no=normal(a,b,c);for(const q of [a,b,c]){p.push(...q);n.push(...no);}};
 const top=outline.map(([x,y])=>[x,y,thickness]),bot=outline.map(([x,y])=>[x,y,-thickness]);
 for(let i=1;i<outline.length-1;i++){tri(top[0],top[i],top[i+1]);tri(bot[0],bot[i+1],bot[i]);}
 for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;tri(top[i],bot[i],top[j]);tri(top[j],bot[i],bot[j]);}
 return mesh(gl,p,n);
}
function dragonHead(gl){
 const p=[],n=[];
 const sections=[{z:-.55,w:.28,h:.24,y:0},{z:-.12,w:.42,h:.34,y:.04},{z:.22,w:.32,h:.25,y:.02},{z:.62,w:.19,h:.15,y:-.04},{z:.92,w:.10,h:.09,y:-.10},{z:1.04,w:.015,h:.025,y:-.10}];
 const sides=16, rings=[];
 for(const s of sections){const ring=[];for(let i=0;i<sides;i++){const a=2*Math.PI*i/sides;ring.push([Math.cos(a)*s.w,s.y+Math.sin(a)*s.h,s.z]);}rings.push(ring);}
 const tri=(a,b,c)=>{const ab=a.map((v,i)=>b[i]-v),ac=a.map((v,i)=>c[i]-v),q=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...q)||1;for(const v of [a,b,c]){p.push(...v);n.push(...q.map(x=>x/l));}};
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<sides;i++){const j=(i+1)%sides,A=rings[r][i],B=rings[r][j],C=rings[r+1][i],D=rings[r+1][j];tri(A,B,C);tri(B,D,C);}
 return mesh(gl,p,n);
}

function shellPanel(gl){
 const p=[],n=[],rows=18,cols=24,outer=1.0,inner=.94;
 const point=(u,v,r)=>{const lat=(u-.5)*1.42,lon=(v-.5)*1.72,c=Math.cos(lat);return [Math.sin(lon)*c*r,Math.sin(lat)*r,Math.cos(lon)*c*r];};
 const tri=(a,b,c)=>{const ab=b.map((x,i)=>x-a[i]),ac=c.map((x,i)=>x-a[i]),q=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],l=Math.hypot(...q)||1;for(const v of [a,b,c]){p.push(...v);n.push(...q.map(x=>x/l));}};
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const u=y/rows,U=(y+1)/rows,v=x/cols,V=(x+1)/cols;
  const a=point(u,v,outer),b=point(U,v,outer),c=point(u,V,outer),d=point(U,V,outer);
  const ai=point(u,v,inner),bi=point(U,v,inner),ci=point(u,V,inner),di=point(U,V,inner);
  tri(a,b,c);tri(c,b,d);tri(ai,ci,bi);tri(ci,di,bi);
 }
 const edge=(a,b)=>{const ai=point(a[0],a[1],inner),bi=point(b[0],b[1],inner),ao=point(a[0],a[1],outer),bo=point(b[0],b[1],outer);tri(ao,ai,bo);tri(bo,ai,bi);};
 for(let i=0;i<cols;i++){const v=i/cols,V=(i+1)/cols;edge([0,v],[0,V]);edge([1,v],[1,V]);}
 for(let i=0;i<rows;i++){const u=i/rows,U=(i+1)/rows;edge([u,0],[U,0]);edge([u,1],[U,1]);}
 return mesh(gl,p,n);
}
function plate(gl){const p=[],n=[];const faces=[[[ -.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]],[[ -.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5],[0,1,0]],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0]]];for(const [a,b,c,d,no] of faces){pushTri(p,n,a,b,c,no);pushTri(p,n,a,c,d,no);}return mesh(gl,p,n);}
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.gl=canvas.getContext("webgl2",{alpha:false,antialias:true,depth:true});if(!this.gl)throw new Error("WebGL 2 is unavailable.");const gl=this.gl;this.program=program(gl);gl.useProgram(this.program);this.loc={mvp:gl.getUniformLocation(this.program,"uMvp"),model:gl.getUniformLocation(this.program,"uModel"),color:gl.getUniformLocation(this.program,"uColor")};this.meshes={ellipsoid:ellipsoid(gl),taper:taper(gl),shell:shell(gl),shellPanel:shellPanel(gl),wingPanel:wingPanel(gl),dragonHead:dragonHead(gl),plate:plate(gl)};this.form="closed";this.fromForm="closed";this.transitionStart=0;this.transitionDuration=850;this.progress=1;this.rotationX=-.12;this.rotationY=.42;this.zoom=3.9;this.projection=mat4Perspective(Math.PI/4,1,.1,100);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.055,.075,.12,1);this.resize();}
 resize(){const gl=this.gl,dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(this.canvas.clientHeight*dpr));this.canvas.width=w;this.canvas.height=h;gl.viewport(0,0,w,h);this.projection=mat4Perspective(Math.PI/4,w/h,.1,100);}
 draw(m,model,color,vp){const gl=this.gl;gl.uniformMatrix4fv(this.loc.mvp,false,mat4Multiply(vp,model));gl.uniformMatrix4fv(this.loc.model,false,model);gl.uniform3f(this.loc.color,...color);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count);}
 setForm(form){
  const next=form==="open"?"open":"closed";
  if(next===this.form && this.progress>=1)return;
  this.fromForm=this.form;this.form=next;this.transitionStart=performance.now();this.progress=0;
 }
 render(now=performance.now()){const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);const view=mat4Multiply(mat4RotationX(.12),mat4Translation(0,0,-this.zoom)),vp=mat4Multiply(this.projection,view),rotation=mat4Multiply(mat4RotationY(this.rotationY),mat4RotationX(this.rotationX));const raw=Math.min(1,(now-this.transitionStart)/this.transitionDuration);
  this.progress=this.transitionStart===0?1:raw;
  const t=this.progress*this.progress*(3-2*this.progress);
  const from=this.fromForm,to=this.form;
  for(const c of DRAGONOID_COMPONENTS){
   const a=c[from],b=c[to];
   if(a.scale.every(v=>v<.005)&&b.scale.every(v=>v<.005))continue;
   const mix=(u,v)=>u+(v-u)*t;
   const pos=a.position.map((v,i)=>mix(v,b.position[i]));
   const scale=a.scale.map((v,i)=>mix(v,b.scale[i]));
   const rot=a.rotation.map((v,i)=>mix(v,b.rotation[i]));
   const [x,y,z]=pos,[sx,sy,sz]=scale,[rx,ry,rz]=rot;
   let local=mat4Multiply(mat4Translation(x,y,z),mat4Multiply(mat4RotationY(ry),mat4Multiply(mat4RotationX(rx),mat4Multiply(mat4RotationZ(rz),mat4Scale(sx,sy,sz)))));
   // Hinged panels rotate around their declared mechanical pivot.
   if(c.joint){
    const angle=c.joint.openAngle*t*(to==="open"?1:-1);
    const [px,py,pz]=c.joint.pivot;
    const axis=c.joint.axis;
    let hinge=mat4RotationX(0);
    if(Math.abs(axis[0])>.9) hinge=mat4RotationX(angle);
    else if(Math.abs(axis[1])>.9) hinge=mat4RotationY(angle);
    else hinge=mat4RotationZ(angle);
    const around=mat4Multiply(mat4Translation(px,py,pz),mat4Multiply(hinge,mat4Translation(-px,-py,-pz)));
    local=mat4Multiply(around,local);
   }
   this.draw(this.meshes[c.shape],mat4Multiply(rotation,local),c.color,vp);
  }
  if(raw>=1)this.transitionStart=0;
  gl.bindVertexArray(null);}
 destroy(){const gl=this.gl;for(const m of Object.values(this.meshes)){for(const b of m.buffers)gl.deleteBuffer(b);gl.deleteVertexArray(m.vao);}gl.deleteProgram(this.program);}
}
