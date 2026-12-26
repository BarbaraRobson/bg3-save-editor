// Every pointer in the speldata block, so data can be inserted and everything after it moved.
// schema.json says which fields are pointers (n always empty so far, s text, p one element, r elements in a pool, h list in the heap).
// It was worked out from real saves; a type or list it does not know makes the save read-only for adding items.
const S=require('./schema.json'),L=require('./lsmf.js'),B=48,NONE=0xffffffffffffffffn,up=n=>(n+7)&~7;
exports.walk=b=>{const m=L.parse(b),names=m.u(16)+B,ns=b.readUInt32LE(32),types=[...m.types.values()],live=types.filter(t=>t.n).sort((x,y)=>x.off-y.off),heap=Math.max(...live.map(t=>t.off+t.n*t.size));
  const at=[],edges=[],end=new Set(),seen=new Set(),used=[],lists=[],unknown=new Set(),add=(q,e)=>{if(seen.has(q))return false;seen.add(q);at.push(q);if(e)end.add(q);return true};
  const get=q=>{const v=b.readBigUInt64LE(q);if(v===NONE)return -1;const a=Number(v)+B;if(a>names)throw Error('Pointer outside the game data');return a};
  const sizeAt=a=>{let l=0,h=live.length-1;while(l<h){const c=(l+h+1)>>1;live[c].off<=a?l=c:h=c-1}return a<live[l].off+live[l].n*live[l].size?live[l].size:0};
  const field=(q,k,key)=>{if(k==='n'){if(b.readBigUInt64LE(q)!==NONE&&b.readBigUInt64LE(q)!==0n)unknown.add(key);return}const a=get(q);if(a<0||a===B)return;if(!add(q))return;if(k==='s'){const n=b.readUInt32LE(q+8);if(a+n>names)throw Error('Text outside the game data');used.push([a,a+n]);edges.push([q,a,a+n]);return}if(k==='p'){edges.push([q,a,a+(sizeAt(a)||8)]);return}const z=get(q+8);if(z<a)throw Error('Invalid list: '+key);add(q+8,true);edges.push([q,a,z]);if(z===a)end.add(q);if(k==='h'&&a>=heap){used.push([a,z]);if(z>a)lists.push([key,a,z]);const l=S.lists[key];if(z>a){if(!l){unknown.add(key);return}const [st,f]=l,fk=Object.entries(f);if(fk.length){if((z-a)%st){unknown.add(key);return}for(let e=a;e<z;e+=st)for(const [o,x] of fk)field(e+ +o,x,key+'+'+o)}}}};
  for(const t of live){const f=S.types[t.name+'|'+t.size];if(!f){if(t.size>=8)unknown.add(t.name+'|'+t.size);continue}const fk=Object.entries(f);for(let i=0;i<t.n;i++)for(const [k,x] of fk)field(t.off+i*t.size+ +k,x,t.name+'+'+k)}
  // Header, then the name and position of each type
  const hdr=[16];for(let i=0;i<types.length;i++)hdr.push(names+ns+i*48+40);for(const q of hdr)add(q);
  return{b,m,names,ns,types,heap,at,edges,end,used,lists,unknown}};
// Which bytes of the heap nothing points at (should be alignment gaps only)
exports.holes=g=>{const c=new Uint8Array(g.names);for(const [a,z] of g.used)c.fill(1,a,z);const r=[];for(let q=g.heap,s=-1;q<=g.names;q++){const f=q<g.names&&!c[q];if(f){if(s<0)s=q}else if(s>=0){if(q-s>7)r.push([s,q-s]);s=-1}}return r};

