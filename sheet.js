// What a character is proficient in, worked out from the game's own progression, race, background, feat and passive tables
const SK={Acrobatics:'Dexterity',SleightOfHand:'Dexterity',Stealth:'Dexterity',Arcana:'Intelligence',History:'Intelligence',Investigation:'Intelligence',Nature:'Intelligence',Religion:'Intelligence',Athletics:'Strength',AnimalHandling:'Wisdom',Insight:'Wisdom',Medicine:'Wisdom',Perception:'Wisdom',Survival:'Wisdom',Deception:'Charisma',Intimidation:'Charisma',Performance:'Charisma',Persuasion:'Charisma'};
// Order used by the game's skill IDs; the test checks it against every stored choice and its allowed list
const IDS=['Deception','Intimidation','Performance','Persuasion','Acrobatics','SleightOfHand','Stealth','Arcana','History','Investigation','Nature','Religion','Athletics','AnimalHandling','Insight','Medicine','Perception','Survival'];
const split=s=>{const r=[];let d=0,c='';for(const x of s||''){if(x==='(')d++;if(x===')')d--;if(x===';'&&!d){r.push(c.trim());c=''}else c+=x}if(c.trim())r.push(c.trim());return r};
exports.SKILLS=SK;exports.IDS=IDS;exports.split=split;
exports.build=(cat,c)=>{const o={saves:{},skills:{},profs:{},passives:{},unknown:[]},put=(m,k,src)=>{(m[k]=m[k]||[]).includes(src)||m[k].push(src)};
  const boosts=(b,src)=>{for(const x of split(b)){let m;if(m=x.match(/^ProficiencyBonus\(SavingThrow,\s*(\w+)\)$/))put(o.saves,m[1],src);else if(m=x.match(/^ProficiencyBonus\(Skill,\s*(\w+)\)$/)){(o.skills[m[1]]=o.skills[m[1]]||{src:[],exp:false});put(o.skills,m[1]+'\0',src);o.skills[m[1]].src=o.skills[m[1]+'\0'];delete o.skills[m[1]+'\0']}else if(m=x.match(/^ExpertiseBonus\((\w+)\)$/)){(o.skills[m[1]]=o.skills[m[1]]||{src:[],exp:false}).exp=true}else if(m=x.match(/^Proficiency\((\w+)\)$/))put(o.profs,m[1],src)}};
  const passive=(k,src)=>{const p=cat.passives[k];put(o.passives,k,src);if(p)boosts(p[3],src)},list=(s,src)=>split(s).forEach(k=>passive(k,src)),drop=s=>split(s).forEach(k=>delete o.passives[k]);
  const table=(t,lv,multi,src)=>{for(const [l,m,b,a,x] of cat.prog[t]||[])if(l===lv&&(l>1||!!m===multi)){boosts(b,src);list(a,src);drop(x)}};
  const total=c.history.length||c.level||1;for(let r=c.raceId,i=0;r&&cat.races[r]&&i<5;i++,r=cat.races[r][2])for(let l=1;l<=total;l++)table(cat.races[r][3],l,false,cat.races[c.raceId][0]);
  if(c.bgId&&cat.bgs[c.bgId])list(cat.bgs[c.bgId][1],cat.bgs[c.bgId][0]);
  const n={},sub={};c.history.forEach((h,i)=>{const k=h.clsId;n[k]=(n[k]||0)+1;if(h.subId)sub[k]=h.subId;const C=cat.classes[k];if(C)table(C[3],n[k],i>0&&n[k]===1,C[0]);const s=sub[k]&&cat.classes[sub[k]];if(s)table(s[3],n[k],false,s[0]);
    if(h.featId&&cat.featRules[h.featId])list(cat.featRules[h.featId].pas,h.feat);for(const x of h.choices){if(x.kind==='skill')boosts('ProficiencyBonus(Skill,'+x.value+')',h.feat&&x.feat?h.feat:h.cls);if(x.kind==='expertise'&&x.value)boosts('ExpertiseBonus('+x.value+')',h.cls);if(x.kind==='passive'&&x.value)passive(x.value,h.cls)}});
  return o};
