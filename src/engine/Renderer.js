import { mat4Multiply, mat4Perspective, mat4RotationX, mat4RotationY, mat4RotationZ, mat4Translation, mat4Scale } from "./Math.js";
import { DRAGONOID_CLOSED_PARTS, DRAGONOID_OPEN_PARTS } from "../models/Dragonoid.js";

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
function wingPanel(gl){const p=[],n=[],rows=12,cols=20;const point=(u,v)=>{const x=(u-.5)*2*(1-.38*v),y=v*.72+0.12*Math.sin(u*Math.PI)*v,z=.18*Math.sin(v*Math.PI*.85)+.12*v+(u-.5)*.10;return[x,y,z];};for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const u=x/cols,U=(x+1)/cols,v=y/rows,V=(y+1)/rows,A=point(u,v),B=point(U,v),C=point(u,V),D=point(U,V);for(const q of [A,B,C,B,D,C]){p.push(...q);n.push(0,0.25,1);}}return mesh(gl,p,n);}
function plate(gl){const p=[],n=[];const faces=[[[ -.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]],[[ -.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5],[0,1,0]],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0]]];for(const [a,b,c,d,no] of faces){pushTri(p,n,a,b,c,no);pushTri(p,n,a,c,d,no);}return mesh(gl,p,n);}
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.gl=canvas.getContext("webgl2",{alpha:false,antialias:true,depth:true});if(!this.gl)throw new Error("WebGL 2 is unavailable.");const gl=this.gl;this.program=program(gl);gl.useProgram(this.program);this.loc={mvp:gl.getUniformLocation(this.program,"uMvp"),model:gl.getUniformLocation(this.program,"uModel"),color:gl.getUniformLocation(this.program,"uColor")};this.meshes={ellipsoid:ellipsoid(gl),taper:taper(gl),shell:shell(gl),wingPanel:wingPanel(gl),plate:plate(gl)};this.form="closed";this.rotationX=-.12;this.rotationY=.42;this.zoom=3.9;this.projection=mat4Perspective(Math.PI/4,1,.1,100);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.055,.075,.12,1);this.resize();}
 resize(){const gl=this.gl,dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(this.canvas.clientHeight*dpr));this.canvas.width=w;this.canvas.height=h;gl.viewport(0,0,w,h);this.projection=mat4Perspective(Math.PI/4,w/h,.1,100);}
 draw(m,model,color,vp){const gl=this.gl;gl.uniformMatrix4fv(this.loc.mvp,false,mat4Multiply(vp,model));gl.uniformMatrix4fv(this.loc.model,false,model);gl.uniform3f(this.loc.color,...color);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count);}
 setForm(form){this.form=form==="open"?"open":"closed";}
 render(){const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);const view=mat4Multiply(mat4RotationX(.12),mat4Translation(0,0,-this.zoom)),vp=mat4Multiply(this.projection,view),rotation=mat4Multiply(mat4RotationY(this.rotationY),mat4RotationX(this.rotationX));const parts=this.form==="open"?DRAGONOID_OPEN_PARTS:DRAGONOID_CLOSED_PARTS;for(const p of parts){const [x,y,z]=p.position,[sx,sy,sz]=p.scale,[rx,ry,rz]=p.rotation;const local=mat4Multiply(mat4Translation(x,y,z),mat4Multiply(mat4RotationY(ry),mat4Multiply(mat4RotationX(rx),mat4Multiply(mat4RotationZ(rz),mat4Scale(sx,sy,sz)))));this.draw(this.meshes[p.shape],mat4Multiply(rotation,local),p.color,vp);}gl.bindVertexArray(null);}
 destroy(){const gl=this.gl;for(const m of Object.values(this.meshes)){for(const b of m.buffers)gl.deleteBuffer(b);gl.deleteVertexArray(m.vao);}gl.deleteProgram(this.program);}
}
