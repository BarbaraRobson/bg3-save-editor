if(!process.env.BG3_SAVE)return require('node:test')('needs BG3_SAVE, the path to a save',{skip:true},()=>{});
const t=require('node:test'),A=require('assert'),fs=require('fs'),path=require('path'),os=require('os'),pak=require('../src/pak.js'),lsf=require('../src/lsf.js'),lsmf=require('../src/lsmf.js');
const src=process.env.BG3_SAVE;
t('repack with rewritten Globals keeps every byte of content',()=>{const p=pak.open(src);A(pak.hashOk(p),'package hash');const g=p.read('Globals.lsf'),d=lsf.parse(g),a=d.attrs.find(x=>x.name==='NewAge'),na=d.raw(a);
  A.equal(lsmf.checksum(na),na.readBigUInt64LE(8),'LSMF checksum');lsmf.parse(na);
  const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'bg3')),'x.lsv');fs.writeFileSync(f,pak.build(p,new Map([['Globals.lsf',lsf.withValues(d,Buffer.from(d.V.d))]])));
  const q=pak.open(f);A(pak.hashOk(q));A.deepEqual([...q.files.keys()],[...p.files.keys()]);for(const n of p.files.keys())if(n!=='Globals.lsf')A(q.raw(n).equals(p.raw(n)),n);
  const e=lsf.parse(q.read('Globals.lsf'));A(e.V.d.equals(d.V.d));A.deepEqual(e.nodes,d.nodes);A.deepEqual(e.attrs,d.attrs);p.close();q.close()});
