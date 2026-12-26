// Readable facts for tooltips, taken from the game's own stats and texts. What cannot be put into words is shown as written.
const {split}=require('./sheet.js');
const words=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/_/g,' ').replace(' Of ',' of '),plain=s=>(s||'').replace(/MainWeaponDamageType/g,'weapon').replace(/SuperiorityDie/g,'Superiority Die');
exports.words=words;
const COST={ActionPoint:'Action',BonusActionPoint:'Bonus Action',ReactionActionPoint:'Reaction',Movement:'Movement'};
const cost=s=>split(s).map(x=>{const [k,n,,l]=x.split(':');return k==='SpellSlotsGroup'?'Spell Slot, level '+l:COST[k]?(n>1?n+' ':'')+COST[k]:words(k)+(n>1?' × '+n:'')}).join(' + ');
const sign=n=>/^-/.test(n)?n.replace('-','−'):'+'+n;
exports.spell=(cat,id)=>{const v=cat.spells[id]||[id],i=(cat.spellInfo||{})[id]||{},r=i.TargetRadius||i.Range,o={name:v[0],level:v[1]??null,school:v[2]&&v[2]!=='None'?v[2]:'',icon:v[3]||'',text:plain(i.text),facts:[]};
  if(i.UseCosts)o.facts.push(['Cost',cost(i.UseCosts)]);if(i.TooltipDamageList)o.facts.push(['Damage',i.TooltipDamageList]);if(r&&/^[\d.]+$/.test(r))o.facts.push(['Range',r+' m']);if(i.AreaRadius)o.facts.push(['Area',i.AreaRadius+' m']);if(/IsConcentration/.test(i.SpellFlags||''))o.facts.push(['Requires','Concentration']);return o};
exports.passive=(cat,id)=>{const v=cat.passives[id]||[id,'','','',0];return{name:v[0]&&!/^%%%/.test(v[0])?v[0]:words(id),text:plain(v[1]),icon:v[2],hidden:!!v[4]||!v[0]||/^%%%/.test(v[0])}};
// One boost as a sentence, an unlocked spell, or null when it is internal bookkeeping
const boost=(cat,x)=>{const m=x.match(/^(\w+)\((.*)\)$/);if(!m)return{raw:x};const [,f,s]=m,a=s.split(',').map(y=>y.trim());switch(f){
  case'UnlockSpell':{const v=exports.spell(cat,a[0]);return{spell:a[0],name:v.name,icon:v.icon,text:v.text}}
  case'AC':return{text:sign(a[0])+' Armour Class'};case'WeaponEnchantment':return{text:'Weapon Enchantment +'+a[0]};
  case'Ability':return{text:sign(a[1])+' '+a[0]+(a[2]?' (up to '+a[2]+')':'')};case'AbilityOverrideMinimum':return{text:a[0]+' is at least '+a[1]};
  case'Skill':return{text:sign(a[1])+' '+words(a[0])};case'Resistance':return{text:words(a[1]||'')+': '+a[0]};case'WeaponDamage':case'CharacterWeaponDamage':return{text:sign(a[0])+' '+(a[1]||'')+' damage'};
  case'RollBonus':return{text:sign(a[1]||'')+' '+words(a[0])+(a[2]?' ('+a[2]+')':'')};case'Advantage':case'Disadvantage':return{text:f+': '+a.map(words).join(', ')};
  case'Proficiency':return{text:'Proficiency: '+words(a[0])};case'ProficiencyBonus':return{text:'Proficiency: '+words(a[1]||a[0])};case'SpellSaveDC':return{text:sign(a[0])+' Spell Save DC'};case'StatusImmunity':return{text:'Immune to '+words(a[0].toLowerCase())};
  case'ActionResource':return{text:sign(a[1])+' '+words(a[0])};case'CriticalHit':case'WeaponProperty':case'Tag':case'HiddenDuringCinematic':case'ItemReturnToOwner':case'Invulnerable':return null;default:return{raw:x}}};
exports.item=(cat,k)=>{const s=(cat.stats||{})[k];if(!s)return null;const o={facts:[],effects:[]};
  if(s.Damage){o.damage=s.Damage;o.damageType=s['Damage Type']||'';if(s.VersatileDamage)o.facts.push(['Two-handed damage',s.VersatileDamage]);if(s.WeaponRange)o.facts.push(['Range',(s.WeaponRange/100).toLocaleString('en')+' m'])}
  if(s.ArmorClass){o.ac=+s.ArmorClass;o.shield=s.Shield==='Yes'}if(s.ArmorType)o.facts.push(['Armour type',words(s.ArmorType)]);if(s['Ability Modifier Cap']&&s['Armor Class Ability'])o.facts.push(['Highest '+s['Armor Class Ability']+' bonus',sign(s['Ability Modifier Cap'])]);
  if(s['Proficiency Group'])o.prof=s['Proficiency Group'].split(';').map(x=>x.trim());const p=(s['Weapon Properties']||'').split(';').filter(x=>x&&!/^(Magical|Dippable|Melee|Ammunition)$/.test(x)).map(words);if(p.length)o.facts.push(['Properties',p.join(', ')]);
  for(const f of ['Boosts','DefaultBoosts','BoostsOnEquipMainHand','BoostsOnEquipOffHand'])for(const x of split(s[f])){const b=boost(cat,x);if(b&&!o.effects.some(y=>(y.text||y.raw)===(b.text||b.raw)&&y.name===b.name))o.effects.push(b)}
  for(const f of ['PassivesOnEquip','PassivesMainHand','PassivesOffHand'])for(const x of split(s[f])){const v=exports.passive(cat,x);if(!v.hidden||v.text)o.effects.push({name:v.name,icon:v.icon,text:v.text})}
  for(const x of split(s.StatusOnEquip))o.effects.push({raw:x});if(s.Weight)o.facts.push(['Weight',(+s.Weight).toLocaleString('en')+' kg']);return o};
// Everything the open save's screens can point at, so tooltips need no further requests
exports.all=(cat,d,fields)=>{const o={spells:{},passives:{},items:{},texts:{}},sp=k=>{if(k&&!o.spells[k])o.spells[k]=exports.spell(cat,k)},pa=k=>{if(k&&!o.passives[k])o.passives[k]=exports.passive(cat,k)};
  for(const c of d.chars){c.spells.forEach(x=>sp(x.id));Object.keys(c.sheet.passives).forEach(pa);for(const h of c.history)for(const x of h.choices){if(x.kind==='spell')sp(x.value);if(x.kind==='passive')pa(x.value)}
    for(const i of [...c.equipment,...c.items]){if(i.stats&&!(i.stats in o.items))o.items[i.stats]=exports.item(cat,i.stats);if((cat.itemText||{})[i.tpl])o.texts[i.tpl]=cat.itemText[i.tpl]}}
  for(const f of fields.values())if(f.type==='choice'){const k=f.key.split(':')[3];for(const v of f.options.keys())k==='spell'?sp(v):k==='passive'?pa(v):0}
  o.feats={};for(const [k,r] of Object.entries(cat.featRules)){const p=split(r.pas).map(x=>exports.passive(cat,x));o.feats[k]={name:(cat.feats[k]||[k])[0],icon:(p.find(x=>x.icon)||{}).icon||'',text:p.map(x=>x.text).filter(Boolean).join('\n'),choices:!!r.sel}}
  return o};
