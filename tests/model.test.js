if(!process.env.BG3_SAVE)return require('node:test')('needs BG3_SAVE, the path to a save',{skip:true},()=>{});
const t=require('node:test'),A=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),M=require('../src/model.js');
const s=M.open(process.env.BG3_SAVE),dir=fs.mkdtempSync(path.join(os.tmpdir(),'bg3')),F=[...s.fields.values()],find=e=>F.find(f=>f.key.endsWith(e)&&(f.type==='bool'||f.max>f.min));
t('every kind of field can be written, read back, and nothing else changes',()=>{const before=M.sha(s.file),e={};
  for(const k of [':xp',':strength',':amount',':QuestDisabled','world:days'])if(find(k)){const f=find(k);e[f.key]=f.type==='bool'?!f.value:f.value<f.max?f.value+1:f.value-1}
  for(const k of ['char:','appr:']){const f=F.find(f=>f.key.startsWith(k)&&(k!=='char:'||f.key.includes(':res:')));if(f)e[f.key]=f.value===f.min?f.max:f.min}
  A(Object.keys(e).length>=5);const d=M.write(s,e,path.join(dir,'a.lsv'),'Test');A.equal(d.length,Object.keys(e).length);
  const r=M.open(path.join(dir,'a.lsv'));A.equal(r.info['Save Name'],'Test');A.deepEqual(M.diff(s,r).map(x=>x.key).sort(),Object.keys(e).sort());A.equal(M.sha(s.file),before,'original untouched');
  const back=Object.fromEntries(Object.keys(e).map(k=>[k,s.fields.get(k).value]));M.write(r,back,path.join(dir,'b.lsv'),s.info['Save Name']);const q=M.open(path.join(dir,'b.lsv'));A(q.b.equals(s.b),'undo gives identical game data');A(q.d.V.d.equals(s.d.V.d))});
t('bad values are refused',()=>{const k=find(':strength').key;for(const v of [0,31,1.5,'x','',null,true,NaN])A.throws(()=>M.check(s,{[k]:v}),undefined,String(v));A.throws(()=>M.check(s,{nope:1}))});
t('a damaged save is refused',()=>{const b=fs.readFileSync(s.file);b[Math.floor(b.length/2)]^=1;const f=path.join(dir,'c.lsv');fs.writeFileSync(f,b);A.throws(()=>M.open(f))});
