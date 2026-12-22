import { mat4Multiply, mat4Perspective, mat4RotationX, mat4RotationY, mat4RotationZ, mat4Translation, mat4Scale } from "./Math.js";
import { DRAGONOID_PARTS } from "../models/Dragonoid.js";

const VERTEX_SHADER = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
uniform mat4 uMvp;
uniform mat4 uModel;
out vec3 vNormal;
void main() {
  vNormal = mat3(uModel) * aNormal;
  gl_Position = uMvp * vec4(aPosition, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec3 vNormal;
uniform vec3 uColor;
out vec4 outColor;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 lightDirection = normalize(vec3(-0.45, 0.85, 0.55));
  float diffuse = max(dot(normal, lightDirection), 0.0);
  float lighting = 0.42 + diffuse * 0.68;
  outColor = vec4(uColor * lighting, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Shader compilation failed";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || "Program linking failed";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function createMesh(gl, positions, normals) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM), "aPosition");
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0);

  const normalBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
  const normalLocation = gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM), "aNormal");
  gl.enableVertexAttribArray(normalLocation);
  gl.vertexAttribPointer(normalLocation, 3, gl.FLOAT, false, 0, 0);

  gl.bindVertexArray(null);
  return { vao, buffers: [positionBuffer, normalBuffer], count: positions.length / 3 };
}

function createCube(gl) {
  const faces = [
    { n:[0,0,1], v:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] },
    { n:[0,0,-1], v:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]] },
    { n:[1,0,0], v:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]] },
    { n:[-1,0,0], v:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]] },
    { n:[0,1,0], v:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]] },
    { n:[0,-1,0], v:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]] }
  ];
  const positions=[], normals=[];
  for (const face of faces) for (const i of [0,1,2,0,2,3]) {
    positions.push(...face.v[i]); normals.push(...face.n);
  }
  return createMesh(gl, positions, normals);
}

function createGround(gl) {
  const positions = [-1,0,1, 1,0,1, 1,0,-1, -1,0,1, 1,0,-1, -1,0,-1];
  const normals = [0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0];
  return createMesh(gl, positions, normals);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext("webgl2", {
      alpha: false, antialias: true, depth: true, powerPreference: "high-performance"
    });
    if (!this.gl) throw new Error("WebGL 2 is not available in this browser.");
    const gl = this.gl;
    this.program = createProgram(gl);
    gl.useProgram(this.program);
    this.locations = {
      mvp: gl.getUniformLocation(this.program, "uMvp"),
      model: gl.getUniformLocation(this.program, "uModel"),
      color: gl.getUniformLocation(this.program, "uColor")
    };
    this.cube = createCube(gl);
    this.ground = createGround(gl);
    this.rotationX = -0.22;
    this.rotationY = 0.35;
    this.zoom = 7.5;
    this.projection = mat4Perspective(Math.PI / 3, 1, 0.1, 250);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.clearColor(0.48, 0.68, 0.82, 1);
    this.resize();
  }

  resize() {
    const gl=this.gl;
    const dpr=Math.min(window.devicePixelRatio || 1, 1.5);
    const width=Math.max(1,Math.floor(this.canvas.clientWidth*dpr));
    const height=Math.max(1,Math.floor(this.canvas.clientHeight*dpr));
    if(this.canvas.width!==width || this.canvas.height!==height) {
      this.canvas.width=width; this.canvas.height=height;
    }
    gl.viewport(0,0,width,height);
    this.projection=mat4Perspective(Math.PI/3,width/height,0.1,250);
  }

  draw(mesh, model, color, viewProjection) {
    const gl=this.gl;
    const mvp=mat4Multiply(viewProjection,model);
    gl.uniformMatrix4fv(this.locations.mvp,false,mvp);
    gl.uniformMatrix4fv(this.locations.model,false,model);
    gl.uniform3f(this.locations.color,color[0],color[1],color[2]);
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }

  render() {
    const gl=this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    const viewRotation=mat4RotationX(0.46);
    const view=mat4Multiply(viewRotation,mat4Translation(0,-3.0,-this.zoom));
    const viewProjection=mat4Multiply(this.projection,view);
    const worldRotation=mat4RotationY(this.rotationY);

    const groundModel=mat4Multiply(
      mat4Translation(0,-1.25,0),
      mat4Scale(12,1,12)
    );
    this.draw(this.ground,groundModel,[0.20,0.39,0.25],viewProjection);

    const modelRotation = mat4Multiply(worldRotation,mat4RotationX(this.rotationX));
    for (const part of DRAGONOID_PARTS) {
      const [x,y,z] = part.position;
      const [sx,sy,sz] = part.scale;
      const [rx,ry,rz] = part.rotation || [0,0,0];
      const localRotation = mat4Multiply(mat4RotationY(ry),mat4Multiply(mat4RotationX(rx),mat4RotationZ(rz)));
      const localModel = mat4Multiply(
        mat4Translation(x,y,z),
        mat4Multiply(localRotation,mat4Scale(sx,sy,sz))
      );
      this.draw(this.cube,mat4Multiply(modelRotation,localModel),part.color,viewProjection);
    }
    gl.bindVertexArray(null);
  }

  destroy() {
    const gl=this.gl;
    for(const mesh of [this.cube,this.ground]) {
      for(const buffer of mesh.buffers) gl.deleteBuffer(buffer);
      gl.deleteVertexArray(mesh.vao);
    }
    gl.deleteProgram(this.program);
  }
}
