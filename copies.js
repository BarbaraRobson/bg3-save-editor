'use strict';
/* Copies of whole save folders: a backup out, and a backup back in. Either all of it happens or none of it */
const fs=require('fs'),path=require('path'),{sha}=require('./model.js');
const same=(a,b)=>{if(sha(a)!==sha(b))throw Error('The copy does not match. Nothing was changed.')};
// Only a folder made by this very call is cleaned up, never an older backup
exports.backup=(dir,to)=>{if(fs.existsSync(to))throw Error('A backup with that name already exists. Try again.');try{fs.cpSync(dir,to,{recursive:true,errorOnExist:true,force:false});for(const f of fs.readdirSync(dir))same(path.join(dir,f),path.join(to,f))}catch(e){fs.rmSync(to,{recursive:true,force:true});throw e}return path.basename(to)};
// Copied and checked beside the old files first. The old ones step aside and come back if any step fails
exports.putBack=(from,to)=>{const F=fs.readdirSync(from),at=f=>path.join(to,f),done=[];try{for(const f of F){fs.copyFileSync(path.join(from,f),at(f)+'.restoring');same(at(f)+'.restoring',path.join(from,f))}
  for(const f of F){const old=fs.existsSync(at(f));if(old)fs.renameSync(at(f),at(f)+'.before');done.push([f,old]);fs.renameSync(at(f)+'.restoring',at(f))}
 }catch(e){try{for(const [f,old] of done.reverse())if(old)fs.renameSync(at(f)+'.before',at(f));else fs.rmSync(at(f),{force:true})}catch{throw Error('The restore stopped halfway. Your save as it was before is the latest one under Backups: restore that one.')}throw e}
 finally{for(const f of F)try{fs.rmSync(at(f)+'.restoring',{force:true})}catch{}}
 for(const [f] of done)try{fs.rmSync(at(f)+'.before',{force:true})}catch{}};
