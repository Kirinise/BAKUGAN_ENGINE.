// Minimal glTF 2.0 / GLB importer for the from-scratch WebGL renderer.
// Supports one embedded GLB buffer, triangle primitives, POSITION/NORMAL,
// optional indices, node hierarchy, TRS transforms and baseColorFactor.
// It intentionally does not alter source vertex geometry.
const COMPONENT = {5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const COMPONENT_BYTES = {5121:1,5123:2,5125:4,5126:4};
const TYPE_SIZE = {SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};

function readGLB(buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < 20 || view.getUint32(0,true) !== 0x46546c67) throw new Error("Not a valid GLB file.");
  if (view.getUint32(4,true) !== 2) throw new Error("Only GLB version 2 is supported.");
  const length = view.getUint32(8,true);
  if (length > view.byteLength) throw new Error("GLB file is truncated.");
  let offset = 12, json = null, binary = null;
  while (offset + 8 <= length) {
    const chunkLength = view.getUint32(offset,true);
    const chunkType = view.getUint32(offset+4,true);
    const start = offset + 8, end = start + chunkLength;
    if (end > length) throw new Error("Invalid GLB chunk length.");
    if (chunkType === 0x4e4f534a) {
      json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,start,chunkLength)).replace(/\\u0000+$/,"").trim());
    } else if (chunkType === 0x004e4942) {
      binary = new Uint8Array(buffer,start,chunkLength);
    }
    offset = end;
  }
  if (!json || !binary) throw new Error("GLB must contain JSON and an embedded BIN chunk.");
  if (json.asset?.version !== "2.0") throw new Error("Only glTF 2.0 assets are supported.");
  return {json,binary};
}
function accessorData(gltf,binary,index) {
  const a = gltf.accessors?.[index], bv = gltf.bufferViews?.[a?.bufferView];
  if (!a || !bv || a.sparse) throw new Error("Missing or sparse accessor is not supported.");
  const C = COMPONENT[a.componentType], n = TYPE_SIZE[a.type];
  if (!C || !n) throw new Error("Unsupported accessor component/type.");
  const stride = bv.byteStride || COMPONENT_BYTES[a.componentType]*n;
  const start = (bv.byteOffset||0)+(a.byteOffset||0);
  const out = new C(a.count*n);
  const data = new DataView(binary.buffer,binary.byteOffset,binary.byteLength);
  const read = a.componentType===5126 ? "getFloat32" : a.componentType===5125 ? "getUint32" : a.componentType===5123 ? "getUint16" : "getUint8";
  for(let i=0;i<a.count;i++) for(let c=0;c<n;c++) {
    const at=start+i*stride+c*COMPONENT_BYTES[a.componentType];
    out[i*n+c]=data[read](at,true);
  }
  return {data:out,itemSize:n,count:a.count,componentType:a.componentType};
}
const identity = () => [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function multiply(a,b) {
  const o=new Array(16).fill(0);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];
  return o;
}
function nodeMatrix(node) {
  if(node.matrix) return node.matrix.slice();
  const [x,y,z,w]=node.rotation||[0,0,0,1], [sx,sy,sz]=node.scale||[1,1,1], [tx,ty,tz]=node.translation||[0,0,0];
  const x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  return [
    (1-(yy+zz))*sx,(xy+wz)*sx,(xz-wy)*sx,0,
    (xy-wz)*sy,(1-(xx+zz))*sy,(yz+wx)*sy,0,
    (xz+wy)*sz,(yz-wx)*sz,(1-(xx+yy))*sz,0,
    tx,ty,tz,1
  ];
}
export function parseGLB(buffer) {
  const {json,binary}=readGLB(buffer);
  const meshes=(json.meshes||[]).map((mesh,mi)=>({
    name:mesh.name||`mesh_${mi}`,
    primitives:(mesh.primitives||[]).map((p,pi)=>{
      if(p.mode!==undefined && p.mode!==4) throw new Error("Only triangle-list primitives are supported.");
      const position=accessorData(json,binary,p.attributes.POSITION);
      const normal=p.attributes.NORMAL===undefined?null:accessorData(json,binary,p.attributes.NORMAL);
      const indices=p.indices===undefined?null:accessorData(json,binary,p.indices);
      const material=json.materials?.[p.material];
      return {name:`${mesh.name||`mesh_${mi}`}_part_${pi}`,positions:position.data,normals:normal?.data||null,indices:indices?.data||null,materialIndex:p.material??null,color:material?.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1]};
    })
  }));
  const nodes=(json.nodes||[]).map((n,i)=>({name:n.name||`node_${i}`,mesh:n.mesh??null,children:n.children||[],localMatrix:nodeMatrix(n)}));
  const roots=json.scenes?.[json.scene??0]?.nodes||nodes.map((_,i)=>i).filter(i=>!nodes.some(n=>n.children.includes(i)));
  const instances=[];
  const walk=(index,parent=identity())=>{
    const node=nodes[index]; if(!node) return;
    const world=multiply(parent,node.localMatrix);
    if(node.mesh!==null) instances.push({node:index,name:node.name,mesh:node.mesh,worldMatrix:world});
    for(const child of node.children) walk(child,world);
  };
  roots.forEach(i=>walk(i));
  const materials=(json.materials||[]).map((m,i)=>{
    const pbr=m.pbrMetallicRoughness||{};
    return {
      index:i,name:m.name||`material_${i}`,
      baseColorFactor:pbr.baseColorFactor||[1,1,1,1],
      metallicFactor:pbr.metallicFactor??1,
      roughnessFactor:pbr.roughnessFactor??1,
      baseColorTexture:pbr.baseColorTexture??null,
      metallicRoughnessTexture:pbr.metallicRoughnessTexture??null,
      normalTexture:m.normalTexture??null,
      occlusionTexture:m.occlusionTexture??null,
      emissiveTexture:m.emissiveTexture??null,
      emissiveFactor:m.emissiveFactor||[0,0,0],
      alphaMode:m.alphaMode||"OPAQUE",
      alphaCutoff:m.alphaCutoff??0.5,
      doubleSided:!!m.doubleSided
    };
  });
  const images=(json.images||[]).map((im,i)=>({
    index:i,name:im.name||`image_${i}`,mimeType:im.mimeType||null,
    uri:im.uri||null,bufferView:im.bufferView??null
  }));
  const textures=(json.textures||[]).map((t,i)=>({
    index:i,source:t.source??null,sampler:t.sampler??null
  }));
  const samplers=(json.samplers||[]).map(s=>({
    magFilter:s.magFilter??9729,minFilter:s.minFilter??9987,
    wrapS:s.wrapS??10497,wrapT:s.wrapT??10497
  }));
  return {asset:json.asset,meshes,nodes,instances,materials,images,textures,samplers,sourceVertexGeometryPreserved:true};
}
export async function loadGLB(url) {
  const response=await fetch(url);
  if(!response.ok) throw new Error(`Could not load GLB (${response.status}).`);
  return parseGLB(await response.arrayBuffer());
}
