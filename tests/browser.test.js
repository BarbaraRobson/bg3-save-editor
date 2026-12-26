const test=require('node:test'),A=require('assert'),{command}=require('../src/browser.js');
test('Edge first, then Chrome, otherwise the usual browser',()=>{const env={'ProgramFiles(x86)':'X',ProgramFiles:'P',LOCALAPPDATA:'L'},E='X/Microsoft/Edge/Application/msedge.exe',C='L/Google/Chrome/Application/chrome.exe',go=(...l)=>command('u',env,f=>l.includes(f));
 A.deepEqual(go(C,E),['/c','start','',E,'--app=u']);A.deepEqual(go(C),['/c','start','',C,'--app=u']);A.deepEqual(go(),['/c','start','','u']);A.deepEqual(command('u',{},()=>true),['/c','start','','u'])});
