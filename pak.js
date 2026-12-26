// LSPK v18 packages (.lsv/.pak): read, and rewrite with some files replaced
const fs=require('fs'),z=require('zlib'),cr=require('crypto'),{lz4,lz4Store}=require('./lz4.js');
exports.open=f=>{
  const h=fs.openSync(f,'r'),rd=(o,n,from=h)=>{const b=Buffer.alloc(n);if(fs.readSync(from,b,0,n,o)!==n)throw Error('The file is truncated: '+f);return b};
  try{
    const H=rd(0,40);if(H.toString('latin1',0,4)!=='LSPK'||H.readUInt32LE(4)!==18)throw Error('Unknown package format (LSPK 18 required): '+f);
    const t=rd(Number(H.readBigUInt64LE(8)),H.readUInt32LE(16)),n=t.readUInt32LE(0),T=lz4(t.subarray(8,8+t.readUInt32LE(4)),n*272),files=new Map();
    for(let i=0;i<n;i++){const e=T.subarray(i*272,i*272+272);files.set(e.toString('utf8',0,e.indexOf(0)),{off:e.readUInt32LE(256)+e.readUInt16LE(260)*2**32,part:e[262],fl:e[263],ds:e.readUInt32LE(264),us:e.readUInt32LE(268)})}
    // Large game packages continue in name_1.pak, name_2.pak and so on; at and len read a piece of a stored file
    const parts=new Map([[0,h]]),raw=(n,at=0,len)=>{const e=files.get(n);if(!e)throw Error('Missing from the package: '+n);if(!parts.has(e.part))parts.set(e.part,fs.openSync(f.replace(/\.pak$/i,'_'+e.part+'.pak'),'r'));return rd(e.off+at,len??e.ds,parts.get(e.part))};
    return{H,files,raw,close:()=>{for(const x of parts.values())fs.closeSync(x)},read:n=>{const r=raw(n),e=files.get(n),k=e.fl&15;return k===0?r:k===1?z.inflateSync(r):k===2?lz4(r,e.us):z.zstdDecompressSync(r)}};
  }catch(e){fs.closeSync(h);throw e}
};
// Game's package hash: MD5 of all unpacked files in case-insensitive name order, every byte + 1
const md5=(names,get)=>{const h=cr.createHash('md5');for(const n of [...names].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1))h.update(get(n));return Buffer.from(h.digest().map(v=>v+1))};
exports.hashOk=p=>md5(p.files.keys(),p.read).equals(p.H.subarray(22,38));
// replace: Map name->Buffer (unpacked). rename: name->new name. Untouched files keep their packed bytes.
exports.build=(p,replace=new Map(),rename=n=>n)=>{
  const parts=[Buffer.alloc(40)],list=[],get=new Map();let off=40;
  for(const [n,e] of p.files){
    const d=replace.get(n),c=d?z.zstdCompressSync(d):p.raw(n),nn=rename(n),r=Buffer.alloc(272);
    if(Buffer.byteLength(nn)>255)throw Error('File name too long');
    r.write(nn,0);r.writeUInt32LE(off%2**32,256);r.writeUInt16LE(Math.floor(off/2**32),260);r[263]=d?0x23:e.fl;r.writeUInt32LE(c.length,264);r.writeUInt32LE(d?d.length:e.us,268);
    list.push(r);parts.push(c);off+=c.length;get.set(nn,()=>d||p.read(n));
  }
  const t=lz4Store(Buffer.concat(list)),q=Buffer.alloc(8);q.writeUInt32LE(list.length,0);q.writeUInt32LE(t.length,4);
  const H=Buffer.from(p.H);H.writeBigUInt64LE(BigInt(off),8);H.writeUInt32LE(t.length+8,16);md5(get.keys(),n=>get.get(n)()).copy(H,22);
  parts[0]=H;return Buffer.concat([...parts,q,t]);
};