// Collects additions against the original positions; build() then makes room for all of them in one pass.
// A target is an old position (number), or {op,o}: byte o of something added
exports.grow=g=>{const{b,m,names}=g,ops=new Map(),fix=[],num=[],strs=new Map(),starts=[...g.types.filter(t=>t.n).map(t=>t.off),...g.used.map(u=>u[0]),names].sort((x,y)=>x-y);
  const op=P=>{if(!ops.has(P))ops.set(P,{P,len:0,parts:[]});return ops.get(P)};
  // ptrs: [[byte in data, target, end of a range?], …]
  const put=(P,data,ptrs=[])=>{const o=op(P),at=o.len;o.parts.push({at,data,ptrs});o.len+=data.length;return{op:o,o:at}};
  const type=n=>{const t=m.types.get(n);if(!t||!t.n)throw Error('The save lacks a data type the item needs: '+n);return t},rows=new Map();
  const row=(n,data,ptrs)=>{const t=type(n);if(data.length!==t.size)throw Error('Unexpected row size: '+n);rows.set(n,(rows.get(n)||0)+1);return put(t.off+t.n*t.size,data,ptrs)};
  const heap=(data,ptrs)=>{const o=op(names);if(o.len%8)put(names,Buffer.alloc(8-o.len%8));return put(names,data,ptrs)};
  const str=v=>{if(!strs.has(v)){const w=Buffer.from(v,'latin1');let a=-1;for(const [x,z] of g.used)if(z-x===w.length&&w.length&&b.compare(w,0,w.length,x,z)===0){a=x;break}strs.set(v,a>=0?a:heap(w))}return strs.get(v)};
  // Longer list where it stands; q is where its range is written
  const lists=new Set(),empty=new Map();const list=(q,data,ptrs=[])=>{const a=m.u(q)+B,z=m.u(q+8)+B;
    // An empty list has no place of its own yet; it gets one when everything is collected
    if(b.readBigUInt64LE(q)===NONE||z===a){if(!empty.has(q))empty.set(q,{d:[],p:[],n:0});const e=empty.get(q);for(const [k,...r] of ptrs)e.p.push([k+e.n,...r]);e.d.push(data);e.n+=data.length;return}
    if(!lists.has(q)&&g.used.filter(u=>u[0]<z&&u[1]>a).length!==1)throw Error('The list is shared with something else');lists.add(q);const r=put(z,data,ptrs);fix.push([q+8,{op:r.op,o:r.o+data.length}]);return r};
  const lv=m.types.get('core.v0.Level').off,entEnd=m.u(lv+8)+B,own=new Set();let ents=m.ents.length;
  const entity=id=>{const r=put(entEnd,id);r.op.tight=true;rows.set('core.v0.EntityId',(rows.get('core.v0.EntityId')||0)+1);fix.push([lv+8,{op:r.op,o:r.o+16}]);return ents++};
  const have=(n,e,data,ptrs)=>{const q=m.maps.find(x=>x.name===n);if(!q)throw Error('The save lacks: '+n);if(m.types.get(n).n!==q.n)throw Error('Unexpected number of rows: '+n);row(n,data,ptrs);const w=Buffer.alloc(4);w.writeUInt32LE(e);const r=put(q.e,w);own.add(n);fix.push([m.range(lv+16,32).find(x=>m.u(x)+B===q.s&&m.u(x+24))+8,{op:r.op,o:r.o+4}])};
  const build=()=>{const filled=[...empty.keys()];for(const [q,e] of empty){const h=heap(Buffer.concat(e.d),e.p);fix.push([q,h],[q+8,{op:h.op,o:h.o+e.n}])}empty.clear();const O=[...ops.values()].sort((x,y)=>x.P-y.P);for(const o of O){let l=0,h=starts.length-1;while(l<h){const c=(l+h)>>1;starts[c]>=o.P?h=c:l=c+1}o.gap=o.tight?0:Math.min(7,starts[l]-o.P);o.d=up(Math.max(0,o.len-o.gap));if(o.d===0)o.gap=o.len}
    const P=O.map(o=>o.P),sum=[0];for(const o of O)sum.push(sum.at(-1)+o.d);const cnt=(a,e)=>{let l=0,h=P.length;while(l<h){const c=(l+h)>>1;(e?P[c]<a:P[c]<=a)?l=c+1:h=c}return l},to=(a,e)=>a+sum[cnt(a,e)];
    const out=[];let c=0;for(const o of O){out.push(b.subarray(c,o.P));o.at=to(o.P,true);const w=Buffer.alloc(o.gap+o.d);for(const p of o.parts)p.data.copy(w,p.at);out.push(w);c=o.P+o.gap}out.push(b.subarray(c));const n=Buffer.concat(out),where=(t,e)=>typeof t==='number'?to(t,e):t.op.at+t.o,w=(q,a)=>n.writeBigUInt64LE(BigInt(a-B),q);
    for(const q of g.at)w(to(q),to(m.u(q)+B,g.end.has(q)));for(const [q,t] of fix)w(to(q),where(t,true));for(const o of O)for(const p of o.parts)for(const [k,t,e] of p.ptrs)w(o.at+p.at+k,where(t,e));
    const nn=to(names);for(const [t,k] of rows){const i=m.types.get(t).i;n.writeBigUInt64LE(BigInt(m.types.get(t).n+k),nn+g.ns+i*48+32)}
    for(const x of m.range(lv+16,32)){const c=m.u(x+24);if(!c||b.readBigUInt64LE(x)===NONE)continue;const t=[...m.types.keys()][m.u(x+16)];if(own.has(t))n.writeBigUInt64LE(BigInt(c+rows.get(t)),to(x)+24)}
    return{b:L.seal(n),to,filled}};
  return{put,row,heap,str,list,entity,have,build,type}};

// Is everything that was in the old block still there, byte for byte, with every pointer leading to the same place?
// Only the ends of lists that grew may differ, and the ranges of lists that were empty (filled). Returns what is wrong, or ''
exports.intact=(g,n,{to,filled},added)=>{const g2=exports.walk(n),A=new Set(g2.at),P=new Uint8Array(g.b.length),b=g.b,m=g.m;if(g2.unknown.size)return'unknown data';let grown=0;P.fill(1,8,16);for(const q of filled)P.fill(1,q,q+16);
  for(const q of g.at){P.fill(1,q,q+8);if(!A.has(to(q)))return'a pointer is missing';if(g2.m.u(to(q))+B!==to(m.u(q)+B,g.end.has(q))){if(!g.end.has(q)&&!filled.includes(q))return'a pointer leads to the wrong place';grown++}}
  for(let i=0;i<g.types.length;i++)P.fill(1,g.names+g.ns+i*48+32,g.names+g.ns+i*48+40);for(const q of m.range(m.types.get('core.v0.Level').off+16,32))P.fill(1,q+24,q+32);
  const same=(a,z)=>{for(let q=a;q<z;q++)if(!P[q]&&b[q]!==n[to(q)])return false;return true};for(const t of g.types)if(!same(t.off,t.off+t.n*t.size))return'changed rows in '+t.name;for(const [a,z] of g.used)if(!same(a,z))return'changed text or list';if(!same(g.names,b.length))return'changed type list';
  // Entity list, one map per component the items have (at most 60), and up to ten lists per character
  return grown>70+10*added?'too many lists changed':''};
