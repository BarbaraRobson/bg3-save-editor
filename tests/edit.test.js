// Choices and equipment, written to copies of a real save. BG3_SAVE=<file.lsv> BG3_CACHE=<catalogue folder> node --test tests/edit.test.js
if(!process.env.BG3_SAVE)return require('node:test')('needs BG3_SAVE, the path to a save',{skip:true},()=>{});
const t=require('node:test'),A=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),M=require('../src/model.js'),L=require('../src/lsmf.js');
const cat=require('../src/catalog.js').load(process.env.BG3_CACHE||require('path').join(require('os').tmpdir(),'bg3-cache')),s=M.open(process.env.BG3_SAVE,cat),dir=fs.mkdtempSync(path.join(os.tmpdir(),'bg3')),F=[...s.fields.values()].filter(f=>f.options&&!f.look);
const other=f=>[...f.options.keys()].filter(v=>v!==f.value),kind=f=>f.type==='swap'?'swap':f.key.endsWith(':feat')?'feat':f.key.split(':')[3];
const text=(m,q)=>m.str(q);
// Everything that must agree about who carries and wears what
const sound=r=>{const m=L.parse(r.b),own=n=>m.own.get('game.inventory.v0.'+n)||new Map(),mem=own('MemberComponent'),worn=own('WieldingComponent'),last=own('WieldedComponent');for(const n of ['WieldingComponent','WieldedComponent']){const q=m.maps.find(x=>x.name==='game.inventory.v0.'+n);if(q)for(let i=1;i<q.n;i++)A(r.b.readUInt32LE(q.s+i*4)>r.b.readUInt32LE(q.s+i*4-4),n+' sorted')}
  for(const c of r.data.chars){for(const i of [...c.equipment,...c.items])if(mem.has(i.ent))A.equal(r.b.readInt16LE(m.ref(mem.get(i.ent))+8),i.slot,i.name+' slot record');for(const i of c.equipment){A(worn.has(i.ent),i.name+' worn');A(!last.has(i.ent),i.name+' must not be marked as taken off')}for(const i of c.items)A(!worn.has(i.ent),i.name+' not worn')}};
const spots=(a,b)=>{const r=[];A.equal(a.length,b.length);for(let i=0;i<a.length;i++)if(a[i]!==b[i])r.push(i);return r};
t('the save itself is sound',()=>sound(s));
t('skill IDs match every list the game offered',()=>{let n=0;for(const c of s.data.chars)for(const h of c.history)for(const x of h.choices)if(x.kind==='skill'&&x.value&&cat.lists.skills[x.list]){n++;A(cat.lists.skills[x.list].includes(x.value),c.name+' '+x.value)}A(n>0)});
t('every kind of choice can be written and undone, and only its own bytes change',()=>{const seen=new Set();for(const f of F){const k=kind(f);if(seen.has(k))continue;const v=other(f).find(v=>{try{return M.check(s,{[f.key]:v}).length}catch{return false}});if(!v)continue;seen.add(k);
    const a=path.join(dir,k+'.lsv'),b=path.join(dir,k+'2.lsv');M.write(s,{[f.key]:v},a,'Test',cat);const r=M.open(a,cat);sound(r);A.equal(r.fields.get(f.key).value,v);
    if(k!=='swap'){const w=f.options.get(v).length;for(const p of spots(s.b,r.b))A((p>=8&&p<16)||[f.off,...f.also].some(o=>p>=o&&p<o+w),k+' touched byte '+p)}
    M.write(r,{[f.key]:f.value},b,s.info['Save Name'],cat);const q=M.open(b,cat);if(k!=='swap')A(q.b.equals(s.b),k+' undo gives identical game data');sound(q)}
  console.log('kinds:',[...seen].join(', '));A(seen.size>=2)});
t('all copies of a changed choice agree',()=>{for(const f of F.filter(f=>f.type==='choice'&&/:(spell|passive):/.test(f.key)).slice(0,40)){A(f.also.length>=(kind(f)==='spell'?2:1),f.label);const m=L.parse(s.b);for(const o of [f.off,...f.also])A.equal(text(m,o),f.value,f.label)}});
t('many choices at once',()=>{const e={};for(const f of F)for(const v of other(f)){try{M.check(s,{...e,[f.key]:v});e[f.key]=v;break}catch{}}const p=path.join(dir,'all.lsv');M.write(s,e,p,'Test',cat);sound(M.open(p,cat));console.log(Object.keys(e).length,'edits')});
t('choices outside the list and duplicates are refused',()=>{const f=F[0];for(const v of ['','x',null,1,true])A.throws(()=>M.check(s,{[f.key]:v}));
  for(const a of F)for(const b of F)if(a!==b&&a.uniq===b.uniq&&a.options.has(b.value)&&a.value!==b.value){A.throws(()=>M.check(s,{[a.key]:b.value}),/already used/);return}});
