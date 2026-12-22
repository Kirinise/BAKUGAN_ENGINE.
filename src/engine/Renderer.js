import { mat4Multiply, mat4Perspective, mat4RotationX, mat4RotationY, mat4Translation } from "./Math.js";

const VERTEX_SHADER = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
uniform mat4 uMvp;
uniform mat4 uModel;
out vec3 vNormal;
out vec3 vPosition;
void main() {
  vec4 worldPosition = uModel * vec4(aPosition, 1.0);
  vPosition = worldPosition.xyz;
  vNormal = mat3(uModel) * aNormal;
  gl_Position = uMvp * vec4(aPosition, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPosition;
uniform vec3 uColor;
out vec4 outColor;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 lightDirection = normalize(vec3(-0.45, 0.8, 0.65));
  float diffuse = max(dot(normal, lightDirection), 0.0);
  float lighting = 0.32 + diffuse * 0.78;
  float rim = pow(1.0 - max(dot(normal, normalize(vec3(0.0, 0.0, 1.0))), 0.0), 3.0);
  vec3 color = uColor * lighting + vec3(0.10, 0.035, 0.02) * rim;
  outColor = vec4(color, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown shader compilation error";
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
    const message = gl.getProgramInfoLog(program) || "Unknown program link error";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function createCubeGeometry(gl) {
  const faces = [
    { n: [0, 0, 1],  v: [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] },
    { n: [0, 0,-1],  v: [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]] },
    { n: [1, 0, 0],  v: [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]] },
    { n: [-1,0, 0],  v: [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]] },
    { n: [0, 1, 0],  v: [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]] },
    { n: [0,-1, 0],  v: [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]] }
  ];
  const positions = [], normals = [];
  for (const face of faces) {
    const order = [0, 1, 2, 0, 2, 3];
    for (const index of order) {
      positions.push(...face.v[index]);
      normals.push(...face.n);
    }
  }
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
  return { vao, positionBuffer, normalBuffer, count: positions.length / 3 };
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
    this.geometry = createCubeGeometry(gl);
    this.rotationX = -0.28;
    this.rotationY = 0.55;
    this.zoom = 6.2;
    this.projection = mat4Perspective(Math.PI / 4, 1, 0.1, 100);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.clearColor(0.025, 0.045, 0.08, 1);
    this.resize();
  }

  resize() {
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    this.projection = mat4Perspective(Math.PI / 4, width / height, 0.1, 100);
  }

  render() {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const model = mat4Multiply(mat4RotationY(this.rotationY), mat4RotationX(this.rotationX));
    const view = mat4Translation(0, 0, -this.zoom);
    const mvp = mat4Multiply(this.projection, mat4Multiply(view, model));
    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.locations.mvp, false, mvp);
    gl.uniformMatrix4fv(this.locations.model, false, model);
    gl.uniform3f(this.locations.color, 0.92, 0.24, 0.10);
    gl.bindVertexArray(this.geometry.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.geometry.count);
    gl.bindVertexArray(null);
  }

  destroy() {
    const gl = this.gl;
    gl.deleteBuffer(this.geometry.positionBuffer);
    gl.deleteBuffer(this.geometry.normalBuffer);
    gl.deleteVertexArray(this.geometry.vao);
    gl.deleteProgram(this.program);
  }
}
