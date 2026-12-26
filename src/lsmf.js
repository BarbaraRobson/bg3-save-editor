// LSMF ("NewAge"): typed component tables plus which entity owns each row
const {hash}=require('./mur.js'),B=48,NONE=0xffffffffffffffffn;
exports.parse=b=>{
  if(b.toString('latin1',0,4)!=='LSMF'||b.readUInt32LE(4)!==0x08000101)throw Error('Unknown version of the game data block');
  const u=p=>Number(b.readBigUInt64LE(p)),names=u(16)+B,ns=b.readUInt32LE(32),nc=b.readUInt16LE(36),types=new Map();
  for(let i=0;i<nc;i++){const p=names+ns+i*48,at=names+u(p),n=b.toString('latin1',at,at+b.readUInt32LE(p+8));types.set(n,{i,name:n,size:b.readUInt32LE(p+24),n:u(p+32),off:u(p+40)+B})}
  const byI=[...types.values()],range=(p,size)=>{if(b.readBigUInt64LE(p)===NONE)return[];const s=u(p)+B,e=u(p+8)+B,r=[];if(e<s||e>b.length||(e-s)%size)throw Error('Invalid data range');for(let q=s;q<e;q+=size)r.push(q);return r};
  const str=p=>{if(b.readBigUInt64LE(p)===NONE)return'';const s=u(p)+B;return b.toString('utf8',s,s+b.readUInt32LE(p+8))};
  const own=new Map(),ents=[],maps=[],lv=types.get('core.v0.Level');
  if(lv.n!==1)throw Error('Unexpected number of levels in the game data block');
  for(const q of range(lv.off,16))ents.push(b.toString('hex',q,q+16));
  for(const q of range(lv.off+16,32)){const n=u(q+24);if(!n||b.readBigUInt64LE(q)===NONE)continue;const t=byI[u(q+16)],s=u(q)+B,m=new Map();for(let i=0;i<n;i++)m.set(b.readUInt32LE(s+i*4),t.off+i*t.size);own.set(t.name,m);maps.push({name:t.name,s,e:s+n*4,n})}
  // Known layouts only: a renamed or resized component is reported as missing, never guessed
  const col=(n,size)=>{const t=types.get(n);return t&&t.size===size&&own.get(n)||new Map()};
  return{b,types,ents,own,maps,col,range,str,u,ref:p=>b.readBigUInt64LE(p)===NONE?-1:u(p)+B};
};
exports.checksum=b=>hash(b.subarray(48));
exports.seal=b=>{b.writeBigUInt64LE(exports.checksum(b),8);return b};
