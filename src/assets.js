// Icons, portraits and fonts, read on demand from the player's own game installation (nothing is bundled or copied)
const fs=require('fs'),pak=require('./pak.js'),G='Public/Game/GUI/Assets/';
const DIRS={item:[G+'ControllerUIIcons/items_png/'],skill:[G+'ControllerUIIcons/skills_png/',G+'Tooltips/Icons/',G+'ControllerUIIcons/items_png/'],class:[G+'ClassIcons/'],ability:[G+'CC/icons_abilities/',G+'AbilityIcons/'],resource:[G+'ActionResources_c/Icons/',G+'Shared/Resources/'],ui:[G+'Shared/',G+'CharacterPanel/',G+'PanelSelect_c/',G+'Map/',G+'SaveLoad/'],slot:[G+'CharacterPanel/EquipSlots/'],sk:[G+'Shared_c/c_SkillsIcons/'],dmg:[G+'Shared_c/c_damage_icons/'],prof:[G+'Shared/ProficiencyIcons/'],race:[G+'CC/icons_races/'],bg:[G+'CC/icons_backgrounds/'],scene:[G+'LoadingScreen/'],journal:[G+'Journal/'],god:[G+'CC/icons_deities/'],/* any interface texture by its folder and name */tex:[G]};
const FONTS={title:G+'Fonts/QuadraatOffcPro/QuadraatOffcPro-Demibold.ttf',body:G+'Fonts/QuadraatOffcPro/QuadraatOffcPro.ttf',bold:G+'Fonts/QuadraatOffcPro/QuadraatOffcPro-Bold.ttf',italic:G+'Fonts/QuadraatOffcPro/QuadraatOffcPro-Italic.ttf','cjk-zh-Hans':G+'Fonts/NotoSerifSC-Regular.otf','cjk-ko':G+'Fonts/NotoSerifKR-Regular.otf'};
// Same face in another outfit is stored under another ID, with the same "(Icon_...)" ending
const face=n=>(n.match(/\(icon_[^)]*\)/)||[n])[0];
exports.open=dir=>{
  const idx=new Map(),port=new Map(),byFace=new Map();
  for(const f of ['Game','Shared','Gustav','GustavX',...fs.readdirSync(dir).filter(f=>/^Patch\d+.*\.pak$/i.test(f)&&!/_\d+\.pak$/.test(f)).map(f=>f.slice(0,-4)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))]){
    if(!fs.existsSync(dir+'/'+f+'.pak'))continue;const p=pak.open(dir+'/'+f+'.pak');let used=false;
    for(const n of p.files.keys()){if(/\/GUI\/Assets\/Portraits\/[^/]+\.dds$/i.test(n)){const k=n.split('/').pop().slice(0,-4).toLowerCase();port.set(k,[p,n]);byFace.set(face(k),[p,n]);used=true}else if(n.startsWith(G)){idx.set(n.toLowerCase(),[p,n]);used=true}}
    if(!used)p.close()}
  const get=e=>e?e[0].read(e[1]):null;
  return{names:k=>[...idx.keys()].filter(n=>DIRS[k].some(d=>n.startsWith(d.toLowerCase()))),font:k=>Object.hasOwn(FONTS,k)?get(idx.get(FONTS[k].toLowerCase())):null,
    icon:(k,n)=>{n=n.toLowerCase();if(k==='portrait')return get(port.get(n)||byFace.get(face(n)));if(!Object.hasOwn(DIRS,k))return null;for(const d of DIRS[k]){const e=idx.get(d.toLowerCase()+n+'.dds');if(e)return get(e)}return null},has:(k,n)=>{n=n.toLowerCase();return k==='portrait'?port.has(n)||byFace.has(face(n)):DIRS[k].some(d=>idx.has(d.toLowerCase()+n+'.dds'))}}};
