// LSF v7 resources as used in saves: parse, and rebuild with changed value bytes
const z=require('zlib'),{lz4,lz4Frame}=require('./lz4.js');
exports.parse=b=>{
  if(b.toString('latin1',0,4)!=='LSOF'||b.readUInt32LE(4)<5||b.readUInt32LE(4)>7)throw Error('Unknown LSF format');
  const s=[],old=b.readUInt32LE(4)===5;for(let i=0;i<10;i++)s.push(b.readUInt32LE(16+i*4));if(old)s.splice(2,8,0,0,...s.slice(2,8));/* version 5 has no key section */const m=b[old?48:56]&15,sib=b.readUInt32LE(old?52:60)===1;let p=old?56:64;
  const sec=(un,di)=>{const n=m&&di?di:un,r=b.subarray(p,p+n),at=p;p+=n;if(!m||!di)return{at,n,d:r};return{at,n,d:m===2?lz4(r,un):m===3?z.zstdDecompressSync(r):(()=>{throw Error('Unknown LSF compression')})()}};
  const S=sec(s[0],s[1]),Ns=sec(s[4],s[5]),As=sec(s[6],s[7]),N=Ns.d,A=As.d,V=sec(s[8],s[9]);
  const T=[];let q=4;for(let i=S.d.readUInt32LE(0);i--;){const l=[];let c=S.d.readUInt16LE(q);q+=2;while(c--){const k=S.d.readUInt16LE(q);l.push(S.d.toString('utf8',q+2,q+2+k));q+=2+k}T.push(l)}
  const nm=h=>T[h>>>16][h&65535],w=sib?16:12,nodes=[],attrs=[];let run=0;
  for(let i=0;i<N.length;i+=w)nodes.push({name:nm(N.readUInt32LE(i)),parent:N.readInt32LE(i+(sib?4:8)),fa:N.readInt32LE(i+(sib?12:4)),kids:[],a:{}});
  for(let i=0;i<A.length;i+=w){const t=A.readUInt32LE(i+4),a={name:nm(A.readUInt32LE(i)),type:t&63,len:t>>>6};if(sib){a.next=A.readInt32LE(i+8);a.off=A.readUInt32LE(i+12)}else{a.node=A.readInt32LE(i+8);a.off=run;run+=a.len}attrs.push(a)}
  nodes.forEach((n,i)=>{if(n.parent>=0)nodes[n.parent].kids.push(i);if(sib)for(let k=n.fa;k>=0;k=attrs[k].next)n.a[attrs[k].name]=attrs[k]});if(!sib)for(const a of attrs)nodes[a.node].a[a.name]=a;
  return{b,nodes,attrs,s,V,Ns,As,sib,T,raw:a=>V.d.subarray(a.off,a.off+a.len)};
};
const guid=r=>{const h=r.toString('hex'),e=(a,b)=>h.slice(a,b).match(/../g).reverse().join('');return[e(0,8),e(8,12),e(12,16),e(16,20),e(20,24)+e(24,28)+e(28,32)].join('-')};
exports.guid=guid;
exports.unguid=s=>{const h=s.replace(/-/g,'');if(!/^[0-9a-f]{32}$/i.test(h))throw Error('Invalid GUID: '+s);const e=(a,b)=>h.slice(a,b).match(/../g).reverse().join('');return Buffer.from(e(0,8)+e(8,12)+e(12,16)+e(16,20)+e(20,24)+e(24,28)+e(28,32),'hex')};
exports.val=(d,a)=>{if(!a)return undefined;const r=d.raw(a);switch(a.type){case 1:return r[0];case 2:return r.readInt16LE();case 3:return r.readUInt16LE();case 4:return r.readInt32LE();case 5:return r.readUInt32LE();case 6:return r.readFloatLE();case 7:return r.readDoubleLE();case 19:return !!r[0];case 20:case 21:case 22:case 23:case 29:case 30:return r.toString('utf8').replace(/\0+$/,'');case 24:return Number(r.readBigUInt64LE());case 26:case 32:return Number(r.readBigInt64LE());case 27:return r.readInt8();case 31:return guid(r);case 28:return r.length>6?r.toString('utf8',6,6+Math.max(0,r.readInt32LE(2)-1)):'';default:return r.toString('hex',0,64)}};
// Value bytes have the same length as before, so only that section is replaced
exports.withValues=(d,V)=>{if(V.length!==d.s[8])throw Error('The value section changed length');const{b,V:o}=d,packed=(b[56]&15)&&d.s[9];
  const n=!packed?V:(b[56]&15)===2?lz4Frame(b.subarray(o.at,o.at+7),V):z.zstdCompressSync(V),H=Buffer.from(b.subarray(0,o.at));if(packed)H.writeUInt32LE(n.length,16+36);return Buffer.concat([H,n,b.subarray(o.at+o.n)])};

