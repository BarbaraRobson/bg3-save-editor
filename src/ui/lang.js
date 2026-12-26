'use strict';
/* The code is written in English and translated when it is shown. Names and texts from the game or the user are never touched */
const translator=words=>{
 const dict=new Map(Object.entries(words)),keep=new Set(),game=new Set(),done=[new Map(),new Map()],num=/^[+−×-]?\d[\d.,\s]*$/;
 const forms=[...dict].filter(([k])=>k.includes('{0}')).map(([k,v])=>{const bare=k.replace(/\{\d\}/g,''),ids=[];return{v,ids,len:bare.length,weak:bare.replace(/[^a-z]/gi,'').length<7,re:new RegExp('^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{(\d)\}/g,(_,n)=>(ids.push(n),'(.+?)'))+'$','s')}}).sort((a,b)=>b.len-a.len||b.ids.length-a.ids.length);
 // fact: a word from the rules of an item. Elsewhere these two are the names of a spell and of a dish
 const word=(s,fact)=>{if(!fact&&(s==='Light'||s==='Plate'))return;const big=s[0].toUpperCase()+s.slice(1);return dict.get(s)??dict.get(big)};
 // Gives [text, whether every part was understood]
 const go=(s,fact)=>{const old=done[+fact].get(s);if(old)return old;const r=find(s,fact);done[+fact].set(s,r);return r};
 const fill=(f,m,fact)=>{const a=f.ids.map((_,i)=>go(m[i+1],fact));return[f.v.replace(/\{(\d)\}/g,(_,n)=>a[f.ids.indexOf(n)][0]),a.every(x=>x[1])]};
 const find=(s,fact)=>{const t=s.trim();if(t!==s){if(!t)return[s,true];const [x,ok]=go(t,fact);return[s.replace(t,()=>x),ok]}
  if(num.test(s)||keep.has(s))return[s,true];const w=word(s,fact);if(w!==undefined)return[w,true];if(game.has(s))return[s,true];
  const plus=/^([+−×][\dd+]+) (.+)$/.exec(s),bonus=plus&&word(plus[2],fact);if(bonus)return[plus[1]+' '+bonus,true];
  for(const f of forms)if(!f.weak){const m=f.re.exec(s);if(m)return[fill(f,m,fact)[0],true]}
  let part=null;for(const c of[' – ',': ',', ',' · ',' / ',' + ',' × ']){const p=s.split(c);if(p.length<2)continue;const r=p.map(x=>x?go(x,fact):['',true]),out=r.map(x=>x[0]).join(c);if(r.every(x=>x[1]))return[out,true];if(!part&&out!==s)part=out}
  for(const f of forms)if(f.weak){const m=f.re.exec(s);if(m){const r=fill(f,m,fact);if(r[1])return r}}
  if(part!==null)return[part,false];let m=/^(.+) \((.+)\)$/s.exec(s);if(m){const x=go(m[1],fact),y=go(m[2],fact);return[x[0]+' ('+y[0]+')',x[1]&&y[1]]}
  m=/^([+−×-]?\d[\dd+\-.,]*) (.+)$/s.exec(s);if(m){const r=go(m[2],fact);return[m[1]+' '+r[0],r[1]]}
  m=/^(.+) ([+−×-]?\d[\d.,]*)$/s.exec(s);if(m){const r=go(m[1],fact);return[r[0]+' '+m[2],r[1]]}
  return[s,false]};
 // Remembers every name and text in an answer from the server, so that they are left alone
 const FROM=new Set('name names sub race background god disguise who from voice area feat cls text subText goal info value key toward'.split(' '));
 const learn=(o,at='')=>{if(!o||typeof o!=='object')return;for(const[k,v]of Object.entries(o)){if(typeof v==='string'){if(v&&(at==='names'||at==='texts'||FROM.has(k)&&o.kind!=='fields'&&!(k==='text'&&!o.name&&!o.id)))game.add(v.replace(/, level \d+$/,''));if(at==='chars'&&k==='name')keep.add(v)}else learn(v,Array.isArray(o)?at:k)}};
 return{tr:(s,fact=false)=>dict.size&&typeof s==='string'&&s?go(s,fact)[0]:s,learn:o=>{if(dict.size){learn(o);done.forEach(d=>d.clear())}}}};
if(typeof module==='object')module.exports=translator;
else{const {tr,learn}=translator(WORDS);Object.assign(window,{tr,learn,LOC:LANG==='en'?'en-GB':LANG,raw:s=>document.createTextNode(s)});document.documentElement.lang=LANG;
 for(const e of document.querySelectorAll('footer button,#boot p'))e.textContent=tr(e.textContent);document.getElementById('tabs').setAttribute('aria-label',tr('Menus'))}
