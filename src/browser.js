'use strict';
/* How to show the page: a window of its own in Edge or Chrome, otherwise a tab in the usual browser */
const fs=require('fs');
// The arguments of 'cmd'. Always through 'start': a program started directly would inherit the hidden window
exports.command=(url,env=process.env,exists=fs.existsSync)=>{for(const exe of ['Microsoft/Edge/Application/msedge.exe','Google/Chrome/Application/chrome.exe'])for(const root of [env['ProgramFiles(x86)'],env.ProgramFiles,env.LOCALAPPDATA])if(root&&exists(root+'/'+exe))return['/c','start','',root+'/'+exe,'--app='+url];return['/c','start','',url]};