// Same file with some values replaced by others of any length, and new nodes added last under a parent.
// add: [[parent index, {name, attrs:[[name, type, bytes]], kids:[…]}], …]. Names must already occur in the file
exports.rebuild=(d,V,replace,add)=>{const{b,Ns,As}=d;if(d.sib)throw Error('Unknown LSF variant');const m=b[56]&15,names=new Map();d.T.forEach((l,i)=>l.forEach((n,j)=>names.set(n,(i<<16|j)>>>0)));
  const h=n=>{if(!names.has(n))throw Error('The save lacks the field name '+n);return names.get(n)},size=t=>1+(t.kids||[]).reduce((a,k)=>a+size(k),0);
  const last=i=>{let j=i+1;while(j<d.nodes.length&&d.nodes[j].parent>=i)j++;return j},ins=add.map(([p,t])=>({p,t,at:last(p),n:size(t)})).sort((x,y)=>x.at-y.at);
  const map=i=>{let k=i;for(const x of ins)if(x.at<=i)k+=x.n;return k};
  // New values go right after the parent's own last one, which is where the game was writing at that point
  for(const x of ins){x.a=0;d.attrs.forEach((a,i)=>{if(a.node>=x.p&&a.node<x.at)x.a=i+1})}for(let i=1;i<ins.length;i++)if(ins[i].a<ins[i-1].a)throw Error('Unexpected order in LSF');
  const nodes=[],attrs=[],vals=[];const newA=ins.map(()=>[]),amap=i=>{let k=i;ins.forEach((x,j)=>{if(x.a<=i)k+=newA[j].length});return k},newN=ins.map(()=>[]);let done=0;
  ins.forEach((x,j)=>{const base=x.at+done;done+=x.n;const go=(t,p)=>{const i=base+newN[j].length,o={h:h(t.name),p,fa:-1};newN[j].push(o);for(const [n,ty,v] of t.attrs||[]){if(o.fa<0)o.fa=newA[j].length;newA[j].push([h(n),ty,v,i])}for(const k of t.kids||[])go(k,i)};go(x.t,map(x.p))});
  const nr=(n,p,f)=>{const w=Buffer.alloc(12);w.writeUInt32LE(n,0);w.writeInt32LE(f,4);w.writeInt32LE(p,8);nodes.push(w)},ar=(n,ty,v,i)=>{const w=Buffer.alloc(12);w.writeUInt32LE(n,0);w.writeUInt32LE((ty|v.length<<6)>>>0,4);w.writeInt32LE(i,8);attrs.push(w);vals.push(v)};
  let j=0,before=0;const flushN=i=>{while(j<ins.length&&ins[j].at===i){for(const o of newN[j])nr(o.h,o.p,o.fa<0?-1:ins[j].a+before+o.fa);before+=newA[j].length;j++}};
  d.nodes.forEach((n,i)=>{flushN(i);nr(Ns.d.readUInt32LE(i*12),n.parent<0?n.parent:map(n.parent),n.fa<0?n.fa:amap(n.fa))});flushN(d.nodes.length);
  j=0;const flushA=i=>{while(j<ins.length&&ins[j].a===i){for(const a of newA[j])ar(...a);j++}};
  d.attrs.forEach((a,i)=>{flushA(i);ar(As.d.readUInt32LE(i*12),a.type,replace.get(a)||V.subarray(a.off,a.off+a.len),map(a.node))});flushA(d.attrs.length);
  return sections(d,m,nodes,attrs,vals)};

// Same file without some nodes and everything under them, and with some values replaced
exports.without=(d,roots,replace=new Map())=>{const{b,Ns,As}=d;if(d.sib)throw Error('Unknown LSF variant');const m=b[56]&15,off=new Set(roots),nmap=[],amap=[],nodes=[],attrs=[],vals=[];let nn=0,na=0;d.nodes.forEach((n,i)=>{if(off.has(n.parent))off.add(i);nmap.push(nn);if(!off.has(i))nn++});d.attrs.forEach(a=>{amap.push(na);if(!off.has(a.node))na++});
  d.nodes.forEach((n,i)=>{if(off.has(i))return;const w=Buffer.from(Ns.d.subarray(i*12,i*12+12));if(n.fa>=0)w.writeInt32LE(amap[n.fa],4);if(n.parent>=0)w.writeInt32LE(nmap[n.parent],8);nodes.push(w)});
  d.attrs.forEach((a,i)=>{if(off.has(a.node))return;const w=Buffer.from(As.d.subarray(i*12,i*12+12)),v=replace.get(a)||d.raw(a);w.writeUInt32LE((a.type|v.length<<6)>>>0,4);w.writeInt32LE(nmap[a.node],8);attrs.push(w);vals.push(v)});return sections(d,m,nodes,attrs,vals)};
const sections=(d,m,nodes,attrs,vals)=>{const{b,Ns,As}=d,pack=(o,x,di)=>!m||!di?x:m===2?lz4Frame(b.subarray(o.at,o.at+7),x):z.zstdCompressSync(x),H=Buffer.from(b.subarray(0,Ns.at)),out=[H];
  [[Ns,nodes,4],[As,attrs,6],[d.V,vals,8]].forEach(([o,l,k])=>{const u=Buffer.concat(l),c=pack(o,u,d.s[k+1]);H.writeUInt32LE(u.length,16+k*4);if(d.s[k+1])H.writeUInt32LE(c.length,16+(k+1)*4);out.push(c)});out.push(b.subarray(d.V.at+d.V.n));return Buffer.concat(out)};

// The items in Globals.lsf: entity id (hex) → its two nodes and the rules entry it was made from
exports.items=d=>{const r=new Map(),F=d.nodes.find(n=>n.name==='ItemFactory'),kids=n=>{const k=F&&F.kids.find(k=>d.nodes[k].name===n);return k===undefined?[]:d.nodes[k].kids},it=kids('Items');kids('Creators').forEach((c,j)=>{const C=d.nodes[c],I=d.nodes[it[j]];if(C.a.Entity&&I)r.set(d.raw(C.a.Entity).toString('hex'),{C,I,stats:exports.val(d,I.a.Stats)||''})});return r};
