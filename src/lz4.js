const block=(s,i,e,o,w)=>{while(i<e){const t=s[i++];let l=t>>4,b;if(l===15)do{b=s[i++];l+=b}while(b===255);if(w+l>o.length||i+l>e)throw Error('Damaged LZ4 data');s.copy(o,w,i,i+l);w+=l;i+=l;if(i>=e)break;
  const d=s.readUInt16LE(i);i+=2;let m=(t&15)+4;if(m===19)do{b=s[i++];m+=b}while(b===255);if(!d||d>w||w+m>o.length)throw Error('Damaged LZ4 data');for(;m--;w++)o[w]=o[w-d]}return w};
exports.lz4=(s,n)=>{const o=Buffer.alloc(n);let w=0;if(s.length<4||s.readUInt32LE(0)!==0x184D2204)w=block(s,0,s.length,o,0);
  else{const f=s[4];let i=7+(f&8?8:0)+(f&1?4:0);for(;;){const h=s.readUInt32LE(i);i+=4;if(!h)break;const k=h&0x7fffffff;if(h>>>31){s.copy(o,w,i,i+k);w+=k}else w=block(s,i,i+k,o,w);i+=k+(f&16?4:0)}}
  if(w!==n)throw Error('Wrong length after LZ4');return o};
// One literal-only block: valid LZ4 without needing a compressor
exports.lz4Store=d=>{const h=[];let l=d.length;if(l<15)h.push(l<<4);else{h.push(0xf0);l-=15;for(;l>=255;l-=255)h.push(255);h.push(l)}return Buffer.concat([Buffer.from(h),d])};
// LZ4 frame of stored blocks, reusing the original frame's header
exports.lz4Frame=(orig,d)=>{const f=orig[4];if(orig.readUInt32LE(0)!==0x184D2204||f&(8|4|16|1))throw Error('Unknown LZ4 frame');
  const max=[0,0,0,0,65536,262144,1048576,4194304][orig[5]>>4&7],p=[orig.subarray(0,7)];for(let i=0;i<d.length;i+=max){const c=d.subarray(i,i+max),h=Buffer.alloc(4);h.writeUInt32LE((c.length|0x80000000)>>>0);p.push(h,c)}p.push(Buffer.alloc(4));return Buffer.concat(p)};
