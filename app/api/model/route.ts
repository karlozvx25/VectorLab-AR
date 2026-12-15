import { compileFormula } from "../../../lib/math";

export const runtime = "edge";
const pad4=(n:number)=>(n+3)&~3;
type V=[number,number,number];

const crcTable=(()=>{const t:number[]=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t.push(c>>>0)}return t})();
const crc32=(b:Uint8Array)=>{let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0};
// Rampa de color por altura: azul profundo → verde azulado → verde → amarillo.
const RAMP:V[]=[[46,40,120],[40,92,170],[28,150,160],[72,196,110],[250,226,60]];
const rampColor=(t:number):V=>{const f=Math.min(1,Math.max(0,t))*(RAMP.length-1),i=Math.min(RAMP.length-2,Math.floor(f)),u=f-i;return[0,1,2].map(k=>Math.round(RAMP[i][k]+(RAMP[i+1][k]-RAMP[i][k])*u)) as V};
function makeGradientPng():Uint8Array{
  const w=256,h=4,raw=new Uint8Array(h*(1+w*3));
  for(let y=0;y<h;y++){raw[y*(1+w*3)]=0;for(let x=0;x<w;x++){const c=rampColor(x/(w-1));raw.set(c,y*(1+w*3)+1+x*3)}}
  let a=1,b=0;for(const x of raw){a=(a+x)%65521;b=(b+a)%65521}
  const L=raw.length,z=new Uint8Array(2+5+L+4);z.set([0x78,0x01,1,L&255,L>>8,~L&255,(~L>>8)&255]);z.set(raw,7);
  new DataView(z.buffer).setUint32(7+L,((b<<16)|a)>>>0);
  const chunk=(type:string,data:Uint8Array)=>{const out=new Uint8Array(12+data.length),v=new DataView(out.buffer);v.setUint32(0,data.length);for(let i=0;i<4;i++)out[4+i]=type.charCodeAt(i);out.set(data,8);v.setUint32(8+data.length,crc32(out.subarray(4,8+data.length)));return out};
  const ihdr=new Uint8Array(13),iv=new DataView(ihdr.buffer);iv.setUint32(0,w);iv.setUint32(4,h);ihdr[8]=8;ihdr[9]=2;
  const parts=[new Uint8Array([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",z),chunk("IEND",new Uint8Array(0))];
  const png=new Uint8Array(parts.reduce((n,q)=>n+q.length,0));let o=0;for(const q of parts){png.set(q,o);o+=q.length}return png;
}

function makeGlb(formula:string){
  const fn=compileFormula(formula),n=45,raw:number[]=[];let minZ=Infinity,maxZ=-Infinity;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-4+i*8/(n-1),z=-4+j*8/(n-1),y=fn(x,z);minZ=Math.min(minZ,y);maxZ=Math.max(maxZ,y);raw.push(x,y,z)}
  const pos:number[]=[],norm:number[]=[],uv:number[]=[],groups:number[][]=[[],[],[],[],[]];
  const vertex=(p:V,no:V=[0,1,0])=>{const k=pos.length/3;pos.push(...p);norm.push(...no);uv.push(0,.5);return k};
  const tri=(g:number,a:number,b:number,c:number)=>groups[g].push(a,b,c);
  const point=(x:number,z:number,offset=0):V=>[x*.1,(fn(x,z)-minZ)*.085+offset,z*.1];

  // Superficie principal.
  const range=maxZ-minZ||1;
  for(let k=0;k<n*n;k++){pos.push(raw[k*3]*.1,(raw[k*3+1]-minZ)*.085,raw[k*3+2]*.1);uv.push((raw[k*3+1]-minZ)/range,.5)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const il=Math.max(0,i-1),ir=Math.min(n-1,i+1),jd=Math.max(0,j-1),ju=Math.min(n-1,j+1),x=-4+i*8/(n-1),z=-4+j*8/(n-1);const dx=fn(-4+ir*8/(n-1),z)-fn(-4+il*8/(n-1),z),dz=fn(x,-4+ju*8/(n-1))-fn(x,-4+jd*8/(n-1)),nx=-dx*.085,nz=-dz*.085,ny=(ir-il)*8/(n-1)*.1,len=Math.hypot(nx,ny,nz)||1;norm.push(nx/len,ny/len,nz/len)}
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;tri(0,a,c,b);tri(0,b,c,d)}

  // Malla como cintas tridimensionales ligeramente elevadas: permanece visible en AR.
  const ribbon=(a:V,b:V,c:V,d:V)=>{const ia=vertex(a),ib=vertex(b),ic=vertex(c),id=vertex(d);tri(1,ia,ib,ic);tri(1,ib,id,ic)};
  const step=4,w=.025,raise=.004;
  for(let line=0;line<n;line+=step){const z=-4+line*8/(n-1);for(let i=0;i<n-1;i++){const x0=-4+i*8/(n-1),x1=-4+(i+1)*8/(n-1);ribbon(point(x0,z-w,raise),point(x1,z-w,raise),point(x0,z+w,raise),point(x1,z+w,raise))}}
  for(let line=0;line<n;line+=step){const x=-4+line*8/(n-1);for(let j=0;j<n-1;j++){const z0=-4+j*8/(n-1),z1=-4+(j+1)*8/(n-1);ribbon(point(x-w,z0,raise),point(x+w,z0,raise),point(x-w,z1,raise),point(x+w,z1,raise))}}

  // Flechas X, Y y Z construidas con triángulos para máxima compatibilidad móvil.
  const box=(g:number,min:V,max:V)=>{const faces:[V,V,V,V,V][]=[[[min[0],min[1],max[2]],[max[0],min[1],max[2]],[min[0],max[1],max[2]],[max[0],max[1],max[2]],[0,0,1]],[[max[0],min[1],min[2]],[min[0],min[1],min[2]],[max[0],max[1],min[2]],[min[0],max[1],min[2]],[0,0,-1]],[[max[0],min[1],max[2]],[max[0],min[1],min[2]],[max[0],max[1],max[2]],[max[0],max[1],min[2]],[1,0,0]],[[min[0],min[1],min[2]],[min[0],min[1],max[2]],[min[0],max[1],min[2]],[min[0],max[1],max[2]],[-1,0,0]],[[min[0],max[1],max[2]],[max[0],max[1],max[2]],[min[0],max[1],min[2]],[max[0],max[1],min[2]],[0,1,0]],[[min[0],min[1],min[2]],[max[0],min[1],min[2]],[min[0],min[1],max[2]],[max[0],min[1],max[2]],[0,-1,0]]];for(const f of faces){const a=vertex(f[0],f[4]),b=vertex(f[1],f[4]),c=vertex(f[2],f[4]),d=vertex(f[3],f[4]);tri(g,a,b,c);tri(g,b,d,c)}};
  const pyramid=(g:number,base:V[],tip:V)=>{const center:V=[(base[0][0]+base[2][0])/2,(base[0][1]+base[2][1])/2,(base[0][2]+base[2][2])/2];const ci=vertex(center);for(let i=0;i<4;i++){const a=vertex(base[i]),b=vertex(base[(i+1)%4]),t=vertex(tip);tri(g,a,b,t);tri(g,ci,b,a)}};
  const baseY=Math.max(.016,(0-minZ)*.085+.016),th=.005,maxY=(maxZ-minZ)*.085;
  box(2,[-.5,baseY-th,-th],[.48,baseY+th,th]);pyramid(2,[[.48,baseY-th,-.015],[.48,baseY-th,.015],[.48,baseY+th,.015],[.48,baseY+th,-.015]],[.54,baseY,0]);
  box(3,[-th,.005,-th],[th,maxY+.07,th]);pyramid(3,[[-.015,maxY+.07,-.015],[.015,maxY+.07,-.015],[.015,maxY+.07,.015],[-.015,maxY+.07,.015]],[0,maxY+.12,0]);
  box(4,[-th,baseY-th,-.5],[th,baseY+th,.48]);pyramid(4,[[-.015,baseY-th,.48],[.015,baseY-th,.48],[.015,baseY+th,.48],[-.015,baseY+th,.48]],[0,baseY,.54]);

  const positions=new Float32Array(pos),normals=new Float32Array(norm),uvs=new Float32Array(uv),png=makeGradientPng(),arrays=groups.map(g=>new Uint32Array(g)),chunks:Uint8Array[]=[new Uint8Array(positions.buffer),new Uint8Array(normals.buffer),new Uint8Array(uvs.buffer),png,...arrays.map(a=>new Uint8Array(a.buffer))],offsets:number[]=[];let total=0;for(const chunk of chunks){offsets.push(total);total+=pad4(chunk.byteLength)}const bin=new Uint8Array(total);chunks.forEach((c,i)=>bin.set(c,offsets[i]));
  const bufferViews=chunks.map((c,i)=>({buffer:0,byteOffset:offsets[i],byteLength:c.byteLength,...(i===3?{}:{target:i<3?34962:34963})}));
  const accessors:Array<Record<string,unknown>>=[{bufferView:0,componentType:5126,count:positions.length/3,type:"VEC3",min:[-.56,0,-.56],max:[.56,maxY+.15,.56]},{bufferView:1,componentType:5126,count:normals.length/3,type:"VEC3"},{bufferView:2,componentType:5126,count:uvs.length/2,type:"VEC2"},...arrays.map((a,i)=>({bufferView:i+4,componentType:5125,count:a.length,type:"SCALAR"}))];
  const materials=[{name:"Superficie",pbrMetallicRoughness:{baseColorTexture:{index:0},baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.5},doubleSided:true},{name:"Malla",pbrMetallicRoughness:{baseColorFactor:[.02,.04,.07,1],metallicFactor:0,roughnessFactor:.7},doubleSided:true},{name:"Eje X",pbrMetallicRoughness:{baseColorFactor:[.94,.25,.16,1],metallicFactor:0,roughnessFactor:.55}},{name:"Eje Y",pbrMetallicRoughness:{baseColorFactor:[.2,.72,.36,1],metallicFactor:0,roughnessFactor:.55}},{name:"Eje Z",pbrMetallicRoughness:{baseColorFactor:[.98,.69,.16,1],metallicFactor:0,roughnessFactor:.55}}];
  const primitives=groups.map((_g,i)=>({attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:i+3,material:i}));
  const json={asset:{version:"2.0",generator:"SyborX Calculus Lab"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:"Superficie con malla y ejes"}],meshes:[{primitives}],materials,samplers:[{magFilter:9729,minFilter:9729,wrapS:33071,wrapT:33071}],images:[{bufferView:3,mimeType:"image/png"}],textures:[{sampler:0,source:0}],buffers:[{byteLength:total}],bufferViews,accessors};
  const jsonBytes=new TextEncoder().encode(JSON.stringify(json)),jsonLen=pad4(jsonBytes.length),length=12+8+jsonLen+8+total,out=new ArrayBuffer(length),view=new DataView(out),bytes=new Uint8Array(out);view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,length,true);view.setUint32(12,jsonLen,true);view.setUint32(16,0x4e4f534a,true);bytes.fill(0x20,20,20+jsonLen);bytes.set(jsonBytes,20);const binStart=20+jsonLen;view.setUint32(binStart,total,true);view.setUint32(binStart+4,0x004e4942,true);bytes.set(bin,binStart+8);return out;
}

