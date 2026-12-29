'use strict';
/* The story database (StorySave.bin): rules and facts of the game's own scripts. Only one fact is ever changed here:
   DB_Achievements_BG3_Quest53_AchievementPossible(1). The game writes it when a playthrough starts on Tactician, removes it
   when the difficulty is lowered, and asks for it at the end (GLO_Achievements_Gustav.txt in the game files). */
const NOTE='DB_Achievements_BG3_Quest53_AchievementPossible',FACT=Buffer.from('01ff0930010001000000','hex'); // one column, the integer 1
// Walks every section up to the facts, so that a layout it does not know is an error and never a guess
exports.read=b=>{let p=0,key=0;const u8=()=>{if(p>=b.length)throw Error('The story data is truncated');return b[p++]},u16=()=>(p+=2,b.readUInt16LE(p-2)),u32=()=>(p+=4,b.readUInt32LE(p-4)),each=(n,f)=>{while(n--)f()},skip=n=>{p+=n};
  const str=()=>{const s=p;while(u8()!==key);const o=Buffer.from(b.subarray(s,p-1));for(let i=0;i<o.length;i++)o[i]^=key;return o.toString()};
  u8();str();const ver=u8()<<8|u8();if(ver<0x10e||ver>0x10f)throw Error('Unknown story version');p+=2+0x80+4;key=0xAD;
  const alias=new Map();each(u32(),()=>{str();const i=u8(),a=u8();if(a)alias.set(i,a)});each(u32(),()=>{u16();each(u32(),()=>{str();p+=8})});each(u32(),()=>{str();p+=17});
  const params=()=>{const r=[];each(u8(),()=>r.push(u16()));return r};
  const value=()=>{u8();if(!(u8()&8))return;const w=u8(),t=u16();if(w===0x31)return void(p+=4);if(w===0x65)return void str();if(w!==0x30)throw Error('Unknown value in the story data');let k=t;while(k>5&&alias.has(k))k=alias.get(k);
    if(k===1||k===3)p+=4;else if(k===2)p+=8;else if(k===4||k===5){if(u8())str()}else if(k)throw Error('Unknown type in the story data')};
  each(u32(),()=>{p+=33;str();each(u32(),u8);params()});
  const call=()=>{if(str()){if(u8())each(u8(),value);u8()}p+=4},rel=()=>{p+=12+12+12+1};let note=0;
  each(u32(),()=>{const type=u8();p+=4;const db=u32(),name=str();if(name)u8();if(name===NOTE)note=db;
    switch(type){case 1:case 2:skip(u32()*12);break;case 3:case 8:case 9:break;case 4:case 5:p+=12+16+4+12+1+4+12+1;break;case 6:rel();p+=2;value();value();p+=4;break;case 7:rel();each(u32(),call);each(u8(),value);p+=5;break;default:throw Error('Unknown rule in the story data')}});
  each(u32(),()=>{p+=4;each(u8(),value);skip(u8());skip(2*u8())});
  let at=0,n=0;each(u32(),()=>{const id=u32(),ps=params(),s=p,c=u32();each(c,()=>each(u8(),value));if(note&&id===note){if(ps.join()!=='1')throw Error('Unknown layout of the Tactician note');at=s;n=c}});
  if(!at)throw Error('The Tactician note is missing');return{at,on:n>0}};
exports.mark=b=>{const r=exports.read(b);if(r.on)return b;const o=Buffer.concat([b.subarray(0,r.at),Buffer.from([1,0,0,0]),FACT,b.subarray(r.at+4)]);if(!exports.read(o).on)throw Error('The Tactician note could not be added');return o};
