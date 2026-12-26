// Takes a carried item out of a save: its entity with every part of it, and each list that mentions it.
// In real saves no list ever names an item that is gone, so nothing may be left behind; anything unexpected stops it.
const G=require('./graph.js'),L=require('./lsmf.js'),lsf=require('./lsf.js'),pak=require('./pak.js'),B=48,NONE=0xffffffffffffffffn,E='core.v0.EntityId';
const OWNERS=['v0.IsCurrentOwnerComponent','v0.IsLatestOwnerComponent','v0.IsOriginalOwnerComponent','v1.IsPreviousOwnerComponent'].map(n=>'game.'+n);

// Why an item has to stay, or ''. The story and the region files are searched once per opened save
const seen=s=>{if(s.mentions)return s.mentions;const p=pak.open(s.file),parts=[];try{for(const n of p.files.keys())if(n==='StorySave.bin'){const r=p.read(n),x=Buffer.allocUnsafe(r.length);for(let i=0;i<r.length;i++)x[i]=r[i]^0xAD;parts.push(['The story of the game keeps track of this item.',x])}else if(/^LevelCache\/.*\.lsf$/.test(n)){const d=lsf.parse(p.read(n));parts.push(['A region in the save still refers to this item.',d.V.d])}}finally{p.close()}return s.mentions=parts};
const hexAt=(m,q)=>m.b.toString('hex',q,q+16);
exports.why=(s,item)=>{const {m,d}=s,e=m.ents.indexOf(item.id),has=n=>m.own.get('game.'+n)?.has(e);if(item.equipped)return'It is worn. Swap it for something else first.';if(e<0)return'It was not found in the save.';
  if(has('inventory.v0.OwnerComponent'))return'It is a container, and things can be inside it.';if(has('item.v0.IsStoryItemComponent'))return'It is a story item.';if(has('lock.v0.KeyComponent'))return'It is a key.';
  for(const [x,q] of m.own.get('game.inventory.v0.StackMemberComponent')||[])if((x===e)!==(hexAt(m,m.ref(q))===item.id))return'It is a stack the game has put together from several items.';
  const pair=lsf.items(d).get(item.id);if(!pair)return'It was not found in the item list of the save.';const id=Buffer.from(item.id,'hex'),u=pair.C.a.UUID&&d.raw(pair.C.a.UUID),names=[id,...(u?[u,Buffer.from(lsf.guid(u))]:[])],inside=(o,a)=>o>=s.na.off&&o<s.na.off+s.na.len;
  // Allowed in Globals.lsf: the item's own nodes only
  const F=d.nodes.findIndex(n=>n===pair.I),own=a=>{for(let n=a.node;n>=0;n=d.nodes[n].parent)if(n===F||d.nodes[n]===pair.C)return true;return false};
  for(const b of names){let j=-1;while((j=d.V.d.indexOf(b,j+1))>=0){if(inside(j))continue;const a=d.attrs.find(a=>j>=a.off&&j<a.off+a.len);if(!a||!own(a))return'Something else in the save refers to this item.'}}
  for(const [t,buf] of seen(s))if(names.some(b=>buf.includes(b)))return t;let left;try{left=exports.drop(s.b,[item.id])}catch(e){return e.message.replace(/([^.])$/,'$1.')}return names.some(b=>left.includes(b))?'Something else in the save refers to this item.':''};
const reasons=new WeakMap();
exports.reason=(s,item)=>{if(!reasons.has(s))reasons.set(s,new Map());const r=reasons.get(s);if(!r.has(item.id))r.set(item.id,exports.why(s,item));return r.get(item.id)};
// The finished Globals.lsf without the items: their two nodes, and the block above
exports.from=(file,na,ids)=>{const d=lsf.parse(file),pair=lsf.items(d),at=new Map(d.nodes.map((n,i)=>[n,i])),roots=ids.flatMap(id=>{const p=pair.get(id);if(!p)throw Error('The item list of the save has changed');return[at.get(p.C),at.get(p.I)]}),block=d.attrs.find(a=>a.len===na.length&&d.raw(a).equals(na));if(!block)throw Error('The game data block was not found');const n=exports.drop(na,ids);return{na:n,file:lsf.without(d,roots,new Map([[block,n]]))}};