function makeVectorGlb(v:V){
  // Coordenadas matemáticas (x,y,z) -> glTF (x,z,y), igual que la superficie. 1 unidad = 0.1 m.
  const S=.06,toGl=(p:V):V=>[p[0]*S,p[2]*S,p[1]*S];
  const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=(a:V):V=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
  const add=(a:V,b:V,k=1):V=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  const pos:number[]=[],nrm:number[]=[],groups:number[][]=[[],[],[],[]];
  let lo:V=[Infinity,Infinity,Infinity],hi:V=[-Infinity,-Infinity,-Infinity];
  // Triángulo con normal plana orientada hacia afuera respecto a `inside`.
  const tri=(g:number,a:V,b:V,c:V,inside:V)=>{
    let n=norm(cross(sub(b,a),sub(c,a)));const ctr:V=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];
    if(dot(n,sub(ctr,inside))<0){[b,c]=[c,b];n=[-n[0],-n[1],-n[2]]}
    for(const p of [a,b,c]){groups[g].push(pos.length/3);pos.push(...p);nrm.push(...n);lo=[Math.min(lo[0],p[0]),Math.min(lo[1],p[1]),Math.min(lo[2],p[2])];hi=[Math.max(hi[0],p[0]),Math.max(hi[1],p[1]),Math.max(hi[2],p[2])]}
  };
  const basis=(u:V):[V,V]=>{const e1=norm(cross(u,Math.abs(u[0])<.9?[1,0,0]:[0,1,0]));return[e1,cross(u,e1)]};
  const prism=(g:number,a:V,b:V,r:number)=>{
    const u=norm(sub(b,a)),[e1,e2]=basis(u),mid=add(a,sub(b,a),.5);
    const c:V[]=[add(add([0,0,0],e1,r),e2,r),add(add([0,0,0],e1,-r),e2,r),add(add([0,0,0],e1,-r),e2,-r),add(add([0,0,0],e1,r),e2,-r)];
    for(let k=0;k<4;k++){const c0=c[k],c1=c[(k+1)%4];tri(g,add(a,c0),add(a,c1),add(b,c1),mid);tri(g,add(a,c0),add(b,c1),add(b,c0),mid)}
    for(let k=1;k<3;k++){tri(g,add(a,c[0]),add(a,c[k]),add(a,c[k+1]),mid);tri(g,add(b,c[0]),add(b,c[k]),add(b,c[k+1]),mid)}
  };
  const cone=(g:number,base:V,tip:V,r:number)=>{
    const u=norm(sub(tip,base)),[e1,e2]=basis(u),mid=add(base,sub(tip,base),.5),seg=16,ring:V[]=[];
    for(let i=0;i<seg;i++){const t=i/seg*Math.PI*2;ring.push(add(add(base,e1,Math.cos(t)*r),e2,Math.sin(t)*r))}
    for(let i=0;i<seg;i++){const a=ring[i],b=ring[(i+1)%seg];tri(g,a,b,tip,mid);tri(g,base,b,a,tip)}
  };
  const ext=Math.max(5,Math.ceil(Math.max(...v.map(Math.abs)))+1);
  ([[1,0,0],[0,1,0],[0,0,1]] as V[]).forEach((d,i)=>{
    prism(i+1,toGl(add([0,0,0],d,-ext)),toGl(add([0,0,0],d,ext)),.0025);
    cone(i+1,toGl(add([0,0,0],d,ext)),toGl(add([0,0,0],d,ext+.9)),.008);
  });
  const o=toGl([0,0,0]),e=toGl(v),len=Math.hypot(...sub(e,o))||1e-6,u=norm(sub(e,o)),cl=Math.min(len*.25,.08),base=add(e,u,-cl);
  prism(0,o,base,.0045);cone(0,base,e,.013);

  const positions=new Float32Array(pos),normals=new Float32Array(nrm),arrays=groups.map(g=>new Uint32Array(g));
  const chunks:Uint8Array[]=[new Uint8Array(positions.buffer),new Uint8Array(normals.buffer),...arrays.map(a=>new Uint8Array(a.buffer))],offsets:number[]=[];let total=0;
  for(const c of chunks){offsets.push(total);total+=pad4(c.byteLength)}
  const bin=new Uint8Array(total);chunks.forEach((c,i)=>bin.set(c,offsets[i]));
  const bufferViews=chunks.map((c,i)=>({buffer:0,byteOffset:offsets[i],byteLength:c.byteLength,target:i<2?34962:34963}));
  const accessors:Array<Record<string,unknown>>=[{bufferView:0,componentType:5126,count:positions.length/3,type:"VEC3",min:lo,max:hi},{bufferView:1,componentType:5126,count:normals.length/3,type:"VEC3"},...arrays.map((a,i)=>({bufferView:i+2,componentType:5125,count:a.length,type:"SCALAR"}))];
  const mat=(name:string,c:number[])=>({name,pbrMetallicRoughness:{baseColorFactor:[...c,1],metallicFactor:0,roughnessFactor:.55},doubleSided:true});
  const materials=[mat("Vector",[.12,.23,.18]),mat("Eje X",[.94,.25,.16]),mat("Eje Y",[.2,.72,.36]),mat("Eje Z",[.98,.69,.16])];
  const primitives=groups.map((_g,i)=>({attributes:{POSITION:0,NORMAL:1},indices:i+2,material:i}));
  const json={asset:{version:"2.0",generator:"SyborX Calculus Lab"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:"Vector con ejes"}],meshes:[{primitives}],materials,buffers:[{byteLength:total}],bufferViews,accessors};
  const jsonBytes=new TextEncoder().encode(JSON.stringify(json)),jsonLen=pad4(jsonBytes.length),length=12+8+jsonLen+8+total,out=new ArrayBuffer(length),view=new DataView(out),bytes=new Uint8Array(out);
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,length,true);view.setUint32(12,jsonLen,true);view.setUint32(16,0x4e4f534a,true);bytes.fill(0x20,20,20+jsonLen);bytes.set(jsonBytes,20);
  const binStart=20+jsonLen;view.setUint32(binStart,total,true);view.setUint32(binStart+4,0x004e4942,true);bytes.set(bin,binStart+8);return out;
}

function parseVec(raw:string):V{
  const parts=raw.split(",").map(Number);
  if(parts.length!==3||parts.some(n=>!Number.isFinite(n)))throw new Error("Vector inválido: usa v=x,y,z");
  return parts.map(n=>Math.max(-12,Math.min(12,n))) as V;
}

export async function GET(request:Request){
  try{
    const q=new URL(request.url).searchParams,vec=q.get("v");
    if(vec!==null)return new Response(makeVectorGlb(parseVec(vec)),{headers:{"Content-Type":"model/gltf-binary","Content-Disposition":"inline; filename=vector-syborx.glb","Cache-Control":"no-store"}});
    const formula=q.get("f")??"sin(x)*cos(y)";
    return new Response(makeGlb(formula),{headers:{"Content-Type":"model/gltf-binary","Content-Disposition":"inline; filename=superficie-syborx.glb","Cache-Control":"no-store"}});
  }catch(e){return Response.json({error:e instanceof Error?e.message:"Ecuación inválida"},{status:400})}
}
