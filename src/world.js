// Edits that need more room in the speldata block: unlocked waypoints and new names. Also the map places in Globals.lsf
const G=require('./graph.js'),L=require('./lsmf.js'),lsf=require('./lsf.js'),B=48,WP='game.party.v0.WaypointsComponent';
exports.WP=WP;
// Areas that hold most of the game, in the order they are played
exports.REGIONS={TUT_Avernus_C:'Nautiloid',WLD_Main_A:'Act 1 – Wilderness and Underdark',CRE_Main_A:'Act 1 – Rosymorn Monastery',SCL_Main_A:'Act 2 – Shadow-Cursed Lands',INT_Main_A:'Act 2 – Astral Plane',BGO_Main_A:'Act 3 – Rivington and Wyrm\'s Crossing',CTY_Main_A:'Act 3 – Lower City',IRN_Main_A:'Act 3 – Iron Throne',END_Main:'Act 3 – High Hall'};
// Unlocked waypoints as the save has them: one list for the party, 48 bytes each (name, trigger, level)
exports.waypoints=m=>{const t=m.types.get(WP);return t&&t.n===1&&t.size===16?m.range(t.off,48).map(q=>({id:m.str(q),guid:lsf.guid(m.b.subarray(q+16,q+32)),level:m.str(q+32)})):null};
// waypoints: [{id, guid, level}], names: [{at:[two places that point at the name], text}]
exports.grow=(na,waypoints,names)=>{const g=G.walk(na);if(g.unknown.size)throw Error('The save contains game data the app does not recognise ('+[...g.unknown][0]+'), so waypoints and names cannot be changed in it.');
  const w=G.grow(g),list=waypoints.length&&w.type(WP).off;for(const x of waypoints){const d=Buffer.alloc(48);lsf.unguid(x.guid).copy(d,16);d.writeUInt32LE(x.id.length,8);d.writeUInt32LE(x.level.length,40);w.list(list,d,[[0,w.str(x.id)],[32,w.str(x.level)]])}
  const put=names.map(n=>{const t=Buffer.from(n.text,'utf8');return{at:n.at,h:w.heap(t),len:t.length}}),r=w.build(),wrong=G.intact(g,r.b,r,0);if(wrong)throw Error('The game data check failed: '+wrong+'. Nothing was saved.');
  // Only now are the names pointed at their new text, so the check above covers everything else
  for(const n of put)for(const q of n.at){r.b.writeBigUInt64LE(BigInt(n.h.op.at+n.h.o-B),r.to(q));r.b.writeUInt32LE(n.len,r.to(q)+8)}
  if(G.walk(r.b).unknown.size)throw Error('The game data check failed. Nothing was saved.');return L.seal(r.b)};
// Places shown on the map. The game keeps those in the current area apart from the rest
exports.places=d=>{const M=d.nodes.find(n=>n.name==='MarkerManager'),side=n=>{const i=M?M.kids.find(k=>d.nodes[k].name===n):undefined;if(i===undefined)return null;const l=d.nodes[i].kids.find(k=>d.nodes[k].name==='Markers');return{at:i,list:l,marks:l===undefined?[]:d.nodes[l].kids.map(k=>d.nodes[k])}},here=side('ActiveVisibleMarkers'),away=side('ActiveNonVisibleMarkers');if(!here||!away)return null;
  const like=[...here.marks,...away.marks].find(n=>n.a.MarkerID&&n.a.RequestedDeactivate&&Object.keys(n.a).length===2&&!n.kids.length);return{here,away,like,shown:new Set([...here.marks,...away.marks].map(n=>lsf.val(d,n.a.MarkerID)))}};
exports.reveal=(d,ids,isHere)=>{const p=exports.places(d),{like}=p,side=new Map();for(const id of ids){const s=isHere(id)?p.here:p.away;if(!side.has(s))side.set(s,[]);side.get(s).push({name:'Marker',attrs:Object.entries(like.a).map(([k,a])=>[k,a.type,k==='MarkerID'?Buffer.from(id+'\0'):Buffer.from([0])])})}
  return[...side].flatMap(([s,l])=>s.list===undefined?[[s.at,{name:'Markers',kids:l}]]:l.map(n=>[s.list,n]))};