exports.drop=(na,ids)=>{const b=Buffer.from(na),m0=L.parse(b),want=new Set(ids),hex=(x,q)=>x.toString('hex',q,q+16),T0=m0.types.get(E),mine=(x,t,q)=>q>=t.off&&q<t.off+t.n*t.size&&want.has(hex(x,q));
  for(const id of want)if(!m0.ents.includes(id))throw Error('The item is not in the save');
  // The hotbar keeps its places; only the item in them goes away
  const H=m0.types.get('game.hotbar.v2.Slot'),loose=new Set();for(let i=0;H&&i<H.n;i++){const q=H.off+i*H.size+32;if(b.readBigUInt64LE(q)!==NONE&&mine(b,T0,m0.ref(q))){loose.add(m0.ref(q));b.fill(255,q,q+8)}}
  const g=G.walk(b),{m,names}=g;if(g.unknown.size)throw Error('The save contains game data the app does not recognise, so nothing can be removed from it.');
  const live=g.types.filter(t=>t.n).sort((x,y)=>x.off-y.off),typeAt=q=>{let l=0,h=live.length-1;while(l<h){const c=(l+h+1)>>1;live[c].off<=q?l=c:h=c-1}const t=live[l];return t&&q>=t.off&&q<t.off+t.n*t.size?t:null};
  // How many pointers lead to each byte; a part goes when the last one that led to it has gone
  const edges=g.edges.sort((x,y)=>x[0]-y[0]),refs=new Uint32Array(names),C=new Uint8Array(names),rows=new Map(),first=q=>{let l=0,h=edges.length;while(l<h){const c=(l+h)>>1;edges[c][0]<q?l=c+1:h=c}return l};for(const [,a,z] of edges)for(let i=a;i<z;i++)refs[i]++;
  const todo=[],cut=(a,z)=>{if(C[a]){if(C.subarray(a,z).some(x=>!x))throw Error('Overlapping data');return}C.fill(1,a,z);const t=typeAt(a);if(t)rows.set(t.name,(rows.get(t.name)||0)+(z-a)/t.size);todo.push([a,z])};
  const spread=()=>{while(todo.length){const [a,z]=todo.pop();for(let i=first(a);i<edges.length&&edges[i][0]<z;i++){const [,x,y]=edges[i];for(let k=x;k<y;k++)refs[k]--;const t=typeAt(x);if(t){for(let r=x;r<y;r+=t.size)if(!refs[r])cut(r,r+t.size)}else if(y>x&&!refs.subarray(x,y).some(Boolean))cut(x,y)}}};
  const lv=m.types.get('core.v0.Level').off,lists=new Set(),count=[],gone=new Set([...want].map(id=>m.ents.indexOf(id))),short=q=>lists.add(q);
  // The bag: the slot number and the slot itself stand at the same place in two lists
  const box=m.own.get('game.inventory.v1.ContainerComponent'),info=m.own.get('game.inventory.v1.ContainerDataComponent');let found=0;
  for(const [e,q] of box){const sl=m.range(q,2),ds=m.range(q+16,8);if(sl.length!==ds.length)throw Error('The slots of the bag do not add up');ds.forEach((x,i)=>{if(!mine(b,m.types.get(E),m.ref(m.ref(x))))return;found++;const n=b.readUInt16LE(sl[i]),p=info.get(e);if(n<b.readUInt16LE(p))b.writeUInt16LE(n,p);short(q);short(q+16);cut(sl[i],sl[i]+2);cut(x,x+8)})}
  if(found!==want.size)throw Error('The item is not in exactly one bag');
  for(const n of OWNERS)for(const q of m.own.get(n)?.values()||[])for(const x of m.range(q,8))if(mine(b,m.types.get(E),m.ref(x))){short(q);cut(x,x+8)}
  // The entity with every part of it. Entities are numbered by their place, so later ones move up
  short(lv);m.range(lv,16).forEach((q,i)=>{if(gone.has(i))cut(q,q+16)});const heads=m.range(lv+16,32).filter(q=>m.u(q+24)&&b.readBigUInt64LE(q)!==NONE);
  m.maps.forEach((x,j)=>{const t=m.types.get(x.name);let n=0;for(let i=0;i<x.n;i++){const q=x.s+i*4,e=b.readUInt32LE(q);if(gone.has(e)){cut(q,q+4);cut(t.off+i*t.size,t.off+(i+1)*t.size);n++}else{let k=0;for(const y of gone)if(y<e)k++;if(k)b.writeUInt32LE(e-k,q)}}
    if(n){if(n===x.n)throw Error('It is the last item of its kind in the save');if(m.u(heads[j])+B!==x.s)throw Error('Unexpected order of parts');short(heads[j]);count.push([heads[j]+24,x.n-n])}});
  spread();for(const q of loose)if(!refs[q])cut(q,q+16);
  for(const [q,a,z] of edges)if(!C[q]&&!lists.has(q)&&z>a&&C.subarray(a,z).some(Boolean))throw Error('Something else in the save still uses this item');
  // Close the gaps piece by piece. Everything moves in steps of eight, so the alignment stays as it was
  const parts=[...live.map(t=>[t.off,t.off+t.n*t.size]),...g.used.filter(u=>u[1]>u[0])].sort((x,y)=>x[0]-y[0]||x[1]-y[1]).filter((x,i,a)=>!i||x[0]!==a[i-1][0]||x[1]!==a[i-1][1]);for(let i=1;i<parts.length;i++)if(parts[i][0]<parts[i-1][1])throw Error('Overlapping data');
  const less=new Uint32Array(names+1),out=[];let shift=0,pos=0;const copy=(a,z)=>{let c=0;out.push(b.subarray(pos,a));for(let q=a,s=a;q<=z;q++){if(q===z||C[q]){if(q>s)out.push(b.subarray(s,q));s=q+1}less[q]=shift+c;if(q<z&&C[q])c++}return c};
  const at=[];parts.forEach(([a,z],i)=>{const base=shift,c=copy(a,z),next=i+1<parts.length?parts[i+1][0]:names,free=next-z+c,keep=c?free%8:next-z;at.push([a,z,base,c]);out.push(c?Buffer.alloc(keep):b.subarray(z,next));pos=next;shift+=free-keep});out.push(b.subarray(names));const n=Buffer.concat(out);
  const piece=(a,end)=>{let l=0,h=at.length-1;while(l<h){const c=(l+h+1)>>1;at[c][0]<a||at[c][0]===a&&!end?l=c:h=c-1}return at[l]},to=(a,end)=>{if(a>=names)return a-shift;const p=piece(a,end);if(a<p[0]||a>p[1])throw Error('Pointer outside the known parts');return a===p[1]?a-p[2]-p[3]:a-less[a]},w=(q,a)=>n.writeBigUInt64LE(BigInt(a-B),q),place=q=>q<B?q:to(q);
  let kept=0;for(const q of g.at){if(q<names&&q>=B&&C[q])continue;kept++;const v=m.u(q)+B;w(place(q),to(v,g.end.has(q)))}
  for(const [q,c] of count)n.writeBigUInt64LE(BigInt(c),to(q));for(const [t,k] of rows){const i=m.types.get(t).i;n.writeBigUInt64LE(BigInt(m.types.get(t).n-k),names-shift+g.ns+i*48+32)}
  L.seal(n);
  // Read it back: everything that was not taken out must be there, byte for byte, with each pointer leading to the same place
  const g2=G.walk(n),bad=t=>{throw Error('The game data check failed: '+t+'. Nothing was saved.')},P=new Uint8Array(names);if(g2.unknown.size)bad('unknown data');if(new Set(g2.at).size!==kept)bad('the number of pointers');for(const q of g.at)if(q<names)P.fill(1,q,q+8);for(const [q] of count)P.fill(1,q,q+8);
  for(const [a,z] of parts)for(let q=a;q<z;q++)if(!C[q]&&!P[q]&&n[to(q)]!==b[q])bad('changed data');for(const [q,a,z] of edges)if(!C[q]){const v=g2.m.u(place(q))+B;let c=0;for(let k=a;k<z;k++)c+=C[k];if(v!==to(a,z===a&&g.end.has(q)))bad('a pointer leads to the wrong place')}
  const left=m.ents.filter(x=>!want.has(x));if(g2.m.ents.length!==left.length||left.some((x,i)=>x!==g2.m.ents[i]))bad('the entity list');for(const id of want)if(n.includes(Buffer.from(id,'hex')))throw Error('Something else in the save refers to this item');
  return n};
