// The app's languages: what each is called, and the folder its texts have in the game's own files
const fs=require('fs'),path=require('path');
const LANGS={en:['English'],es:['Español','Spanish','LatinSpanish'],fr:['Français','French'],de:['Deutsch','German'],it:['Italiano','Italian'],ja:['日本語','Japanese'],ko:['한국어','Korean'],'zh-Hans':['简体中文','Chinese'],'zh-Hant':['繁體中文','ChineseTraditional']};
exports.LANGS=LANGS;exports.folders=l=>LANGS[l].slice(1);
// The user's own choice, else the language of Windows if the app has it, else English
exports.choose=(want,sys=Intl.DateTimeFormat().resolvedOptions().locale)=>{if(Object.hasOwn(LANGS,want||''))return want;const l=new Intl.Locale(sys).maximize(),k=l.language==='zh'?'zh-'+l.script:l.language;return Object.hasOwn(LANGS,k)?k:'en'};
exports.words=l=>l==='en'?{}:JSON.parse(fs.readFileSync(path.join(__dirname,'ui','lang',l+'.json'),'utf8'));
// The page gets its words before anything is drawn
exports.script=l=>'const LANG='+JSON.stringify(l)+',LANGS='+JSON.stringify(Object.entries(LANGS).map(([k,v])=>[k,v[0]]))+',WORDS='+JSON.stringify(exports.words(l))+';\n'+fs.readFileSync(path.join(__dirname,'ui','lang.js'),'utf8');
