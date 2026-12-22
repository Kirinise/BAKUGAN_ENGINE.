import { mat4Multiply, mat4Perspective, mat4RotationX, mat4RotationY, mat4RotationZ, mat4Translation, mat4Scale } from "./Math.js";
import { DRAGONOID_OPEN_PARTS } from "../models/Dragonoid.js";

const VERTEX_SHADER = `#version 300 es
in vec3 aPosition; in vec3 aNormal;
uniform mat4 uMvp; uniform mat4 uModel;
out vec3 vNormal;
void main(){ vNormal=mat3(uModel)*aNormal; gl_Position=uMvp*vec4(aPosition,1.0); }`;
const FRAGMENT_SHADER = `#version 300 es
precision highp float; in vec3 vNormal; uniform vec3 uColor; out vec4 outColor;
void main(){ vec3 n=normalize(vNormal); vec3 l=normalize(vec3(-0.45,0.85,0.55)); float d=max(dot(n,l),0.0); outColor=vec4(uColor*(0.5+d*0.58),1.0); }`;

function compileShader(gl,type,source){
  const shader=gl.createShader(type); gl.shaderSource(shader,source); gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(shader)||"Shader compilation failed";gl.deleteShader(shader);throw new Error(e);}
  return shader;
}
function createProgram(gl){
  const vs=compileShader(gl,gl.VERTEX_SHADER,VERTEX_SHADER),fs=compileShader(gl,gl.FRAGMENT_SHADER,FRAGMENT_SHADER),p=gl.createProgram();
  gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const e=gl.getProgramInfoLog(p)||"Program link failed";gl.deleteProgram(p);throw new Error(e);}return p;
}
function createMesh(gl,positions,normals){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);
  const pl=gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM),"aPosition");gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,3,gl.FLOAT,false,0,0);
  const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(normals),gl.STATIC_DRAW);
  const nl=gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM),"aNormal");gl.enableVertexAttribArray(nl);gl.vertexAttribPointer(nl,3,gl.FLOAT,false,0,0);
  gl.bindVertexArray(null);return{vao,buffers:[pb,nb],count:positions.length/3};
}
function createEllipsoid(gl){
  const p=[],n=[],lat=24,lon=32;
  for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){
    const a=-Math.PI/2+Math.PI*y/lat,b=-Math.PI/2+Math.PI*(y+1)/lat;
    const c=2*Math.PI*x/lon,d=2*Math.PI*(x+1)/lon;
    const v=(u,w)=>[Math.cos(u)*Math.cos(w),Math.sin(u),Math.cos(u)*Math.sin(w)];
    const A=v(a,c),B=v(b,c),C=v(a,d),D=v(b,d);
    for(const q of [A,C,B,C,D,B]){p.push(...q);n.push(...q);}
  }return createMesh(gl,p,n);
}
function createTaper(gl){
  const p=[],n=[],segments=24,rings=[[0,0.92],[0.18,0.88],[0.72,0.34],[1,0.025]];
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){
    const a=2*Math.PI*i/segments,b=2*Math.PI*(i+1)/segments,[y0,r0]=rings[j],[y1,r1]=rings[j+1];
    const v=(y,t,r)=>[Math.cos(t)*r,y*2-1,Math.sin(t)*r];
    const A=v(y0,a,r0),B=v(y1,a,r1),C=v(y0,b,r0),D=v(y1,b,r1);
    for(const q of [A,C,B,C,D,B]){p.push(...q);const nn=[q[0],0.35,q[2]],m=Math.hypot(...nn);n.push(nn[0]/m,nn[1]/m,nn[2]/m);}
  }return createMesh(gl,p,n);
}
function createWing(gl){
  // Rounded fan-like membrane with a scalloped trailing edge.
  const outline=[[-1,-0.38],[-0.72,0.06],[-0.35,0.34],[0.02,0.22],[0.42,0.36],[0.78,0.12],[1,-0.48],[0.57,-0.29],[0.20,-0.48],[-0.22,-0.32],[-0.62,-0.52]];
  const p=[],n=[],front=0.045,back=-0.045;
  const add=(a,b,c,normal)=>{for(const v of [a,b,c]){p.push(v[0],v[1],v[2]);n.push(...normal);}};
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    add([0,0,front],[a[0],a[1],front],[b[0],b[1],front],[0,0,1]);
    add([0,0,back],[b[0],b[1],back],[a[0],a[1],back],[0,0,-1]);
  }return createMesh(gl,p,n);
}
function createGround(gl){
  return createMesh(gl,[-1,0,1,1,0,1,1,0,-1,-1,0,1,1,0,-1,-1,0,-1],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]);
}
export class Renderer{
  constructor(canvas){
    this.canvas=canvas;this.gl=canvas.getContext("webgl2",{alpha:false,antialias:true,depth:true,powerPreference:"high-performance"});
    if(!this.gl)throw new Error("WebGL 2 is not available in this browser.");
    const gl=this.gl;this.program=createProgram(gl);gl.useProgram(this.program);
    this.locations={mvp:gl.getUniformLocation(this.program,"uMvp"),model:gl.getUniformLocation(this.program,"uModel"),color:gl.getUniformLocation(this.program,"uColor")};
    this.meshes={ellipsoid:createEllipsoid(gl),taper:createTaper(gl),wing:createWing(gl)};
    this.ground=createGround(gl);this.rotationX=-0.08;this.rotationY=0.3;this.zoom=5.8;
    this.projection=mat4Perspective(Math.PI/3,1,0.1,250);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.clearColor(0.48,0.68,0.82,1);this.resize();
  }
  resize(){
    const gl=this.gl,dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(this.canvas.clientHeight*dpr));
    if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}gl.viewport(0,0,w,h);this.projection=mat4Perspective(Math.PI/3,w/h,0.1,250);
  }
  draw(mesh,model,color,vp){
    const gl=this.gl;gl.uniformMatrix4fv(this.locations.mvp,false,mat4Multiply(vp,model));gl.uniformMatrix4fv(this.locations.model,false,model);
    gl.uniform3f(this.locations.color,...color);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }
  render(){
    const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);
    const view=mat4Multiply(mat4RotationX(0.18),mat4Translation(0,0,-this.zoom)),vp=mat4Multiply(this.projection,view);
    const rotation=mat4Multiply(mat4RotationY(this.rotationY),mat4RotationX(this.rotationX));
    this.draw(this.ground,mat4Multiply(mat4Translation(0,-1.42,0),mat4Scale(12,1,12)),[0.20,0.39,0.25],vp);
    for(const part of DRAGONOID_OPEN_PARTS){
      const [x,y,z]=part.position,[sx,sy,sz]=part.scale,[rx,ry,rz]=part.rotation;
      const local=mat4Multiply(mat4Translation(x,y,z),mat4Multiply(mat4RotationY(ry),mat4Multiply(mat4RotationX(rx),mat4Multiply(mat4RotationZ(rz),mat4Scale(sx,sy,sz)))));
      this.draw(this.meshes[part.shape],mat4Multiply(rotation,local),part.color,vp);
    }gl.bindVertexArray(null);
  }
  destroy(){
    const gl=this.gl;for(const mesh of [...Object.values(this.meshes),this.ground]){for(const b of mesh.buffers)gl.deleteBuffer(b);gl.deleteVertexArray(mesh.vao);}gl.deleteProgram(this.program);
  }
}
