// STL parser for mechanical Bakugan part meshes.
// Preserves source vertex positions; binary STL is preferred, ASCII STL is also accepted.
function normaliseNormal(nx,ny,nz,ax,ay,az,bx,by,bz,cx,cy,cz){
  let x=nx,y=ny,z=nz;
  if(!Number.isFinite(x+y+z)||Math.hypot(x,y,z)<1e-8){
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
    x=uy*vz-uz*vy;y=uz*vx-ux*vz;z=ux*vy-uy*vx;
  }
  const len=Math.hypot(x,y,z)||1;
  return [x/len,y/len,z/len];
}
function packTriangles(triangles){
  const positions=new Float32Array(triangles.length*9);
  const normals=new Float32Array(triangles.length*9);
  let offset=0;
  for(const tri of triangles){
    const [a,b,c]=tri.vertices;
    const n=normaliseNormal(...tri.normal,...a,...b,...c);
    for(const vertex of [a,b,c]){
      positions.set(vertex,offset);
      normals.set(n,offset);
      offset+=3;
    }
  }
  return {positions,normals,vertexCount:positions.length/3,triangleCount:triangles.length,sourceVertexGeometryPreserved:true};
}
function parseBinarySTL(bytes){
  if(bytes.byteLength<84)throw new Error("Binary STL is shorter than its header.");
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const count=view.getUint32(80,true);
  if(84+count*50!==bytes.byteLength)throw new Error("Binary STL triangle count does not match file length.");
  const triangles=[];
  let at=84;
  for(let i=0;i<count;i++,at+=50){
    const normal=[view.getFloat32(at,true),view.getFloat32(at+4,true),view.getFloat32(at+8,true)];
    const vertices=[];
    for(let v=0;v<3;v++){
      const p=at+12+v*12;
      vertices.push([view.getFloat32(p,true),view.getFloat32(p+4,true),view.getFloat32(p+8,true)]);
    }
    triangles.push({normal,vertices});
  }
  return packTriangles(triangles);
}
function parseASCIISTL(text){
  const vertices=[];
  const re=/vertex\\s+([-+0-9.eE]+)\\s+([-+0-9.eE]+)\\s+([-+0-9.eE]+)/g;
  let match;
  while((match=re.exec(text)))vertices.push(match.slice(1,4).map(Number));
  if(!vertices.length||vertices.length%3!==0)throw new Error("ASCII STL contains an invalid vertex list.");
  const triangles=[];
  for(let i=0;i<vertices.length;i+=3)triangles.push({normal:[0,0,0],vertices:vertices.slice(i,i+3)});
  return packTriangles(triangles);
}
export function parseSTL(input){
  const bytes=input instanceof ArrayBuffer?new Uint8Array(input):input instanceof Uint8Array?input:null;
  if(!bytes)throw new TypeError("parseSTL expects an ArrayBuffer or Uint8Array.");
  // Binary STL is identified structurally, not by its optional 'solid' header.
  if(bytes.byteLength>=84){
    const count=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(80,true);
    if(84+count*50===bytes.byteLength)return parseBinarySTL(bytes);
  }
  const text=new TextDecoder().decode(bytes);
  if(/^\\s*solid\\b/i.test(text)&&/\\bvertex\\s+/i.test(text))return parseASCIISTL(text);
  throw new Error("File is neither a valid binary nor a supported ASCII STL.");
}
export async function loadSTL(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error(`Could not load STL (${response.status}).`);
  return parseSTL(await response.arrayBuffer());
}
