const VS=`#version 300 es
in vec3 aPosition; in vec3 aNormal; uniform mat4 uMvp; uniform mat4 uModel; out vec3 vNormal; out vec3 vWorld;
void main(){vec4 w=uModel*vec4(aPosition,1.0);vWorld=w.xyz;vNormal=mat3(uModel)*aNormal;gl_Position=uMvp*vec4(aPosition,1.0);}`;
const FS=`#version 300 es
precision highp float; in vec3 vNormal; in vec3 vWorld; uniform vec3 uColor; uniform vec3 uLight; out vec4 outColor;
void main(){vec3 n=normalize(vNormal),l=normalize(uLight),v=normalize(vec3(0.0,5.0,7.0)-vWorld);float d=max(dot(n,l),0.0);float s=pow(max(dot(reflect(-l,n),v),0.0),24.0);float rim=pow(1.0-max(dot(n,v),0.0),2.0)*.10;outColor=vec4(uColor*(.48+.52*d)+vec3(s*.22+rim),1.0);}`;
function makeShader(gl,t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;}
function makeProgram(gl){const p=gl.createProgram(),v=makeShader(gl,gl.VERTEX_SHADER,VS),f=makeShader(gl,gl.FRAGMENT_SHADER,FS);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function matMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function perspective(fovy,aspect,n,f){const q=1/Math.tan(fovy/2),nf=1/(n-f);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0]);}
function lookAt(eye,center,up){const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]);const z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x.reduce((s,v,i)=>s+v*eye[i],0),-y.reduce((s,v,i)=>s+v*eye[i],0),-z.reduce((s,v,i)=>s+v*eye[i],0),1]);}
function model(x,y,z,sx,sy,sz){return new Float32Array([sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]);}
function sphereData(){const p=[],n=[],lat=18,lon=24;for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const v=(iy,ix)=>{const a=-Math.PI/2+Math.PI*iy/lat,b=2*Math.PI*ix/lon,c=Math.cos(a);return [c*Math.cos(b),Math.sin(a),c*Math.sin(b)]},a=v(y,x),b=v(y+1,x),c=v(y,x+1),d=v(y+1,x+1);for(const q of [a,c,b,c,d,b]){p.push(...q);n.push(...q);}}return [p,n];}
function planeData(){return {p:[-1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0,-1,1,0,1],n:[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]};}
function rand(seed){let x=seed|0;return ()=>{x=(x*1664525+1013904223)|0;return (x>>>0)/4294967296;};}
export class GameRenderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext("webgl2",{alpha:false,antialias:true});if(!gl)throw Error("WebGL 2 is unavailable on this browser.");this.program=makeProgram(gl);gl.useProgram(this.program);this.loc={mvp:gl.getUniformLocation(this.program,"uMvp"),model:gl.getUniformLocation(this.program,"uModel"),color:gl.getUniformLocation(this.program,"uColor"),light:gl.getUniformLocation(this.program,"uLight")};this.sphere=this.upload(...sphereData());const q=planeData();this.plane=this.upload(q.p,q.n);
 // Green Valley is scaled as a world for hand-sized Bakugan: tall trees, boulders and dense ground cover.
 const r=rand(7319);this.grass=[];this.rocks=[];
 for(let i=0;i<190;i++){this.grass.push({x:(r()-.5)*88,z:(r()-.5)*88,scale:.75+r()*.9,phase:r()*6.28});}
 for(let i=0;i<52;i++){this.rocks.push({x:(r()-.5)*84,z:(r()-.5)*84,sx:.55+r()*1.25,sy:.35+r()*.8,sz:.55+r()*1.2,rot:r()*6.28});}
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.40,.66,.78,1);this.resize();}
 upload(p,n){const gl=this.gl,vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const [data,name] of [[p,"aPosition"],[n,"aNormal"]]){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const a=gl.getAttribLocation(this.program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);}gl.bindVertexArray(null);return {vao,count:p.length/3};}
 resize(){const gl=this.gl,d=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(this.canvas.clientWidth*d)),h=Math.max(1,Math.floor(this.canvas.clientHeight*d));this.canvas.width=w;this.canvas.height=h;gl.viewport(0,0,w,h);this.proj=perspective(Math.PI/3,w/h,.1,180);}
 draw(mesh,mdl,color,vp){const gl=this.gl;gl.uniformMatrix4fv(this.loc.mvp,false,matMul(vp,mdl));gl.uniformMatrix4fv(this.loc.model,false,mdl);gl.uniform3f(this.loc.color,...color);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);}
 render(world){const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniform3f(this.loc.light,-.35,.85,.4);const p=world.player,yaw=world.cameraYaw;const back=[Math.sin(yaw),Math.cos(yaw)],eye=[p.x-back[0]*8,5.2,p.z-back[1]*8],center=[p.x,0.2,p.z+back[1]*1.8],vp=matMul(this.proj,lookAt(eye,center,[0,1,0]));this.draw(this.plane,model(0,-.08,0,90,1,90),[.22,.39,.25],vp);
 // Large tree trunks and broad canopies make the Bakugan's scale immediately readable.
 for(const t of world.trees){const h=5.2+(Math.abs(t.x*7+t.z*3)%2.4),c=2.4+(Math.abs(t.x+t.z)%1.3);this.draw(this.sphere,model(t.x,h*.48,t.z,.48,h*.52,.48),[.29,.17,.09],vp);this.draw(this.sphere,model(t.x,h+1.1,t.z,c,2.7,c),[.10,.31,.14],vp);this.draw(this.sphere,model(t.x+.8,h+2.3,t.z-.35,c*.72,2.1,c*.76),[.13,.37,.17],vp);}
 // Tall grass in clumps: individual tapered-looking blades are elongated mesh ellipsoids.
 for(const g of this.grass){const dx=g.x-p.x,dz=g.z-p.z;if(dx*dx+dz*dz>48*48)continue;const s=g.scale;for(let b=0;b<3;b++){const a=g.phase+b*2.094,x=g.x+Math.cos(a)*.22*s,z=g.z+Math.sin(a)*.22*s;this.draw(this.sphere,model(x,.48*s,z,.075*s,.62*s,.075*s),b===1?[.20,.43,.16]:[.16,.36,.13],vp);}}
 // Rounded boulders and smaller stones scattered through the clearing.
 for(const q of this.rocks){const dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz>52*52)continue;this.draw(this.sphere,model(q.x,q.sy*.78,q.z,q.sx,q.sy,q.sz),[.37,.39,.36],vp);}
 // Bakugan remain small relative to the surrounding grass and rocks.
 this.draw(this.sphere,model(p.x,.43,p.z,.48,.48,.48),world.attributeColor,vp);
 for(const e of world.enemies){if(!e.alive)continue;this.draw(this.sphere,model(e.x,.38,e.z,.40,.40,.40),e.color,vp);}
 gl.bindVertexArray(null);}
}