const N=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const SUF={maj:'',min:'m','7':'7',m7:'m7',maj7:'maj7','9':'9',dim:'dim',dim7:'dim7',aug:'aug',sus2:'sus2',sus4:'sus4','7sus4':'7sus4'};
const QN=[['maj','Major'],['min','Minor'],['7','7'],['m7','Minor 7'],['maj7','Major 7'],['9','9'],['dim','Dim'],['dim7','Dim 7'],['aug','Aug'],['sus2','Sus2'],['sus4','Sus4'],['7sus4','7sus4']];
const ET={maj:[0,2,2,1,0,0],min:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],maj7:[0,2,1,1,0,0],'9':[0,2,0,1,0,2],dim:[0,1,2,0,null,null],dim7:[0,1,2,0,2,0],aug:[0,3,2,1,1,0],sus2:[0,2,4,4,0,0],sus4:[0,2,2,2,0,0],'7sus4':[0,2,0,2,0,0]};
const AT={maj:[null,0,2,2,2,0],min:[null,0,2,2,1,0],'7':[null,0,2,0,2,0],m7:[null,0,2,0,1,0],maj7:[null,0,2,1,2,0],'9':[null,0,2,4,2,3],dim:[null,0,1,2,1,null],dim7:[null,0,1,2,1,2],aug:[null,0,3,2,2,1],sus2:[null,0,2,2,0,0],sus4:[null,0,2,2,3,0],'7sus4':[null,0,2,0,3,0]};
const OPEN={'0maj':[null,3,2,0,1,0],'7maj':[3,2,0,0,0,3],'2maj':[null,null,0,2,3,2],'2min':[null,null,0,2,3,1],'0 7':[null,3,2,3,1,0],'7 7':[3,2,0,0,0,1],'2 7':[null,null,0,2,1,2],'0maj7':[null,3,2,0,0,0],'7maj7':[3,2,0,0,0,2],'2maj7':[null,null,0,2,2,2],'2m7':[null,null,0,2,1,1]};
const SC={'Major':[0,2,4,5,7,9,11],'Natural minor':[0,2,3,5,7,8,10],'Major pentatonic':[0,2,4,7,9],'Minor pentatonic':[0,3,5,7,10],'Blues':[0,3,5,6,7,10]};
const OPENST=[4,9,2,7,11,4];
let tab='home',C={r:null,v:'main',q:'maj',b:null,only:null},S={r:null,t:'Major',g:'Main',bm:false,box:null,c1:null},msg='';

function chordSvg(f,bar,start){
 let s='<svg viewBox="-15 0 150 140" width="150" height="140" role="img" aria-label="Chord diagram">';
 for(let i=0;i<6;i++){const x=20+i*16;s+=`<line class="s" x1="${x}" y1="30" x2="${x}" y2="130"/>`}
 for(let r=0;r<=5;r++)s+=`<line class="${r==0&&start==1?'nut':'th'}" x1="20" y1="${30+r*20}" x2="100" y2="${30+r*20}"/>`;
 if(start>1)s+=`<text x="114" y="44">${start}fr</text>`;
 if(bar&&bar[1]>bar[0])s+=`<rect class="bb" x="${14+bar[0]*16}" y="${34+(bar[2]||0)*20}" width="${(bar[1]-bar[0])*16+12}" height="12" rx="6"/>`;
 f.forEach((v,i)=>{const x=20+i*16;
  if(v===null)s+=`<text x="${x}" y="22" text-anchor="middle">×</text>`;
  else if(v===0)s+=`<circle class="op" cx="${x}" cy="19" r="4"/>`;
  else s+=`<circle class="fd" cx="${x}" cy="${30+(v-start+.5)*20}" r="6"/>`});
 return s+'</svg>';
}
const GQ={maj:[[0,4,7],[0,4,7]],min:[[0,3,7],[0,3,7]],'7':[[0,4,7,10],[0,4,10]],m7:[[0,3,7,10],[0,3,10]],maj7:[[0,4,7,11],[0,4,11]],'9':[[0,4,7,10,2],[0,4,10,2]],dim:[[0,3,6],[0,3,6]],dim7:[[0,3,6,9],[0,3,6,9]],aug:[[0,4,8],[0,4,8]],sus2:[[0,2,7],[0,2,7]],sus4:[[0,5,7],[0,5,7]],'7sus4':[[0,5,7,10],[0,5,10]]};
function diff(f){
 const fr=f.filter(v=>v!==null&&v>0);if(!fr.length)return {fingers:0,span:0};
 const m=Math.min(...fr),M=Math.max(...fr),open=f.some(v=>v===0),groups={};
 f.forEach((v,i)=>{if(v>0)(groups[v]=groups[v]||[]).push(i)});
 let fingers=0;
 for(const fv in groups){const ss=groups[fv];
  if(+fv===m&&!open&&ss.length>1){let ok=true;for(let i=ss[0];i<=ss[ss.length-1];i++)if(f[i]===null||f[i]<m)ok=false;fingers+=ok?1:ss.length;continue}
  let runs=1;for(let k=1;k<ss.length;k++)if(ss[k]!==ss[k-1]+1)runs++;fingers+=runs}
 return {fingers:fingers,span:M-m};
}
const tough=d=>d.fingers>4||d.span>=4||(d.span===3&&d.fingers>=4);
function easyV(r,q,have){
 const iv=GQ[q][0],req=GQ[q][1],SYM={aug:[0,4,8],dim7:[0,3,6,9]},out=[],seen=new Set(have.map(v=>v.f.join()));
 const bs=(SYM[q]||[0]).map(x=>(r+x)%12);
 if(!SYM[q])iv.forEach(x=>{const b=(r+x)%12;if(!bs.includes(b))bs.push(b)});
 for(let i=0;i<bs.length;i++){
  if(i>0&&have.length+out.length>=2)break;
  for(const v of gen(r,iv,req,bs[i])){
   if(v.tough||seen.has(v.f.join()))continue;seen.add(v.f.join());
   out.push(Object.assign({},v,{l:bs[i]!==r?'Bass '+N[bs[i]]+' \u00b7 '+v.l.replace('Open shape','open'):v.l}));
   if(have.length+out.length>=3)return out;
  }
 }
 return out;
}
function voicings(r,q){
 if(TU.m.join()!==STDM.join()&&GQ[q]){const g=gen(r,GQ[q][0],GQ[q][1],r),ok=g.filter(v=>!v.tough),res=ok.length>=2?ok:ok.concat(easyV(r,q,ok));return res.length?res:g}
 const base=voicingsStd(r,q);if(!GQ[q])return base;
 const ok=base.filter(v=>!tough(diff(v.f))),res=ok.length>=2?ok:ok.concat(easyV(r,q,ok));
 return res.length?res:base;
}
function voicingsStd(r,q){
 const out=[],o=OPEN[r+q]||OPEN[r+' '+q];
 if(o)out.push({f:o,bar:null,start:1,l:'Open'});
 [['E-shape',ET[q],4],['A-shape',AT[q],9]].forEach(([n,t,b])=>{
  const off=(r-b+12)%12;
  out.push({f:t.map(v=>v===null?null:v+off),bar:off>0?[t.indexOf(0),t.lastIndexOf(0)]:null,start:off>0?off:1,l:off>0?`${n} · fret ${off}`:`${n} · open`});
 });
 return out;
}
const MORE=[['add9','add9',[0,4,7,2],[0,4,2]],['madd9','madd9',[0,3,7,2],[0,3,2]],['6','6',[0,4,7,9],[0,4,9]],['m6','m6',[0,3,7,9],[0,3,9]],['69','6/9',[0,4,7,9,2],[0,4,9,2]],['m9','m9',[0,3,7,10,2],[0,3,10,2]],['maj9','maj9',[0,4,7,11,2],[0,4,11,2]],['11','11',[0,4,7,10,2,5],[0,10,2,5]],['13','13',[0,4,7,10,2,9],[0,4,10,9]],['m7b5','m7b5',[0,3,6,10],[0,3,6,10]],['7b9','7b9',[0,4,7,10,1],[0,4,10,1]],['7#9','7#9',[0,4,7,10,3],[0,4,10,3]],['7#5','7#5',[0,4,8,10],[0,4,8,10]],['mMaj7','mMaj7',[0,3,7,11],[0,3,11]]];
const SQ=[['maj','Major',[0,4,7],[0,4,7]],['min','Minor',[0,3,7],[0,3,7]],['7','7',[0,4,7,10],[0,4,10]],['m7','Minor 7',[0,3,7,10],[0,3,10]],['maj7','Major 7',[0,4,7,11],[0,4,11]]];
const QM={'':'maj',maj:'maj',major:'maj',m:'min',min:'min',minor:'min','7':'7',dom7:'7',m7:'m7',min7:'m7',minor7:'m7',maj7:'maj7',major7:'maj7','9':'9',dim:'dim',diminished:'dim',dim7:'dim7',diminished7:'dim7',aug:'aug',augmented:'aug','+':'aug',sus2:'sus2',sus:'sus4',sus4:'sus4','7sus4':'7sus4'};
MORE.forEach(x=>QM[x[1].toLowerCase()]=x[0]);
const GC=new Map();
function gen(r,ivs,req,bass){
 const ck=r+'|'+ivs+'|'+bass;if(GC.has(ck))return GC.get(ck);
 const tones=new Set(ivs.map(x=>(r+x)%12).concat([bass])),need=req.map(x=>(r+x)%12),seen=new Map(),cur=[];
 function check(f){
  const pl=[];f.forEach((v,i)=>{if(v!==null)pl.push(i)});
  if(pl.length<4)return null;
  const pcs=pl.map(i=>(OPENST[i]+f[i])%12);
  if(!need.every(x=>pcs.includes(x)))return null;
  const fr=pl.map(i=>f[i]).filter(v=>v>0);if(!fr.length)return null;
  const m=Math.min(...fr),open=pl.some(i=>f[i]===0),bi=pl.filter(i=>f[i]===m);
  const fin=diff(f).fingers;
  if(fin>4)return null;
  const st=m<=2?1:m;
  return {tough:tough(diff(f)),f:f,bar:!open&&bi.length>1?[bi[0],bi[bi.length-1],m-st]:null,start:st,m:m,l:open?'Open shape':'Fret '+m,sc:pl.length*1.2-fin*.9-(Math.max(...fr)-m)*.8-m*.12-(open?.5:0)+(new Set(pcs).size>=tones.size?2:0)};
 }
 for(let p=1;p<=12;p++){
  const opts=OPENST.map(o=>{const a=[null];if(p<=3&&tones.has(o))a.push(0);for(let k=p;k<=p+3;k++)if(tones.has((o+k)%12))a.push(k);return a});
  (function rec(i,s,e){
   if(i===6){const x=check(cur.slice());if(x)seen.set(x.f.join(),x);return}
   for(const v of opts[i]){
    if(v===null){cur[i]=null;rec(i+1,s,s?true:e)}
    else{if(e||(!s&&(OPENST[i]+v)%12!==bass))continue;cur[i]=v;rec(i+1,true,e)}
   }
  })(0,false,false);
 }
 let a=[...seen.values()].sort((x,y)=>y.sc-x.sc);const ez=a.filter(x=>!x.tough);if(ez.length)a=ez;const out=a.length?[a[0]]:[];
 const b=a.find(x=>Math.abs(x.m-a[0].m)>=3)||a[1];if(b)out.push(b);
 GC.set(ck,out);return out;
}
let smsg='',I={f:[null,null,null,null,null,null],start:1};
const IQ=[['',[0,4,7]],['m',[0,3,7]],['dim',[0,3,6]],['aug',[0,4,8]],['sus2',[0,2,7]],['sus4',[0,5,7]],['5',[0,7]],['6',[0,4,7,9]],['m6',[0,3,7,9]],['7',[0,4,7,10]],['m7',[0,3,7,10]],['maj7',[0,4,7,11]],['mMaj7',[0,3,7,11]],['dim7',[0,3,6,9]],['m7b5',[0,3,6,10]],['7sus4',[0,5,7,10]],['add9',[0,4,7,2]],['madd9',[0,3,7,2]],['9',[0,4,7,10,2]],['m9',[0,3,7,10,2]],['maj9',[0,4,7,11,2]],['6/9',[0,4,7,9,2]],['11',[0,4,7,10,2,5]],['13',[0,4,7,10,2,9]],['7b9',[0,4,7,10,1]],['7#9',[0,4,7,10,3]],['7#5',[0,4,8,10]],['maj7#5',[0,4,8,11]]];
const SAL={major:'Major',minor:'Natural minor',naturalminor:'Natural minor',majorpentatonic:'Major pentatonic',majorpent:'Major pentatonic',minorpentatonic:'Minor pentatonic',minorpent:'Minor pentatonic',chromatic:'All notes',all:'All notes',allnotes:'All notes'};
function SH(){return `<div class="grid"><input id="sq" placeholder="Try A dorian, Bb hirajoshi or E minor pentatonic" aria-label="Scale name"><button class="btn on" data-a="sgo">Go</button>${micBtn('sq')}</div><p class="mut">${smsg}</p>`}
function parseScale(str){
 const m=str.toLowerCase().trim().match(/^([a-g])\s*(#|sharp|b|flat)?\s*(.*)$/);if(!m)return null;
 const norm=x=>x.replace(/[^a-z0-9]/g,''),keys={};Object.keys(SC).forEach(k=>keys[norm(k.toLowerCase())]=k);
 const tr=[[m[1]+(m[2]||''),m[3]],[m[1],(m[2]||'')+m[3]]],cands=Object.keys(keys).concat(Object.keys(SAL));
 for(const [rn,rest] of tr){const w=norm(rest),t=w===''?'Major':(SAL[w]||keys[w]);if(t)return {r:pn(rn),t:t}}
 for(const [rn,rest] of tr){const nn=nearest(norm(rest),cands);if(nn)return {r:pn(rn),t:SAL[nn]||keys[nn],fx:1}}
 return null;
}
function nameChord(f){
 const pl=[];f.forEach((v,i)=>{if(v!==null)pl.push(i)});
 if(!pl.length)return '<p class="mut">Tap a fret to place a finger, and tap it again to lift it.<br>Tap above a string to switch it between muted (×) and open (○).</p>';
 const pcs=pl.map(i=>(OPENST[i]+f[i])%12),bass=pcs[0],P=[...new Set(pcs)],notes=pcs.map(p=>N[p]).join('  '),out=[];
 if(P.length<2)return `<p class="mut">Notes: ${notes}</p><p>Only one note so far. Add more to name a chord.</p>`;
 for(let r=0;r<12;r++){if(!P.includes(r))continue;for(const [sf,iv] of IQ){
  const cs=iv.map(x=>(r+x)%12);if(!P.every(p=>cs.includes(p)))continue;
  const miss=cs.filter(c=>!P.includes(c)),al=[(r+7)%12].concat(iv.length>=5?[(r+2)%12]:[]);
  if(!miss.every(c=>al.includes(c))||(miss.length&&iv.length<4))continue;
  const nm=N[r]+sf+(bass!==r?'/'+N[bass]:'')+(miss.length?' (no '+miss.map(c=>c===(r+7)%12?'5th':'9th').join(', ')+')':'');
  out.push({nm:nm,sc:(miss.length?70:100)+(r===bass?15:0)-iv.length});
 }}
 const Q=P.filter(p=>p!==bass);
 for(let r=0;r<12;r++)for(const [sf,iv] of IQ){if(iv.length>4||iv.length<3)continue;const cs=iv.map(x=>(r+x)%12);if(cs.includes(bass))continue;if(Q.length===cs.length&&Q.every(p=>cs.includes(p)))out.push({nm:N[r]+sf+'/'+N[bass],sc:iv.length===3?60:50})}
 out.sort((a,b)=>b.sc-a.sc);
 if(!out.length)return `<p class="mut">Notes (low to high): ${notes}</p><p>No standard chord name found for this shape.</p>`;
 const alt=out.slice(1,4).map(x=>x.nm).join(', ');
 return `<h2>${out[0].nm}</h2><p class="mut">Notes (low to high): ${notes}</p>${alt?`<p class="mut">Could also be: ${alt}</p>`:''}`;
}
function idSvg(){
 const st=I.start;let s='<svg viewBox="-15 0 150 140" style="width:100%;max-width:300px;display:block;margin:0 auto" role="img" aria-label="Chord shape input">';
 for(let i=0;i<6;i++){const x=20+i*16;s+=`<line class="s" x1="${x}" y1="30" x2="${x}" y2="130"/>`}
 for(let r=0;r<=5;r++)s+=`<line class="${r==0&&st==1?'nut':'th'}" x1="20" y1="${30+r*20}" x2="100" y2="${30+r*20}"/>`;
 if(st>1)s+=`<text x="114" y="44">${st}fr</text>`;
 I.f.forEach((v,i)=>{const x=20+i*16;
  if(v===null)s+=`<text x="${x}" y="22" text-anchor="middle">×</text>`;
  else if(v===0)s+=`<circle class="op" cx="${x}" cy="19" r="4"/>`;
  else if(v>=st&&v<=st+4)s+=`<circle class="fd" cx="${x}" cy="${30+(v-st+.5)*20}" r="6"/>`});
 for(let i=0;i<6;i++){const x=20+i*16;s+=`<rect data-a="itop" data-v="${i}" x="${x-8}" y="4" width="16" height="24" fill="#fff" fill-opacity="0" style="cursor:pointer"/>`;
  for(let r=0;r<5;r++)s+=`<rect data-a="icell" data-v="${i},${st+r}" x="${x-8}" y="${30+r*20}" width="16" height="20" fill="#fff" fill-opacity="0" style="cursor:pointer"/>`}
 return s+'</svg>';
}
function identify(){
 return `<div class="idres">${I.f.some(x=>x!==null)?nameChord(I.f):'<p class="mut">Place some notes to see the chord name.</p>'}</div>
 <div class="card" style="max-width:340px;margin:0 auto">${idSvg()}</div>
 <p class="mut" style="text-align:center">${I.start===1?'Showing frets 1 to 5':'Showing from fret '+I.start}. Shape: ${I.f.map(x=>x===null?'x':x).join(' ')}</p>
 <div class="acts"><button class="btn" data-a="ishift" data-v="-1">← Lower</button><button class="btn" data-a="ishift" data-v="1">Higher →</button></div>
 <div class="acts"><button class="btn on" data-a="iplay">${PLAY}Play</button><button class="btn svb${SV.pend&&!SV.pend.all&&SV.pend.f.join()===I.f.join()?' on':''}" data-a="isave" aria-label="Save this shape to a group" title="Save shape">${SAVEI} Save</button><button class="btn" data-a="iclear">Clear</button></div>
 ${I.f.some(x=>x!==null)?'':nameChord(I.f)}`;
}
const GDEF=[{id:'ex1',name:'Pop progression (C Am F G)',chords:[{n:'C',f:[null,3,2,0,1,0]},{n:'Am',f:[null,0,2,2,1,0]},{n:'F',f:[1,3,3,2,1,1]},{n:'G',f:[3,2,0,0,0,3]}]},{id:'ex2',name:'Folk in G',chords:[{n:'G',f:[3,2,0,0,0,3]},{n:'C',f:[null,3,2,0,1,0]},{n:'D',f:[null,null,0,2,3,2]},{n:'Em',f:[0,2,2,0,0,0]}]},{id:'ex3',name:'12-bar blues in A',chords:[{n:'A7',f:[null,0,2,0,2,0]},{n:'D7',f:[null,null,0,2,1,2]},{n:'E7',f:[0,2,0,1,0,0]}]}];
let SV={groups:[],pend:null,mk:false,edit:null,del:null,note:''},PT=[];
{let raw=null;try{raw=localStorage.getItem('gt-groups')}catch(e){}let x=null;try{x=raw?JSON.parse(raw):null}catch(e){}SV.groups=Array.isArray(x)?x:JSON.parse(JSON.stringify(GDEF))}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const gsv=()=>{try{localStorage.setItem('gt-groups',JSON.stringify(SV.groups))}catch(e){}};
const toastOff=()=>setTimeout(()=>{SV.note='';const t=document.querySelector('.toast');if(t)t.remove()},2200);
function shape(f){const fr=f.filter(v=>v!==null&&v>0),m=fr.length?Math.min(...fr):1,mx=fr.length?Math.max(...fr):1,open=f.some(v=>v===0),st=(m<=2&&mx<=5)?1:m,bi=[];f.forEach((v,i)=>{if(v===m&&v>0)bi.push(i)});return {start:st,bar:!open&&bi.length>1?[bi[0],bi[bi.length-1],m-st]:null}}
function picker(){
 if(SV.pend){const p=SV.pend;return `<div class="card pk"><p><b>Save ${esc(p.n)} to:</b></p><div class="acts">${SV.groups.map(g=>`<button class="btn" data-a="pick" data-v="${g.id}">${esc(g.name)}</button>`).join('')}<button class="btn" data-a="pmk">+ New group</button><button class="btn" data-a="pcancel">Cancel</button></div>${SV.mk?`<div class="grid"><input id="gname" placeholder="Group name, e.g. Chorus" value="${esc(p.gn||'')}"><button class="btn on svb" data-a="gmk" aria-label="Create group and save" title="Create group and save">${SAVEI}</button></div>`:''}</div>`}
 return SV.note?`<div class="card pk toast">${esc(SV.note)}</div>`:'';
}
SV.open=SV.open||{};
function chordCards(g){return g.chords.map((c,i)=>{const w=shape(c.f),k='s|'+g.id+'|'+i+'|'+c.n;return `<div class="cw${zc(k)}"><div class="ctl t3"><b>${esc(c.n)}</b><span class="ctb"><button class="sb del" data-a="crem" data-v="${g.id},${i}" aria-label="Remove this chord from the group" title="Remove this chord">Remove</button>${zb(k)}</span></div><button class="card" data-a="chord" data-t="${(c.t||STDM).join(',')}" data-v="${c.f.map(x=>x===null?'x':x).join(',')}">${chordSvg(c.f,w.bar,w.start)}${c.t?`<span class="mut">${esc(tnOf(c.t))} tuning</span>`:''}</button><div class="ntr"><button class="nt${NT[k]?' on':''}" data-a="nt" data-v="${esc(k)}" aria-pressed="${!!NT[k]}" title="Show the notes, low to high">${NT[k]?noteStr(c.f,c.t||STDM):'Notes'}</button></div></div>`}).join('')||'<p class="mut">No chords yet.</p>'}
const isOpen=g=>!!SV.open[g.id]||SV.edit===g.id||SV.adding===g.id;
function saved(){
 let h=SV.edit==='new'?'<div class="grid"><input id="gname" placeholder="Group name, e.g. Verse"><button class="btn on" data-a="gsave">Create</button><button class="btn" data-a="gcancel">Cancel</button></div>':`<div class="acts"><button class="btn on" data-a="gnew">+ New group</button>${SV.groups.length?`<button class="btn" data-a="gall">${SV.groups.every(isOpen)?'Collapse all':'Expand all'}</button>`:''}</div>`;
 if(!SV.groups.length)h+='<p class="mut">No groups yet.</p>';
 h+=SV.groups.map(g=>{
  const o=isOpen(g),pv=g.chords.slice(0,4).map(c=>esc(c.n)).join(' \u00b7 ')+(g.chords.length>4?' +'+(g.chords.length-4)+' more':'');
  const head=`<button class="gtog${o?' open':''}" data-a="gtoggle" data-v="${g.id}" aria-expanded="${o}"><span class="gt"><b>${esc(g.name)}</b><span class="mut">${pv||'No chords yet'}</span></span><span class="chev" aria-hidden="true">\u203a</span></button>`;
  if(!o)return `<section class="grp">${head}</section>`;
  return `<section class="grp">${head}<div class="gbody"><div class="grid">${SV.edit===g.id?`<input id="gname" value="${esc(g.name)}"><button class="btn on svb" data-a="gsave" aria-label="Save name" title="Save name">${SAVEI}</button><button class="btn" data-a="gcancel">Cancel</button>`:`<button class="btn sm on" data-a="gplay" data-v="${g.id}">${PLAY}Play in order</button><button class="btn sm" data-a="gren" data-v="${g.id}">Rename</button><button class="btn sm" data-a="gaddopen" data-v="${g.id}">${SV.adding===g.id?'Done adding':'+ Add chords'}</button><button class="btn sm${SV.tr===g.id?' on':''}" data-a="gtr" data-v="${g.id}">Transpose</button>`}</div>
  ${trPanel(g)}
  <div class="cards">${chordCards(g)}</div>
  ${SV.adding===g.id?bld(g):''}<div class="acts" style="justify-content:flex-end"><button class="btn sm del${SV.del===g.id?' warn':''}" style="flex:0 0 auto" data-a="gdel" data-v="${g.id}">${SV.del===g.id?'Tap again to delete group':'Delete group'}</button></div></div></section>`}).join('');
 return h;
}
let M={bpm:100,num:4,den:4,run:false,beat:0,next:0,timer:null,grp:true};
let CM=[];try{const x=JSON.parse(localStorage.getItem('gt-metros')||'null');if(Array.isArray(x))CM=x.filter(c=>c&&c.name&&c.bpm>=20&&c.bpm<=300)}catch(e){}
const cmv=()=>{try{localStorage.setItem('gt-metros',JSON.stringify(CM))}catch(e){}};
const mlast=()=>{try{localStorage.setItem('gt-mlast',JSON.stringify([M.bpm,M.num,M.den,M.grp]))}catch(e){}};
try{const x=JSON.parse(localStorage.getItem('gt-mlast')||'null');if(Array.isArray(x)&&x.length===4&&x[0]>=20&&x[0]<=300&&x[1]>=1&&x[1]<=32&&[1,2,4,8,16,32].includes(x[2])){M.bpm=x[0];M.num=x[1];M.den=x[2];M.grp=!!x[3]}}catch(e){}
M.ci=0;M.tr={on:false,bars:4,step:5,max:160};M.taps=[];M.bars=0;M.cin=0;
try{const x=JSON.parse(localStorage.getItem('gt-mx')||'null');if(x){M.ci=[0,1,2].includes(x.ci)?x.ci:0;const t=x.tr||{};M.tr={on:!!t.on,bars:Math.max(1,Math.min(32,(t.bars|0)||4)),step:Math.max(1,Math.min(50,(t.step|0)||5)),max:Math.max(20,Math.min(300,(t.max|0)||160))}}}catch(e){}
const mxv=()=>{try{localStorage.setItem('gt-mx',JSON.stringify({ci:M.ci,tr:M.tr}))}catch(e){}};
const mCur=()=>CM.find(c=>c.bpm===M.bpm&&c.num===M.num&&c.den===M.den&&(!(M.den>=8&&M.num>=6&&M.num%3===0)||c.grp===M.grp));
function mPre(){
 const cur=mCur(),sug=M.num+'/'+M.den+' at '+M.bpm;
 const form=M.naming==='new'?`<div class="grid"><input id="mname" maxlength="28" value="${esc(sug)}" autocomplete="off"><button class="btn on svb" data-a="msavego" aria-label="Save" title="Save">${SAVEI}</button><button class="btn" data-a="mcancel">Cancel</button></div>`:(M.naming==='ren'&&cur?`<div class="grid"><input id="mname" maxlength="28" value="${esc(cur.name)}" autocomplete="off"><button class="btn on svb" data-a="mrngo" data-v="${cur.id}" aria-label="Save name" title="Save name">${SAVEI}</button><button class="btn" data-a="mcancel">Cancel</button></div>`:'');
 return (CM.length?`<p class="mut" style="margin:12px 0 2px;text-align:center">Saved settings</p><div class="grid jx">${CM.map(c=>`<button class="chip2 ${cur&&cur.id===c.id?'on':''}" data-a="msel" data-v="${c.id}">${esc(c.name)}</button>`).join('')}</div>`:'')+`<div class="acts">${cur?`<button class="btn" data-a="mrn">Rename</button><button class="btn del${M.del===cur.id?' warn':''}" data-a="mdel" data-v="${cur.id}">${M.del===cur.id?'Tap again to remove':'Remove saved'}</button>`:'<button class="btn svb'+(M.naming==='new'?' on':'')+'" data-a="msave" aria-label="Save these settings" title="Save these settings">'+SAVEI+' Save</button>'}</div>`+form;
}
const mRef=()=>{if(M.naming)return;const mp=document.getElementById('mpre');if(mp)mp.innerHTML=mPre()};
function mCmp(){return M.den>=8&&M.num>=6&&M.num%3===0}
function mDots(){const g=mCmp()&&M.grp;return Array.from({length:M.num},(_,i)=>`<i class="${g?(i%3?'s':'g'):''}"></i>`).join('')}
function mGrpHtml(){return mCmp()?`<div class="acts"><button class="btn ${M.grp?'on':''}" data-a="mgrp">Feel in groups of 3</button></div><p class="mut" style="text-align:center">${M.grp?'Groups of three: the BPM counts the group beats (the dotted beat), with soft clicks in between.':'Every click is one beat at the BPM shown.'}</p>`:''}
function mClick(t,acc){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=[700,1000,1500][acc];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime([.18,.45,.75][acc],t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.07)}
function mFlash(b){if(!M.run)return;document.querySelectorAll('#mdots i').forEach((e,i)=>e.classList.toggle('lit',i===b))}
function mTick(){const g=mCmp()&&M.grp;while(M.next<ac.currentTime+.12){const b=M.beat,t=M.next,cin=M.cin>0,dl=Math.max(0,(t-ac.currentTime)*1000);mClick(t,b===0?2:g?(b%3?0:1):1);setTimeout(()=>mFlash(b),dl);
 if(b===0){const txt=cin?'Count-in':(M.tr.on?'Speed trainer: '+M.bpm+' BPM':'');setTimeout(()=>{if(!M.run)return;const e=document.getElementById('mx');if(e)e.textContent=txt},dl)}
 M.next+=60/M.bpm/(g?3:1);M.beat=(M.beat+1)%M.num;
 if(M.beat===0){if(M.cin>0)M.cin--;else{M.bars++;if(M.tr.on&&M.bars%M.tr.bars===0&&M.bpm<M.tr.max){M.bpm=Math.min(M.tr.max,M.bpm+M.tr.step);setTimeout(()=>{const mi=document.getElementById('mbpm');if(mi)mi.value=M.bpm;mlast();mRef()},dl+10)}}}}}
function mStart(){ctx();M.run=true;M.beat=0;M.bars=0;M.cin=M.ci;M.next=ac.currentTime+.08;mTick();M.timer=setInterval(mTick,25)}
function mStop(){M.run=false;clearInterval(M.timer);const mx=document.getElementById('mx');if(mx)mx.textContent='';document.querySelectorAll('#mdots i').forEach(e=>e.classList.remove('lit'))}
function metronome(){
 return `<div class="grid" style="justify-content:center;align-items:center;gap:28px;margin-top:12px"><div class="bpm" style="text-align:center"><input id="mbpm" type="number" inputmode="numeric" min="20" max="300" value="${M.bpm}" aria-label="Beats per minute"><div class="mut">BPM</div></div><div class="ts"><input id="mnum" type="number" inputmode="numeric" min="1" max="32" value="${M.num}" aria-label="Beats per bar"><hr><input id="mden" type="number" inputmode="numeric" min="1" max="32" value="${M.den}" aria-label="Note value of one beat"></div></div>
 <div class="acts">${[-5,-1,1,5].map(d=>`<button class="btn" data-a="mb" data-v="${d}">${d>0?'+'+d:'\u2212'+(-d)}</button>`).join('')}</div>
 <div class="dots" id="mdots">${mDots()}</div>
 <div id="mgrp">${mGrpHtml()}</div>
 <div class="acts"><button class="btn on" data-a="mgo" style="font-size:1.1rem">${M.run?STOPI+'Stop':PLAY+'Start'}</button><button class="btn" data-a="mtap">Tap tempo</button></div>
 <p class="mut" id="mx" style="text-align:center;min-height:1.4em"></p>
 <p class="mut" style="margin:6px 0 2px;text-align:center">Count-in</p><div class="grid jx">${[[0,'Off'],[1,'1 bar'],[2,'2 bars']].map(x=>`<button class="chip2 ${M.ci===x[0]?'on':''}" data-a="mci" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="grid jx"><button class="chip2 ${M.tr.on?'on':''}" data-a="mtr" aria-pressed="${M.tr.on}">Speed trainer</button></div>
 ${M.tr.on?`<div class="grid" style="justify-content:center;gap:18px"><div class="mi2"><input id="mts" type="number" inputmode="numeric" min="1" max="50" value="${M.tr.step}" aria-label="BPM to add"><div class="mut">BPM to add</div></div><div class="mi2"><input id="mtb" type="number" inputmode="numeric" min="1" max="32" value="${M.tr.bars}" aria-label="Every how many bars"><div class="mut">Every (bars)</div></div><div class="mi2"><input id="mtm" type="number" inputmode="numeric" min="20" max="300" value="${M.tr.max}" aria-label="Stop speeding up at"><div class="mut">Up to (BPM)</div></div></div>`:''}
 <div id="mpre">${mPre()}</div>
 <p class="mut" id="mmsg" style="text-align:center"></p>
 <details class="how"><summary>How it works</summary>
 <p class="mut">In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going if you switch tabs, so come back here to stop it.</p>
 <p class="mut">Tap tempo works out the BPM from your taps. The count-in plays before the first bar. The speed trainer raises the tempo a little every few bars, so you can build up speed slowly.</p>
 </details>`;
}
Object.assign(QM,{min9:'m9',minor9:'m9',major9:'maj9',min6:'m6',minor6:'m6',major6:'6',maj6:'6',dominant7:'7',dominant9:'9',dom9:'9',minmaj7:'mMaj7',minormajor7:'mMaj7'});
const ql=q=>{const a=QN.find(x=>x[0]===q);return a?a[1]:(MORE.find(x=>x[0]===q)||[0,q])[1]};
function lev(a,b){const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function nearest(w,keys){if(w.length<4)return null;let best=null,bd=99;for(const k of keys){if(k.length<3)continue;const x=lev(w,k);if(x<bd){bd=x;best=k}}return best&&bd<=(w.length>=9?3:w.length>=6?2:1)?best:null}
function rangePath(a,b){
 const pm=p=>MB[p[0]]+p[1],A=pm(a)<=pm(b)?a:b,B=A===a?b:a,lo=pm(A),hi=pm(B),pcs=SC[S.t].map(x=>(S.r+x)%12),pitches=[];
 for(let m=lo;m<=hi;m++)if(pcs.includes(m%12))pitches.push(m);
 if(!pitches.length)return null;
 const fmin=Math.min(A[1],B[1]),fmax=Math.max(A[1],B[1]);
 for(let w=fmax-fmin;w<=12;w++)for(let L=Math.max(0,fmax-w);L<=fmin;L++){
  const H=L+w,res=[];let ok=true,prev=A[0];
  for(const m of pitches){
   let c=[];for(let s=0;s<6;s++){const f=m-MB[s];if(f<0||f>H||f>12||(f===0&&L>0)||(f>0&&f<L))continue;c.push([s,f])}
   if(m===lo)c=[A];if(m===hi)c=[B];
   if(!c.length){ok=false;break}
   c.sort((x,y)=>(x[0]===prev?0:1)-(y[0]===prev?0:1)||x[1]-y[1]);
   res.push(c[0]);prev=c[0][0];
  }
  if(ok)return res;
 }
 return null;
}
function about(){
 return `<p><b>FretMo</b> is a pocket reference for guitarists: chord charts, scales, a tuner, a metronome and a tab writer, made to be quick to use.</p>
 <h2>Tips</h2>
 <ul class="tips">
 <li><b>Hear a chord:</b> tap any chord diagram to hear it strummed. Double tap to hear it one string at a time, which is handy for finding a buzzing string.</li>
 <li><b>Quick search:</b> on Home, type what you want, such as C chord, D Ionian, E over C, tuner or metronome 6/8, and the app takes you straight there.</li>${SR?'<li><b>Voice:</b> tap the microphone beside a search box and say what you want, such as \u201cB flat major\u201d or \u201cE over C\u201d. Tap it again, or press Escape, to cancel.</li>':''}
 <li><b>Name a shape:</b> on the Identify screen, tap a chord shape onto the diagram and the app names it. The floppy icon beside Play adds it to your groups.</li>
 <li><b>Save chords:</b> use the floppy icon above any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.</li>
 <li><b>Keys:</b> under Chords, Keys shows the chords that belong to any key. Add 7ths, play them in order or save them all to a group. Transpose a saved group to make a copy in another key.</li>
 <li><b>Chords and scales:</b> tap Scales under a chord to see the scales that fit it, and Keys to see the keys it belongs to. On a scale, tap any chord that fits to see it, and tap it again to close it.</li>
 <li><b>Scales:</b> tap a dot to hear that note. Box select zooms into an area of the neck, and Choose range shows the most compact way to play between two notes. Tap Play scale again to stop it.</li>
 <li><b>Drone:</b> on a scale, Play a drone holds the root note, or the root and fifth, so you can play the scale against it.</li>
 <li><b>Tuner:</b> tap a note to hear it. Double-tap to hold it, which repeats the note until you tap it again, so you can keep tuning without touching the screen.</li>
 <li><b>Other tunings:</b> choose one on the Tune screen, or set your own and save it, and the chords, scales and Identify screens follow it.</li>
 <li><b>Metronome:</b> type any tempo and time signature. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three. Save settings you use often with the floppy icon. It keeps going while you look at other screens.</li>
 <li><b>Practice tools:</b> the metronome has tap tempo, a count-in and a speed trainer that raises the tempo every few bars.</li>
 <li><b>Tab writer:</b> tap a cell on the six strings and type a fret number. Stack numbers in one column for a chord, and use the symbol keys for hammer-ons, bends, slides and vibrato. Play it back, save it, and export it as a PDF or text.</li>
 <li><b>Getting around:</b> tap the title at the top to go back to Home. The Back button on your phone moves up one screen.</li>
 </ul>
 <h2>Your data</h2>
 <p>Saved groups, saved tabs, your tuning and your appearance choice are kept in this browser on this device. The app has no accounts and doesn’t send what you save anywhere. It loads its fonts from Google Fonts. If you use the microphone button, your browser\u2019s speech recognition service handles the audio, which in some browsers means it is sent to the browser maker\u2019s servers.</p>
 <p><b>Install it.</b> On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and tap Install app (or the menu, then Add to Home screen). After the first visit it works offline.</p>
 <p class="mut">FretMo · The Pocket Guitar Toolkit · Prototype version · © 2026 Ryan Sutcliffe. All rights reserved.</p>`;
}
let qmsg='',qlast='';
const KW={tuner:'tune',tune:'tune',tuning:'tune',tunings:'tune',metronome:'metronome',bpm:'metronome',tempo:'metronome',click:'metronome',identify:'identify',saved:'saved',groups:'saved',about:'about',help:'about',tips:'about',chords:'chords',chord:'chords',scales:'scales',scale:'scales',modes:'scales'};
function qChord(p,raw){setTab('chords');goTop=true;C.r=p.r;C.only=null;msg=p.fx?'Interpreting "'+raw.trim()+'" as '+N[p.r]+' '+ql(p.q)+'.':'';
 if(p.b!==null){C.v='slash';C.b=p.b;if(SQ.some(x=>x[0]===p.q))C.q=p.q;else{C.q='maj';msg='Slash chords cover major, minor, 7, minor 7 and major 7 chords.'}}
 else{C.b=null;C.v=MORE.some(x=>x[0]===p.q)?'more':'main';C.only=p.q}}
function qScale(p,raw){setTab('scales');goTop=true;S.r=p.r;S.t=p.t;S.g=Object.keys(GR).find(g=>GR[g].includes(p.t))||'Main';S.box=null;S.c1=null;S.bm=false;S.rm=false;S.path=null;smsg=p.fx?'Interpreting "'+raw.trim()+'" as '+N[p.r]+' '+p.t+'.':''}
function quick(raw){
 let t=raw.toLowerCase().replace(/[\u201c\u201d"]/g,'').replace(/\b(please|show me|show|open|go to|take me to|the)\b/g,' ').replace(/\s+/g,' ').trim();
 if(!t)return false;
 const go=k=>{setTab(k);goTop=true;SV.note='';SV.pend=null;SV.mk=false;SV.edit=null;SV.del=null;if(k==='chords'){C.r=null;C.only=null;msg=''}if(k==='scales'){S.r=null;S.box=null;S.c1=null;S.bm=false;S.rm=false;S.path=null;smsg=''}return true};
 if(KW[t])return go(KW[t]);
 const ts=t.match(/\b(\d{1,2})\s*\/\s*(1|2|4|8|16|32)\b/),t2=ts?t.replace(ts[0],' ').trim():t,bp=t2.match(/\b(\d{2,3})\b/);
 if(/\b(metronome|bpm|tempo|click)\b/.test(t)||(ts&&!/[a-z]/.test(t2))){
  if(ts){M.num=Math.max(1,Math.min(32,+ts[1]));M.den=+ts[2];M.beat=0}
  if(bp)M.bpm=Math.max(20,Math.min(300,+bp[1]));
  mlast();
  return go('metronome')}
 const ws=/\b(scales?|modes?)\b/.test(t),wc=/\bchords?\b/.test(t),u=t.replace(/\b(scales?|modes?|chords?)\b/g,' ').replace(/\s+/g,' ').trim();
 if(u){const pc=parse2(u),ps=parseScale(u);let k=null;
  if(ws)k=ps?'s':pc?'c':null;else if(wc)k=pc?'c':ps?'s':null;
  else if(pc&&!pc.fx)k='c';else if(ps&&!ps.fx)k='s';else k=pc?'c':ps?'s':null;
  if(k==='c'){qChord(pc,raw);return true}if(k==='s'){qScale(ps,raw);return true}}
 const wd=t.split(' ').find(w=>KW[w]);if(wd)return go(KW[wd]);
 const nn=nearest(t,Object.keys(KW));return nn?go(KW[nn]):false;
}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,micErr='',mcx=false;
const MICGO={qs:'qgo',q:'go',sq:'sgo',bq:'bgo'};
function spoken(s){
 const LET={see:'c',sea:'c',cee:'c',bee:'b',dee:'d',gee:'g',eff:'f',ay:'a',eh:'a'},NUM={one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',eleven:'11',thirteen:'13',seventh:'7',ninth:'9'};
 const w=s.toLowerCase().replace(/[.,!?]/g,'').replace(/-/g,' ').trim().split(/\s+/);
 return w.map((x,i)=>{const p=w[i-1];if((i===0||p==='over'||p==='slash'||p==='/')&&LET[x])return LET[x];if(x==='slash')return '/';return NUM[x]||x}).join(' ');
}
function micCancel(){if(rec){mcx=true;try{rec.abort?rec.abort():rec.stop()}catch(e){}}}
function micUi(){document.querySelectorAll('.mic').forEach(b=>{b.classList.toggle('on',!!rec);b.setAttribute('aria-label',rec?'Listening, tap to cancel':'Search by voice');b.title=rec?'Tap to cancel':'Search by voice'})}
function flash(m){const o=document.querySelector('.mflash');if(o)o.remove();const d=document.createElement('div');d.className='card pk toast mflash';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}
function micBtn(id){return SR?`<button class="btn mic ${rec?'on':''}" data-a="mic" data-v="${id}" aria-label="${rec?'Listening, tap to cancel':'Search by voice'}" title="${rec?'Tap to cancel':'Search by voice'}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>`:''}
function mic(id){
 if(!SR)return;
 if(rec){micCancel();return}
 let heard='';micErr='';mcx=false;const before=(document.getElementById(id)||{}).value||'';
 try{
  const r=new SR();rec=r;r.lang=(navigator.language||'en-US');r.interimResults=true;r.continuous=false;
  r.onresult=e=>{let tx='';for(let i=0;i<e.results.length;i++)tx+=e.results[i][0].transcript+' ';heard=spoken(tx);const el=document.getElementById(id);if(el)el.value=heard};
  r.onerror=e=>{micErr=(e.error==='not-allowed'||e.error==='service-not-allowed')?'The microphone is blocked here. Allow it in your browser settings, or type instead.':e.error==='no-speech'?'Didn\u2019t catch that. Tap the mic and try again.':e.error==='network'?'Voice search needs an internet connection.':e.error==='aborted'?'':'Voice search isn\u2019t available right now.'};
  r.onend=()=>{rec=null;micUi();if(mcx){mcx=false;const el=document.getElementById(id);if(el)el.value=before;return}if(micErr){flash(micErr);return}const go=document.querySelector('[data-a="'+MICGO[id]+'"]');if(heard.trim()&&go)go.click()};
  r.start();micUi();
 }catch(e){rec=null;micUi();flash('Voice search isn\u2019t available here.')}
}
let B={r:null,q:'maj',b:null},bmsg='',scrollB=false;
function bCards(){
 const r=B.r;if(r===null)return '<p class="mut">Pick a key, or type a chord above.</p>';
 let vs,nm;
 if(B.b!==null){const sq=SQ.find(x=>x[0]===B.q)||SQ[0];vs=gen(r,sq[2],sq[3],B.b);nm=N[r]+SUF[sq[0]]+'/'+N[B.b]}
 else if(GQ[B.q]){vs=two(voicings(r,B.q));nm=N[r]+SUF[B.q]}
 else{const m=MORE.find(x=>x[0]===B.q);vs=m?gen(r,m[2],m[3],r):[];nm=N[r]+(m?m[1]:'')}
 return `<div class="cards">${cell(vs,nm,'b|'+r+'|'+B.q+'|'+B.b,'a')}</div>`;
}
function bld(g){
 return `<div class="card bld" id="bld"><p><b>Add chords to ${esc(g.name)}</b></p>
 <div class="grid"><input id="bq" placeholder="Type a chord, e.g. Bb major or E/C" aria-label="Chord to add" autocomplete="off"><button class="btn on" data-a="bgo">Find</button>${micBtn('bq')}</div>${bmsg?`<p class="mut">${esc(bmsg)}</p>`:''}
 <div class="eq6">${N.map((x,i)=>`<button class="chip2 ${B.r===i?'on':''}" data-a="broot" data-v="${i}">${x}</button>`).join('')}</div>
 ${B.r!==null&&B.b===null?`<div class="eq4">${QN.map(([k,t])=>`<button class="chip2 ${B.q===k?'on':''}" data-a="bqual" data-v="${k}">${t}</button>`).join('')}</div>`:''}
 ${bCards()}
 <div class="grid"><button class="btn sm" data-a="gaddopen" data-v="${g.id}">Done</button></div></div>`;
}
function pn(s){const m=s.trim().toLowerCase().match(/^([a-g])\s*(#|sharp|b|flat)?$/);if(!m)return null;let r=({c:0,d:2,e:4,f:5,g:7,a:9,b:11})[m[1]];if(m[2]==='#'||m[2]==='sharp')r++;else if(m[2])r--;return (r+12)%12}
function parse2(str){
 let s=str.trim(),bass=null;
 const sl=s.match(/^(.*?)(?:\/|\s+over\s+)\s*([a-g]\s*(?:#|b|sharp|flat)?)$/i);
 if(sl){const bp=pn(sl[2]);if(bp!==null){bass=bp;s=sl[1]}}
 const m=s.toLowerCase().trim().match(/^([a-g])\s*(#|sharp|b|flat)?\s*(.*)$/);if(!m)return null;
 const r=pn(m[1]+(m[2]||'')),q=QM[m[3].replace(/\s+/g,'')];
 if(q!==undefined)return {r:r,q:q,b:bass};
 const nn=nearest(m[3].replace(/\s+/g,''),Object.keys(QM));return nn?{r:r,q:QM[nn],b:bass,fx:nn}:null;
}
let VI={};
const SWAP='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4L3 8l4 4M3 8h15M17 20l4-4-4-4M21 16H6"/></svg>';
const SAVEI='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>';
function cell(vs,nm,key,mode,num){
 const k=mode+'|'+key,ttl='<b>'+esc(nm)+(num?'<span class="num">'+num+'</span>':'')+'</b>';
 if(!vs.length)return `<div class="cw"><div class="ctl">${ttl}</div><p class="mut">No simple shape found.</p></div>`;
 const pk=key.split('|'),kd=pk[0]==='o'?'o':'m',comp=mode==='c'&&/^[mo]$/.test(pk[0])&&!C.only;
 const more=(comp||mode==='f')?`<button class="sb" data-a="cfit" data-v="${pk[1]},${pk[2]},${kd}" title="Full details">More</button>`:'';
 const i=Math.min(VI[k]||0,vs.length-1),v=vs[i],fs=v.f.map(x=>x===null?'x':x).join(',');
 const sb=vs.length>1?`<button class="sb" data-a="vs" data-v="${esc(k)}|${vs.length}" aria-label="Show the other shape (shape ${i+1} of ${vs.length})" title="Other shape">${i+1}/${vs.length}${SWAP}</button>`:'';
 const act=mode==='a'?`<button class="btn sm" data-a="gadd" data-v="${fs}" data-n="${esc(nm)}">+ Add</button>`:`<button class="ib${SV.pend&&!SV.pend.all&&SV.pend.n===nm&&SV.pend.f.map(x=>x===null?'x':x).join(',')===fs?' on':''}" data-a="save" data-v="${fs}" data-n="${esc(nm)}" aria-label="Save this chord to a group" title="Save to a group">${SAVEI}</button>`;
 const nt=(mode==='f'||comp)?'':`<button class="nt${NT[k]?' on':''}" data-a="nt" data-v="${esc(k)}" aria-pressed="${!!NT[k]}" title="Show the notes, low to high">${NT[k]?noteStr(v.f):'Notes'}</button>`;
 return `<div class="cw${zc(k)}"><div class="ctl${comp?'':' t3'}">${ttl}<span class="ctb">${comp?'':sb+act}${more}${mode==='f'?'':zb(k)}</span></div><button class="card" data-a="chord" data-v="${fs}">${chordSvg(v.f,v.bar,v.start)}<span class="mut">${v.l}</span></button>${nt?`<div class="ntr">${nt}</div>`:''}</div>`;
}
const kpv=()=>!!(C.only&&C.kp&&C.kpk===C.r+'|'+C.only+'|'+C.v);
let SS=[],NT={};
try{const x=JSON.parse(localStorage.getItem('gt-scales')||'null');if(Array.isArray(x))SS=x}catch(e){}
const ssv=()=>{try{localStorage.setItem('gt-scales',JSON.stringify(SS))}catch(e){}};
const noteStr=(f,tm)=>f.map((x,i)=>x===null?null:N[((tm||MB)[i]+x)%12]).filter(Boolean).join(' ');
function savedscales(){
 if(!SS.length)return '<p class="mut">No saved scales yet. Open any scale and tap the floppy icon beside its name to save it here, together with the tuning you are using.</p>';
 return SS.map(s=>`<div class="srow"><button class="gtog" data-a="sopen" data-v="${s.id}"><span class="gt"><b>${esc(N[s.r]+' '+s.t)}</b><span class="mut">${esc(tnOf(s.tu||STDM))} tuning</span></span><span class="chev" aria-hidden="true">\u203a</span></button><button class="btn sm del" data-a="srem" data-v="${s.id}">Remove</button></div>`).join('');
}
const OV={'Dbm7':{0:'x,x,2,4,2,4',1:'x,4,6,4,5,4'},'Ddim':{0:'x,x,0,1,3,1',1:'x,5,6,7,6,x'},'D7sus4':{0:'x,0,0,2,1,3',1:'x,5,7,5,8,5'},'Eb':{0:'x,x,5,3,4,3',1:'x,6,8,8,8,6'},'Ebm':{0:'x,x,4,3,4,2',1:'x,6,8,8,7,6'},'Eb7':{0:'x,x,1,3,2,3',1:'x,6,8,6,8,6'},'Ebm7':{0:'x,x,1,3,2,2',1:'x,6,8,6,7,6'},'Ebmaj7':{0:'x,x,1,3,3,3',1:'x,6,8,7,8,6'},'Ebdim':{0:'x,x,1,2,4,2',1:'x,6,7,8,7,x'},'Ebsus4':{0:'x,x,1,3,4,4',1:'x,6,8,8,9,6'},'F#9':{0:'x,1,2,1,2,2',1:'2,1,2,1,2,2'},'Ab7':{0:'x,x,1,1,1,2',1:'4,6,4,5,4,4'},'Abm7':{0:'x,x,4,4,4,4',1:'4,6,4,4,4,4'},'Abmaj7':{0:'x,x,1,1,1,3',1:'4,6,5,5,4,4'},'Abdim':{0:'x,x,0,4,0,4',1:'4,5,6,4,x,x'},'Abaug':{0:'x,x,2,1,1,0',1:'x,x,6,5,5,0'},'Bb7':{0:'x,x,3,3,3,4',1:'x,1,3,1,3,1'},'Bbaug':{0:'x,x,0,3,3,2',1:'x,1,0,3,3,2'},'Dadd9':{0:'0,0,0,2,3,2',1:'10,7,7,7,7,10'},'Fm6':{0:'x,x,0,1,1,1',1:'1,3,3,1,3,1'},'FmMaj7':{0:'x,3,3,1,1,0',1:'1,3,2,1,1,1'},'F#m6':{0:'x,x,1,2,2,2',1:'2,0,1,2,2,2'},'Gm6':{0:'x,x,2,3,3,3',1:'3,5,5,3,5,3'},'Abm6':{0:'x,x,1,1,0,1',1:'4,6,6,4,6,4'},'Amadd9':{0:'0,2,2,2,1,0',1:'5,7,7,5,5,7'},'Am6':{0:'x,0,2,2,1,2',1:'5,0,4,5,5,0'},'Bb6':{0:'x,x,3,3,3,3',1:'6,5,0,0,6,6'},'Bm6':{0:'x,x,4,4,3,4',1:'7,9,9,7,9,7'},'B7#9':{0:'x,2,1,2,3,x',1:'7,6,7,7,7,7'},'B7#5':{0:'x,2,1,2,0,3',1:'7,10,7,8,8,7'},'BmMaj7':{0:'x,2,0,3,3,2',1:'7,9,8,7,7,7'},'Dm/A':{0:'x,0,0,2,3,1',1:'5,5,7,7,6,5'},'Csus4':{0:'x,3,3,0,1,x'},'Dbsus2':{0:'x,4,6,6,4,4',1:'9,11,13,x,x,x'},'Dsus4':{0:'x,x,0,2,3,3'},'Ebsus2':{0:'x,6,8,8,6,6',1:'11,11,13,x,x,x'},'Faug':{0:'x,x,3,2,2,1'},'Fsus2':{0:'x,x,3,0,1,1'},'F#aug':{0:'2,1,0,3,x,x'},'Gm':{0:'3,1,0,0,x,x'},'Gmaj7':{0:'3,x,4,4,3,x'},'Ab9':{0:'x,11,10,11,11,11'},'B7':{0:'x,2,1,2,0,2',1:'x,2,4,2,4,2'},'Cmadd9':{0:'x,3,0,0,4,3',1:'x,x,10,8,8,10'},'Aaug':{1:'x,0,7,6,6,5'},'Cadd9':{1:'x,x,10,9,8,10'}};
function mkV(s){const f=s.split(',').map(x=>x==='x'?null:+x),fr=f.filter(x=>x),m=Math.min(...fr),hasO=f.includes(0),st=(hasO||Math.max(...fr)<=4)?1:m;let bar=null;if(!hasO||m>0){const ix=f.map((x,i)=>x===m?i:-1).filter(i=>i>=0);if(ix.length>1&&!f.slice(ix[0],ix[ix.length-1]+1).some(x=>x===0))bar=[ix[0],ix[ix.length-1]]}return{f,bar,start:st,l:hasO?'Open':'Fret '+m}}
function ov(vs,nm){if(TU.m.join()!==STDM.join()||!OV[nm])return vs;const o=OV[nm],r=vs.slice();for(const i in o)r[+i]=mkV(o[i]);return r.filter(Boolean)}
function two(vs){const o=vs.filter(v=>v.l==='Open'),b=vs.filter(v=>v.l!=='Open').sort((x,y)=>x.start-y.start);return o.concat(b).slice(0,2)}
let Z={};
const ZIN='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',ZOUT='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
const zb=k=>`<button class="zb" data-a="zm" data-v="${k}" aria-label="${Z[k]?'Zoom out':'Zoom in on this chord'}" title="${Z[k]?'Zoom out':'Zoom in'}">${Z[k]?ZOUT:ZIN}</button>`,zc=k=>Z[k]?' zoom':'';
function chords(){
 const head=`<div class="grid"><input id="q" placeholder="Try Bb major, F#m7 or E/C" aria-label="Chord name"><button class="btn on" data-a="go">Go</button>${micBtn('q')}</div><p class="mut">${msg||(C.r===null?'Choose a key to see its chords.':'Tap a chord to hear it strummed. Double tap to hear it one string at a time.')}</p>`;
 if(C.r===null)return head+`<div class="grid roots">${N.map((n,i)=>`<button class="btn big" data-a="root" data-v="${i}">${n}</button>`).join('')}</div>`;
 const r=C.r,n=N[r];
 let h=head+`<div class="grid"><button class="btn" data-a="back">← All keys</button></div><div class="seg">${[['main',n+' chords'],['more','More chords'],['slash','Slash chords']].map(([k,t])=>`<button class="sg ${C.v===k?'on':''}" data-a="view" data-v="${k}">${t}</button>`).join('')}</div>`;
 if(C.only)h+=`<div class="grid"><button class="btn" data-a="view" data-v="${C.v}">Show all ${n} ${C.v==='more'?'more chords':'chords'}</button></div>`;
 if(C.v==='main'){
  h+=`<div class="cards">${QN.filter(([k])=>!C.only||k===C.only).map(([k])=>cell(ov(two(voicings(r,k)),n+SUF[k]),n+SUF[k],'m|'+r+'|'+k,'c')).join('')}</div>`;
 }else if(C.v==='more'){
  h+=`<div class="cards">${MORE.filter(m=>!C.only||m[0]===C.only).map(m=>cell(ov(gen(r,m[2],m[3],r),n+m[1]),n+m[1],'o|'+r+'|'+m[0],'c')).join('')}</div>`;
 }else{
  const sq=SQ.find(x=>x[0]===C.q)||SQ[0],b=C.b===null?(r+sq[2][1])%12:C.b;
  h+=`<p class="mut">Chord type</p><div class="eq5">${SQ.map(x=>`<button class="chip2 ${x[0]===sq[0]?'on':''}" data-a="qual" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><p class="mut">Bass note (the lowest note played)</p><div class="eq6">${N.map((x,i)=>`<button class="chip2 ${i===b?'on':''}" data-a="bass" data-v="${i}">${x}</button>`).join('')}</div><div class="cards">${cell(ov(gen(r,sq[2],sq[3],b),n+SUF[sq[0]]+'/'+N[b]),n+SUF[sq[0]]+'/'+N[b],'s|'+r+'|'+sq[0]+'|'+b,'c')}</div>`;
 }
 if(C.only&&C.v!=='slash'&&C.r!==null)h+=fitScalesHtml()+fitKeysHtml();
 return h;
}
const PLAY='<span aria-hidden="true">▶</span> ',STOPI='<span aria-hidden="true">■</span> ';
/* ---------- Key helper, capo, transpose, chord and scale links, drone ---------- */
const CIV={maj:[0,4,7],min:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],'9':[0,4,7,10,2],dim:[0,3,6],dim7:[0,3,6,9],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7],'7sus4':[0,5,7,10]};
let KH={r:0,m:'maj',sev:false},DR=null;
try{const x=JSON.parse(localStorage.getItem('gt-key')||'null');if(x&&x.r>=0&&x.r<12){KH.r=x.r|0;KH.m=x.m==='min'?'min':'maj'}}catch(e){}
const khv=()=>{try{localStorage.setItem('gt-key',JSON.stringify({r:KH.r,m:KH.m}))}catch(e){}};
const KDEG={maj:[[0,'maj','I'],[2,'min','ii'],[4,'min','iii'],[5,'maj','IV'],[7,'maj','V'],[9,'min','vi'],[11,'dim','vii°']],min:[[0,'min','i'],[2,'dim','ii°'],[3,'maj','III'],[5,'min','iv'],[7,'min','v'],[8,'maj','VI'],[10,'maj','VII']]};
const KSEV={maj:['maj7','m7','m7','maj7','7','m7','dim'],min:['m7','dim','maj7','m7','m7','maj7','7']};
function keyList(){
 return KDEG[KH.m].map((x,i)=>{const q=KH.sev?KSEV[KH.m][i]:x[1],sr=(KH.r+x[0])%12,vs=ov(two(voicings(sr,q)),N[sr]+SUF[q]);
  return {num:x[2],q,sr,shape:N[sr]+SUF[q],vs}})}
function keyShapes(){
 return keyList().map(c=>{const i=Math.min(VI['c|k|'+c.sr+'|'+c.q]||0,c.vs.length-1),v=c.vs[i];return v?{n:c.shape,f:v.f,t:STD()?null:TU.m.slice()}:null}).filter(Boolean)}
function keys(){
 const L=keyList(),mn=KH.m==='min';
 return `<p class="mut">Pick a key to see the chords that belong to it. They sound good together, so they are a good starting point for a song.</p>
 <div class="grid roots kr">${N.map((x,i)=>`<button class="btn big ${i===KH.r?'on':''}" data-a="kroot" data-v="${i}">${x}</button>`).join('')}</div>
 <div style="display:flex;gap:8px;align-items:center"><div class="seg" style="flex:1;margin:10px 0"><button class="sg ${!mn?'on':''}" data-a="kmode" data-v="maj">Major</button><button class="sg ${mn?'on':''}" data-a="kmode" data-v="min">Minor</button></div><button class="chip2 ${KH.sev?'on':''}" data-a="ksev" aria-pressed="${KH.sev}">Add 7ths</button></div>
 <div class="acts"><button class="btn on" data-a="kplay">${PLAY}Play in order</button><button class="btn svb${SV.pend&&SV.pend.all?' on':''}" data-a="ksave">${SAVEI} Save all to a group</button></div>
 <div class="cards">${L.map(c=>cell(c.vs,c.shape,'k|'+c.sr+'|'+c.q,'c',c.num)).join('')}</div>`;
}
const NIDX={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
function trChord(c,k){
 const m=/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(c.n),ro=m?NIDX[m[1]]:undefined,bo=m&&m[3]?NIDX[m[3]]:null;
 let nm=null;
 if(ro!==undefined&&bo!==undefined){
  const r=(ro+k+120)%12,b=bo===null?null:(bo+k+120)%12,q=m[2];
  nm=N[r]+q+(b===null?'':'/'+N[b]);
  if((!c.t||c.t.join()===STDM.join())&&STD()){
   let vs=null;const qk=QN.find(x=>SUF[x[0]]===q);
   if(b!==null){const sq=SQ.find(x=>SUF[x[0]]===q);if(sq)vs=ov(gen(r,sq[2],sq[3],b),nm)}
   else if(qk)vs=ov(two(voicings(r,qk[0])),nm);
   else{const mo=MORE.find(x=>x[1]===q);if(mo)vs=ov(gen(r,mo[2],mo[3],r),nm)}
   if(vs&&vs.length&&vs[0])return {n:nm,f:vs[0].f,t:null}}}
 const nf=c.f.map(x=>x===null?null:x+k);
 if(nf.every(x=>x===null||(x>=0&&x<=15)))return {n:nm||c.n+' ('+(k>0?'+':'')+k+')',f:nf,t:c.t||null};
 return {n:nm||c.n,f:c.f.slice(),t:c.t||null};
}
function trPanel(g){
 if(SV.tr!==g.id)return '';
 const k=SV.trv||0;
 return `<div class="card"><div class="acts" style="align-items:center;justify-content:center"><button class="btn" data-a="trstep" data-v="-1" aria-label="Down a semitone">−</button><b>${k>0?'+':k<0?'−':''}${Math.abs(k)} ${Math.abs(k)===1?'semitone':'semitones'}</b><button class="btn" data-a="trstep" data-v="1" aria-label="Up a semitone">+</button></div><div class="acts"><button class="btn on" data-a="trgo" data-v="${g.id}">Make a transposed copy</button></div><p class="mut" style="white-space:normal">Your original group stays as it is. Chords use the easiest shape for their new name.</p></div>`}
function chordIv(){const k=C.only,mo=C.v==='more'?MORE.find(x=>x[0]===k):null;return mo?mo[2]:CIV[k]}
function fitScalesHtml(){
 const r=C.r,iv=chordIv();if(!iv)return '';
 const ch=iv.map(x=>(r+x)%12),fits=(root,t)=>{const s=SC[t].map(x=>(root+x)%12);return ch.every(n=>s.includes(n))};
 const same=['Major','Natural minor','Major pentatonic','Minor pentatonic','Blues','Dorian','Phrygian','Lydian','Mixolydian','Locrian','Harmonic minor','Melodic minor','Phrygian dominant','Lydian dominant','Altered','Whole tone','Diminished'].filter(t=>fits(r,t));
 return `<h2>Scales that fit this chord</h2><p class="mut">Same starting note</p>${same.length?`<div class="grid jx nj">${same.map(t=>`<button class="chip2" data-a="sfit" data-v="${r},${t}">${N[r]} ${t}</button>`).join('')}</div>`:'<p class="mut">None found.</p>'}<p class="mut">Tap one to open it in Scales.</p>`;
}
function fitKeysHtml(){
 const r=C.r,iv=chordIv();if(!iv)return '';
 const ch=iv.map(x=>(r+x)%12),ks=[];
 for(let x=0;x<12;x++)[['Major','maj','major'],['Natural minor','min','minor']].forEach(([t,md,w])=>{const s=SC[t].map(y=>(x+y)%12);if(ch.every(n=>s.includes(n))){const d=KDEG[md].find(y=>y[0]===(r-x+12)%12);if(d)ks.push(`<button class="chip2" data-a="kopen" data-v="${x},${md}">${N[x]} ${w} · ${d[2]}</button>`)}});
 return `<h2>Keys this chord belongs to</h2>${ks.length?`<div class="grid jx nj">${ks.join('')}</div>`:'<p class="mut">None found.</p>'}<p class="mut">Tap one to see its chords in Keys.</p>`;
}
function fitChordsHtml(){
 if(S.t==='All notes')return '';
 const sc=SC[S.t].map(x=>(S.r+x)%12);let panel='';
 const row=qs=>{const o=[];sc.forEach(r=>qs.forEach(q=>{if(CIV[q].every(x=>sc.includes((r+x)%12))){const id=r+','+q,on=S.fc===id;o.push(`<button class="chip2 ${on?'on':''}" data-a="sfc" data-v="${id}" aria-pressed="${on}">${N[r]+SUF[q]}</button>`);if(on)panel=`<div class="cards" style="max-width:230px;margin:10px auto">${cell(ov(two(voicings(r,q)),N[r]+SUF[q]),N[r]+SUF[q],'m|'+r+'|'+q,'f')}</div>`}}));return o.join('')};
 const t=row(['maj','min','dim','aug']),s=row(['maj7','m7','7','dim7']);
 if(!t&&!s)return '';
 return `<h2>Chords that fit this scale</h2>${t?`<p class="mut">Triads</p><div class="grid jx nj">${t}</div>`:''}${s?`<p class="mut">7th chords</p><div class="grid jx nj">${s}</div>`:''}${panel}<p class="mut">Tap a chord to see it here. Tap it again to close.</p>`;
}
function droneStop(){if(!DR)return;const d=DR;DR=null;try{const t=ac.currentTime;d.g.gain.cancelScheduledValues(t);d.g.gain.setValueAtTime(d.g.gain.value,t);d.g.gain.linearRampToValueAtTime(0,t+.25);d.o.forEach(o=>o.stop(t+.3))}catch(e){}}
function droneStart(){
 droneStop();if(S.r===null)return;
 try{ctx();const m=36+S.r,t=ac.currentTime,g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14,t+.6);lp.connect(g);g.connect(ac.destination);
  const parts=[[m,.5,-5],[m,.5,5],[m+12,.22,0]].concat(S.dt?[[m+7,.3,0],[m+19,.12,0]]:[]);
  const o=parts.map(p=>{const s=ac.createOscillator(),pg=ac.createGain();s.type='sawtooth';s.frequency.value=fq(p[0]);s.detune.value=p[2];pg.gain.value=p[1];s.connect(pg);pg.connect(lp);s.start(t);return s});
  DR={g,o,r:S.r}}catch(e){DR=null}
}
const IV=['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'];
Object.assign(SC,{'All notes':[0,1,2,3,4,5,6,7,8,9,10,11],Ionian:[0,2,4,5,7,9,11],Dorian:[0,2,3,5,7,9,10],Phrygian:[0,1,3,5,7,8,10],Lydian:[0,2,4,6,7,9,11],Mixolydian:[0,2,4,5,7,9,10],Aeolian:[0,2,3,5,7,8,10],Locrian:[0,1,3,5,6,8,10],'Harmonic minor':[0,2,3,5,7,8,11],'Melodic minor':[0,2,3,5,7,9,11],Hirajoshi:[0,2,3,7,8],Insen:[0,1,5,7,10],Iwato:[0,1,5,6,10],Yo:[0,2,5,7,9],Kumoi:[0,2,3,7,9],Egyptian:[0,2,5,7,10],'Phrygian dominant':[0,1,4,5,7,8,10],'Double harmonic':[0,1,4,5,7,8,11],'Hungarian minor':[0,2,3,6,7,8,11],Persian:[0,1,4,5,6,8,11],'Lydian dominant':[0,2,4,6,7,9,10],Altered:[0,1,3,4,6,8,10],'Whole tone':[0,2,4,6,8,10],Diminished:[0,2,3,5,6,8,9,11]});
const GR={Main:['Major','Natural minor','Major pentatonic','Minor pentatonic','Blues','All notes'],Modes:['Ionian','Dorian','Phrygian','Lydian','Mixolydian','Aeolian','Locrian'],More:['Harmonic minor','Melodic minor','Hirajoshi','Insen','Iwato','Yo','Kumoi','Egyptian','Phrygian dominant','Double harmonic','Hungarian minor','Persian','Lydian dominant','Altered','Whole tone','Diminished']};
const GL={Main:'Main scales',Modes:'Modes',More:'More scales'};
function fretboard(){
 const set=SC[S.t].map(x=>(x+S.r)%12),b=S.box;
 let vx=0,vy=0,vw=680,vh=170,sty='';
 if(b){vx=b.f1?40+(b.f1-1)*50-4:4;vw=40+b.f2*50+4-vx;vy=20+(5-b.s2)*20-10;vh=(b.s2-b.s1)*20+42;sty=` style="min-width:0;max-width:${Math.round(vw*3.5)}px;display:block;margin:0 auto"`}
 else if(S.bm||S.rm)sty=' style="min-width:780px"';
 let s=`<svg viewBox="${vx} ${vy} ${vw} ${vh}"${sty} role="img" aria-label="Fretboard"><rect x="30" y="8" width="636" height="124" rx="6" fill="#2e1c12"/>`;
 for(let f=0;f<=12;f++)s+=`<line x1="${40+f*50}" y1="14" x2="${40+f*50}" y2="126" stroke="${f?'#8a7a66':'#e6dcc6'}" stroke-width="${f?1.5:5}"/>`;
 for(let i=0;i<6;i++)s+=`<line x1="34" y1="${20+i*20}" x2="662" y2="${20+i*20}" stroke="#cdbf9f" stroke-width="${1+(5-i)*.25}"/>`;
 for(let i=0;i<6;i++){const st=5-i;for(let f=0;f<=12;f++){const n=(OPENST[st]+f)%12;if(!set.includes(n)||(S.path&&b&&!S.path.some(p=>p[0]===st&&p[1]===f)))continue;
  const x=f?40+(f-.5)*50:20,y=20+i*20,root=n===S.r;
  s+=`<circle data-a="note" data-v="${MB[st]+f}" style="cursor:pointer" cx="${x}" cy="${y}" r="8.5" fill="${root?'#5fd1ae':'#f2e9d6'}"/><text x="${x}" y="${y+3.5}" text-anchor="middle" style="fill:#1c120b;font-size:9.5px;font-weight:600;pointer-events:none">${N[n]}</text>`}}
 if(b){for(let f=Math.max(b.f1,1);f<=b.f2;f++)s+=`<text x="${40+(f-.5)*50}" y="${vy+vh-6}" text-anchor="middle">${f}</text>`}
 else[3,5,7,9,12].forEach(f=>s+=`<text x="${40+(f-.5)*50}" y="152" text-anchor="middle">${f}</text>`);
 if(S.bm||S.rm){for(let st=0;st<6;st++)for(let f=0;f<=12;f++)s+=`<rect data-a="cell" data-v="${st},${f}" x="${f?40+(f-1)*50:0}" y="${20+(5-st)*20-10}" width="${f?50:40}" height="20" fill="#fff" fill-opacity="0" style="cursor:crosshair"/>`;
  if(S.c1){const cs=S.c1[0],cf=S.c1[1];s+=`<rect x="${(cf?40+(cf-1)*50:0)+2}" y="${20+(5-cs)*20-8}" width="${(cf?50:40)-4}" height="16" rx="4" fill="none" stroke="#fff" stroke-width="2" pointer-events="none"/>`}}
 return s+'</svg>';
}
function scales(){
 const iv=SC[S.t],notes=iv.map(x=>N[(x+S.r)%12]).join('  '),form=iv.map(x=>x===6&&iv.includes(7)&&!iv.includes(5)?'#4':IV[x]).join(' ');
 const hint=S.rm?(S.c1?'Now tap the last note of the range.':'Tap the first note of the range.'):S.bm?(S.c1?'Now tap the opposite corner of the area.':'Tap one corner of the area you want to zoom into.'):(S.path?'The most compact way to play that range. Tap a dot to hear it.':S.box?'Zoomed in. Tap a dot to hear it.':'Larger dots are the root. Tap a dot to hear it.');
 if(S.r===null)return SH()+`<div class="grid roots">${N.map((n,i)=>`<button class="btn big" data-a="sroot" data-v="${i}">${n}</button>`).join('')}</div><p class="mut">Choose a key to see its scales.</p>`;
 return SH()+`<div class="grid"><button class="btn" data-a="sback">← All keys</button></div><div class="seg">${Object.keys(GR).map(k=>`<button class="sg ${k===S.g?'on':''}" data-a="sgrp" data-v="${k}">${GL[k]}</button>`).join('')}</div>
 <div class="grid jx">${GR[S.g].map(k=>`<button class="chip2 ${k===S.t?'on':''}" data-a="stype" data-v="${k}">${k}</button>`).join('')}</div>
 <div class="ctl"><h2>${N[S.r]} ${S.t}</h2><button class="ib" data-a="ssave" aria-label="Save this scale with the current tuning" title="Save scale">${SAVEI}</button></div><p class="mut">Notes: ${notes}<br>Formula: ${form}</p>
 <div class="scroll">${fretboard()}</div><p class="mut">${hint}</p>
 <div class="acts"><button class="btn ${S.bm?'on':''}" data-a="bm">Box select</button><button class="btn ${S.rm?'on':''}" data-a="rm">Choose range</button>${S.box?'<button class="btn" data-a="unbox">Show whole fretboard</button>':''}</div>
 <div class="acts"><button class="btn on" data-a="scale">${S.pl?STOPI+'Stop':PLAY+'Play scale up and down'}</button><button class="btn on" data-a="drone">${DR?STOPI+'Stop drone':PLAY+'Play a drone'}</button></div>${DR?`<div class="grid jx"><button class="chip2 ${!S.dt?'on':''}" data-a="dtype" data-v="0">Root only</button><button class="chip2 ${S.dt?'on':''}" data-a="dtype" data-v="1">Root and fifth</button></div>`:''}${DR?'<p class="mut">A steady low note to play the scale against.</p>':''}${fitChordsHtml()}`;
}
const STDM=[40,45,50,55,59,64];
const PRE=[['Standard',[40,45,50,55,59,64]],['Drop D',[38,45,50,55,59,64]],['Double drop D',[38,45,50,55,59,62]],['DADGAD',[38,45,50,55,57,62]],['Open G',[38,43,50,55,59,62]],['Open D',[38,45,50,54,57,62]],['Open E',[40,47,52,56,59,64]],['Open C',[36,43,48,55,60,64]],['Half step down',[39,44,49,54,58,63]],['Full step down',[38,43,48,53,57,62]]];
let TU={m:STDM.slice()};
try{const x=JSON.parse(localStorage.getItem('gt-tuning')||'null');if(Array.isArray(x)&&x.length===6&&x.every(n=>n>=24&&n<=84))TU.m=x}catch(e){}
const nn=m=>N[m%12]+(Math.floor(m/12)-1),fq=m=>440*Math.pow(2,(m-69)/12);
function applyTuning(){MB.splice(0,6,...TU.m);OPENST.splice(0,6,...TU.m.map(m=>m%12));GC.clear()}
let CT=[];try{const x=JSON.parse(localStorage.getItem('gt-tunings')||'null');if(Array.isArray(x))CT=x.filter(c=>c&&c.name&&Array.isArray(c.m)&&c.m.length===6)}catch(e){}
const ctv=()=>{try{localStorage.setItem('gt-tunings',JSON.stringify(CT))}catch(e){}};
const allT=()=>PRE.concat(CT.map(c=>[c.name,c.m]));
const STD=()=>TU.m.join()===STDM.join(),tnOf=t=>(allT().find(p=>p[1].join()===t.join())||['Custom'])[0].replace(/\s+tuning$/i,''),tuneName=()=>tnOf(TU.m);
const tsv=()=>{TU.naming=false;TU.ren=false;TU.del=null;applyTuning();try{localStorage.setItem('gt-tuning',JSON.stringify(TU.m))}catch(e){}};
function tune(){
 const cur=allT().find(p=>p[1].join()===TU.m.join()),std=TU.m.join()===STDM.join(),saved=CT.find(c=>c.m.join()===TU.m.join());
 return `<p class="mut">Choose a tuning, or set the note you want for each string with the pickers and the − and + buttons. Tap a note to hear it and tune to it, or double-tap to hold it until you tap it again.</p>
 <div class="grid jx">${PRE.map((p,i)=>`<button class="chip2 ${p[1].join()===TU.m.join()?'on':''}" data-a="tpre" data-v="${i}">${p[0]}</button>`).join('')}</div>
 ${CT.length?`<p class="mut" style="margin:10px 0 2px">Saved tunings</p><div class="grid jx">${CT.map(c=>`<button class="chip2 ${c.m.join()===TU.m.join()?'on':''}" data-a="tsel" data-v="${c.id}">${esc(c.name)}</button>`).join('')}</div>`:''}
 <h2>${cur?esc(cur[0]):'Custom tuning'}</h2>
 ${TU.m.map((m,i)=>`<div class="trow"><span class="mut tlab">${['6th','5th','4th','3rd','2nd','1st'][i]}</span><button class="btn tst" data-a="tstep" data-v="${i},-1" aria-label="Down a semitone">−</button><select id="tn${i}" aria-label="Note for string ${6-i}">${N.map((x,k)=>`<option value="${k}" ${k===m%12?'selected':''}>${x}</option>`).join('')}</select><button class="btn tst" data-a="tstep" data-v="${i},1" aria-label="Up a semitone">+</button><button class="btn tplay${HOLD.fr===+fq(m).toFixed(2)?' on':''}" data-a="play" data-v="${fq(m).toFixed(2)}"><b>${nn(m)}</b>${HOLD.fr===+fq(m).toFixed(2)?'<span>Holding</span>':`<span class="mut">${fq(m).toFixed(1)} Hz</span>`}</button></div>`).join('')}
 <div class="acts"><button class="btn on" data-a="tall">${PLAY}Play all in turn</button>${std?'':'<button class="btn" data-a="treset">Reset to standard</button>'}${cur?'':'<button class="btn svb'+(TU.naming?' on':'')+'" data-a="tsave" aria-label="Save this tuning" title="Save tuning">'+SAVEI+' Save</button>'}${saved?`<button class="btn" data-a="trn">Rename</button><button class="btn del${TU.del===saved.id?' warn':''}" data-a="tdel" data-v="${saved.id}">${TU.del===saved.id?'Tap again to remove':'Remove saved tuning'}</button>`:''}</div>
 ${TU.naming&&!cur?'<div class="grid"><input id="tname" maxlength="28" placeholder="Name this tuning, e.g. Open Db" autocomplete="off"><button class="btn on svb" data-a="tsavego" aria-label="Save" title="Save">'+SAVEI+'</button><button class="btn" data-a="tsavecancel">Cancel</button></div>':''}
 ${TU.ren&&saved?`<div class="grid"><input id="tname" maxlength="28" value="${esc(saved.name)}" autocomplete="off"><button class="btn on svb" data-a="trngo" data-v="${saved.id}" aria-label="Save name" title="Save name">${SAVEI}</button><button class="btn" data-a="tsavecancel">Cancel</button></div>`:''}
 ${std?'':'<p class="mut">The chord, scale and identify pages now follow this tuning. Saved groups and saved scales remember the tuning they were saved in.</p>'}`;
}
/* ---------- Tab writer (integrated) ---------- */
const TW=(function(){
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const Q=s=>document.querySelector(s);
const TUN=[['Standard',['e','B','G','D','A','E']],['Drop D',['e','B','G','D','A','D']],['Double drop D',['d','B','G','D','A','D']],['DADGAD',['d','A','G','D','A','D']],['Open G',['d','B','G','D','G','D']],['Open D',['d','A','F#','D','A','D']],['Open E',['e','B','G#','E','B','E']],['Open C',['e','C','G','C','G','C']],['Half step down',['eb','Bb','Gb','Db','Ab','Eb']],['Full step down',['d','A','F','C','G','D']]];
const TECH=[['h','Hammer-on'],['p','Pull-off'],['b','Bend'],['r','Release'],['/','Slide up'],['\\','Slide down'],['~','Vibrato']];
const TOK=/^(x|\d{1,2}[hpbr\/\\~]{0,3})?$/;
const STD=[64,59,55,50,45,40],PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
let T,sel={c:0,s:0},saved=[],lastSavedJSON='',armed=null,undo=[],redo=[],last={c:-1,s:-1,t:0},lastSnap={k:'',t:0},msgTimer=0;
const play={on:false,i:0,from:0,cur:-1,timer:0,bpm:100,loop:false};

/* model */
const uid=()=>'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const emptyCol=()=>({t:['','','','','',''],bar:false,ch:''});
function newTab(){return {id:uid(),title:'',tuning:'Standard',labels:TUN[0][1].slice(),capo:'',notes:'',cols:Array.from({length:16},emptyCol)}}
function exampleTab(){
  const t=newTab();t.title='Example riff (edit me)';
  const set=(c,s,v)=>{t.cols[c].t[s]=v};
  ['0','0','0','2','2','0'].forEach((v,s)=>set(0,s,v));t.cols[0].ch='Em';
  ['0','1','2','2','0','x'].forEach((v,s)=>set(2,s,v));t.cols[2].ch='Am';
  t.cols[3].bar=true;
  set(4,2,'5h');set(5,2,'7');set(6,1,'8b');set(7,0,'7~');t.cols[7].bar=true;
  set(8,3,'7p');set(9,3,'5');set(10,4,'5/');set(11,4,'7');set(12,5,'0');set(13,5,'3');set(14,4,'2');set(15,0,'0');t.cols[15].bar=true;
  t.notes='Tap a cell, then type a fret number. Put numbers in the same column on different strings for a chord.';
  return t;
}
function clean(o){
  const lab=Array.isArray(o&&o.labels)&&o.labels.length===6?o.labels.map(x=>String(x).slice(0,3)):TUN[0][1].slice();
  const cols=(Array.isArray(o&&o.cols)?o.cols:[]).slice(0,400).map(c=>({t:Array.from({length:6},(_,i)=>{const v=String(c&&c.t&&c.t[i]!=null?c.t[i]:'').slice(0,6);return TOK.test(v)?v:''}),bar:!!(c&&c.bar),ch:String((c&&c.ch)||'').slice(0,8)}));
  while(cols.length<4)cols.push(emptyCol());
  return {id:String((o&&o.id)||uid()).replace(/[^\w-]/g,'').slice(0,40)||uid(),title:String((o&&o.title)||'').slice(0,80),tuning:String((o&&o.tuning)||'Standard').slice(0,30),labels:lab,capo:String((o&&o.capo)||'').slice(0,12),notes:String((o&&o.notes)||'').slice(0,1000),cols};
}
const snapJSON=()=>JSON.stringify({title:T.title,tuning:T.tuning,labels:T.labels,capo:T.capo,notes:T.notes,cols:T.cols});
const dirty=()=>snapJSON()!==lastSavedJSON;

/* undo */
function pushUndo(key){
  const now=Date.now();
  if(key&&lastSnap.k===key&&now-lastSnap.t<1500){lastSnap.t=now;return}
  undo.push(JSON.stringify(T.cols));if(undo.length>100)undo.shift();redo.length=0;lastSnap={k:key||'',t:now};
}
function doUndo(){if(!undo.length)return;redo.push(JSON.stringify(T.cols));T.cols=JSON.parse(undo.pop());lastSnap={k:'',t:0};clampSel();draft();rr(true)}
function doRedo(){if(!redo.length)return;undo.push(JSON.stringify(T.cols));T.cols=JSON.parse(redo.pop());lastSnap={k:'',t:0};clampSel();draft();rr(true)}
function clampSel(){sel.c=Math.max(0,Math.min(sel.c,T.cols.length-1));sel.s=Math.max(0,Math.min(sel.s,5))}

/* messages and draft */
function say(t){const m=Q('#twmsg');if(!m)return;m.textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>{const x=Q('#twmsg');if(x)x.textContent=''},4500)}
let dTimer=0;
function draft(){clearTimeout(dTimer);dTimer=setTimeout(()=>{try{localStorage.setItem('gt-tabdraft',JSON.stringify({tab:T,saved:lastSavedJSON}))}catch(e){}},400)}

/* editing */
function press(k){
  if(tab!=='tabs')return;
  const col=T.cols[sel.c],cur=col.t[sel.s],now=Date.now();
  if(/^\d$/.test(k)){
    let nv=k,app=false;
    if(now-last.t<1100&&last.c===sel.c&&last.s===sel.s&&/^\d$/.test(cur)&&+(cur+k)<=24){nv=cur+k;app=true}
    pushUndo(app?'dig'+sel.c+'_'+sel.s:'');col.t[sel.s]=nv;last={c:sel.c,s:sel.s,t:now};
  }else if(k==='x'){pushUndo('');col.t[sel.s]='x';last={c:-1,s:-1,t:0}}
  else if(k.length===1&&'hpbr/\\~'.includes(k)){
    if(cur===''||cur==='x'){say('Type a fret number first, then add the symbol.');return}
    pushUndo('');const nv=cur.endsWith(k)?cur.slice(0,-1):cur+k;if(nv.length>5)return;col.t[sel.s]=nv;last={c:-1,s:-1,t:0};
  }else if(k==='Backspace'||k==='Delete'){
    if(cur==='')return;pushUndo('');col.t[sel.s]=cur.length>1?cur.slice(0,-1):'';last={c:-1,s:-1,t:0};
  }else if(k==='ArrowLeft'){sel.c=Math.max(0,sel.c-1)}
  else if(k==='ArrowRight'||k==='Enter'||k===' '){if(sel.c>=T.cols.length-1&&T.cols.length<400){pushUndo('');T.cols.push(emptyCol())}sel.c=Math.min(T.cols.length-1,sel.c+1)}
  else if(k==='ArrowUp'){sel.s=Math.max(0,sel.s-1)}
  else if(k==='ArrowDown'){sel.s=Math.min(5,sel.s+1)}
  else return;
  draft();rr(true);
}
function colOp(op){
  pushUndo('');
  if(op==='ins'){if(T.cols.length>=400)return say('This tab is at its length limit.');T.cols.splice(sel.c,0,emptyCol())}
  else if(op==='del'){if(T.cols.length<=1)return;T.cols.splice(sel.c,1)}
  else if(op==='add4'){for(let i=0;i<4&&T.cols.length<400;i++)T.cols.push(emptyCol())}
  else if(op==='bar'){T.cols[sel.c].bar=!T.cols[sel.c].bar}
  else if(op==='clr'){T.cols[sel.c]=Object.assign(emptyCol(),{bar:T.cols[sel.c].bar})}
  clampSel();draft();rr(true);
}

/* drawing */
const CW=40;
function perLine(){const el=Q('#twed');const w=el?el.clientWidth:340;return Math.max(4,Math.floor((w-28)/CW))}
function edHTML(){
  const n=perLine();let h='';
  for(let a=0;a<T.cols.length;a+=n){
    const idx=[];for(let i=a;i<Math.min(a+n,T.cols.length);i++)idx.push(i);
    const cls=i=>(i===sel.c?' twcs':'')+(i===play.cur?' twcp':'');
    h+='<div class="twsys"><div class="twln twchl"><span class="twlab"></span>'+idx.map(i=>`<div class="twc twch${cls(i)}" data-c="${i}" data-s="-1" aria-label="Column ${i+1} chord name">${E(T.cols[i].ch)}</div>`).join('')+'</div>';
    for(let s=0;s<6;s++){
      h+=`<div class="twln twstr"><span class="twlab">${E(T.labels[s])}</span>`+idx.map(i=>{
        const c=T.cols[i],tk=c.t[s];
        return `<div class="twc${tk?' twf':''}${cls(i)}${i===sel.c&&s===sel.s?' twon':''}${c.bar?' twbar':''}" data-c="${i}" data-s="${s}" role="gridcell" aria-label="Column ${i+1}, string ${E(T.labels[s])}${tk?', '+E(tk):', empty'}">${E(tk)}</div>`;
      }).join('')+'</div>';
    }
    h+='</div>';
  }
  return h;
}
function write(){
  const opt=TUN.map(t=>`<option${t[0]===T.tuning?' selected':''}>${E(t[0])}</option>`).join('');
  return `<div class="tw"><p class="mut">Tap a cell, then type a fret number. Stack numbers in one column for a chord.</p>
  <div class="twmeta">
    <div class="twfld twfull"><label for="twttl">Title</label><input id="twttl" value="${E(T.title)}" placeholder="Name your tab" maxlength="80" autocomplete="off"></div>
    <div class="twfld"><label for="twtun">Tuning</label><select id="twtun">${opt}</select></div>
    <div class="twfld"><label for="twcapo">Capo</label><input id="twcapo" value="${E(T.capo)}" placeholder="None" maxlength="12" autocomplete="off"></div>
  </div>
  <details${T.notes?' open':''}><summary>Notes</summary><textarea id="twnotes" maxlength="1000" placeholder="Tempo, feel, anything to remember">${E(T.notes)}</textarea></details>
  <div class="twpl"><button class="btn sm on" data-w="play" id="twplayb">${play.on?'■ Stop':'▶ Play'}</button><label>Tempo <input type="range" id="twbpm" min="40" max="220" value="${play.bpm}" aria-label="Tempo"> <span id="twbpmv">${play.bpm}</span></label><label><input type="checkbox" id="twloop"${play.loop?' checked':''}> Loop</label></div>
  <p class="mut">Plays from the selected column. Each column is one eighth note, so leave empty columns for rests. Bends, slides and vibrato are not played.</p>
  <div id="twed" tabindex="0" role="grid" aria-label="Tab editor">${edHTML()}</div>
  <p class="twleg"><b>h</b> hammer-on · <b>p</b> pull-off · <b>b</b> bend · <b>r</b> release · <b>/</b> slide up · <b>\\</b> slide down · <b>~</b> vibrato · <b>x</b> muted</p>
  <div class="twfld"><label for="twchin">Chord name above the selected column</label><input id="twchin" maxlength="8" placeholder="e.g. Am7" autocomplete="off"></div>
  <div class="grid"><button class="btn sm twic" data-w="undo" aria-label="Undo" title="Undo"${undo.length?'':' disabled'}>↶</button><button class="btn sm twic" data-w="redo" aria-label="Redo" title="Redo"${redo.length?'':' disabled'}>↷</button><button class="btn sm" data-w="col" data-v="ins">Insert column</button><button class="btn sm" data-w="col" data-v="del">Delete column</button></div>
  <div class="grid"><button class="btn sm" data-w="col" data-v="bar">Bar line</button><button class="btn sm" data-w="col" data-v="add4">Add 4 columns</button><button class="btn sm" data-w="col" data-v="clr">Clear column</button><button class="btn sm twdanger${armed==='clear'?' twwarn':''}" data-w="clearall">${armed==='clear'?'Tap again to clear':'Clear all'}</button></div>
  <div class="grid" style="margin-top:28px"><button class="btn twic" data-w="save" aria-label="Save tab" title="Save tab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v6h7V3M8 21v-7h8v7"/></svg></button><button class="btn${armed==='new'?' twwarn2':''}" data-w="new">${armed==='new'?'Discard changes?':'New'}</button><span class="mut" id="twdirty"${dirty()?'':' hidden'}><i class="twdot"></i>Unsaved changes</span></div>
  <p class="mut">Saved tabs are kept in this browser on this device. See Saved to open them or download a backup.</p>
  <div class="grid"><button class="btn sm" data-w="pdf">Export PDF</button><button class="btn sm" data-w="txt">Export text</button><button class="btn sm" data-w="copy">Copy text</button></div>
  <textarea id="twcpbox" hidden readonly aria-label="Tab text"></textarea>
  <p id="twmsg" role="status" aria-live="polite"></p></div>`;
}
function fmtDate(d){try{return new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
function savedv(){
  let h=`<div class="tw"><p class="mut">Saved tabs are kept in this browser on this device. Download a backup now and then to be safe.</p><div class="grid"><button class="btn on" data-w="new">New</button><button class="btn" data-w="backup">Download backup</button><button class="btn" data-w="restore">Restore from file</button><input type="file" id="twrf" accept=".json,application/json" hidden></div><p id="twmsg" role="status" aria-live="polite"></p>`;
  if(!saved.length)return h+'<p class="mut">Nothing saved yet. Write a tab and tap the save button, and it will appear here.</p></div>';
  h+=saved.slice().sort((a,b)=>(b.updated||0)-(a.updated||0)).map(s=>`<div class="twsrow"><div class="twstx"><b>${E(s.title||'Untitled tab')}</b><span class="mut">${E(s.tuning)} · ${s.n} columns · ${E(fmtDate(s.updated))}</span></div><div class="twsac"><button class="btn sm" data-w="open" data-v="${E(s.id)}">Open</button><button class="btn sm" data-w="dup" data-v="${E(s.id)}">Copy</button><button class="btn sm twdanger${armed==='del'+s.id?' twwarn':''}" data-w="del" data-v="${E(s.id)}">${armed==='del'+s.id?'Tap again':'Delete'}</button></div></div>`).join('');
  return h+'</div>';
}
function rr(keep){
  const ed=Q('#twed');
  if(keep&&tab==='tabs'&&ed){ed.innerHTML=edHTML();syncChord();syncButtons();const s=Q(play.on?'.twc.twcp':'.twc.twon');if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest',inline:'nearest'});return}
  render();
}
function syncChord(){const i=Q('#twchin');if(i&&document.activeElement!==i)i.value=T.cols[sel.c]?T.cols[sel.c].ch:''}
function syncButtons(){
  const u=Q('[data-w="undo"]'),r=Q('[data-w="redo"]'),d=Q('#twdirty');
  if(u)u.disabled=!undo.length;if(r)r.disabled=!redo.length;if(d)d.hidden=!dirty();
}
/* called by the main render() after every draw */
function post(t){
  document.body.classList.toggle('twon',t==='tabs');
  if(t==='tabs'){const ed=Q('#twed');if(ed)ed.innerHTML=edHTML();syncChord()}
  else if(play.on)stopPlay(true);
}

/* export */
function ascii(maxChars){
  const L=T.labels,pre=l=>l.padEnd(2).slice(0,2)+'|';
  const blocks=[];
  let cur={ch:'   ',s:L.map(pre),n:0,bar:false};
  const close=b=>{if(!b.bar)b.s=b.s.map(x=>x+'|');blocks.push(b)};
  T.cols.forEach(c=>{
    let w=1;c.t.forEach(t=>{w=Math.max(w,t.length)});w=Math.max(w,c.ch.length-1);
    const sl=w+2+(c.bar?1:0);
    if(cur.n&&cur.s[0].length+sl+1>maxChars){close(cur);cur={ch:'   ',s:L.map(pre),n:0,bar:false}}
    cur.ch+=(' '+c.ch).padEnd(w+2,' ')+(c.bar?' ':'');
    c.t.forEach((t,k)=>{cur.s[k]+='-'+t.padEnd(w,'-')+'-'+(c.bar?'|':'')});
    cur.n++;cur.bar=c.bar;
  });
  close(cur);return blocks;
}
const tuningStr=()=>T.labels.slice().reverse().join(' ');
function headerLines(){const a=[T.title||'Untitled tab','Tuning: '+T.tuning+' ('+tuningStr()+', low to high)'];if(T.capo.trim())a.push('Capo: '+T.capo.trim());return a}
function textOut(){
  let o=headerLines().join('\n')+'\n';if(T.notes.trim())o+='\n'+T.notes.trim()+'\n';o+='\n';
  ascii(72).forEach(b=>{if(b.ch.trim())o+=b.ch.replace(/\s+$/,'')+'\n';o+=b.s.join('\n')+'\n\n'});
  return o.replace(/\s+$/,'')+'\n';
}
const slug=()=>(T.title||'tab').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'tab';
async function dl(name,data,type){
  const blob=data instanceof Blob?data:new Blob([data],{type:type||'text/plain'});
  try{
    if(window.claude&&window.claude.use){const d=await window.claude.use('downloads');if(d){await d.save({filename:name,data:blob});say('Saved '+name+'.');return}}
  }catch(e){if(e&&e.code==='declined'){say('Download cancelled.');return}}
  try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);say('Saved '+name+'.')}
  catch(e){say('Could not save the file here. Use Copy text instead.')}
}
/* small PDF writer: Helvetica for headings, Courier for the tab, no libraries so it works offline */
function makePDF(){
  const W=595.28,H=841.89,M=51,pages=[];let cur=[],y=M+8,pn=1;
  const enc=s=>String(s).replace(/[^\x20-\x7e\xa0-\xff]/g,'?').replace(/([\\()])/g,'\\$1');
  const put=(f,sz,yy,s,c)=>cur.push(c+' BT /'+f+' '+sz+' Tf '+M+' '+(H-yy).toFixed(2)+' Td ('+enc(s)+') Tj ET');
  const foot=()=>{cur.push('0.5 g BT /F1 8 Tf '+M+' 30 Td (FretMo Tab Writer) Tj ET');cur.push('0.5 g BT /F1 8 Tf '+(W-M-10)+' 30 Td ('+pn+') Tj ET')};
  const brk=()=>{foot();pages.push(cur.join('\n'));cur=[];pn++;y=M+8};
  const wrap=(s,n)=>{const out=[];String(s).split('\n').forEach(p=>{let l='';p.split(/\s+/).forEach(w=>{while(w.length>n){if(l){out.push(l);l=''}out.push(w.slice(0,n));w=w.slice(n)}if((l+' '+w).trim().length>n){out.push(l);l=w}else l=(l+' '+w).trim()});out.push(l)});return out};
  wrap(T.title||'Untitled tab',40).forEach(l=>{y+=14;put('F2',20,y,l,'0.063 0.137 0.294 rg');y+=10});
  headerLines().slice(1).forEach(l=>{y+=14;put('F1',10,y,l,'0.35 g')});
  if(T.notes.trim()){y+=6;wrap(T.notes.trim(),95).forEach(l=>{y+=13;put('F1',10,y,l,'0.2 g')})}
  y+=22;
  const LH=11.6;
  ascii(84).forEach(b=>{
    const hasCh=!!b.ch.trim(),need=(hasCh?LH:0)+6*LH+22;
    if(y+need>H-M)brk();
    if(hasCh){put('F3',9.5,y,b.ch.replace(/\s+$/,''),'0.6 0.37 0.04 rg');y+=LH}
    b.s.forEach(l=>{put('F3',9.5,y,l,'0 g');y+=LH});y+=20;
  });
  foot();pages.push(cur.join('\n'));
  const N=5+pages.length*2,o=[];
  o[1]='<< /Type /Catalog /Pages 2 0 R >>';
  o[2]='<< /Type /Pages /Kids ['+pages.map((_,i)=>(6+2*i)+' 0 R').join(' ')+'] /Count '+pages.length+' >>';
  ['Helvetica','Helvetica-Bold','Courier'].forEach((f,i)=>{o[3+i]='<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>'});
  pages.forEach((c,i)=>{
    o[6+2*i]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents '+(7+2*i)+' 0 R >>';
    o[7+2*i]='<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream';
  });
  let out='%PDF-1.4\n';const off=[];
  for(let i=1;i<=N;i++){off[i]=out.length;out+=i+' 0 obj\n'+o[i]+'\nendobj\n'}
  const xr=out.length;
  out+='xref\n0 '+(N+1)+'\n0000000000 65535 f \n'+off.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(N+1)+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF';
  const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;
  return new Blob([u],{type:'application/pdf'});
}

/* saved tabs */
function loadSaved(){
  let a=[];try{a=JSON.parse(localStorage.getItem('gt-tabs')||'[]')}catch(e){}
  saved=(Array.isArray(a)?a:[]).slice(0,200).map(x=>{const o=clean(x);return {id:o.id,title:o.title,tuning:o.tuning,n:o.cols.length,updated:+(x&&x.updated)||0,tab:o}});
}
function persist(){try{localStorage.setItem('gt-tabs',JSON.stringify(saved.map(s=>Object.assign({},s.tab,{updated:s.updated}))));return true}catch(e){return false}}
function putTab(tab0){
  const c=clean(tab0),prev=saved.slice();
  saved=saved.filter(s=>s.id!==c.id).concat({id:c.id,title:c.title,tuning:c.tuning,n:c.cols.length,updated:Date.now(),tab:c});
  if(!persist()){saved=prev;throw new Error('storage')}
}
function delTab(id){const prev=saved.slice();saved=saved.filter(s=>s.id!==id);if(!persist()){saved=prev;throw new Error('storage')}}
function goWrite(){setTab('tabs');goTop=true;render()}

/* playback (uses the app's own guitar sound) */
function openMidi(i){const m=/^([A-Ga-g])([#b]?)/.exec(T.labels[i]||'');if(!m)return STD[i];const pc=PC[m[1].toUpperCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0);let d=((pc-STD[i])%12+12)%12;if(d>6)d-=12;return STD[i]+d}
function capoN(){const m=/\d+/.exec(T.capo||'');return m?Math.min(12,+m[0]):0}
function step(){
  if(!play.on)return;
  if(play.i>=T.cols.length){if(play.loop)play.i=Math.min(play.from,T.cols.length-1);else{stopPlay();return}}
  const col=T.cols[play.i];play.cur=play.i;
  try{
    ctx();const t0=ac.currentTime+.03,cp=capoN();let n=0;
    for(let s=5;s>=0;s--){
      const tk=col.t[s];if(!tk)continue;
      if(tk==='x'){const k=ac.createBufferSource(),g=ac.createGain();k.buffer=knock();g.gain.value=.5;k.connect(g);g.connect(bus());k.start(t0+n*.02);n++;continue}
      const m=/^\d+/.exec(tk);if(!m)continue;
      pluck(440*Math.pow(2,(openMidi(s)+cp+ +m[0]-69)/12),t0+n*.022);n++;
    }
  }catch(e){}
  play.i++;rr(true);
  play.timer=setTimeout(step,30000/play.bpm);
}
function stopPlay(quiet){
  clearTimeout(play.timer);const was=play.on;play.on=false;play.cur=-1;
  try{stopAll()}catch(e){}
  const b=Q('#twplayb');if(b)b.textContent='▶ Play';
  if(was&&!quiet&&tab==='tabs'&&Q('#twed'))rr(true);
}
function togglePlay(){
  if(play.on){stopPlay();return}
  try{ctx()}catch(e){say('Sound is not available in this browser.')}
  play.on=true;play.i=sel.c;play.from=sel.c;
  const b=Q('#twplayb');if(b)b.textContent='■ Stop';step();
}

/* events */
document.addEventListener('click',async e=>{
  if(armed){const g=e.target.closest('[data-w]'),ga=g&&g.dataset.w,gv=g&&g.dataset.v;
    const same=(armed==='clear'&&ga==='clearall')||(armed==='new'&&ga==='new')||(armed.startsWith('del')&&ga==='del'&&armed==='del'+gv);
    if(!same){armed=null;if(tab==='tabs'||tab==='savedtabs')render()}}
  const kb=e.target.closest('.twk');if(kb){press(kb.dataset.k);return}
  const cell=e.target.closest('.twc');
  if(cell&&tab==='tabs'){sel.c=+cell.dataset.c;const s=+cell.dataset.s;if(s>=0)sel.s=s;last={c:-1,s:-1,t:0};rr(true);if(s<0){const i=Q('#twchin');if(i)i.focus()}return}
  const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w,v=b.dataset.v;
  if(a==='padtoggle'){const p=Q('#twpad'),m=p.classList.toggle('twmin');b.textContent=m?'Show keys ▴':'Hide keys ▾';b.setAttribute('aria-expanded',String(!m));return}
  if(a==='new'||a==='open'||a==='clearall')stopPlay(true);
  if(a==='play')togglePlay();
  else if(a==='undo')doUndo();else if(a==='redo')doRedo();
  else if(a==='col')colOp(v);
  else if(a==='clearall'){if(armed==='clear'){pushUndo('');T.cols=Array.from({length:16},emptyCol);sel={c:0,s:0};armed=null;draft();render()}else{armed='clear';render();setTimeout(()=>{if(armed==='clear'){armed=null;if(tab==='tabs')render()}},3500)}}
  else if(a==='new'){
    if(tab==='tabs'&&dirty()&&armed!=='new'){armed='new';render();setTimeout(()=>{if(armed==='new'){armed=null;if(tab==='tabs')render()}},3500)}
    else{armed=null;T=newTab();lastSavedJSON=snapJSON();undo=[];redo=[];sel={c:0,s:0};draft();goWrite()}
  }
  else if(a==='save'){
    if(!T.title.trim()){T.title='Untitled tab';const i=Q('#twttl');if(i)i.value=T.title}
    try{putTab(T);lastSavedJSON=snapJSON();draft();syncButtons();say('Saved. Find it under Saved tabs.')}catch(x){say('Could not save. Try Export text instead.')}
  }
  else if(a==='open'){const s=saved.find(x=>x.id===v);if(s){T=clean(s.tab);lastSavedJSON=snapJSON();undo=[];redo=[];sel={c:0,s:0};draft();goWrite()}}
  else if(a==='dup'){const s=saved.find(x=>x.id===v);if(s){const c=clean(s.tab);c.id=uid();c.title=(c.title||'Untitled tab')+' copy';try{putTab(c);render();say('Copied.')}catch(x){say('Could not copy.')}}}
  else if(a==='del'){if(armed==='del'+v){try{delTab(v);armed=null;render()}catch(x){say('Could not delete.')}}else{armed='del'+v;render();setTimeout(()=>{if(armed==='del'+v){armed=null;if(tab==='savedtabs')render()}},3500)}}
  else if(a==='pdf'){try{dl(slug()+'.pdf',makePDF(),'application/pdf')}catch(x){say('Could not make the PDF. Try Export text.')}}
  else if(a==='txt'){dl(slug()+'.txt',textOut(),'text/plain')}
  else if(a==='copy'){const t=textOut();try{await navigator.clipboard.writeText(t);say('Copied to the clipboard.')}catch(x){const bx=Q('#twcpbox');bx.hidden=false;bx.value=t;bx.focus();bx.select();say('Select all and copy the text below.')}}
  else if(a==='backup'){const all=saved.map(s=>s.tab);if(!all.length)return say('Nothing saved to back up yet.');dl('fretmo-tabs-backup.json',JSON.stringify({app:'fretmo-tab',version:1,tabs:all},null,1),'application/json')}
  else if(a==='restore'){const f=Q('#twrf');if(f)f.click()}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='twloop')play.loop=t.checked;
  else if(t.id==='twtun'){const p=TUN.find(x=>x[0]===t.value);if(p){T.tuning=p[0];T.labels=p[1].slice();draft();rr(true)}}
  else if(t.id==='twrf'&&t.files&&t.files[0]){
    try{const o=JSON.parse(await t.files[0].text());const arr=Array.isArray(o&&o.tabs)?o.tabs:[];let n=0;
      for(const x of arr.slice(0,100)){const c=clean(x);c.id=uid();putTab(c);n++}
      render();say(n?'Restored '+n+' tab'+(n>1?'s':'')+'.':'No tabs found in that file.')}catch(x){say('That file could not be read.')}
    t.value='';
  }
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='twttl'){T.title=t.value;draft();syncButtons()}else if(t.id==='twcapo'){T.capo=t.value;draft();syncButtons()}else if(t.id==='twnotes'){T.notes=t.value;draft();syncButtons()}
  else if(t.id==='twbpm'){play.bpm=+t.value||100;const o=Q('#twbpmv');if(o)o.textContent=play.bpm}
  else if(t.id==='twchin'){pushUndo('ch'+sel.c);T.cols[sel.c].ch=t.value.trim();draft();const ed=Q('#twed');if(ed)ed.innerHTML=edHTML();syncButtons()}
});
document.addEventListener('keydown',e=>{
  if(tab!=='tabs')return;const t=e.target;
  if(t.closest&&t.closest('input,select,textarea'))return;
  if(e.ctrlKey||e.metaKey){const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}else if(k==='y'){e.preventDefault();doRedo()}return}
  if(e.altKey)return;
  if(t.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
  const k=e.key,ok=/^\d$/.test(k)||['x','h','p','b','r','/','\\','~','Backspace','Delete','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(k);
  if(ok){e.preventDefault();press(k)}
});
let rz=0;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(tab==='tabs'){const ed=Q('#twed');if(ed)ed.innerHTML=edHTML()}},150)});

/* start */
(function(){
  const mk=(id,keys)=>{const el=document.getElementById(id);el.innerHTML=keys.map(([k,l,c,t])=>`<button class="twk${c?' '+c:''}" data-k="${E(k)}" aria-label="${E(t||l)}">${E(l)}</button>`).join('')};
  const pad=document.createElement('div');pad.id='twpad';
  pad.innerHTML='<div class="twin"><button class="twpt" data-w="padtoggle" id="twpadt" aria-expanded="true">Hide keys ▾</button><div class="twkr" style="grid-template-columns:repeat(6,1fr)" id="twkr1"></div><div class="twkr" style="grid-template-columns:repeat(6,1fr)" id="twkr2"></div><div class="twkr" style="grid-template-columns:repeat(7,1fr)" id="twkr3"></div><div class="twkr" style="grid-template-columns:repeat(4,1fr)" id="twkr4"></div></div>';
  document.body.appendChild(pad);
  mk('twkr1',['1','2','3','4','5','6'].map(x=>[x,x]));
  mk('twkr2',[['7','7'],['8','8'],['9','9'],['0','0'],['x','x','','Muted string'],['Backspace','⌫','','Delete']]);
  mk('twkr3',TECH.map(([k,n])=>[k,k,'twt',n]));
  mk('twkr4',[['ArrowLeft','←','','Move left'],['ArrowUp','↑','','Move up a string'],['ArrowDown','↓','','Move down a string'],['ArrowRight','→','','Move right']]);
  loadSaved();
  let d=null;try{d=JSON.parse(localStorage.getItem('gt-tabdraft')||'null')}catch(e){}
  if(d&&d.tab&&Array.isArray(d.tab.cols)){T=clean(d.tab);lastSavedJSON=typeof d.saved==='string'?d.saved:''}
  else{T=exampleTab();lastSavedJSON=JSON.stringify({title:'',tuning:'Standard',labels:TUN[0][1],capo:'',notes:'',cols:[]})}
})();
return {write,savedv,post,stop:stopPlay};
})();
const TABS={home:['Home',home],tabs:['Tab writer',()=>TW.write()],savedtabs:['Saved tabs',()=>TW.savedv()],about:['About',about],settings:['Settings',settings],chords:['Chords',chords],identify:['Identify',identify],saved:['Saved',saved],keys:['Keys',keys],scales:['Scales',scales],savedscales:['Saved scales',savedscales],tune:['Tune',tune],metronome:['Metronome',metronome]};
function render(){
 if(tab!==lastTab){lastTab=tab;silence()}
 document.body.classList.toggle('ishome',tab==='home');$nav.innerHTML=subNav();{const tt=document.getElementById('ttl');if(tab==='home'){tt.innerHTML=LOGO;tt.setAttribute('aria-label','FretMo, home')}else{tt.textContent='‹ FretMo';tt.removeAttribute('aria-label')}}
 const sc=$v.querySelector('.scroll'),sx=sc?sc.scrollLeft:0;const sk=S.g+'|'+S.t;if(sk!==lastSk){lastSk=sk;try{localStorage.setItem('gt-scale',JSON.stringify([S.g,S.t]))}catch(e){}}document.getElementById('crumbbar').innerHTML=crumb();const tb=document.getElementById('thm'),ord=['light','dark','cb'];if(tb){tb.textContent={light:'Light',dark:'Dark',cb:'Colour Blind'}[TH]||'Light';tb.dataset.v=ord[(ord.indexOf(TH)+1)%3];tb.setAttribute('aria-label','Appearance: '+tb.textContent+'. Tap to change.')}$v.innerHTML=TABS[tab][1]()+picker()+chip();TW.post(tab);const s2=$v.querySelector('.scroll');if(s2)s2.scrollLeft=sx;if(goTop){window.scrollTo(0,0);goTop=false}
 if(tab==='home'&&window.matchMedia&&window.matchMedia('(pointer:fine)').matches){const qi=document.getElementById('qs');if(qi&&qi.focus)qi.focus()}
 if(scrollB){const bl=document.getElementById('bld');if(bl&&bl.scrollIntoView)bl.scrollIntoView({block:'center',behavior:'smooth'});scrollB=false}
 if(TU.fresh){TU.fresh=false;const tn=document.getElementById('tname')||document.getElementById('mname');if(tn&&tn.focus)tn.focus()}
}
let ac;
let TV=null,TWV=null;
function toneWave(){if(!TWV||TWV.c!==ac){const n=24,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let k=1;k<=n;k++)im[k]=(k===1?.6:1)/Math.pow(k,1.1);TWV={c:ac,w:ac.createPeriodicWave(re,im)}}return TWV.w}
function stopTone(){if(!TV)return;const v=TV;TV=null;try{const t=ac.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(Math.max(v.g.gain.value,.0001),t);v.g.gain.exponentialRampToValueAtTime(.0001,t+.05);v.o.stop(t+.07)}catch(e){}}
let HOLD={fr:0,tm:0},TAP={fr:0,t:0,s:0};
function stopHold(quiet){clearTimeout(HOLD.tm);HOLD.fr=0;if(!quiet&&tab==='tune')render()}
function play(fr){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();stopAll();stopTone();pluck(fr,ac.currentTime+.01,6,.5)}catch(e){}}
function tunerTap(fr){
 const now=Date.now();
 if(HOLD.fr===fr){stopHold(true);try{stopAll()}catch(e){}render();return}
 if(TAP.fr===fr&&now-TAP.t<350){TAP.t=0;HOLD.fr=fr;clearTimeout(HOLD.tm);const rest=()=>{if(HOLD.fr!==fr)return;play(fr);HOLD.tm=setTimeout(rest,3000)};HOLD.tm=setTimeout(rest,Math.max(300,3000-(now-TAP.s)));render();return}
 const was=HOLD.fr;stopHold(true);PT.forEach(clearTimeout);PT=[];TAP={fr:fr,t:now,s:now};play(fr);if(was)render();
}
function TONEG(fr){return Math.min(.36,Math.max(.14,.2*Math.pow(330/fr,.35)))}
const MB=[40,45,50,55,59,64];
let live=[],lastK=null,lastT=0,tm,pf;
function ctx(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}
function stopAll(){const t=ac?ac.currentTime:0;live.forEach(s=>{try{const g=s.__g;if(g){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.04);s.stop(t+.05)}else s.stop()}catch(e){try{s.stop()}catch(x){}}});live=[]}
let SLOW={on:false,t:0};
function stopSlow(){clearTimeout(SLOW.t);SLOW.on=false;try{stopAll()}catch(e){}}
function slow(fs){try{ctx();stopAll();clearTimeout(SLOW.t);let k=0;fs.forEach((f,i)=>{if(f===null)return;pluck(440*Math.pow(2,((fs.tt||MB)[i]+f-69)/12),ac.currentTime+.05+k*.8,2.6,.35);k++});SLOW.on=true;SLOW.t=setTimeout(()=>{SLOW.on=false},k*800+2800)}catch(e){}}
let lastTab=null;
function silence(){try{stopAll()}catch(e){}stopTone();stopHold(true);PT.forEach(clearTimeout);PT=[];clearTimeout(tm);lastK=null;stopScale();droneStop()}
const SPD=.5;
function hl(m){unhl();document.querySelectorAll('circle[data-a="note"][data-v="'+m+'"]').forEach(c=>c.classList.add('hit'))}
function unhl(){document.querySelectorAll('circle.hit').forEach(c=>c.classList.remove('hit'))}
function stopScale(){if(S.pl){stopAll();clearTimeout(S.plt);(S.hlt||[]).forEach(clearTimeout);S.hlt=[]}S.pl=false;unhl()}
function playScale(){if(S.pl){stopScale();return}try{ctx();stopAll();const pcs=SC[S.t].map(x=>(S.r+x)%12),up=[];
 if(S.path){S.path.forEach(p=>{const m=MB[p[0]]+p[1];if(!up.includes(m))up.push(m)});up.sort((x,y)=>x-y)}
 else if(S.box){const b=S.box;for(let s=b.s1;s<=b.s2;s++)for(let f=b.f1;f<=b.f2;f++){const m=MB[s]+f;if(pcs.includes(m%12)&&!up.includes(m))up.push(m)}up.sort((x,y)=>x-y)}
 else{const lo=52+((S.r-4+12)%12);for(let m=lo;m<=lo+12;m++)if(pcs.includes(m%12))up.push(m)}
 const seq=up.concat(up.slice(0,-1).reverse());seq.forEach((m,k)=>pluck(440*Math.pow(2,(m-69)/12),ac.currentTime+.05+k*SPD,SPD));S.hlt=seq.map((m,k)=>setTimeout(()=>hl(m),50+k*SPD*1000));S.pl=true;S.plt=setTimeout(()=>{S.pl=false;unhl();const sb=document.querySelector('[data-a="scale"]');if(sb){sb.innerHTML=PLAY+'Play scale up and down'}},seq.length*SPD*1000+250)}catch(e){}}
let BUS=null,KNK=null;
function bus(){
 if(BUS&&BUS.c===ac)return BUS.i;
 const mk=(t,f,q,g)=>{const x=ac.createBiquadFilter();x.type=t;x.frequency.value=f;if(q)x.Q.value=q;if(g!==undefined)x.gain.value=g;return x};
 const ls=mk('lowshelf',190,.7,2.5),a1=mk('peaking',105,1.3,3),a2=mk('peaking',235,1.1,3),a3=mk('peaking',480,1,2.5),hs=mk('highshelf',3200,.7,-2),lp=mk('lowpass',8500,.7);
 const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.knee.value=20;cp.ratio.value=3;cp.attack.value=.004;cp.release.value=.25;
 const out=ac.createGain();out.gain.value=.9;
 ls.connect(a1);a1.connect(a2);a2.connect(a3);a3.connect(hs);hs.connect(lp);lp.connect(cp);cp.connect(out);out.connect(ac.destination);
 BUS={c:ac,i:ls};return ls;
}
function knock(){
 if(KNK&&KNK.c===ac)return KNK.b;
 const n=Math.floor(ac.sampleRate*.05),b=ac.createBuffer(1,n,ac.sampleRate),o=b.getChannelData(0);let p=0;
 for(let i=0;i<n;i++){p=.85*p+.15*(Math.random()*2-1);o[i]=p*Math.exp(-i/(n*.18))*3}
 KNK={c:ac,b:b};return b;
}
function pluck(fr,t,len,fade){
 const sr=ac.sampleRate,n=Math.floor(sr*Math.max(2.6,(len||0)+.05)),d=Math.round(sr/fr),b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);let p=0;
 for(let i=0;i<d;i++){p=.55*p+.45*(Math.random()*2-1);o[i]=p*1.6}
 const dk=.4955+Math.min(.0035,Math.max(0,(330-fr)/330*.0035));
 for(let i=d+1;i<n;i++)o[i]=dk*(o[i-d]+o[i-d-1]);
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.34;s.connect(g);g.connect(bus());s.start(t);
 const k=ac.createBufferSource(),kg=ac.createGain();k.buffer=knock();kg.gain.value=.3;k.connect(kg);kg.connect(bus());k.start(t);
 if(len){const e=t+len;g.gain.setValueAtTime(.34,Math.max(t,e-(fade||.12)));g.gain.linearRampToValueAtTime(0,e);s.stop(e+.02);k.stop(e+.02)}
 s.__g=g;k.__g=kg;live.push(s,k);s.onended=()=>{live=live.filter(x=>x!==s&&x!==k)};
}
function strum(fs){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
 let k=0;fs.forEach((f,i)=>{if(f===null)return;pluck(440*Math.pow(2,((fs.tt||MB)[i]+f-69)/12),ac.currentTime+.02+k*.08,2.6,.35);k++})}catch(e){}}
const $nav=document.getElementById('nav'),$v=document.getElementById('v');
let goTop=false;
let TH='light';try{TH=localStorage.getItem('gt-theme')||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}
const applyTh=()=>document.documentElement.setAttribute('data-theme',TH);applyTh();applyTuning();
let lastSk='';try{const sx=JSON.parse(localStorage.getItem('gt-scale')||'null');if(sx&&GR[sx[0]]&&SC[sx[1]]){S.g=sx[0];S.t=sx[1]}}catch(e){}
function setTab(v){tab=v;try{if(location.hash!=='#'+v)location.hash=v}catch(e){}}
try{const h0=location.hash.slice(1);if(TABS[h0])tab=h0}catch(e){}
window.addEventListener('hashchange',()=>{const h=(location.hash||'#home').slice(1);if(TABS[h]&&h!==tab){tab=h;goTop=true;render()}});
const ICONS={
 chords:'<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g style="stroke:var(--fg)" stroke-width="2"><path d="M14 14V54M24 14V54M34 14V54M44 14V54M54 14V54"/><path d="M14 24H54M14 36H54M14 48H54" stroke-width="1.4"/><path d="M14 12H54" stroke-width="4.5"/></g><g style="fill:var(--hl)"><circle cx="24" cy="30" r="5"/><circle cx="34" cy="42" r="5"/><circle cx="44" cy="30" r="5"/></g></svg>',
 scales:'<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g style="stroke:var(--fg)" stroke-width="2"><path d="M8 18H56M8 29H56M8 40H56M8 51H56"/><path d="M8 13V56" stroke-width="4.5"/><path d="M22 14V55M36 14V55M50 14V55" stroke-width="1.4"/></g><g style="fill:var(--fg)"><circle cx="43" cy="51" r="4"/><circle cx="29" cy="40" r="4"/><circle cx="43" cy="40" r="4"/><circle cx="15" cy="29" r="4"/><circle cx="29" cy="29" r="4"/><circle cx="43" cy="18" r="4"/></g><circle cx="15" cy="51" r="5.5" style="fill:var(--hl)"/></svg>',
 tune:'<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g style="stroke:var(--fg)" stroke-width="3.2" stroke-linejoin="round"><path d="M24 8V30a8 8 0 0 0 16 0V8"/><path d="M32 38V56"/></g><g class="wave" style="stroke:var(--hl)" stroke-width="2.6"><path d="M15 16c-4 5-4 11 0 16"/><path d="M49 16c4 5 4 11 0 16"/><path d="M8 12c-6 8-6 17 0 25"/><path d="M56 12c6 8 6 17 0 25"/></g></svg>',

 tabs:'<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g style="stroke:var(--fg)" stroke-width="1.8"><path d="M8 12H56M8 22H56M8 32H56M8 42H56M8 52H56M8 62H56" transform="translate(0,-4)"/></g><g style="fill:var(--card)"><circle cx="20" cy="28" r="7"/><circle cx="34" cy="18" r="7"/><circle cx="47" cy="38" r="7"/></g><g style="fill:var(--hl);font:700 13px Instrument Sans,sans-serif;text-anchor:middle"><text x="20" y="32.5" style="fill:var(--hl);font:700 13px sans-serif;text-anchor:middle">5</text><text x="34" y="22.5" style="fill:var(--hl);font:700 13px sans-serif;text-anchor:middle">7</text><text x="47" y="42.5" style="fill:var(--hl);font:700 13px sans-serif;text-anchor:middle">0</text></g></svg>', metronome:'<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g style="stroke:var(--fg)" stroke-width="3" stroke-linejoin="round"><path d="M20 56L27 10H37L44 56Z"/><path d="M15 56H49"/></g><g class="pend"><path d="M32 46V16" style="stroke:var(--hl)" stroke-width="3"/><circle cx="32" cy="24" r="4.5" style="fill:var(--hl)"/></g></svg>'};
const LOGO='<svg class="logo" viewBox="0 0 324 84" role="img" aria-label="FretMo" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="6" width="78" height="72" rx="9" fill="var(--fg)"/><g fill="var(--bg)"><rect x="12" y="21" width="58" height="13" rx="6.5"/><rect x="12" y="50" width="58" height="13" rx="6.5"/></g><g stroke="var(--fg)" stroke-width="3" stroke-linecap="round"><path d="M26 21V34M41 21V34M56 21V34M26 50V63M41 50V63M56 50V63"/></g><g fill="var(--fg)"><circle cx="26" cy="3.5" r="3"/><circle cx="41" cy="3.5" r="3"/><circle cx="56" cy="3.5" r="3"/><circle cx="26" cy="80.5" r="3"/><circle cx="41" cy="80.5" r="3"/><circle cx="56" cy="80.5" r="3"/></g><g transform="translate(24,4)"><rect x="56" y="12" width="236" height="52" rx="8" fill="var(--board)"/><rect x="56" y="12" width="5" height="52" fill="var(--str)"/><g stroke="var(--fret)" stroke-width="1.6" opacity=".55"><path d="M100 12V64M146 12V64M190 12V64M232 12V64M270 12V64"/></g><g stroke="var(--fret)" opacity=".6"><path d="M61 19H292" stroke-width="1.2"/><path d="M61 26.6H292" stroke-width="1.2"/><path d="M61 34.2H292" stroke-width="1.2"/><path d="M61 41.8H292" stroke-width="1.2"/><path d="M61 49.4H292" stroke-width="1.2"/><path d="M61 57H292" stroke-width="1.2"/></g><text x="176" y="50" text-anchor="middle" style="font:700 35px Fraunces,Georgia,serif;letter-spacing:-.5px;fill:var(--dot)">Fret<tspan style="fill:var(--dotroot)">Mo</tspan></text></g></svg>';
function home(){
 const T=[['chords','Chords'],['scales','Scales'],['tune','Tune'],['metronome','Metronome'],['tabs','Tab writer']];
 return `<div class="grid"><input id="qs" value="${esc(qlast)}" placeholder="Quick search: C chord, D Ionian, E over C, tuner…" aria-label="Quick search" autocomplete="off" enterkeyhint="go"><button class="btn on" data-a="qgo">Go</button>${micBtn('qs')}</div>${qmsg?`<p class="mut">${esc(qmsg)}</p>`:''}<div class="home">${T.map(t=>`<button class="tile" data-a="tab" data-v="${t[0]}"><i class="ico">${ICONS[t[0]]}</i><b>${t[1]}</b></button>`).join('')}</div>
 
 
 <p style="margin-top:28px;text-align:center"><button class="lnk" data-a="tab" data-v="about">About and tips</button> · <button class="lnk" data-a="tab" data-v="settings">Settings</button></p>`;
}
function subNav(){
 const seg=a=>'<div class="seg" style="flex:1 1 100%;margin:0">'+a.map(([k,t])=>`<button class="sg ${k===tab?'on':''}" data-a="tab" data-v="${k}">${t}</button>`).join('')+'</div>';
 if(['chords','identify','saved','keys'].includes(tab)&&!(tab==='chords'&&C.r!==null))return seg([['chords','Find'],['identify','Identify'],['keys','Keys'],['saved','Saved']]);
 if(tab==='tabs'||tab==='savedtabs')return seg([['tabs','Write'],['savedtabs','Saved']]);
 if((tab==='scales'&&S.r===null)||tab==='savedscales')return seg([['scales','Find scales'],['savedscales','Saved']]);
 return '';
}
function crumb(){if(tab==='home')return '<p class="sub">The Pocket Guitar Toolkit</p>';let t={chords:'Chords',identify:'Chords › Identify a shape',saved:'Chords › Saved groups',keys:'Chords › Keys',scales:'Scales',savedscales:'Scales › Saved scales',tune:'Tune',metronome:'Metronome',tabs:'Tab writer',savedtabs:'Tab writer › Saved',about:'About and tips',settings:'Settings'}[tab];
 if(tab==='chords'&&C.r!==null)t+=' › '+N[C.r];if(tab==='scales'&&S.r!==null)t+=' › '+N[S.r];const tn=(['chords','identify','scales','saved'].includes(tab)&&!STD())?' · '+tuneName()+' tuning <button class="rst" data-a="treset">Reset</button>':'';return `<p class="crumb">${t}${tn}</p>`}
function chip(){return M.run&&tab!=='metronome'?'<button class="btn on chip" data-a="mstop">♪ Metronome running · Stop</button>':''}

/* iOS sound unlock: treat the page as media playback (plays with the silent switch on), resume interrupted audio, and say so if sound is blocked */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let SIL=null,unl=false,wtm=0;
function silentEl(){try{const n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i)};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);const a=new Audio('data:audio/wav;base64,'+btoa(s));a.loop=true;a.setAttribute('playsinline','');a.volume=.01;return a}catch(e){return null}}
function unlockAudio(){
 try{
  if(navigator.audioSession)navigator.audioSession.type='playback';
  if(IOS&&!SIL){SIL=silentEl();if(SIL)SIL.play().catch(()=>{})}
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state!=='running')ac.resume();
  const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0);
  unl=true;
 }catch(e){}
}
function soundCheck(){
 clearTimeout(wtm);
 wtm=setTimeout(()=>{if(ac&&ac.state!=='running'){const el=document.getElementById('sndwarn')||Object.assign(document.createElement('div'),{id:'sndwarn',className:'mut',role:'status'});el.textContent='Sound is blocked on this device. Tap the screen again. If it stays silent, check the silent switch (side of iPhone), the volume, and Bluetooth.';el.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:50;padding:10px 12px;border-radius:10px;background:var(--bg,#fff);border:1px solid currentColor;font-size:14px;text-align:center';el.onclick=()=>el.remove();document.body.appendChild(el);setTimeout(()=>el.remove(),7000)}else{const el=document.getElementById('sndwarn');if(el)el.remove()}},600)
}
['touchend','click','keydown'].forEach(t=>document.addEventListener(t,function f(){unlockAudio();soundCheck()},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac&&ac.state!=='running')try{ac.resume()}catch(e){}});










/* ===== Language and note names (display layer: saved data and the chord engine stay in English letters) ===== */
const LANGS=[['en','English'],['es','Español'],['de','Deutsch'],['fr','Français'],['pt','Português']];
const DICT={"es":{"Light":"Claro","Dark":"Oscuro","Colour Blind":"Daltonismo","Go":"Ir","Chords":"Acordes","Scales":"Escalas","Tune":"Afinar","Metronome":"Metrónomo","Tab writer":"Editor de tablaturas","About and tips":"Acerca de y consejos","The Pocket Guitar Toolkit":"La caja de herramientas de guitarra de bolsillo","Hide keys ▾":"Ocultar teclas ▾","Show keys ▴":"Mostrar teclas ▴","FretMo, home":"FretMo, inicio","Quick search":"Búsqueda rápida","Quick search: C chord, D Ionian, E over C, tuner…":"Búsqueda rápida: C chord, D Ionian, E over C, tuner…","Search by voice":"Buscar por voz","Listening, tap to cancel":"Escuchando, toca para cancelar","Tap to cancel":"Toca para cancelar","Muted string":"Cuerda silenciada","Delete":"Borrar","Hammer-on":"Ligado ascendente","Pull-off":"Ligado descendente","Bend":"Bending","Release":"Soltar","Slide up":"Deslizar hacia arriba","Slide down":"Deslizar hacia abajo","Move left":"Mover a la izquierda","Move right":"Mover a la derecha","Move up a string":"Subir una cuerda","Move down a string":"Bajar una cuerda","hammer-on ·":"ligado ascendente ·","pull-off ·":"ligado descendente ·","bend ·":"bending ·","release ·":"soltar ·","slide up ·":"deslizar arriba ·","slide down ·":"deslizar abajo ·","muted":"silenciada","Write":"Escribir","Saved":"Guardado","Tap a cell, then type a fret number. Stack numbers in one column for a chord.":"Toca una casilla y escribe un número de traste. Apila números en una columna para un acorde.","Tap a cell, then type a fret number. Put numbers in the same column on different strings for a chord.":"Toca una casilla y escribe un número de traste. Pon números en la misma columna en distintas cuerdas para un acorde.","Title":"Título","Tuning":"Afinación","Standard":"Estándar","Double drop D":"Doble drop D","Open G":"Sol abierto","Open D":"Re abierto","Open E":"Mi abierto","Open C":"Do abierto","Half step down":"Medio tono abajo","Full step down":"Un tono abajo","Capo":"Cejilla","Notes":"Notas","▶ Play":"▶ Reproducir","Loop":"Repetir","Plays from the selected column. Each column is one eighth note, so leave empty columns for rests. Bends, slides and vibrato are not played.":"Suena desde la columna seleccionada. Cada columna es una corchea, así que deja columnas vacías para los silencios. Los bendings, deslizamientos y el vibrato no suenan.","Chord name above the selected column":"Nombre del acorde sobre la columna seleccionada","Insert column":"Insertar columna","Delete column":"Borrar columna","Bar line":"Línea de compás","Add 4 columns":"Añadir 4 columnas","Clear column":"Vaciar columna","Clear all":"Vaciar todo","New":"Nuevo","Unsaved changes":"Cambios sin guardar","Saved tabs are kept in this browser on this device. See Saved to open them or download a backup.":"Las tablaturas guardadas se conservan en este navegador de este dispositivo. Ve a Guardado para abrirlas o descargar una copia de seguridad.","Export PDF":"Exportar PDF","Export text":"Exportar texto","Copy text":"Copiar texto","Name your tab":"Pon nombre a tu tablatura","None":"Ninguna","Tempo, feel, anything to remember":"Tempo, sensación, cualquier cosa que recordar","Tab editor":"Editor de tablatura","e.g. Am7":"p. ej. Am7","Undo":"Deshacer","Redo":"Rehacer","Save tab":"Guardar tablatura","Tab text":"Texto de la tablatura","Tab writer › Saved":"Editor de tablaturas › Guardado","Saved tabs are kept in this browser on this device. Download a backup now and then to be safe.":"Las tablaturas guardadas se conservan en este navegador de este dispositivo. Descarga una copia de seguridad de vez en cuando.","Download backup":"Descargar copia de seguridad","Restore from file":"Restaurar desde archivo","Nothing saved yet. Write a tab and tap the save button, and it will appear here.":"Aún no hay nada guardado. Escribe una tablatura y toca el botón de guardar, y aparecerá aquí.","is a pocket reference for guitarists: chord charts, scales, a tuner, a metronome and a tab writer, made to be quick to use.":"es una referencia de bolsillo para guitarristas: diagramas de acordes, escalas, afinador, metrónomo y editor de tablaturas, hecha para usarse rápido.","Tips":"Consejos","Hear a chord:":"Escuchar un acorde:","tap any chord diagram to hear it strummed. Double tap to hear it one string at a time, which is handy for finding a buzzing string.":"toca cualquier diagrama de acorde para oírlo rasgueado. Toca dos veces para oírlo cuerda por cuerda, lo que sirve para encontrar una cuerda que suena mal.","Quick search:":"Búsqueda rápida:","on Home, type what you want, such as C chord, D Ionian, E over C, tuner or metronome 6/8, and the app takes you straight there.":"en Inicio, escribe lo que quieras, como C chord, D Ionian, E over C, tuner o metronome 6/8, y la app te lleva directo. (La búsqueda entiende los términos en inglés.)","Voice:":"Voz:","Name a shape:":"Nombrar una forma:","Save chords:":"Guardar acordes:","Scales:":"Escalas:","Tuner:":"Afinador:","Other tunings:":"Otras afinaciones:","Metronome:":"Metrónomo:","Tab writer:":"Editor de tablaturas:","Getting around:":"Para moverte:","tap the title at the top to go back to Home. The Back button on your phone moves up one screen.":"toca el título de arriba para volver a Inicio. El botón Atrás del teléfono sube una pantalla.","Your data":"Tus datos","Find chords":"Buscar acordes","Identify":"Identificar","Show chord":"Mostrar acorde","Choose a key to see its chords.":"Elige una tonalidad para ver sus acordes.","Chord name":"Nombre del acorde","Try Bb major, F#m7 or E/C":"Prueba Bb major, F#m7 o E/C","Chord not recognised. Try Bb major, F#m7 or E/C.":"Acorde no reconocido. Prueba Bb major, F#m7 o E/C.","Chord not recognised. Try C major, Bb, F#m, D7 or E/C.":"Acorde no reconocido. Prueba C major, Bb, F#m, D7 o E/C.","Chords › Identify a shape":"Acordes › Identificar una forma","Place some notes to see the chord name.":"Coloca algunas notas para ver el nombre del acorde.","← Lower":"← Más grave","Higher →":"Más agudo →","Play":"Reproducir","Clear":"Borrar","Tap a fret to place a finger, and tap it again to lift it.":"Toca un traste para poner un dedo, y tócalo otra vez para quitarlo.","Tap above a string to switch it between muted (×) and open (○).":"Toca encima de una cuerda para alternar entre silenciada (×) y al aire (○).","Chord shape input":"Entrada de la forma del acorde","Save this shape to a group":"Guardar esta forma en un grupo","Save shape":"Guardar forma","Chords › Saved groups":"Acordes › Grupos guardados","+ New group":"+ Nuevo grupo","Expand all":"Expandir todo","Collapse all":"Contraer todo","Find scales":"Buscar escalas","Show scale":"Mostrar escala","Choose a key to see its scales.":"Elige una tonalidad para ver sus escalas.","Scale name":"Nombre de la escala","Try A dorian, Bb hirajoshi or E minor pentatonic":"Prueba A dorian, Bb hirajoshi o E minor pentatonic","Scale not recognised. Try A dorian, Bb hirajoshi or E minor pentatonic.":"Escala no reconocida. Prueba A dorian, Bb hirajoshi o E minor pentatonic.","Scales › Saved scales":"Escalas › Escalas guardadas","No saved scales yet. Open any scale and tap the floppy icon beside its name to save it here, together with the tuning you are using.":"Aún no hay escalas guardadas. Abre cualquier escala y toca el icono del disquete junto a su nombre para guardarla aquí, junto con la afinación que usas.","Choose a tuning, or set the note you want for each string with the pickers and the − and + buttons. Tap a note to hear it and tune to it, or double-tap to hold it until you tap it again.":"Elige una afinación, o fija la nota de cada cuerda con los selectores y los botones − y +. Toca una nota para oírla y afinar con ella, o toca dos veces para mantenerla hasta que la toques de nuevo.","6th":"6.ª","5th":"5.ª","4th":"4.ª","3rd":"3.ª","2nd":"2.ª","1st":"1.ª","Play all in turn":"Tocar todas en orden","Down a semitone":"Bajar un semitono","Up a semitone":"Subir un semitono","Reset to standard":"Volver a estándar","Saved tunings":"Afinaciones guardadas","Start":"Iniciar","Stop":"Parar","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going while you look at other screens.":"En compás simple cada clic es un pulso del número de abajo, y el primer pulso de cada compás se acentúa. En 6/8, 9/8 y 12/8 puedes sentir los pulsos en grupos de tres. Escribe cualquier tempo de 20 a 300 BPM. El metrónomo sigue sonando mientras miras otras pantallas.","Beats per minute":"Pulsos por minuto","Beats per bar":"Pulsos por compás","Note value of one beat":"Valor de nota de un pulso","Save these settings":"Guardar estos ajustes","Tap a chord to hear it strummed. Double tap to hear it one string at a time.":"Toca un acorde para oírlo rasgueado. Toca dos veces para oírlo cuerda por cuerda.","← All keys":"← Todas las tonalidades","More chords":"Más acordes","Slash chords":"Acordes con bajo","Open":"Al aire","Open shape":"Forma al aire","Zoom in on this chord":"Ampliar este acorde","Zoom in":"Ampliar","Chord diagram":"Diagrama de acorde","Show the notes, low to high":"Mostrar las notas, de graves a agudas","Other shape":"Otra forma","Save this chord to a group":"Guardar este acorde en un grupo","Save to a group":"Guardar en un grupo","Chord type":"Tipo de acorde","Major":"Mayor","Minor":"Menor","Minor 7":"Menor 7","Major 7":"Mayor 7","Dim":"Dism.","Dim 7":"Dism. 7","Aug":"Aum.","Bass note (the lowest note played)":"Nota del bajo (la nota más grave que suena)","Slash chords cover major, minor, 7, minor 7 and major 7 chords.":"Los acordes con bajo cubren acordes mayores, menores, de séptima, menores de séptima y mayores de séptima.","Main scales":"Escalas principales","Modes":"Modos","More scales":"Más escalas","Natural minor":"Menor natural","Major pentatonic":"Pentatónica mayor","Minor pentatonic":"Pentatónica menor","All notes":"Todas las notas","Ionian":"Jónico","Dorian":"Dórico","Phrygian":"Frigio","Lydian":"Lidio","Mixolydian":"Mixolidio","Aeolian":"Eolio","Locrian":"Locrio","Harmonic minor":"Menor armónica","Melodic minor":"Menor melódica","Egyptian":"Egipcia","Phrygian dominant":"Frigia dominante","Double harmonic":"Doble armónica","Hungarian minor":"Menor húngara","Persian":"Persa","Lydian dominant":"Lidia dominante","Altered":"Alterada","Whole tone":"Tonos enteros","Diminished":"Disminuida","Formula":"Fórmula","Larger dots are the root. Tap a dot to hear it.":"Los puntos grandes son la tónica. Toca un punto para oírlo.","Zoomed in. Tap a dot to hear it.":"Ampliado. Toca un punto para oírlo.","The most compact way to play that range. Tap a dot to hear it.":"La forma más compacta de tocar ese rango. Toca un punto para oírlo.","Box select":"Seleccionar zona","Choose range":"Elegir rango","Show whole fretboard":"Mostrar todo el mástil","Play scale up and down":"Tocar la escala subiendo y bajando","Save this scale with the current tuning":"Guardar esta escala con la afinación actual","Save scale":"Guardar escala","Fretboard":"Mástil","Tap one corner of the area you want to zoom into.":"Toca una esquina de la zona que quieres ampliar.","Now tap the opposite corner of the area.":"Ahora toca la esquina opuesta de la zona.","Tap the first note of the range.":"Toca la primera nota del rango.","Now tap the last note of the range.":"Ahora toca la última nota del rango.","tap the microphone beside a search box and say what you want, such as “B flat major” or “E over C”. Tap it again, or press Escape, to cancel.":"toca el micrófono junto a un cuadro de búsqueda y di lo que quieres, por ejemplo “B flat major” o “E over C” (en inglés). Tócalo otra vez, o pulsa Escape, para cancelar.","on the Identify screen, tap a chord shape onto the diagram and the app names it. The floppy icon beside Play adds it to your groups.":"en la pantalla Identificar, toca una forma de acorde en el diagrama y la app le pone nombre. El icono del disquete junto a Reproducir la añade a tus grupos.","use the floppy icon under any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"usa el icono del disquete bajo cualquier acorde para ponerlo en un grupo, quizá para una canción. Tocar en orden rasguea los acordes del grupo uno tras otro.","tap a dot to hear that note. Box select zooms into an area of the neck, and Choose range shows the most compact way to play between two notes. Tap Play scale again to stop it.":"toca un punto para oír esa nota. Seleccionar zona amplía un área del mástil, y Elegir rango muestra la forma más compacta de tocar entre dos notas. Toca Tocar la escala otra vez para detenerla.","tap a note to hear it. Double-tap to hold it, which repeats the note until you tap it again, so you can keep tuning without touching the screen.":"toca una nota para oírla. Toca dos veces para mantenerla: se repite hasta que la toques otra vez, así puedes seguir afinando sin tocar la pantalla.","choose one on the Tune screen, or set your own and save it, and the chords, scales and Identify screens follow it.":"elige una en la pantalla Afinar, o crea la tuya y guárdala, y las pantallas de acordes, escalas e Identificar la seguirán.","type any tempo and time signature. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three. Save settings you use often with the floppy icon. It keeps going while you look at other screens.":"escribe cualquier tempo y compás. En 6/8, 9/8 y 12/8 puedes sentir los pulsos en grupos de tres. Guarda con el icono del disquete los ajustes que uses a menudo. Sigue sonando mientras miras otras pantallas.","tap a cell on the six strings and type a fret number. Stack numbers in one column for a chord, and use the symbol keys for hammer-ons, bends, slides and vibrato. Play it back, save it, and export it as a PDF or text.":"toca una casilla de las seis cuerdas y escribe un número de traste. Apila números en una columna para un acorde y usa las teclas de símbolos para ligados, bendings, deslizamientos y vibrato. Reprodúcela, guárdala y expórtala como PDF o texto.","Saved groups, saved tabs, your tuning and your appearance choice are kept in this browser on this device. The app has no accounts and doesn’t send what you save anywhere. It loads its fonts from Google Fonts. If you use the microphone button, your browser’s speech recognition service handles the audio, which in some browsers means it is sent to the browser maker’s servers.":"Los grupos y tablaturas guardados, tu afinación y tu elección de apariencia se conservan en este navegador de este dispositivo. La app no tiene cuentas y no envía a ningún sitio lo que guardas. Carga sus fuentes desde Google Fonts. Si usas el botón del micrófono, el servicio de reconocimiento de voz de tu navegador procesa el audio, lo que en algunos navegadores significa que se envía a los servidores del fabricante del navegador.","FretMo · The Pocket Guitar Toolkit · Prototype version · © 2026 Ryan Sutcliffe. All rights reserved.":"FretMo · La caja de herramientas de guitarra de bolsillo · Versión prototipo · © 2026 Ryan Sutcliffe. Todos los derechos reservados.","Install it.":"Instálala.","On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and tap Install app (or the menu, then Add to Home screen). After the first visit it works offline.":"En iPhone, abre esta página en Safari, toca Compartir y luego Añadir a pantalla de inicio. En Android, ábrela en Chrome y toca Instalar app (o el menú y luego Añadir a pantalla de inicio). Tras la primera visita funciona sin conexión.","Added":"Añadido","Cancel":"Cancelar","Create":"Crear","Create group and save":"Crear grupo y guardar","Find":"Buscar","Copy":"Copiar","Remove":"Quitar","Remove saved":"Quitar guardado","Remove saved tuning":"Quitar afinación guardada","Rename":"Renombrar","Save name":"Guardar nombre","Delete group":"Borrar grupo","Tap again":"Toca otra vez","Tap again to clear":"Toca otra vez para vaciar","Tap again to delete group":"Toca otra vez para borrar el grupo","Tap again to remove":"Toca otra vez para quitar","Discard changes?":"¿Descartar cambios?","Done":"Hecho","Done adding":"Terminado","+ Add chords":"+ Añadir acordes","Play in order":"Tocar en orden","Copied to the clipboard.":"Copiado al portapapeles.","Copied.":"Copiado.","Could not copy.":"No se pudo copiar.","Could not delete.":"No se pudo borrar.","Could not make the PDF. Try Export text.":"No se pudo crear el PDF. Prueba Exportar texto.","Could not save the file here. Use Copy text instead.":"No se pudo guardar el archivo aquí. Usa Copiar texto.","Could not save. Try Export text instead.":"No se pudo guardar. Prueba Exportar texto.","Custom shape":"Forma personalizada","Custom tuning":"Afinación personalizada","My group":"Mi grupo","Didn’t catch that. Tap the mic and try again.":"No te he entendido. Toca el micrófono y prueba otra vez.","Voice search isn’t available here.":"La búsqueda por voz no está disponible aquí.","Voice search isn’t available right now.":"La búsqueda por voz no está disponible ahora.","Voice search needs an internet connection.":"La búsqueda por voz necesita conexión a internet.","The microphone is blocked here. Allow it in your browser settings, or type instead.":"El micrófono está bloqueado aquí. Permítelo en los ajustes del navegador, o escribe.","Download cancelled.":"Descarga cancelada.","Example riff (edit me)":"Riff de ejemplo (edítame)","Feel in groups of 3":"Sentir en grupos de 3","Groups of three: the BPM counts the group beats (the dotted beat), with soft clicks in between.":"Grupos de tres: los BPM cuentan los pulsos de grupo (el pulso con puntillo), con clics suaves entre medias.","Every click is one beat at the BPM shown.":"Cada clic es un pulso al BPM indicado.","Group name, e.g. Chorus":"Nombre del grupo, p. ej. Estribillo","Group name, e.g. Verse":"Nombre del grupo, p. ej. Estrofa","No chords yet":"Aún sin acordes","No chords yet.":"Aún sin acordes.","No groups yet.":"Aún no hay grupos.","No simple shape found.":"No se encontró una forma sencilla.","No standard chord name found for this shape.":"No hay un nombre de acorde estándar para esta forma.","No tabs found in that file.":"No hay tablaturas en ese archivo.","Not sure what to open. Try \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" or \"metronome 6/8\".":"No sé qué abrir. Prueba \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" o \"metronome 6/8\".","Nothing saved to back up yet.":"Aún no hay nada guardado para respaldar.","Only one note so far. Add more to name a chord.":"Solo hay una nota. Añade más para nombrar un acorde.","Pick a key, or type a chord above.":"Elige una tonalidad, o escribe un acorde arriba.","Saved scales":"Escalas guardadas","Saved tabs":"Tablaturas guardadas","Saved groups":"Grupos guardados","Saved settings":"Ajustes guardados","Saved. Find it under Saved tabs.":"Guardado. Búscalo en Tablaturas guardadas.","Select all and copy the text below.":"Selecciona todo y copia el texto de abajo.","Sound is blocked on this device. Tap the screen again. If it stays silent, check the silent switch (side of iPhone), the volume, and Bluetooth.":"El sonido está bloqueado en este dispositivo. Toca la pantalla otra vez. Si sigue sin sonar, revisa el interruptor de silencio (lateral del iPhone), el volumen y el Bluetooth.","Sound is not available in this browser.":"El sonido no está disponible en este navegador.","That file could not be read.":"No se pudo leer ese archivo.","The bottom number must be 1, 2, 4, 8, 16 or 32.":"El número de abajo debe ser 1, 2, 4, 8, 16 o 32.","This tab is at its length limit.":"Esta tablatura ha llegado a su límite de longitud.","Type a fret number first, then add the symbol.":"Escribe primero un número de traste y luego añade el símbolo.","Untitled tab":"Tablatura sin título","Zoom out":"Reducir","Could also be:":"También podría ser:","Restored":"Restaurado","Settings":"Ajustes","Language":"Idioma","Note names":"Nombres de notas","Appearance":"Apariencia","Letters (C D E F G A B)":"Letras (C D E F G A B)","German (H for B, B for Bb)":"Alemán (H por B, B por Bb)","Solfège (Do Re Mi Fa Sol La Si)":"Solfeo (Do Re Mi Fa Sol La Si)","Changes how notes and chords are shown. Saved chords and the search box still use letters.":"Cambia cómo se muestran las notas y los acordes. Los acordes guardados y el cuadro de búsqueda siguen usando letras.","Back to Home":"Volver a Inicio","low to high":"de graves a agudos","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going if you switch tabs, so come back here to stop it.":"En compás simple cada clic es un pulso del número de abajo, y el primer pulso de cada compás se acentúa. En 6/8, 9/8 y 12/8 puedes sentir los pulsos en grupos de tres. Escribe cualquier tempo de 20 a 300 BPM. El metrónomo sigue sonando si cambias de pestaña, así que vuelve aquí para pararlo.","Off":"No","major":"mayor","minor":"menor","Keys":"Tonalidades","Key helper":"Ayuda de tonalidad","Pick a key to see the chords that belong to it. They sound good together, so they are a good starting point for a song.":"Elige una tonalidad para ver los acordes que pertenecen a ella. Suenan bien juntos, así que son un buen punto de partida para una canción.","Add 7ths":"Añadir séptimas","Save all to a group":"Guardar todos en un grupo","Transpose":"Transponer","Make a transposed copy":"Crear una copia transpuesta","Your original group stays as it is. Chords use the easiest shape for their new name.":"Tu grupo original no cambia. Los acordes usan la forma más fácil para su nuevo nombre.","Capo one fret lower":"Cejilla un traste más abajo","Capo one fret higher":"Cejilla un traste más arriba","Capo off":"Sin cejilla","No capo":"Sin cejilla","Move the capo up to play easier shapes in this key.":"Sube la cejilla para tocar formas más fáciles en esta tonalidad.","Easy shapes for this key":"Formas fáciles para esta tonalidad","Tap tempo":"Marcar tempo","Count-in":"Cuenta previa","1 bar":"1 compás","2 bars":"2 compases","Speed trainer":"Entrenador de velocidad","BPM to add":"BPM a sumar","Every (bars)":"Cada (compases)","Up to (BPM)":"Hasta (BPM)","Every how many bars":"Cada cuántos compases","Stop speeding up at":"Dejar de acelerar en","Tap tempo works out the BPM from your taps. The count-in plays before the first bar. The speed trainer raises the tempo a little every few bars, so you can build up speed slowly.":"«Marcar tempo» calcula los BPM a partir de tus toques. La cuenta previa suena antes del primer compás. El entrenador de velocidad sube un poco el tempo cada pocos compases, para ganar velocidad poco a poco.","Play a drone":"Tocar un bordón","Stop drone":"Parar el bordón","Root only":"Solo la fundamental","Root and fifth":"Fundamental y quinta","A drone is a steady low note to play the scale against, so you hear how each note sounds in the key.":"Un bordón es una nota grave sostenida sobre la que tocar la escala, para oír cómo suena cada nota en la tonalidad.","Chords that fit this scale":"Acordes que encajan en esta escala","Triads":"Tríadas","7th chords":"Acordes de séptima","Tap a chord to see its shapes.":"Toca un acorde para ver sus formas.","Scales that fit this chord":"Escalas que encajan con este acorde","Same starting note":"Misma nota de inicio","Keys this chord belongs to":"Tonalidades a las que pertenece este acorde","Tap one to open it in Scales.":"Toca una para abrirla en Escalas.","None found.":"No se encontró ninguna.","Tap one to see its chords in Keys.":"Toca una para ver sus acordes en Tonalidades.","Tap a chord to see it here. Tap it again to close.":"Toca un acorde para verlo aquí. Tócalo otra vez para cerrarlo.","Full details":"Ver detalles","Save":"Guardar","Remove this chord from the group":"Quitar este acorde del grupo","Remove this chord":"Quitar este acorde","How it works":"Cómo funciona","A steady low note to play the scale against.":"Una nota grave sostenida para tocar la escala sobre ella.","use the floppy icon above any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"usa el icono del disquete sobre cualquier acorde para ponerlo en un grupo, quizá para una canción. Tocar en orden rasguea los acordes del grupo uno tras otro.","Keys:":"Tonalidades:","under Chords, Keys shows the chords that belong to any key. Add 7ths, play them in order or save them all to a group. Transpose a saved group to make a copy in another key.":"en Acordes, Tonalidades muestra los acordes que pertenecen a cualquier tonalidad. Añade séptimas, tócalos en orden o guárdalos todos en un grupo. Transpón un grupo guardado para hacer una copia en otra tonalidad.","Chords and scales:":"Acordes y escalas:","tap Scales under a chord to see the scales that fit it, and Keys to see the keys it belongs to. On a scale, tap any chord that fits to see it, and tap it again to close it.":"toca Escalas bajo un acorde para ver las escalas que encajan, y Tonalidades para ver a qué tonalidades pertenece. En una escala, toca cualquier acorde que encaje para verlo, y tócalo otra vez para cerrarlo.","Drone:":"Bordón:","on a scale, Play a drone holds the root note, or the root and fifth, so you can play the scale against it.":"en una escala, «Tocar un bordón» mantiene la fundamental, o la fundamental y la quinta, para que toques la escala sobre ella.","Practice tools:":"Herramientas de práctica:","the metronome has tap tempo, a count-in and a speed trainer that raises the tempo every few bars.":"el metrónomo tiene «Marcar tempo», cuenta previa y un entrenador de velocidad que sube el tempo cada pocos compases.","More":"Más"},"de":{"Light":"Hell","Dark":"Dunkel","Colour Blind":"Farbenblind","Go":"Los","Chords":"Akkorde","Scales":"Tonleitern","Tune":"Stimmen","Metronome":"Metronom","Tab writer":"Tabulatur-Editor","About and tips":"Info und Tipps","The Pocket Guitar Toolkit":"Das Gitarren-Werkzeug für die Hosentasche","Hide keys ▾":"Tasten ausblenden ▾","Show keys ▴":"Tasten einblenden ▴","FretMo, home":"FretMo, Startseite","Quick search":"Schnellsuche","Quick search: C chord, D Ionian, E over C, tuner…":"Schnellsuche: C chord, D Ionian, E over C, tuner…","Search by voice":"Per Sprache suchen","Listening, tap to cancel":"Ich höre zu, tippe zum Abbrechen","Tap to cancel":"Zum Abbrechen tippen","Muted string":"Gedämpfte Saite","Delete":"Löschen","Bend":"Bending","Release":"Zurückbiegen","Slide up":"Slide nach oben","Slide down":"Slide nach unten","Move left":"Nach links","Move right":"Nach rechts","Move up a string":"Eine Saite höher","Move down a string":"Eine Saite tiefer","hammer-on ·":"Hammer-on ·","pull-off ·":"Pull-off ·","bend ·":"Bending ·","release ·":"Zurückbiegen ·","slide up ·":"Slide hoch ·","slide down ·":"Slide runter ·","vibrato ·":"Vibrato ·","muted":"gedämpft","Write":"Schreiben","Saved":"Gespeichert","Tap a cell, then type a fret number. Stack numbers in one column for a chord.":"Tippe auf ein Feld und gib eine Bundzahl ein. Zahlen untereinander in einer Spalte ergeben einen Akkord.","Tap a cell, then type a fret number. Put numbers in the same column on different strings for a chord.":"Tippe auf ein Feld und gib eine Bundzahl ein. Zahlen in derselben Spalte auf verschiedenen Saiten ergeben einen Akkord.","Title":"Titel","Tuning":"Stimmung","Double drop D":"Double Drop D","Open G":"Offenes G","Open D":"Offenes D","Open E":"Offenes E","Open C":"Offenes C","Half step down":"Halbton tiefer","Full step down":"Ganzton tiefer","Capo":"Kapodaster","Notes":"Notizen","▶ Play":"▶ Abspielen","Loop":"Wiederholen","Plays from the selected column. Each column is one eighth note, so leave empty columns for rests. Bends, slides and vibrato are not played.":"Spielt ab der gewählten Spalte. Jede Spalte ist eine Achtelnote, lass also leere Spalten für Pausen. Bendings, Slides und Vibrato werden nicht gespielt.","Chord name above the selected column":"Akkordname über der gewählten Spalte","Insert column":"Spalte einfügen","Delete column":"Spalte löschen","Bar line":"Taktstrich","Add 4 columns":"4 Spalten hinzufügen","Clear column":"Spalte leeren","Clear all":"Alles leeren","New":"Neu","Unsaved changes":"Nicht gespeicherte Änderungen","Saved tabs are kept in this browser on this device. See Saved to open them or download a backup.":"Gespeicherte Tabs bleiben in diesem Browser auf diesem Gerät. Unter „Gespeichert“ kannst du sie öffnen oder eine Sicherung herunterladen.","Export PDF":"Als PDF exportieren","Export text":"Als Text exportieren","Copy text":"Text kopieren","Name your tab":"Gib deinem Tab einen Namen","None":"Keiner","Tempo, feel, anything to remember":"Tempo, Feeling, alles, was du dir merken willst","Tab editor":"Tab-Editor","e.g. Am7":"z. B. Am7","Undo":"Rückgängig","Redo":"Wiederholen","Save tab":"Tab speichern","Tab text":"Tab-Text","Tab writer › Saved":"Tabulatur-Editor › Gespeichert","Saved tabs are kept in this browser on this device. Download a backup now and then to be safe.":"Gespeicherte Tabs bleiben in diesem Browser auf diesem Gerät. Lade ab und zu eine Sicherung herunter.","Download backup":"Sicherung herunterladen","Restore from file":"Aus Datei wiederherstellen","Nothing saved yet. Write a tab and tap the save button, and it will appear here.":"Noch nichts gespeichert. Schreibe ein Tab und tippe auf Speichern, dann erscheint es hier.","is a pocket reference for guitarists: chord charts, scales, a tuner, a metronome and a tab writer, made to be quick to use.":"ist ein Nachschlagewerk für die Hosentasche für Gitarristen: Akkordtabellen, Tonleitern, ein Stimmgerät, ein Metronom und ein Tabulatur-Editor – schnell zu bedienen.","Tips":"Tipps","Hear a chord:":"Akkord anhören:","tap any chord diagram to hear it strummed. Double tap to hear it one string at a time, which is handy for finding a buzzing string.":"tippe auf ein Akkorddiagramm, um ihn angeschlagen zu hören. Doppeltippen spielt ihn Saite für Saite – praktisch, um eine scheppernde Saite zu finden.","Quick search:":"Schnellsuche:","on Home, type what you want, such as C chord, D Ionian, E over C, tuner or metronome 6/8, and the app takes you straight there.":"auf der Startseite einfach eintippen, was du willst, z. B. C chord, D Ionian, E over C, tuner oder metronome 6/8, und die App bringt dich direkt hin. (Die Suche versteht englische Begriffe.)","Voice:":"Sprache:","Name a shape:":"Griffbild benennen:","Save chords:":"Akkorde speichern:","Scales:":"Tonleitern:","Tuner:":"Stimmgerät:","Other tunings:":"Andere Stimmungen:","Metronome:":"Metronom:","Tab writer:":"Tabulatur-Editor:","Getting around:":"Navigation:","tap the title at the top to go back to Home. The Back button on your phone moves up one screen.":"tippe oben auf den Titel, um zur Startseite zu gehen. Die Zurück-Taste deines Telefons geht einen Bildschirm zurück.","Your data":"Deine Daten","Find chords":"Akkorde finden","Identify":"Erkennen","Show chord":"Akkord zeigen","Choose a key to see its chords.":"Wähle eine Tonart, um ihre Akkorde zu sehen.","Chord name":"Akkordname","Try Bb major, F#m7 or E/C":"Probiere Bb major, F#m7 oder E/C","Chord not recognised. Try Bb major, F#m7 or E/C.":"Akkord nicht erkannt. Probiere Bb major, F#m7 oder E/C.","Chord not recognised. Try C major, Bb, F#m, D7 or E/C.":"Akkord nicht erkannt. Probiere C major, Bb, F#m, D7 oder E/C.","Chords › Identify a shape":"Akkorde › Griffbild erkennen","Place some notes to see the chord name.":"Setze ein paar Töne, um den Akkordnamen zu sehen.","← Lower":"← Tiefer","Higher →":"Höher →","Play":"Abspielen","Clear":"Leeren","Tap a fret to place a finger, and tap it again to lift it.":"Tippe auf einen Bund, um einen Finger zu setzen, und nochmal, um ihn zu heben.","Tap above a string to switch it between muted (×) and open (○).":"Tippe über eine Saite, um zwischen gedämpft (×) und leer (○) zu wechseln.","Chord shape input":"Eingabe des Griffbilds","Save this shape to a group":"Dieses Griffbild in einer Gruppe speichern","Save shape":"Griffbild speichern","Chords › Saved groups":"Akkorde › Gespeicherte Gruppen","+ New group":"+ Neue Gruppe","Expand all":"Alle aufklappen","Collapse all":"Alle zuklappen","Find scales":"Tonleitern finden","Show scale":"Tonleiter zeigen","Choose a key to see its scales.":"Wähle eine Tonart, um ihre Tonleitern zu sehen.","Scale name":"Name der Tonleiter","Try A dorian, Bb hirajoshi or E minor pentatonic":"Probiere A dorian, Bb hirajoshi oder E minor pentatonic","Scale not recognised. Try A dorian, Bb hirajoshi or E minor pentatonic.":"Tonleiter nicht erkannt. Probiere A dorian, Bb hirajoshi oder E minor pentatonic.","Scales › Saved scales":"Tonleitern › Gespeicherte Tonleitern","No saved scales yet. Open any scale and tap the floppy icon beside its name to save it here, together with the tuning you are using.":"Noch keine gespeicherten Tonleitern. Öffne eine Tonleiter und tippe auf das Disketten-Symbol neben dem Namen, um sie samt deiner Stimmung hier zu speichern.","Choose a tuning, or set the note you want for each string with the pickers and the − and + buttons. Tap a note to hear it and tune to it, or double-tap to hold it until you tap it again.":"Wähle eine Stimmung oder stelle den Ton jeder Saite mit den Auswahlfeldern und den Tasten − und + ein. Tippe auf einen Ton, um ihn zu hören und danach zu stimmen, oder doppeltippe, um ihn zu halten, bis du erneut tippst.","6th":"6.","5th":"5.","4th":"4.","3rd":"3.","2nd":"2.","1st":"1.","Play all in turn":"Alle der Reihe nach spielen","Down a semitone":"Einen Halbton tiefer","Up a semitone":"Einen Halbton höher","Reset to standard":"Auf Standard zurücksetzen","Saved tunings":"Gespeicherte Stimmungen","Stop":"Stopp","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going while you look at other screens.":"Im einfachen Takt ist jeder Klick ein Schlag des unteren Wertes, und der erste Schlag jedes Takts wird betont. Bei 6/8, 9/8 und 12/8 kannst du die Schläge stattdessen in Dreiergruppen fühlen. Gib ein beliebiges Tempo von 20 bis 300 BPM ein. Das Metronom läuft weiter, während du andere Bildschirme ansiehst.","Beats per minute":"Schläge pro Minute","Beats per bar":"Schläge pro Takt","Note value of one beat":"Notenwert eines Schlags","Save these settings":"Diese Einstellungen speichern","Tap a chord to hear it strummed. Double tap to hear it one string at a time.":"Tippe auf einen Akkord, um ihn angeschlagen zu hören. Doppeltippen spielt ihn Saite für Saite.","← All keys":"← Alle Tonarten","More chords":"Weitere Akkorde","Slash chords":"Slash-Akkorde","Open":"Offen","Open shape":"Offene Form","Zoom in on this chord":"Diesen Akkord vergrößern","Zoom in":"Vergrößern","Chord diagram":"Akkorddiagramm","Show the notes, low to high":"Töne anzeigen, von tief nach hoch","Other shape":"Andere Form","Save this chord to a group":"Diesen Akkord in einer Gruppe speichern","Save to a group":"In einer Gruppe speichern","Chord type":"Akkordtyp","Major":"Dur","Minor":"Moll","Minor 7":"Moll 7","Major 7":"Dur 7","Dim":"Verm.","Dim 7":"Verm. 7","Aug":"Übermäßig","Bass note (the lowest note played)":"Basston (der tiefste gespielte Ton)","Slash chords cover major, minor, 7, minor 7 and major 7 chords.":"Slash-Akkorde gibt es für Dur, Moll, 7, Moll 7 und Dur 7.","Main scales":"Hauptskalen","Modes":"Modi","More scales":"Weitere Tonleitern","Natural minor":"Natürliches Moll","Major pentatonic":"Dur-Pentatonik","Minor pentatonic":"Moll-Pentatonik","All notes":"Alle Töne","Ionian":"Ionisch","Dorian":"Dorisch","Phrygian":"Phrygisch","Lydian":"Lydisch","Mixolydian":"Mixolydisch","Aeolian":"Äolisch","Locrian":"Lokrisch","Harmonic minor":"Harmonisch Moll","Melodic minor":"Melodisch Moll","Egyptian":"Ägyptisch","Phrygian dominant":"Phrygisch dominant","Double harmonic":"Doppelt harmonisch","Hungarian minor":"Ungarisch Moll","Persian":"Persisch","Lydian dominant":"Lydisch dominant","Altered":"Alteriert","Whole tone":"Ganztonleiter","Diminished":"Verminderte","Formula":"Formel","Larger dots are the root. Tap a dot to hear it.":"Größere Punkte sind der Grundton. Tippe auf einen Punkt, um ihn zu hören.","Zoomed in. Tap a dot to hear it.":"Vergrößert. Tippe auf einen Punkt, um ihn zu hören.","The most compact way to play that range. Tap a dot to hear it.":"Die kompakteste Art, diesen Bereich zu spielen. Tippe auf einen Punkt, um ihn zu hören.","Box select":"Bereich wählen","Choose range":"Bereich festlegen","Show whole fretboard":"Ganzes Griffbrett zeigen","Play scale up and down":"Tonleiter auf- und abwärts spielen","Save this scale with the current tuning":"Diese Tonleiter mit der aktuellen Stimmung speichern","Save scale":"Tonleiter speichern","Fretboard":"Griffbrett","Tap one corner of the area you want to zoom into.":"Tippe auf eine Ecke des Bereichs, den du vergrößern willst.","Now tap the opposite corner of the area.":"Tippe jetzt auf die gegenüberliegende Ecke.","Tap the first note of the range.":"Tippe auf den ersten Ton des Bereichs.","Now tap the last note of the range.":"Tippe jetzt auf den letzten Ton des Bereichs.","tap the microphone beside a search box and say what you want, such as “B flat major” or “E over C”. Tap it again, or press Escape, to cancel.":"tippe auf das Mikrofon neben einem Suchfeld und sage, was du willst, z. B. „B flat major“ oder „E over C“ (auf Englisch). Tippe erneut oder drücke Esc, um abzubrechen.","on the Identify screen, tap a chord shape onto the diagram and the app names it. The floppy icon beside Play adds it to your groups.":"im Bildschirm „Erkennen“ tippst du ein Akkordgriffbild ins Diagramm, und die App benennt es. Das Disketten-Symbol neben „Abspielen“ fügt es deinen Gruppen hinzu.","use the floppy icon under any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"nutze das Disketten-Symbol unter einem Akkord, um ihn in eine Gruppe zu legen, etwa für einen Song. „In Reihenfolge spielen“ schlägt die Akkorde der Gruppe nacheinander an.","tap a dot to hear that note. Box select zooms into an area of the neck, and Choose range shows the most compact way to play between two notes. Tap Play scale again to stop it.":"tippe auf einen Punkt, um den Ton zu hören. „Bereich wählen“ vergrößert einen Teil des Griffbretts, und „Bereich festlegen“ zeigt die kompakteste Art, zwischen zwei Tönen zu spielen. Tippe erneut auf „Tonleiter spielen“, um zu stoppen.","tap a note to hear it. Double-tap to hold it, which repeats the note until you tap it again, so you can keep tuning without touching the screen.":"tippe auf einen Ton, um ihn zu hören. Doppeltippen hält ihn: Er wird wiederholt, bis du erneut tippst – so kannst du weiter stimmen, ohne den Bildschirm zu berühren.","choose one on the Tune screen, or set your own and save it, and the chords, scales and Identify screens follow it.":"wähle eine im Bildschirm „Stimmen“ oder lege deine eigene fest und speichere sie – Akkorde, Tonleitern und „Erkennen“ richten sich danach.","type any tempo and time signature. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three. Save settings you use often with the floppy icon. It keeps going while you look at other screens.":"gib ein beliebiges Tempo und eine Taktart ein. Bei 6/8, 9/8 und 12/8 kannst du die Schläge in Dreiergruppen fühlen. Speichere oft genutzte Einstellungen mit dem Disketten-Symbol. Es läuft weiter, während du andere Bildschirme ansiehst.","tap a cell on the six strings and type a fret number. Stack numbers in one column for a chord, and use the symbol keys for hammer-ons, bends, slides and vibrato. Play it back, save it, and export it as a PDF or text.":"tippe auf ein Feld der sechs Saiten und gib eine Bundzahl ein. Zahlen untereinander ergeben einen Akkord; mit den Symboltasten setzt du Hammer-ons, Bendings, Slides und Vibrato. Spiele es ab, speichere es und exportiere es als PDF oder Text.","Saved groups, saved tabs, your tuning and your appearance choice are kept in this browser on this device. The app has no accounts and doesn’t send what you save anywhere. It loads its fonts from Google Fonts. If you use the microphone button, your browser’s speech recognition service handles the audio, which in some browsers means it is sent to the browser maker’s servers.":"Gespeicherte Gruppen, gespeicherte Tabs, deine Stimmung und deine Darstellungswahl bleiben in diesem Browser auf diesem Gerät. Die App hat keine Konten und sendet nichts, was du speicherst, irgendwohin. Sie lädt ihre Schriften von Google Fonts. Wenn du die Mikrofon-Taste benutzt, verarbeitet der Spracherkennungsdienst deines Browsers das Audio – in manchen Browsern wird es dabei an die Server des Browserherstellers gesendet.","FretMo · The Pocket Guitar Toolkit · Prototype version · © 2026 Ryan Sutcliffe. All rights reserved.":"FretMo · Das Gitarren-Werkzeug für die Hosentasche · Prototyp-Version · © 2026 Ryan Sutcliffe. Alle Rechte vorbehalten.","Install it.":"Installieren.","On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and tap Install app (or the menu, then Add to Home screen). After the first visit it works offline.":"Öffne diese Seite auf dem iPhone in Safari, tippe auf Teilen und dann auf „Zum Home-Bildschirm“. Öffne sie auf Android in Chrome und tippe auf „App installieren“ (oder im Menü auf „Zum Startbildschirm hinzufügen“). Nach dem ersten Besuch funktioniert sie offline.","Added":"Hinzugefügt","Cancel":"Abbrechen","Create":"Erstellen","Create group and save":"Gruppe erstellen und speichern","Find":"Finden","Copy":"Kopieren","Remove":"Entfernen","Remove saved":"Gespeichertes entfernen","Remove saved tuning":"Gespeicherte Stimmung entfernen","Rename":"Umbenennen","Save name":"Namen speichern","Delete group":"Gruppe löschen","Tap again":"Nochmal tippen","Tap again to clear":"Zum Leeren nochmal tippen","Tap again to delete group":"Zum Löschen der Gruppe nochmal tippen","Tap again to remove":"Zum Entfernen nochmal tippen","Discard changes?":"Änderungen verwerfen?","Done":"Fertig","Done adding":"Fertig","+ Add chords":"+ Akkorde hinzufügen","Play in order":"In Reihenfolge spielen","Copied to the clipboard.":"In die Zwischenablage kopiert.","Copied.":"Kopiert.","Could not copy.":"Kopieren nicht möglich.","Could not delete.":"Löschen nicht möglich.","Could not make the PDF. Try Export text.":"PDF konnte nicht erstellt werden. Probiere „Als Text exportieren“.","Could not save the file here. Use Copy text instead.":"Die Datei konnte hier nicht gespeichert werden. Nutze „Text kopieren“.","Could not save. Try Export text instead.":"Speichern nicht möglich. Probiere „Als Text exportieren“.","Custom shape":"Eigenes Griffbild","Custom tuning":"Eigene Stimmung","My group":"Meine Gruppe","Didn’t catch that. Tap the mic and try again.":"Das habe ich nicht verstanden. Tippe auf das Mikrofon und versuche es nochmal.","Voice search isn’t available here.":"Die Sprachsuche ist hier nicht verfügbar.","Voice search isn’t available right now.":"Die Sprachsuche ist gerade nicht verfügbar.","Voice search needs an internet connection.":"Die Sprachsuche braucht eine Internetverbindung.","The microphone is blocked here. Allow it in your browser settings, or type instead.":"Das Mikrofon ist hier blockiert. Erlaube es in den Browser-Einstellungen oder tippe stattdessen.","Download cancelled.":"Download abgebrochen.","Example riff (edit me)":"Beispiel-Riff (bearbeite mich)","Feel in groups of 3":"In Dreiergruppen fühlen","Groups of three: the BPM counts the group beats (the dotted beat), with soft clicks in between.":"Dreiergruppen: Die BPM zählen die Gruppenschläge (die punktierte Zählzeit), dazwischen leise Klicks.","Every click is one beat at the BPM shown.":"Jeder Klick ist ein Schlag im angezeigten Tempo.","Group name, e.g. Chorus":"Gruppenname, z. B. Refrain","Group name, e.g. Verse":"Gruppenname, z. B. Strophe","No chords yet":"Noch keine Akkorde","No chords yet.":"Noch keine Akkorde.","No groups yet.":"Noch keine Gruppen.","No simple shape found.":"Kein einfaches Griffbild gefunden.","No standard chord name found for this shape.":"Für dieses Griffbild wurde kein Standard-Akkordname gefunden.","No tabs found in that file.":"In dieser Datei wurden keine Tabs gefunden.","Not sure what to open. Try \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" or \"metronome 6/8\".":"Ich weiß nicht, was ich öffnen soll. Probiere \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" oder \"metronome 6/8\".","Nothing saved to back up yet.":"Noch nichts zum Sichern gespeichert.","Only one note so far. Add more to name a chord.":"Bisher nur ein Ton. Füge mehr hinzu, um einen Akkord zu benennen.","Pick a key, or type a chord above.":"Wähle eine Tonart oder tippe oben einen Akkord ein.","Saved scales":"Gespeicherte Tonleitern","Saved tabs":"Gespeicherte Tabs","Saved groups":"Gespeicherte Gruppen","Saved settings":"Gespeicherte Einstellungen","Saved. Find it under Saved tabs.":"Gespeichert. Du findest es unter „Gespeicherte Tabs“.","Select all and copy the text below.":"Markiere den Text unten ganz und kopiere ihn.","Sound is blocked on this device. Tap the screen again. If it stays silent, check the silent switch (side of iPhone), the volume, and Bluetooth.":"Der Ton ist auf diesem Gerät blockiert. Tippe nochmal auf den Bildschirm. Bleibt es stumm, prüfe den Stummschalter (seitlich am iPhone), die Lautstärke und Bluetooth.","Sound is not available in this browser.":"Ton ist in diesem Browser nicht verfügbar.","That file could not be read.":"Diese Datei konnte nicht gelesen werden.","The bottom number must be 1, 2, 4, 8, 16 or 32.":"Die untere Zahl muss 1, 2, 4, 8, 16 oder 32 sein.","This tab is at its length limit.":"Dieses Tab hat seine Längengrenze erreicht.","Type a fret number first, then add the symbol.":"Gib zuerst eine Bundzahl ein und füge dann das Symbol hinzu.","Untitled tab":"Unbenanntes Tab","Zoom out":"Verkleinern","Could also be:":"Könnte auch sein:","Restored":"Wiederhergestellt","Settings":"Einstellungen","Language":"Sprache","Note names":"Notennamen","Appearance":"Darstellung","Letters (C D E F G A B)":"Buchstaben (C D E F G A B)","German (H for B, B for Bb)":"Deutsch (H statt B, B statt Bb)","Changes how notes and chords are shown. Saved chords and the search box still use letters.":"Ändert, wie Töne und Akkorde angezeigt werden. Gespeicherte Akkorde und das Suchfeld verwenden weiterhin Buchstaben.","Back to Home":"Zurück zur Startseite","low to high":"von tief nach hoch","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going if you switch tabs, so come back here to stop it.":"Im einfachen Takt ist jeder Klick ein Schlag des unteren Wertes, und der erste Schlag jedes Takts wird betont. Bei 6/8, 9/8 und 12/8 kannst du die Schläge stattdessen in Dreiergruppen fühlen. Gib ein beliebiges Tempo von 20 bis 300 BPM ein. Das Metronom läuft weiter, wenn du den Tab wechselst – komm also hierher zurück, um es zu stoppen.","Off":"Aus","major":"Dur","minor":"Moll","Keys":"Tonarten","Key helper":"Tonart-Helfer","Pick a key to see the chords that belong to it. They sound good together, so they are a good starting point for a song.":"Wähle eine Tonart, um ihre Akkorde zu sehen. Sie klingen gut zusammen und sind ein guter Startpunkt für einen Song.","Add 7ths":"7er-Akkorde","Save all to a group":"Alle in einer Gruppe speichern","Transpose":"Transponieren","Make a transposed copy":"Transponierte Kopie erstellen","Your original group stays as it is. Chords use the easiest shape for their new name.":"Deine ursprüngliche Gruppe bleibt unverändert. Die Akkorde nutzen das einfachste Griffbild für ihren neuen Namen.","Capo one fret lower":"Kapo einen Bund tiefer","Capo one fret higher":"Kapo einen Bund höher","Capo off":"Kein Kapo","No capo":"Kein Kapo","Move the capo up to play easier shapes in this key.":"Setze den Kapo höher, um in dieser Tonart einfachere Griffe zu spielen.","Easy shapes for this key":"Einfache Griffe für diese Tonart","Tap tempo":"Tempo tippen","Count-in":"Einzähler","1 bar":"1 Takt","2 bars":"2 Takte","Speed trainer":"Tempo-Trainer","BPM to add":"BPM dazu","Every (bars)":"Alle (Takte)","Up to (BPM)":"Bis (BPM)","Every how many bars":"Nach wie vielen Takten","Stop speeding up at":"Nicht schneller als","Tap tempo works out the BPM from your taps. The count-in plays before the first bar. The speed trainer raises the tempo a little every few bars, so you can build up speed slowly.":"«Tempo tippen» berechnet die BPM aus deinen Taps. Der Einzähler läuft vor dem ersten Takt. Der Tempo-Trainer erhöht das Tempo alle paar Takte ein wenig, damit du langsam schneller wirst.","Play a drone":"Bordun spielen","Stop drone":"Bordun stoppen","Root only":"Nur Grundton","Root and fifth":"Grundton und Quinte","A drone is a steady low note to play the scale against, so you hear how each note sounds in the key.":"Ein Bordun ist ein gleichbleibender tiefer Ton, zu dem du die Tonleiter spielst, damit du hörst, wie jeder Ton in der Tonart klingt.","Chords that fit this scale":"Akkorde, die zu dieser Tonleiter passen","Triads":"Dreiklänge","7th chords":"Septakkorde","Tap a chord to see its shapes.":"Tippe einen Akkord an, um seine Griffbilder zu sehen.","Scales that fit this chord":"Tonleitern, die zu diesem Akkord passen","Same starting note":"Gleicher Anfangston","Keys this chord belongs to":"Tonarten, zu denen dieser Akkord gehört","Tap one to open it in Scales.":"Tippe eine an, um sie bei Tonleitern zu öffnen.","None found.":"Keine gefunden.","Tap one to see its chords in Keys.":"Tippe eine an, um ihre Akkorde bei Tonarten zu sehen.","Tap a chord to see it here. Tap it again to close.":"Tippe einen Akkord an, um ihn hier zu sehen. Tippe erneut, um ihn zu schließen.","Full details":"Alle Details","Save":"Speichern","Remove this chord from the group":"Diesen Akkord aus der Gruppe entfernen","Remove this chord":"Diesen Akkord entfernen","How it works":"So funktioniert es","A steady low note to play the scale against.":"Ein gleichbleibender tiefer Ton, zu dem du die Tonleiter spielst.","use the floppy icon above any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"nutze das Disketten-Symbol über einem Akkord, um ihn in eine Gruppe zu legen, etwa für einen Song. „In Reihenfolge spielen“ schlägt die Akkorde der Gruppe nacheinander an.","Keys:":"Tonarten:","under Chords, Keys shows the chords that belong to any key. Add 7ths, play them in order or save them all to a group. Transpose a saved group to make a copy in another key.":"Unter Akkorde zeigt „Tonarten“ die Akkorde jeder Tonart. Füge 7er-Akkorde hinzu, spiele sie der Reihe nach oder speichere alle in einer Gruppe. Transponiere eine gespeicherte Gruppe, um eine Kopie in einer anderen Tonart zu erstellen.","Chords and scales:":"Akkorde und Tonleitern:","tap Scales under a chord to see the scales that fit it, and Keys to see the keys it belongs to. On a scale, tap any chord that fits to see it, and tap it again to close it.":"tippe unter einem Akkord auf „Tonleitern“, um passende Tonleitern zu sehen, und auf „Tonarten“, um zu sehen, zu welchen Tonarten er gehört. Tippe bei einer Tonleiter auf einen passenden Akkord, um ihn zu sehen, und erneut, um ihn zu schließen.","Drone:":"Bordun:","on a scale, Play a drone holds the root note, or the root and fifth, so you can play the scale against it.":"Bei einer Tonleiter hält „Bordun spielen“ den Grundton oder Grundton und Quinte, damit du die Tonleiter dazu spielen kannst.","Practice tools:":"Übungswerkzeuge:","the metronome has tap tempo, a count-in and a speed trainer that raises the tempo every few bars.":"das Metronom hat „Tempo tippen“, einen Einzähler und einen Tempo-Trainer, der das Tempo alle paar Takte erhöht.","More":"Mehr"},"fr":{"Light":"Clair","Dark":"Sombre","Colour Blind":"Daltonisme","Go":"Aller","Chords":"Accords","Scales":"Gammes","Tune":"Accorder","Metronome":"Métronome","Tab writer":"Éditeur de tablatures","About and tips":"À propos et astuces","The Pocket Guitar Toolkit":"La boîte à outils de poche du guitariste","Hide keys ▾":"Masquer les touches ▾","Show keys ▴":"Afficher les touches ▴","FretMo, home":"FretMo, accueil","Quick search":"Recherche rapide","Quick search: C chord, D Ionian, E over C, tuner…":"Recherche rapide : C chord, D Ionian, E over C, tuner…","Search by voice":"Recherche vocale","Listening, tap to cancel":"J’écoute, touchez pour annuler","Tap to cancel":"Touchez pour annuler","Muted string":"Corde étouffée","Delete":"Effacer","Release":"Relâcher","Slide up":"Glissando montant","Slide down":"Glissando descendant","Move left":"Aller à gauche","Move right":"Aller à droite","Move up a string":"Monter d’une corde","Move down a string":"Descendre d’une corde","release ·":"relâcher ·","slide up ·":"glissando montant ·","slide down ·":"glissando descendant ·","muted":"étouffée","Write":"Écrire","Saved":"Enregistré","Tap a cell, then type a fret number. Stack numbers in one column for a chord.":"Touchez une case, puis saisissez un numéro de case. Empilez les chiffres dans une colonne pour un accord.","Tap a cell, then type a fret number. Put numbers in the same column on different strings for a chord.":"Touchez une case, puis saisissez un numéro de case. Placez des chiffres dans la même colonne sur des cordes différentes pour un accord.","Title":"Titre","Tuning":"Accordage","Open G":"Sol ouvert","Open D":"Ré ouvert","Open E":"Mi ouvert","Open C":"Do ouvert","Half step down":"Demi-ton plus bas","Full step down":"Un ton plus bas","Capo":"Capodastre","▶ Play":"▶ Lire","Loop":"Boucle","Plays from the selected column. Each column is one eighth note, so leave empty columns for rests. Bends, slides and vibrato are not played.":"Lit à partir de la colonne sélectionnée. Chaque colonne est une croche : laissez des colonnes vides pour les silences. Les bends, glissandos et vibratos ne sont pas joués.","Chord name above the selected column":"Nom de l’accord au-dessus de la colonne sélectionnée","Insert column":"Insérer une colonne","Delete column":"Supprimer la colonne","Bar line":"Barre de mesure","Add 4 columns":"Ajouter 4 colonnes","Clear column":"Vider la colonne","Clear all":"Tout vider","New":"Nouveau","Unsaved changes":"Modifications non enregistrées","Saved tabs are kept in this browser on this device. See Saved to open them or download a backup.":"Les tablatures enregistrées restent dans ce navigateur, sur cet appareil. Ouvrez « Enregistré » pour les ouvrir ou télécharger une sauvegarde.","Export PDF":"Exporter en PDF","Export text":"Exporter en texte","Copy text":"Copier le texte","Name your tab":"Nommez votre tablature","None":"Aucun","Tempo, feel, anything to remember":"Tempo, feeling, tout ce dont il faut se souvenir","Tab editor":"Éditeur de tablature","e.g. Am7":"p. ex. Am7","Undo":"Annuler","Redo":"Rétablir","Save tab":"Enregistrer la tablature","Tab text":"Texte de la tablature","Tab writer › Saved":"Éditeur de tablatures › Enregistré","Saved tabs are kept in this browser on this device. Download a backup now and then to be safe.":"Les tablatures enregistrées restent dans ce navigateur, sur cet appareil. Téléchargez une sauvegarde de temps en temps.","Download backup":"Télécharger une sauvegarde","Restore from file":"Restaurer depuis un fichier","Nothing saved yet. Write a tab and tap the save button, and it will appear here.":"Rien d’enregistré pour l’instant. Écrivez une tablature et touchez le bouton d’enregistrement : elle apparaîtra ici.","is a pocket reference for guitarists: chord charts, scales, a tuner, a metronome and a tab writer, made to be quick to use.":"est un aide-mémoire de poche pour guitaristes : grilles d’accords, gammes, accordeur, métronome et éditeur de tablatures, conçu pour être rapide à utiliser.","Tips":"Astuces","Hear a chord:":"Écouter un accord :","tap any chord diagram to hear it strummed. Double tap to hear it one string at a time, which is handy for finding a buzzing string.":"touchez un diagramme d’accord pour l’entendre gratté. Touchez deux fois pour l’entendre corde par corde, pratique pour trouver une corde qui vibre mal.","Quick search:":"Recherche rapide :","on Home, type what you want, such as C chord, D Ionian, E over C, tuner or metronome 6/8, and the app takes you straight there.":"sur l’accueil, saisissez ce que vous voulez, par exemple C chord, D Ionian, E over C, tuner ou metronome 6/8, et l’appli vous y emmène. (La recherche comprend les termes anglais.)","Voice:":"Voix :","Name a shape:":"Nommer une forme :","Save chords:":"Enregistrer des accords :","Scales:":"Gammes :","Tuner:":"Accordeur :","Other tunings:":"Autres accordages :","Metronome:":"Métronome :","Tab writer:":"Éditeur de tablatures :","Getting around:":"Se repérer :","tap the title at the top to go back to Home. The Back button on your phone moves up one screen.":"touchez le titre en haut pour revenir à l’accueil. Le bouton Retour du téléphone remonte d’un écran.","Your data":"Vos données","Find chords":"Trouver des accords","Identify":"Identifier","Show chord":"Afficher l’accord","Choose a key to see its chords.":"Choisissez une tonalité pour voir ses accords.","Chord name":"Nom de l’accord","Try Bb major, F#m7 or E/C":"Essayez Bb major, F#m7 ou E/C","Chord not recognised. Try Bb major, F#m7 or E/C.":"Accord non reconnu. Essayez Bb major, F#m7 ou E/C.","Chord not recognised. Try C major, Bb, F#m, D7 or E/C.":"Accord non reconnu. Essayez C major, Bb, F#m, D7 ou E/C.","Chords › Identify a shape":"Accords › Identifier une forme","Place some notes to see the chord name.":"Placez quelques notes pour voir le nom de l’accord.","← Lower":"← Plus grave","Higher →":"Plus aigu →","Play":"Lire","Clear":"Effacer","Tap a fret to place a finger, and tap it again to lift it.":"Touchez une case pour poser un doigt, et touchez-la encore pour le lever.","Tap above a string to switch it between muted (×) and open (○).":"Touchez au-dessus d’une corde pour basculer entre étouffée (×) et à vide (○).","Chord shape input":"Saisie de la forme d’accord","Save this shape to a group":"Enregistrer cette forme dans un groupe","Save shape":"Enregistrer la forme","Chords › Saved groups":"Accords › Groupes enregistrés","+ New group":"+ Nouveau groupe","Expand all":"Tout déplier","Collapse all":"Tout replier","Find scales":"Trouver des gammes","Show scale":"Afficher la gamme","Choose a key to see its scales.":"Choisissez une tonalité pour voir ses gammes.","Scale name":"Nom de la gamme","Try A dorian, Bb hirajoshi or E minor pentatonic":"Essayez A dorian, Bb hirajoshi ou E minor pentatonic","Scale not recognised. Try A dorian, Bb hirajoshi or E minor pentatonic.":"Gamme non reconnue. Essayez A dorian, Bb hirajoshi ou E minor pentatonic.","Scales › Saved scales":"Gammes › Gammes enregistrées","No saved scales yet. Open any scale and tap the floppy icon beside its name to save it here, together with the tuning you are using.":"Aucune gamme enregistrée. Ouvrez une gamme et touchez la disquette à côté de son nom pour l’enregistrer ici, avec l’accordage utilisé.","Choose a tuning, or set the note you want for each string with the pickers and the − and + buttons. Tap a note to hear it and tune to it, or double-tap to hold it until you tap it again.":"Choisissez un accordage, ou réglez la note de chaque corde avec les sélecteurs et les boutons − et +. Touchez une note pour l’entendre et vous accorder dessus, ou touchez deux fois pour la maintenir jusqu’à un nouveau toucher.","6th":"6e","5th":"5e","4th":"4e","3rd":"3e","2nd":"2e","1st":"1re","Play all in turn":"Toutes à la suite","Down a semitone":"Un demi-ton plus bas","Up a semitone":"Un demi-ton plus haut","Reset to standard":"Revenir au standard","Saved tunings":"Accordages enregistrés","Start":"Démarrer","Stop":"Arrêter","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going while you look at other screens.":"En mesure simple, chaque clic est un temps de la valeur du bas, et le premier temps de chaque mesure est accentué. En 6/8, 9/8 et 12/8, vous pouvez sentir les temps par groupes de trois. Saisissez n’importe quel tempo de 20 à 300 BPM. Le métronome continue pendant que vous regardez d’autres écrans.","Beats per minute":"Battements par minute","Beats per bar":"Temps par mesure","Note value of one beat":"Valeur de note d’un temps","Save these settings":"Enregistrer ces réglages","Tap a chord to hear it strummed. Double tap to hear it one string at a time.":"Touchez un accord pour l’entendre gratté. Touchez deux fois pour l’entendre corde par corde.","← All keys":"← Toutes les tonalités","More chords":"Plus d’accords","Slash chords":"Accords avec basse","Open":"À vide","Open shape":"Forme à vide","Zoom in on this chord":"Agrandir cet accord","Zoom in":"Agrandir","Chord diagram":"Diagramme d’accord","Show the notes, low to high":"Afficher les notes, du grave à l’aigu","Other shape":"Autre forme","Save this chord to a group":"Enregistrer cet accord dans un groupe","Save to a group":"Enregistrer dans un groupe","Chord type":"Type d’accord","Major":"Majeur","Minor":"Mineur","Minor 7":"Mineur 7","Major 7":"Majeur 7","Bass note (the lowest note played)":"Note de basse (la plus grave jouée)","Slash chords cover major, minor, 7, minor 7 and major 7 chords.":"Les accords avec basse couvrent les accords majeurs, mineurs, 7, mineurs 7 et majeurs 7.","Main scales":"Gammes principales","More scales":"Plus de gammes","Natural minor":"Mineure naturelle","Major pentatonic":"Pentatonique majeure","Minor pentatonic":"Pentatonique mineure","All notes":"Toutes les notes","Ionian":"Ionien","Dorian":"Dorien","Phrygian":"Phrygien","Lydian":"Lydien","Mixolydian":"Mixolydien","Aeolian":"Éolien","Locrian":"Locrien","Harmonic minor":"Mineure harmonique","Melodic minor":"Mineure mélodique","Egyptian":"Égyptienne","Phrygian dominant":"Phrygien dominant","Double harmonic":"Double harmonique","Hungarian minor":"Mineure hongroise","Persian":"Persane","Lydian dominant":"Lydien dominant","Altered":"Altérée","Whole tone":"Gamme par tons","Diminished":"Diminuée","Formula":"Formule","Larger dots are the root. Tap a dot to hear it.":"Les gros points sont la tonique. Touchez un point pour l’entendre.","Zoomed in. Tap a dot to hear it.":"Agrandi. Touchez un point pour l’entendre.","The most compact way to play that range. Tap a dot to hear it.":"La façon la plus compacte de jouer cette plage. Touchez un point pour l’entendre.","Box select":"Sélection de zone","Choose range":"Choisir une plage","Show whole fretboard":"Afficher tout le manche","Play scale up and down":"Jouer la gamme en montant et en descendant","Save this scale with the current tuning":"Enregistrer cette gamme avec l’accordage actuel","Save scale":"Enregistrer la gamme","Fretboard":"Manche","Tap one corner of the area you want to zoom into.":"Touchez un coin de la zone à agrandir.","Now tap the opposite corner of the area.":"Touchez maintenant le coin opposé de la zone.","Tap the first note of the range.":"Touchez la première note de la plage.","Now tap the last note of the range.":"Touchez maintenant la dernière note de la plage.","tap the microphone beside a search box and say what you want, such as “B flat major” or “E over C”. Tap it again, or press Escape, to cancel.":"touchez le micro à côté d’une zone de recherche et dites ce que vous voulez, par exemple « B flat major » ou « E over C » (en anglais). Touchez-le de nouveau, ou appuyez sur Échap, pour annuler.","on the Identify screen, tap a chord shape onto the diagram and the app names it. The floppy icon beside Play adds it to your groups.":"sur l’écran Identifier, touchez une forme d’accord sur le diagramme et l’appli la nomme. La disquette à côté de Lire l’ajoute à vos groupes.","use the floppy icon under any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"utilisez la disquette sous un accord pour le mettre dans un groupe, par exemple pour un morceau. « Lire dans l’ordre » gratte les accords du groupe l’un après l’autre.","tap a dot to hear that note. Box select zooms into an area of the neck, and Choose range shows the most compact way to play between two notes. Tap Play scale again to stop it.":"touchez un point pour entendre la note. « Sélection de zone » agrandit une partie du manche, et « Choisir une plage » montre la façon la plus compacte de jouer entre deux notes. Touchez de nouveau le bouton de lecture de la gamme pour l’arrêter.","tap a note to hear it. Double-tap to hold it, which repeats the note until you tap it again, so you can keep tuning without touching the screen.":"touchez une note pour l’entendre. Touchez deux fois pour la maintenir : elle se répète jusqu’à un nouveau toucher, et vous pouvez continuer à vous accorder sans toucher l’écran.","choose one on the Tune screen, or set your own and save it, and the chords, scales and Identify screens follow it.":"choisissez-en un sur l’écran Accorder, ou définissez le vôtre et enregistrez-le : les écrans d’accords, de gammes et d’identification le suivent.","type any tempo and time signature. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three. Save settings you use often with the floppy icon. It keeps going while you look at other screens.":"saisissez n’importe quel tempo et mesure. En 6/8, 9/8 et 12/8, vous pouvez sentir les temps par groupes de trois. Enregistrez vos réglages habituels avec la disquette. Il continue pendant que vous regardez d’autres écrans.","tap a cell on the six strings and type a fret number. Stack numbers in one column for a chord, and use the symbol keys for hammer-ons, bends, slides and vibrato. Play it back, save it, and export it as a PDF or text.":"touchez une case sur les six cordes et saisissez un numéro de case. Empilez les chiffres dans une colonne pour un accord, et utilisez les touches de symboles pour hammer-ons, bends, glissandos et vibratos. Écoutez-la, enregistrez-la et exportez-la en PDF ou en texte.","Saved groups, saved tabs, your tuning and your appearance choice are kept in this browser on this device. The app has no accounts and doesn’t send what you save anywhere. It loads its fonts from Google Fonts. If you use the microphone button, your browser’s speech recognition service handles the audio, which in some browsers means it is sent to the browser maker’s servers.":"Les groupes et tablatures enregistrés, votre accordage et votre choix d’apparence restent dans ce navigateur, sur cet appareil. L’appli n’a pas de comptes et n’envoie nulle part ce que vous enregistrez. Elle charge ses polices depuis Google Fonts. Si vous utilisez le bouton du micro, le service de reconnaissance vocale de votre navigateur traite le son, ce qui, dans certains navigateurs, signifie qu’il est envoyé aux serveurs de l’éditeur du navigateur.","FretMo · The Pocket Guitar Toolkit · Prototype version · © 2026 Ryan Sutcliffe. All rights reserved.":"FretMo · La boîte à outils de poche du guitariste · Version prototype · © 2026 Ryan Sutcliffe. Tous droits réservés.","Install it.":"Installez-la.","On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and tap Install app (or the menu, then Add to Home screen). After the first visit it works offline.":"Sur iPhone, ouvrez cette page dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Sur Android, ouvrez-la dans Chrome et touchez « Installer l’appli » (ou le menu, puis « Ajouter à l’écran d’accueil »). Après la première visite, elle fonctionne hors ligne.","Added":"Ajouté","Cancel":"Annuler","Create":"Créer","Create group and save":"Créer le groupe et enregistrer","Find":"Trouver","Copy":"Copier","Remove":"Retirer","Remove saved":"Retirer l’enregistrement","Remove saved tuning":"Retirer l’accordage enregistré","Rename":"Renommer","Save name":"Enregistrer le nom","Delete group":"Supprimer le groupe","Tap again":"Touchez encore","Tap again to clear":"Touchez encore pour vider","Tap again to delete group":"Touchez encore pour supprimer le groupe","Tap again to remove":"Touchez encore pour retirer","Discard changes?":"Abandonner les modifications ?","Done":"Terminé","Done adding":"Terminé","+ Add chords":"+ Ajouter des accords","Play in order":"Lire dans l’ordre","Copied to the clipboard.":"Copié dans le presse-papiers.","Copied.":"Copié.","Could not copy.":"Copie impossible.","Could not delete.":"Suppression impossible.","Could not make the PDF. Try Export text.":"Impossible de créer le PDF. Essayez Exporter en texte.","Could not save the file here. Use Copy text instead.":"Impossible d’enregistrer le fichier ici. Utilisez Copier le texte.","Could not save. Try Export text instead.":"Enregistrement impossible. Essayez Exporter en texte.","Custom shape":"Forme personnalisée","Custom tuning":"Accordage personnalisé","My group":"Mon groupe","Didn’t catch that. Tap the mic and try again.":"Je n’ai pas compris. Touchez le micro et réessayez.","Voice search isn’t available here.":"La recherche vocale n’est pas disponible ici.","Voice search isn’t available right now.":"La recherche vocale n’est pas disponible pour le moment.","Voice search needs an internet connection.":"La recherche vocale nécessite une connexion internet.","The microphone is blocked here. Allow it in your browser settings, or type instead.":"Le micro est bloqué ici. Autorisez-le dans les réglages du navigateur, ou saisissez à la place.","Download cancelled.":"Téléchargement annulé.","Example riff (edit me)":"Riff d’exemple (modifiez-moi)","Feel in groups of 3":"Ressentir par groupes de 3","Groups of three: the BPM counts the group beats (the dotted beat), with soft clicks in between.":"Groupes de trois : les BPM comptent les temps de groupe (le temps pointé), avec des clics doux entre eux.","Every click is one beat at the BPM shown.":"Chaque clic est un temps au BPM affiché.","Group name, e.g. Chorus":"Nom du groupe, p. ex. Refrain","Group name, e.g. Verse":"Nom du groupe, p. ex. Couplet","No chords yet":"Pas encore d’accords","No chords yet.":"Pas encore d’accords.","No groups yet.":"Pas encore de groupes.","No simple shape found.":"Aucune forme simple trouvée.","No standard chord name found for this shape.":"Aucun nom d’accord standard pour cette forme.","No tabs found in that file.":"Aucune tablature dans ce fichier.","Not sure what to open. Try \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" or \"metronome 6/8\".":"Je ne sais pas quoi ouvrir. Essayez \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" ou \"metronome 6/8\".","Nothing saved to back up yet.":"Rien à sauvegarder pour l’instant.","Only one note so far. Add more to name a chord.":"Une seule note pour l’instant. Ajoutez-en pour nommer un accord.","Pick a key, or type a chord above.":"Choisissez une tonalité, ou saisissez un accord ci-dessus.","Saved scales":"Gammes enregistrées","Saved tabs":"Tablatures enregistrées","Saved groups":"Groupes enregistrés","Saved settings":"Réglages enregistrés","Saved. Find it under Saved tabs.":"Enregistré. Retrouvez-la dans Tablatures enregistrées.","Select all and copy the text below.":"Sélectionnez tout et copiez le texte ci-dessous.","Sound is blocked on this device. Tap the screen again. If it stays silent, check the silent switch (side of iPhone), the volume, and Bluetooth.":"Le son est bloqué sur cet appareil. Touchez de nouveau l’écran. S’il reste silencieux, vérifiez le commutateur silencieux (sur le côté de l’iPhone), le volume et le Bluetooth.","Sound is not available in this browser.":"Le son n’est pas disponible dans ce navigateur.","That file could not be read.":"Ce fichier n’a pas pu être lu.","The bottom number must be 1, 2, 4, 8, 16 or 32.":"Le chiffre du bas doit être 1, 2, 4, 8, 16 ou 32.","This tab is at its length limit.":"Cette tablature a atteint sa longueur maximale.","Type a fret number first, then add the symbol.":"Saisissez d’abord un numéro de case, puis ajoutez le symbole.","Untitled tab":"Tablature sans titre","Zoom out":"Réduire","Could also be:":"Pourrait aussi être :","Restored":"Restauré","Settings":"Réglages","Language":"Langue","Note names":"Noms des notes","Appearance":"Apparence","Letters (C D E F G A B)":"Lettres (C D E F G A B)","German (H for B, B for Bb)":"Allemand (H pour B, B pour Bb)","Solfège (Do Re Mi Fa Sol La Si)":"Solfège (Do Ré Mi Fa Sol La Si)","Changes how notes and chords are shown. Saved chords and the search box still use letters.":"Change l’affichage des notes et des accords. Les accords enregistrés et la zone de recherche utilisent toujours les lettres.","Back to Home":"Retour à l’accueil","low to high":"du grave à l’aigu","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going if you switch tabs, so come back here to stop it.":"En mesure simple, chaque clic est un temps de la valeur du bas, et le premier temps de chaque mesure est accentué. En 6/8, 9/8 et 12/8, vous pouvez sentir les temps par groupes de trois. Saisissez n’importe quel tempo de 20 à 300 BPM. Le métronome continue si vous changez d’onglet : revenez ici pour l’arrêter.","Off":"Désactivé","major":"majeur","minor":"mineur","Keys":"Tonalités","Key helper":"Aide à la tonalité","Pick a key to see the chords that belong to it. They sound good together, so they are a good starting point for a song.":"Choisissez une tonalité pour voir ses accords. Ils sonnent bien ensemble : c’est un bon point de départ pour une chanson.","Add 7ths":"Ajouter les septièmes","Save all to a group":"Tout enregistrer dans un groupe","Transpose":"Transposer","Make a transposed copy":"Créer une copie transposée","Your original group stays as it is. Chords use the easiest shape for their new name.":"Votre groupe d’origine reste inchangé. Les accords utilisent la forme la plus simple pour leur nouveau nom.","Capo one fret lower":"Capo une case plus bas","Capo one fret higher":"Capo une case plus haut","Capo off":"Sans capo","No capo":"Sans capo","Move the capo up to play easier shapes in this key.":"Montez le capo pour jouer des formes plus faciles dans cette tonalité.","Easy shapes for this key":"Formes faciles pour cette tonalité","Count-in":"Décompte","1 bar":"1 mesure","2 bars":"2 mesures","Speed trainer":"Entraîneur de vitesse","BPM to add":"BPM à ajouter","Every (bars)":"Tous les (mesures)","Up to (BPM)":"Jusqu’à (BPM)","Every how many bars":"Toutes les combien de mesures","Stop speeding up at":"Arrêter d’accélérer à","Tap tempo works out the BPM from your taps. The count-in plays before the first bar. The speed trainer raises the tempo a little every few bars, so you can build up speed slowly.":"« Tap tempo » calcule les BPM à partir de vos appuis. Le décompte joue avant la première mesure. L’entraîneur de vitesse augmente un peu le tempo toutes les quelques mesures pour monter en vitesse progressivement.","Play a drone":"Jouer un bourdon","Stop drone":"Arrêter le bourdon","Root only":"Fondamentale seule","Root and fifth":"Fondamentale et quinte","A drone is a steady low note to play the scale against, so you hear how each note sounds in the key.":"Un bourdon est une note grave tenue sur laquelle jouer la gamme, pour entendre comment chaque note sonne dans la tonalité.","Chords that fit this scale":"Accords qui vont avec cette gamme","Triads":"Triades","7th chords":"Accords de septième","Tap a chord to see its shapes.":"Touchez un accord pour voir ses formes.","Scales that fit this chord":"Gammes qui vont avec cet accord","Same starting note":"Même note de départ","Keys this chord belongs to":"Tonalités auxquelles appartient cet accord","Tap one to open it in Scales.":"Touchez-en une pour l’ouvrir dans Gammes.","None found.":"Aucune trouvée.","Tap one to see its chords in Keys.":"Touchez-en une pour voir ses accords dans Tonalités.","Tap a chord to see it here. Tap it again to close.":"Touchez un accord pour le voir ici. Touchez-le de nouveau pour le fermer.","Full details":"Voir les détails","Save":"Enregistrer","Remove this chord from the group":"Retirer cet accord du groupe","Remove this chord":"Retirer cet accord","How it works":"Comment ça marche","A steady low note to play the scale against.":"Une note grave tenue sur laquelle jouer la gamme.","use the floppy icon above any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"utilisez la disquette au-dessus d’un accord pour le mettre dans un groupe, par exemple pour un morceau. « Lire dans l’ordre » gratte les accords du groupe l’un après l’autre.","Keys:":"Tonalités :","under Chords, Keys shows the chords that belong to any key. Add 7ths, play them in order or save them all to a group. Transpose a saved group to make a copy in another key.":"Dans Accords, Tonalités affiche les accords de n’importe quelle tonalité. Ajoutez les septièmes, jouez-les dans l’ordre ou enregistrez-les tous dans un groupe. Transposez un groupe enregistré pour en faire une copie dans une autre tonalité.","Chords and scales:":"Accords et gammes :","tap Scales under a chord to see the scales that fit it, and Keys to see the keys it belongs to. On a scale, tap any chord that fits to see it, and tap it again to close it.":"touchez Gammes sous un accord pour voir les gammes qui lui vont, et Tonalités pour voir à quelles tonalités il appartient. Sur une gamme, touchez un accord qui lui va pour le voir, et touchez-le de nouveau pour le fermer.","Drone:":"Bourdon :","on a scale, Play a drone holds the root note, or the root and fifth, so you can play the scale against it.":"sur une gamme, « Jouer un bourdon » tient la fondamentale, ou la fondamentale et la quinte, pour que vous jouiez la gamme dessus.","Practice tools:":"Outils d’entraînement :","the metronome has tap tempo, a count-in and a speed trainer that raises the tempo every few bars.":"le métronome propose « Tap tempo », un décompte et un entraîneur de vitesse qui augmente le tempo toutes les quelques mesures.","More":"Plus"},"pt":{"Light":"Claro","Dark":"Escuro","Colour Blind":"Daltonismo","Go":"Ir","Chords":"Acordes","Scales":"Escalas","Tune":"Afinar","Metronome":"Metrônomo","Tab writer":"Editor de tablaturas","About and tips":"Sobre e dicas","The Pocket Guitar Toolkit":"A caixa de ferramentas de bolso do guitarrista","Hide keys ▾":"Ocultar teclas ▾","Show keys ▴":"Mostrar teclas ▴","FretMo, home":"FretMo, início","Quick search":"Busca rápida","Quick search: C chord, D Ionian, E over C, tuner…":"Busca rápida: C chord, D Ionian, E over C, tuner…","Search by voice":"Buscar por voz","Listening, tap to cancel":"Ouvindo, toque para cancelar","Tap to cancel":"Toque para cancelar","Muted string":"Corda abafada","Delete":"Apagar","Release":"Soltar","Slide up":"Slide para cima","Slide down":"Slide para baixo","Move left":"Mover para a esquerda","Move right":"Mover para a direita","Move up a string":"Subir uma corda","Move down a string":"Descer uma corda","release ·":"soltar ·","slide up ·":"slide para cima ·","slide down ·":"slide para baixo ·","muted":"abafada","Write":"Escrever","Saved":"Salvo","Tap a cell, then type a fret number. Stack numbers in one column for a chord.":"Toque numa célula e digite o número da casa. Empilhe números numa coluna para fazer um acorde.","Tap a cell, then type a fret number. Put numbers in the same column on different strings for a chord.":"Toque numa célula e digite o número da casa. Coloque números na mesma coluna em cordas diferentes para fazer um acorde.","Title":"Título","Tuning":"Afinação","Standard":"Padrão","Open G":"Sol aberto","Open D":"Ré aberto","Open E":"Mi aberto","Open C":"Dó aberto","Half step down":"Meio tom abaixo","Full step down":"Um tom abaixo","Capo":"Capotraste","Notes":"Notas","▶ Play":"▶ Tocar","Tempo":"Andamento","Loop":"Repetir","Plays from the selected column. Each column is one eighth note, so leave empty columns for rests. Bends, slides and vibrato are not played.":"Toca a partir da coluna selecionada. Cada coluna é uma colcheia, então deixe colunas vazias para as pausas. Bends, slides e vibrato não são tocados.","Chord name above the selected column":"Nome do acorde acima da coluna selecionada","Insert column":"Inserir coluna","Delete column":"Apagar coluna","Bar line":"Barra de compasso","Add 4 columns":"Adicionar 4 colunas","Clear column":"Limpar coluna","Clear all":"Limpar tudo","New":"Novo","Unsaved changes":"Alterações não salvas","Saved tabs are kept in this browser on this device. See Saved to open them or download a backup.":"As tablaturas salvas ficam neste navegador, neste aparelho. Vá em Salvo para abri-las ou baixar um backup.","Export PDF":"Exportar PDF","Export text":"Exportar texto","Copy text":"Copiar texto","Name your tab":"Dê um nome à tablatura","None":"Nenhum","Tempo, feel, anything to remember":"Andamento, sentimento, qualquer coisa para lembrar","Tab editor":"Editor de tablatura","e.g. Am7":"ex.: Am7","Undo":"Desfazer","Redo":"Refazer","Save tab":"Salvar tablatura","Tab text":"Texto da tablatura","Tab writer › Saved":"Editor de tablaturas › Salvo","Saved tabs are kept in this browser on this device. Download a backup now and then to be safe.":"As tablaturas salvas ficam neste navegador, neste aparelho. Baixe um backup de vez em quando.","Download backup":"Baixar backup","Restore from file":"Restaurar de um arquivo","Nothing saved yet. Write a tab and tap the save button, and it will appear here.":"Nada salvo ainda. Escreva uma tablatura e toque no botão de salvar, e ela aparecerá aqui.","is a pocket reference for guitarists: chord charts, scales, a tuner, a metronome and a tab writer, made to be quick to use.":"é uma referência de bolso para guitarristas: diagramas de acordes, escalas, afinador, metrônomo e editor de tablaturas, feita para ser rápida de usar.","Tips":"Dicas","Hear a chord:":"Ouvir um acorde:","tap any chord diagram to hear it strummed. Double tap to hear it one string at a time, which is handy for finding a buzzing string.":"toque em qualquer diagrama de acorde para ouvi-lo dedilhado. Toque duas vezes para ouvir corda por corda, o que ajuda a achar uma corda que trasteja.","Quick search:":"Busca rápida:","on Home, type what you want, such as C chord, D Ionian, E over C, tuner or metronome 6/8, and the app takes you straight there.":"na tela inicial, digite o que quer, como C chord, D Ionian, E over C, tuner ou metronome 6/8, e o app leva você direto. (A busca entende termos em inglês.)","Voice:":"Voz:","Name a shape:":"Nomear uma forma:","Save chords:":"Salvar acordes:","Scales:":"Escalas:","Tuner:":"Afinador:","Other tunings:":"Outras afinações:","Metronome:":"Metrônomo:","Tab writer:":"Editor de tablaturas:","Getting around:":"Para navegar:","tap the title at the top to go back to Home. The Back button on your phone moves up one screen.":"toque no título no alto para voltar ao início. O botão Voltar do celular sobe uma tela.","Your data":"Seus dados","Find chords":"Encontrar acordes","Identify":"Identificar","Show chord":"Mostrar acorde","Choose a key to see its chords.":"Escolha um tom para ver seus acordes.","Chord name":"Nome do acorde","Try Bb major, F#m7 or E/C":"Tente Bb major, F#m7 ou E/C","Chord not recognised. Try Bb major, F#m7 or E/C.":"Acorde não reconhecido. Tente Bb major, F#m7 ou E/C.","Chord not recognised. Try C major, Bb, F#m, D7 or E/C.":"Acorde não reconhecido. Tente C major, Bb, F#m, D7 ou E/C.","Chords › Identify a shape":"Acordes › Identificar uma forma","Place some notes to see the chord name.":"Coloque algumas notas para ver o nome do acorde.","← Lower":"← Mais grave","Higher →":"Mais agudo →","Play":"Tocar","Clear":"Limpar","Tap a fret to place a finger, and tap it again to lift it.":"Toque numa casa para colocar um dedo e toque de novo para tirá-lo.","Tap above a string to switch it between muted (×) and open (○).":"Toque acima de uma corda para alternar entre abafada (×) e solta (○).","Chord shape input":"Entrada da forma do acorde","Save this shape to a group":"Salvar esta forma em um grupo","Save shape":"Salvar forma","Chords › Saved groups":"Acordes › Grupos salvos","+ New group":"+ Novo grupo","Expand all":"Expandir tudo","Collapse all":"Recolher tudo","Find scales":"Encontrar escalas","Show scale":"Mostrar escala","Choose a key to see its scales.":"Escolha um tom para ver suas escalas.","Scale name":"Nome da escala","Try A dorian, Bb hirajoshi or E minor pentatonic":"Tente A dorian, Bb hirajoshi ou E minor pentatonic","Scale not recognised. Try A dorian, Bb hirajoshi or E minor pentatonic.":"Escala não reconhecida. Tente A dorian, Bb hirajoshi ou E minor pentatonic.","Scales › Saved scales":"Escalas › Escalas salvas","No saved scales yet. Open any scale and tap the floppy icon beside its name to save it here, together with the tuning you are using.":"Nenhuma escala salva ainda. Abra uma escala e toque no ícone de disquete ao lado do nome para salvá-la aqui, junto com a afinação que você usa.","Choose a tuning, or set the note you want for each string with the pickers and the − and + buttons. Tap a note to hear it and tune to it, or double-tap to hold it until you tap it again.":"Escolha uma afinação, ou defina a nota de cada corda com os seletores e os botões − e +. Toque numa nota para ouvi-la e afinar por ela, ou toque duas vezes para mantê-la até tocar de novo.","6th":"6ª","5th":"5ª","4th":"4ª","3rd":"3ª","2nd":"2ª","1st":"1ª","Play all in turn":"Tocar todas em sequência","Down a semitone":"Um semitom abaixo","Up a semitone":"Um semitom acima","Reset to standard":"Voltar ao padrão","Saved tunings":"Afinações salvas","Start":"Iniciar","Stop":"Parar","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going while you look at other screens.":"No compasso simples, cada clique é uma pulsação do número de baixo, e a primeira pulsação de cada compasso é acentuada. Em 6/8, 9/8 e 12/8 você pode sentir as pulsações em grupos de três. Digite qualquer andamento de 20 a 300 BPM. O metrônomo continua tocando enquanto você olha outras telas.","Beats per minute":"Batidas por minuto","Beats per bar":"Batidas por compasso","Note value of one beat":"Valor da nota de uma batida","Save these settings":"Salvar estes ajustes","Tap a chord to hear it strummed. Double tap to hear it one string at a time.":"Toque num acorde para ouvi-lo dedilhado. Toque duas vezes para ouvir corda por corda.","← All keys":"← Todos os tons","More chords":"Mais acordes","Slash chords":"Acordes com baixo","Open":"Solta","Open shape":"Forma solta","Zoom in on this chord":"Ampliar este acorde","Zoom in":"Ampliar","Chord diagram":"Diagrama de acorde","Show the notes, low to high":"Mostrar as notas, do grave ao agudo","Other shape":"Outra forma","Save this chord to a group":"Salvar este acorde em um grupo","Save to a group":"Salvar em um grupo","Chord type":"Tipo de acorde","Major":"Maior","Minor":"Menor","Minor 7":"Menor 7","Major 7":"Maior 7","Aug":"Aum.","Bass note (the lowest note played)":"Nota do baixo (a nota mais grave tocada)","Slash chords cover major, minor, 7, minor 7 and major 7 chords.":"Os acordes com baixo cobrem acordes maiores, menores, 7, menores com sétima e maiores com sétima.","Main scales":"Escalas principais","Modes":"Modos","More scales":"Mais escalas","Natural minor":"Menor natural","Major pentatonic":"Pentatônica maior","Minor pentatonic":"Pentatônica menor","All notes":"Todas as notas","Ionian":"Jônio","Dorian":"Dórico","Phrygian":"Frígio","Lydian":"Lídio","Mixolydian":"Mixolídio","Aeolian":"Eólio","Locrian":"Lócrio","Harmonic minor":"Menor harmônica","Melodic minor":"Menor melódica","Egyptian":"Egípcia","Phrygian dominant":"Frígia dominante","Double harmonic":"Dupla harmônica","Hungarian minor":"Menor húngara","Persian":"Persa","Lydian dominant":"Lídia dominante","Altered":"Alterada","Whole tone":"Tons inteiros","Diminished":"Diminuta","Formula":"Fórmula","Larger dots are the root. Tap a dot to hear it.":"Os pontos maiores são a tônica. Toque num ponto para ouvi-lo.","Zoomed in. Tap a dot to hear it.":"Ampliado. Toque num ponto para ouvi-lo.","The most compact way to play that range. Tap a dot to hear it.":"A forma mais compacta de tocar esse trecho. Toque num ponto para ouvi-lo.","Box select":"Selecionar área","Choose range":"Escolher trecho","Show whole fretboard":"Mostrar o braço inteiro","Play scale up and down":"Tocar a escala subindo e descendo","Save this scale with the current tuning":"Salvar esta escala com a afinação atual","Save scale":"Salvar escala","Fretboard":"Braço","Tap one corner of the area you want to zoom into.":"Toque num canto da área que deseja ampliar.","Now tap the opposite corner of the area.":"Agora toque no canto oposto da área.","Tap the first note of the range.":"Toque na primeira nota do trecho.","Now tap the last note of the range.":"Agora toque na última nota do trecho.","tap the microphone beside a search box and say what you want, such as “B flat major” or “E over C”. Tap it again, or press Escape, to cancel.":"toque no microfone ao lado de uma caixa de busca e diga o que quer, como “B flat major” ou “E over C” (em inglês). Toque de novo, ou pressione Esc, para cancelar.","on the Identify screen, tap a chord shape onto the diagram and the app names it. The floppy icon beside Play adds it to your groups.":"na tela Identificar, toque uma forma de acorde no diagrama e o app dá o nome. O ícone de disquete ao lado de Tocar a adiciona aos seus grupos.","use the floppy icon under any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"use o ícone de disquete sob qualquer acorde para colocá-lo num grupo, talvez para uma música. Tocar em ordem dedilha os acordes do grupo um após o outro.","tap a dot to hear that note. Box select zooms into an area of the neck, and Choose range shows the most compact way to play between two notes. Tap Play scale again to stop it.":"toque num ponto para ouvir a nota. Selecionar área amplia uma parte do braço, e Escolher trecho mostra a forma mais compacta de tocar entre duas notas. Toque de novo em tocar a escala para parar.","tap a note to hear it. Double-tap to hold it, which repeats the note until you tap it again, so you can keep tuning without touching the screen.":"toque numa nota para ouvi-la. Toque duas vezes para mantê-la: ela se repete até você tocar de novo, assim você continua afinando sem tocar a tela.","choose one on the Tune screen, or set your own and save it, and the chords, scales and Identify screens follow it.":"escolha uma na tela Afinar, ou crie a sua e salve-a, e as telas de acordes, escalas e Identificar vão segui-la.","type any tempo and time signature. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three. Save settings you use often with the floppy icon. It keeps going while you look at other screens.":"digite qualquer andamento e fórmula de compasso. Em 6/8, 9/8 e 12/8 você pode sentir as pulsações em grupos de três. Salve os ajustes que usa com frequência com o ícone de disquete. Ele continua tocando enquanto você olha outras telas.","tap a cell on the six strings and type a fret number. Stack numbers in one column for a chord, and use the symbol keys for hammer-ons, bends, slides and vibrato. Play it back, save it, and export it as a PDF or text.":"toque numa célula das seis cordas e digite o número da casa. Empilhe números numa coluna para fazer um acorde e use as teclas de símbolos para hammer-ons, bends, slides e vibrato. Toque, salve e exporte como PDF ou texto.","Saved groups, saved tabs, your tuning and your appearance choice are kept in this browser on this device. The app has no accounts and doesn’t send what you save anywhere. It loads its fonts from Google Fonts. If you use the microphone button, your browser’s speech recognition service handles the audio, which in some browsers means it is sent to the browser maker’s servers.":"Os grupos e tablaturas salvos, sua afinação e sua escolha de aparência ficam neste navegador, neste aparelho. O app não tem contas e não envia para lugar nenhum o que você salva. Ele carrega suas fontes do Google Fonts. Se você usar o botão do microfone, o serviço de reconhecimento de voz do navegador processa o áudio, o que em alguns navegadores significa que ele é enviado aos servidores do fabricante do navegador.","FretMo · The Pocket Guitar Toolkit · Prototype version · © 2026 Ryan Sutcliffe. All rights reserved.":"FretMo · A caixa de ferramentas de bolso do guitarrista · Versão protótipo · © 2026 Ryan Sutcliffe. Todos os direitos reservados.","Install it.":"Instale.","On iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open it in Chrome and tap Install app (or the menu, then Add to Home screen). After the first visit it works offline.":"No iPhone, abra esta página no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. No Android, abra no Chrome e toque em Instalar app (ou no menu e depois em Adicionar à tela inicial). Depois da primeira visita, funciona offline.","Added":"Adicionado","Cancel":"Cancelar","Create":"Criar","Create group and save":"Criar grupo e salvar","Find":"Buscar","Copy":"Copiar","Remove":"Remover","Remove saved":"Remover salvo","Remove saved tuning":"Remover afinação salva","Rename":"Renomear","Save name":"Salvar nome","Delete group":"Apagar grupo","Tap again":"Toque de novo","Tap again to clear":"Toque de novo para limpar","Tap again to delete group":"Toque de novo para apagar o grupo","Tap again to remove":"Toque de novo para remover","Discard changes?":"Descartar alterações?","Done":"Pronto","Done adding":"Concluído","+ Add chords":"+ Adicionar acordes","Play in order":"Tocar em ordem","Copied to the clipboard.":"Copiado para a área de transferência.","Copied.":"Copiado.","Could not copy.":"Não foi possível copiar.","Could not delete.":"Não foi possível apagar.","Could not make the PDF. Try Export text.":"Não foi possível criar o PDF. Tente Exportar texto.","Could not save the file here. Use Copy text instead.":"Não foi possível salvar o arquivo aqui. Use Copiar texto.","Could not save. Try Export text instead.":"Não foi possível salvar. Tente Exportar texto.","Custom shape":"Forma personalizada","Custom tuning":"Afinação personalizada","My group":"Meu grupo","Didn’t catch that. Tap the mic and try again.":"Não entendi. Toque no microfone e tente de novo.","Voice search isn’t available here.":"A busca por voz não está disponível aqui.","Voice search isn’t available right now.":"A busca por voz não está disponível agora.","Voice search needs an internet connection.":"A busca por voz precisa de conexão com a internet.","The microphone is blocked here. Allow it in your browser settings, or type instead.":"O microfone está bloqueado aqui. Permita nas configurações do navegador, ou digite.","Download cancelled.":"Download cancelado.","Example riff (edit me)":"Riff de exemplo (edite-me)","Feel in groups of 3":"Sentir em grupos de 3","Groups of three: the BPM counts the group beats (the dotted beat), with soft clicks in between.":"Grupos de três: o BPM conta as batidas do grupo (a pulsação pontuada), com cliques suaves entre elas.","Every click is one beat at the BPM shown.":"Cada clique é uma batida no BPM indicado.","Group name, e.g. Chorus":"Nome do grupo, ex.: Refrão","Group name, e.g. Verse":"Nome do grupo, ex.: Verso","No chords yet":"Ainda sem acordes","No chords yet.":"Ainda sem acordes.","No groups yet.":"Ainda não há grupos.","No simple shape found.":"Nenhuma forma simples encontrada.","No standard chord name found for this shape.":"Nenhum nome de acorde padrão para esta forma.","No tabs found in that file.":"Nenhuma tablatura nesse arquivo.","Not sure what to open. Try \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" or \"metronome 6/8\".":"Não sei o que abrir. Tente \"C chord\", \"D Ionian\", \"E over C\", \"tuner\" ou \"metronome 6/8\".","Nothing saved to back up yet.":"Nada salvo para fazer backup ainda.","Only one note so far. Add more to name a chord.":"Só uma nota até agora. Adicione mais para nomear um acorde.","Pick a key, or type a chord above.":"Escolha um tom, ou digite um acorde acima.","Saved scales":"Escalas salvas","Saved tabs":"Tablaturas salvas","Saved groups":"Grupos salvos","Saved settings":"Ajustes salvos","Saved. Find it under Saved tabs.":"Salvo. Encontre em Tablaturas salvas.","Select all and copy the text below.":"Selecione tudo e copie o texto abaixo.","Sound is blocked on this device. Tap the screen again. If it stays silent, check the silent switch (side of iPhone), the volume, and Bluetooth.":"O som está bloqueado neste aparelho. Toque na tela de novo. Se continuar mudo, verifique a chave de silêncio (na lateral do iPhone), o volume e o Bluetooth.","Sound is not available in this browser.":"O som não está disponível neste navegador.","That file could not be read.":"Não foi possível ler esse arquivo.","The bottom number must be 1, 2, 4, 8, 16 or 32.":"O número de baixo deve ser 1, 2, 4, 8, 16 ou 32.","This tab is at its length limit.":"Esta tablatura chegou ao limite de tamanho.","Type a fret number first, then add the symbol.":"Digite primeiro o número da casa e depois adicione o símbolo.","Untitled tab":"Tablatura sem título","Zoom out":"Reduzir","Could also be:":"Também pode ser:","Restored":"Restaurado","Settings":"Ajustes","Language":"Idioma","Note names":"Nomes das notas","Appearance":"Aparência","Letters (C D E F G A B)":"Letras (C D E F G A B)","German (H for B, B for Bb)":"Alemão (H no lugar de B, B no lugar de Bb)","Solfège (Do Re Mi Fa Sol La Si)":"Solfejo (Dó Ré Mi Fá Sol Lá Si)","Changes how notes and chords are shown. Saved chords and the search box still use letters.":"Muda como as notas e os acordes são mostrados. Os acordes salvos e a caixa de busca continuam usando letras.","Back to Home":"Voltar ao início","low to high":"do grave ao agudo","In simple time each click is one beat of the bottom number, and the first beat of every bar is accented. In 6/8, 9/8 and 12/8 you can feel the beats in groups of three instead. Type any tempo from 20 to 300 BPM. The metronome keeps going if you switch tabs, so come back here to stop it.":"No compasso simples, cada clique é uma pulsação do número de baixo, e a primeira pulsação de cada compasso é acentuada. Em 6/8, 9/8 e 12/8 você pode sentir as pulsações em grupos de três. Digite qualquer andamento de 20 a 300 BPM. O metrônomo continua tocando se você trocar de aba, então volte aqui para pará-lo.","Off":"Desligado","major":"maior","minor":"menor","Keys":"Tonalidades","Key helper":"Ajuda de tonalidade","Pick a key to see the chords that belong to it. They sound good together, so they are a good starting point for a song.":"Escolha uma tonalidade para ver os acordes que pertencem a ela. Soam bem juntos, então são um bom ponto de partida para uma música.","Add 7ths":"Adicionar sétimas","Save all to a group":"Salvar todos em um grupo","Transpose":"Transpor","Make a transposed copy":"Criar uma cópia transposta","Your original group stays as it is. Chords use the easiest shape for their new name.":"Seu grupo original permanece igual. Os acordes usam a forma mais fácil para o novo nome.","Capo one fret lower":"Capotraste uma casa abaixo","Capo one fret higher":"Capotraste uma casa acima","Capo off":"Sem capotraste","No capo":"Sem capotraste","Move the capo up to play easier shapes in this key.":"Suba o capotraste para tocar formas mais fáceis nesta tonalidade.","Easy shapes for this key":"Formas fáceis para esta tonalidade","Tap tempo":"Marcar tempo","Count-in":"Contagem inicial","1 bar":"1 compasso","2 bars":"2 compassos","Speed trainer":"Treino de velocidade","BPM to add":"BPM a somar","Every (bars)":"A cada (compassos)","Up to (BPM)":"Até (BPM)","Every how many bars":"A cada quantos compassos","Stop speeding up at":"Parar de acelerar em","Tap tempo works out the BPM from your taps. The count-in plays before the first bar. The speed trainer raises the tempo a little every few bars, so you can build up speed slowly.":"«Marcar tempo» calcula os BPM a partir dos seus toques. A contagem inicial toca antes do primeiro compasso. O treino de velocidade aumenta um pouco o andamento a cada alguns compassos, para ganhar velocidade aos poucos.","Play a drone":"Tocar um drone","Stop drone":"Parar o drone","Root only":"Só a fundamental","Root and fifth":"Fundamental e quinta","A drone is a steady low note to play the scale against, so you hear how each note sounds in the key.":"Um drone é uma nota grave contínua para tocar a escala por cima, para ouvir como cada nota soa na tonalidade.","Chords that fit this scale":"Acordes que combinam com esta escala","Triads":"Tríades","7th chords":"Acordes com sétima","Tap a chord to see its shapes.":"Toque em um acorde para ver suas formas.","Scales that fit this chord":"Escalas que combinam com este acorde","Same starting note":"Mesma nota inicial","Keys this chord belongs to":"Tonalidades a que este acorde pertence","Tap one to open it in Scales.":"Toque em uma para abri-la em Escalas.","None found.":"Nenhuma encontrada.","Tap one to see its chords in Keys.":"Toque em uma para ver seus acordes em Tonalidades.","Tap a chord to see it here. Tap it again to close.":"Toque em um acorde para vê-lo aqui. Toque de novo para fechar.","Full details":"Ver detalhes","Save":"Salvar","Remove this chord from the group":"Remover este acorde do grupo","Remove this chord":"Remover este acorde","How it works":"Como funciona","A steady low note to play the scale against.":"Uma nota grave contínua para tocar a escala por cima.","use the floppy icon above any chord to put it in a group, for a song perhaps. Play in order strums the group’s chords one after another.":"use o ícone de disquete acima de qualquer acorde para colocá-lo num grupo, talvez para uma música. Tocar em ordem dedilha os acordes do grupo um após o outro.","Keys:":"Tonalidades:","under Chords, Keys shows the chords that belong to any key. Add 7ths, play them in order or save them all to a group. Transpose a saved group to make a copy in another key.":"Em Acordes, Tonalidades mostra os acordes de qualquer tonalidade. Adicione sétimas, toque-os em ordem ou salve todos em um grupo. Transponha um grupo salvo para fazer uma cópia em outra tonalidade.","Chords and scales:":"Acordes e escalas:","tap Scales under a chord to see the scales that fit it, and Keys to see the keys it belongs to. On a scale, tap any chord that fits to see it, and tap it again to close it.":"toque em Escalas sob um acorde para ver as escalas que combinam, e em Tonalidades para ver a que tonalidades ele pertence. Em uma escala, toque em um acorde que combine para vê-lo, e toque de novo para fechá-lo.","on a scale, Play a drone holds the root note, or the root and fifth, so you can play the scale against it.":"em uma escala, «Tocar um drone» sustenta a fundamental, ou a fundamental e a quinta, para você tocar a escala por cima.","Practice tools:":"Ferramentas de prática:","the metronome has tap tempo, a count-in and a speed trainer that raises the tempo every few bars.":"o metrônomo tem «Marcar tempo», contagem inicial e um treino de velocidade que aumenta o andamento a cada alguns compassos.","More":"Mais"}};
let LANG='en',NM='en';
try{const sl=localStorage.getItem('gt-lang');if(sl&&LANGS.some(x=>x[0]===sl))LANG=sl;else{const d=(navigator.language||'en').slice(0,2).toLowerCase();if(LANGS.some(x=>x[0]===d))LANG=d}
 const sn=localStorage.getItem('gt-notes');if(['en','de','sol'].includes(sn))NM=sn}catch(e){}
const NDE=['C','Db','D','Eb','E','F','F#','G','Ab','A','B','H'];
const NSOL={es:['Do','Reb','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'],fr:['Do','Réb','Ré','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'],pt:['Dó','Réb','Ré','Mib','Mi','Fá','Fá#','Sol','Láb','Lá','Sib','Si']};
const SHRP={'C#':1,'D#':3,'G#':8,'A#':10,'Gb':6};
function nv(x){let i=N.indexOf(x);if(i<0)i=SHRP[x];if(i===undefined)return x;return NM==='de'?NDE[i]:NM==='sol'?(NSOL[LANG]||NSOL.es)[i]:N[i]}
const CHRE=/^([A-G][#b]?)((?:maj|min|dim|aug|sus|add|m|M|\d|[#b+°ø()-]|\/(?=\d))*)(?:\/([A-G][#b]?))?$/;
function cch(s){const m=CHRE.exec(s);return m?nv(m[1])+m[2]+(m[3]?'/'+nv(m[3]):''):null}
function tw(s){const d=DICT[LANG];return(d&&d[s])||s}
const LOWC=['Standard','Half step down','Full step down'];
const PAT=[
 [/^(.+ › .+)$/,m=>m[1].split(' › ').map(p=>trS(p)).join(' › ')],
 [/^Notes: (.+)$/,m=>NL()+': '+m[1].split(' ').map(nv).join(' ')],
 [/^Notes \(low to high\): (.+)$/,m=>NL()+' ('+tw('low to high')+'): '+m[1].split(' ').map(nv).join(' ')],
 [/^Formula: (.+)$/,m=>tw('Formula')+': '+m[1]],
 [/^Could also be: (.+)$/,m=>tw('Could also be:')+' '+m[1].split(/(, | · )/).map(x=>cch(x)||x).join('')],
 [/^([A-G][#b]?) chords$/,m=>({es:'Acordes de ',de:'',fr:'Accords de ',pt:'Acordes de '}[LANG]||'')+nv(m[1])+(LANG==='de'?'-Akkorde':'')],
 [/^Show all (\S+) (more chords|chords)$/,m=>{const n=nv(m[1]),mo=m[2][0]==='m';return{es:mo?'Mostrar todos los acordes adicionales de '+n:'Mostrar todos los acordes de '+n,de:mo?'Alle weiteren '+n+'-Akkorde zeigen':'Alle '+n+'-Akkorde zeigen',fr:mo?'Afficher tous les accords supplémentaires de '+n:'Afficher tous les accords de '+n,pt:mo?'Mostrar todos os acordes adicionais de '+n:'Mostrar todos os acordes de '+n}[LANG]}],
 [/^([A-G])-shape · (fret (\d+)|open)$/,m=>{const o=m[2]==='open';const f={es:['Forma '+m[1]+' · ',o?'al aire':'traste '+m[3]],de:[m[1]+'-Form · ',o?'offen':'Bund '+m[3]],fr:['Forme '+m[1]+' · ',o?'à vide':'case '+m[3]],pt:['Forma '+m[1]+' · ',o?'solta':'casa '+m[3]]}[LANG];return f[0]+f[1]}],
 [/^Show the other shape \(shape (\d+) of (\d+)\)$/,m=>({es:'Mostrar la otra forma (forma '+m[1]+' de '+m[2]+')',de:'Andere Form zeigen (Form '+m[1]+' von '+m[2]+')',fr:'Afficher l’autre forme (forme '+m[1]+' sur '+m[2]+')',pt:'Mostrar a outra forma (forma '+m[1]+' de '+m[2]+')'}[LANG])],
 [/^Fret (\d+)$/,m=>({es:'Traste ',de:'Bund ',fr:'Case ',pt:'Casa '}[LANG])+m[1]],
 [/^Showing frets 1 to 5\. Shape: (.+)$/,m=>({es:'Mostrando trastes 1 a 5. Forma: ',de:'Zeige Bünde 1 bis 5. Griffbild: ',fr:'Cases 1 à 5 affichées. Forme : ',pt:'Mostrando casas 1 a 5. Forma: '}[LANG])+m[1]],
 [/^Showing from fret (\d+)\. Shape: (.+)$/,m=>({es:'Mostrando desde el traste ',de:'Zeige ab Bund ',fr:'Affichage à partir de la case ',pt:'Mostrando a partir da casa '}[LANG])+m[1]+({es:'. Forma: ',de:'. Griffbild: ',fr:'. Forme : ',pt:'. Forma: '}[LANG])+m[2]],
 [/^Note for string (\d)$/,m=>({es:'Nota de la cuerda ',de:'Ton der Saite ',fr:'Note de la corde ',pt:'Nota da corda '}[LANG])+m[1]],
 [/^Column (\d+) chord name$/,m=>({es:'Nombre del acorde de la columna ',de:'Akkordname Spalte ',fr:'Nom de l’accord de la colonne ',pt:'Nome do acorde da coluna '}[LANG])+m[1]],
 [/^Column (\d+), string (\w), (.+)$/,m=>({es:'Columna '+m[1]+', cuerda '+m[2]+', ',de:'Spalte '+m[1]+', Saite '+m[2]+', ',fr:'Colonne '+m[1]+', corde '+m[2]+', ',pt:'Coluna '+m[1]+', corda '+m[2]+', '}[LANG])+(m[3]==='empty'?({es:'vacía',de:'leer',fr:'vide',pt:'vazia'}[LANG]):m[3])],
 [/^Appearance: (.+)\. Tap to change\.$/,m=>tw('Appearance')+': '+tw(m[1])+({es:'. Toca para cambiar.',de:'. Zum Ändern tippen.',fr:'. Touchez pour changer.',pt:'. Toque para mudar.'}[LANG])],
 [/^Save (\S+) to:$/,m=>({es:'Guardar '+nv(m[1])+' en:',de:nv(m[1])+' speichern in:',fr:'Enregistrer '+nv(m[1])+' dans :',pt:'Salvar '+nv(m[1])+' em:'}[LANG])],
 [/^Saved (\S+) to (.+)$/,m=>({es:'Guardado '+nv(m[1])+' en '+m[2],de:nv(m[1])+' gespeichert in '+m[2],fr:nv(m[1])+' enregistré dans '+m[2],pt:nv(m[1])+' salvo em '+m[2]}[LANG])],
 [/^Saved ([A-G][#b]?) (.+) \((.+) tuning\)$/,m=>({es:'Guardado ',de:'Gespeichert: ',fr:'Enregistré : ',pt:'Salvo: '}[LANG])+nv(m[1])+' '+tw(m[2])+' ('+trS(m[3]+' tuning')+')'],
 [/^Already saved: ([A-G][#b]?) (.+)$/,m=>tw('Already saved:')+' '+nv(m[1])+' '+tw(m[2])],
 [/^Saved settings: (.+)$/,m=>({es:'Ajustes guardados: ',de:'Einstellungen gespeichert: ',fr:'Réglages enregistrés : ',pt:'Ajustes salvos: '}[LANG])+m[1]],
 [/^Saved tuning: (.+)$/,m=>({es:'Afinación guardada: ',de:'Stimmung gespeichert: ',fr:'Accordage enregistré : ',pt:'Afinação salva: '}[LANG])+m[1]],
 [/^Renamed to (.+)$/,m=>({es:'Renombrado a ',de:'Umbenannt in ',fr:'Renommé en ',pt:'Renomeado para '}[LANG])+m[1]],
 [/^Add chords to (.+)$/,m=>({es:'Añadir acordes a ',de:'Akkorde hinzufügen zu ',fr:'Ajouter des accords à ',pt:'Adicionar acordes a '}[LANG])+m[1]],
 [/^Interpreting "(.+)" as ([A-G][#b]?)(.*)\.$/,m=>({es:'Interpretando "',de:'Interpretiert "',fr:'Interprétation de « ',pt:'Interpretando "'}[LANG])+m[1]+({es:'" como ',de:'" als ',fr:' » comme ',pt:'" como '}[LANG])+nv(m[2])+m[3]+'.'],
 [/^(Standard|Drop D|Double drop D|DADGAD|Open [GDEC]|Half step down|Full step down|Custom) tuning$/,m=>{let x=tw(m[1]);if(LOWC.includes(m[1])&&LANG!=='de')x=x[0].toLowerCase()+x.slice(1);return({es:'Afinación '+x,de:x+'-Stimmung',fr:'Accordage '+x,pt:'Afinação '+x}[LANG])}],
 [/^Save (\d+) chords to:$/,m=>({es:'Guardar '+m[1]+' acordes en:',de:m[1]+' Akkorde speichern in:',fr:'Enregistrer '+m[1]+' accords dans :',pt:'Salvar '+m[1]+' acordes em:'}[LANG])],
 [/^Saved (\d+) chords to (.+)$/,m=>({es:'Guardados '+m[1]+' acordes en '+m[2],de:m[1]+' Akkorde gespeichert in '+m[2],fr:m[1]+' accords enregistrés dans '+m[2],pt:m[1]+' acordes salvos em '+m[2]}[LANG])],
 [/^Made a transposed copy: (.+)$/,m=>({es:'Copia transpuesta creada: ',de:'Transponierte Kopie erstellt: ',fr:'Copie transposée créée : ',pt:'Cópia transposta criada: '}[LANG])+m[1]],
 [/^([+−]?\d+) (semitones?)$/,m=>m[1]+' '+({es:['semitono','semitonos'],de:['Halbton','Halbtöne'],fr:['demi-ton','demi-tons'],pt:['semitom','semitons']}[LANG][m[2]==='semitone'?0:1])],
 [/^Capo on fret (\d+)$/,m=>({es:'Cejilla en el traste ',de:'Kapo auf Bund ',fr:'Capo case ',pt:'Capotraste na casa '}[LANG])+m[1]],
 [/^With the capo on fret (\d+), play (\S+) shapes\. They sound in (\S+) (major|minor)\.$/,m=>{const a=nv(m[2].replace(/m$/,'')),mn=/m$/.test(m[2])?'m':'',k=nv(m[3]),w=tw(m[4]);return{es:'Con la cejilla en el traste '+m[1]+', toca formas de '+a+mn+'. Suenan en '+k+' '+w+'.',de:'Mit Kapo auf Bund '+m[1]+' spielst du '+a+mn+'-Griffe. Sie klingen in '+k+'-'+w+'.',fr:'Avec le capo case '+m[1]+', jouez les formes de '+a+mn+'. Elles sonnent en '+k+' '+w+'.',pt:'Com o capotraste na casa '+m[1]+', toque formas de '+a+mn+'. Elas soam em '+k+' '+w+'.'}[LANG]}],
 [/^(Capo (\d+)|No capo) · (\S+) shapes$/,m=>{const c=m[2]?({es:'Cejilla ',de:'Kapo ',fr:'Capo ',pt:'Capo '}[LANG])+m[2]:tw('No capo'),sh=cch(m[3])||m[3];return c+' · '+sh+({es:' (formas)',de:' (Griffe)',fr:' (formes)',pt:' (formas)'}[LANG])}],
 [/^([A-G][#b]?) (major|minor) · (\S+)$/,m=>nv(m[1])+' '+tw(m[2])+' · '+m[3]],
 [/^Speed trainer: (\d+) BPM$/,m=>tw('Speed trainer')+': '+m[1]+' BPM'],
 [/^Bass ([A-G][#b]?)$/,m=>({es:'Bajo ',de:'Bass ',fr:'Basse ',pt:'Baixo '}[LANG])+nv(m[1])],
 [/^([A-G][#b]?) (.+)$/,m=>{const w=tw(m[2]);return w!==m[2]||SCN.has(m[2])?nv(m[1])+' '+w:null}],
 [/^Added (.+)$/,m=>tw('Added')+' '+m[1]],
 [/^((?:[A-G][#b]?[^ ·]*)(?: · [A-G][#b]?[^ ·]*)+) \+(\d+) more$/,m=>{const p=m[1].split(' · ').map(x=>cch(x));return p.every(x=>x)?p.join(' · ')+' +'+m[2]+' '+({es:'más',de:'weitere',fr:'de plus',pt:'mais'}[LANG]):null}],
 [/^((?:[A-G][#b]?[^ ·]*)(?: · [A-G][#b]?[^ ·]*)+)$/,m=>{const p=m[1].split(' · ').map(x=>cch(x));return p.every(x=>x)?p.join(' · '):null}]
];
const SCN=new Set(Object.keys(SC));
const TMEMO={};
function NL(){return LANG==='de'?'Töne':tw('Notes')}
function trS(s){
 if(LANG==='en'&&NM==='en')return s;
 const k=LANG+NM+'|'+s;if(k in TMEMO)return TMEMO[k];
 let out=s;const d=DICT[LANG];
 if(d&&d[s])out=d[s];
 else{let done=false;
  for(const [re,fn] of PAT){const m=re.exec(s);if(m){let o=null;try{o=fn(m)}catch(e){}if(o!=null&&LANG==='en'&&/undefined/.test(o))o=null;if(o!=null){out=o;done=true;break}}}
  if(!done){const c=cch(s);if(c)out=c}}
 if(Object.keys(TMEMO).length>4000)for(const x in TMEMO)delete TMEMO[x];
 TMEMO[k]=out;return out}
const I18O=new WeakMap();
function i18Text(n){
 const pe=n.parentElement;if(!pe||/^(SCRIPT|STYLE|TEXTAREA)$/.test(pe.tagName))return;
 const rec=I18O.get(n);let src;
 if(rec&&n.nodeValue===rec.l)src=rec.o;else src=n.nodeValue;
 const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(src);if(!m[2]){return}
 let t;
 if(pe.closest('.tw,#twpad')){const d=DICT[LANG];t=(d&&d[m[2]])||m[2]}else t=trS(m[2]);
 const out=m[1]+t+m[3];
 if(out!==n.nodeValue){n.nodeValue=out}
 I18O.set(n,{o:src,l:n.nodeValue})}
const I18A=['aria-label','title','placeholder'];
function i18Attr(e){
 if(!e.__i18)e.__i18={};
 for(const a of I18A){const v=e.getAttribute(a);if(v===null)continue;const rec=e.__i18[a];let src=rec&&v===rec.l?rec.o:v;
  const t=e.closest('.tw,#twpad')?(/^Column /.test(src)?trS(src):((DICT[LANG]||{})[src]||src)):trS(src);
  if(t!==v)e.setAttribute(a,t);e.__i18[a]={o:src,l:t}}}
function i18Walk(root){
 if(!root)return;
 if(root.nodeType===3){i18Text(root);return}
 if(root.nodeType!==1)return;
 if(root.hasAttribute&&(root.hasAttribute('aria-label')||root.hasAttribute('title')||root.hasAttribute('placeholder')))i18Attr(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(n.nodeType===3)i18Text(n);else if(n.hasAttribute('aria-label')||n.hasAttribute('title')||n.hasAttribute('placeholder'))i18Attr(n)}}
let i18On=false;
function i18Start(){
 if(i18On)return;i18On=true;
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(i18Walk);else if(m.type==='characterData')i18Text(m.target);else if(m.type==='attributes')i18Attr(m.target)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:I18A});
 i18Walk(document.body)}
function setLang(v){if(!LANGS.some(x=>x[0]===v))return;LANG=v;try{localStorage.setItem('gt-lang',v)}catch(e){}document.documentElement.lang=v;render();i18Walk(document.body)}
function setNM(v){if(!['en','de','sol'].includes(v))return;NM=v;try{localStorage.setItem('gt-notes',v)}catch(e){}render();i18Walk(document.body)}
function settings(){
 return `<h2>Language</h2><div class="grid jx">${LANGS.map(l=>`<button class="chip2 ${l[0]===LANG?'on':''}" data-a="lang" data-v="${l[0]}" lang="${l[0]}">${l[1]}</button>`).join('')}</div>
 <h2>Note names</h2><div class="grid jx">${[['en','Letters (C D E F G A B)'],['de','German (H for B, B for Bb)'],['sol','Solfège (Do Re Mi Fa Sol La Si)']].map(x=>`<button class="chip2 ${x[0]===NM?'on':''}" data-a="notes" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 <p class="mut">Changes how notes and chords are shown. Saved chords and the search box still use letters.</p>`}
document.documentElement.lang=LANG;
document.addEventListener('click',e=>{
 if(SLOW.on&&!e.target.closest('.twk,.twc'))stopSlow();
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
 if(HOLD.fr&&a!=='play'){stopHold(true);try{stopAll()}catch(e){}}
 if(['tab','home','sroot','stype','sgrp','sback','sgo','bm','rm','unbox','sopen'].includes(a))stopScale();
 if(['root','back','sroot','sback','view','go','sgo'].includes(a)){goTop=true;Z={};NT={}}
 if(a==='tab'||a==='home'){const t=a==='home'?'home':v;setTab(t);goTop=true;Z={};NT={};TU.del=null;TU.naming=false;TU.ren=false;M.naming=null;M.del=null;if(t==='chords'){C.r=null;C.only=null;msg=''}if(t==='scales'){S.r=null;S.box=null;S.c1=null;S.bm=false;smsg=''}SV.note='';SV.pend=null;SV.mk=false;SV.edit=null;SV.del=null}
 else if(a==='root'){C.r=+v;C.v='main';C.only=null;C.b=null;msg=''}
 else if(a==='back'){C.r=null;C.only=null;msg=''}
 else if(a==='view'){C.v=v;C.only=null}
 else if(a==='bass')C.b=+v;
 else if(a==='qual'){C.q=v;msg=''}
 else if(a==='go'){const p=parse2(document.getElementById('q').value);if(p){C.r=p.r;C.only=null;msg=p.fx?'Interpreting "'+document.getElementById('q').value.trim()+'" as '+N[p.r]+' '+ql(p.q)+'.':'';
  if(p.b!==null){C.v='slash';C.b=p.b;if(SQ.some(x=>x[0]===p.q))C.q=p.q;else{C.q='maj';msg='Slash chords cover major, minor, 7, minor 7 and major 7 chords.'}}
  else{C.b=null;C.v=MORE.some(x=>x[0]===p.q)?'more':'main';C.only=p.q}}
  else msg='Chord not recognised. Try C major, Bb, F#m, D7 or E/C.'}
 else if(a==='sroot'){S.r=+v;if(S.path){S.path=null;S.box=null}}
 else if(a==='stype'){S.t=v;if(S.path){S.path=null;S.box=null}}
 else if(a==='play'){tunerTap(+v);return}
 else if(a==='chord'){const fs=v.split(',').map(x=>x==='x'?null:+x);fs.tt=b.dataset.t?b.dataset.t.split(',').map(Number):null;try{ctx()}catch(e){}
  if(lastK===v){clearTimeout(tm);lastK=null;slow(fs)}
  else{if(lastK!==null){clearTimeout(tm);strum(pf)}pf=fs;lastK=v;tm=setTimeout(()=>{lastK=null;strum(fs)},300)}return}
 else if(a==='note'){try{ctx();pluck(440*Math.pow(2,(+v-69)/12),ac.currentTime+.01)}catch(e){}if(!S.pl){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),700)}return}
 else if(a==='bm'){S.bm=!S.bm;S.c1=null;S.rm=false;if(S.bm){S.box=null;S.path=null}}
 else if(a==='rm'){S.rm=!S.rm;S.c1=null;S.bm=false;if(S.rm){S.box=null;S.path=null}}
 else if(a==='cell'){const cs=+v.split(',')[0],cf=+v.split(',')[1];try{ctx();const m=MB[cs]+cf;if(SC[S.t].some(x=>(S.r+x)%12===m%12))pluck(440*Math.pow(2,(m-69)/12),ac.currentTime+.01)}catch(e){}
  if(S.rm){if(SC[S.t].some(x=>(S.r+x)%12===(MB[cs]+cf)%12)){if(!S.c1)S.c1=[cs,cf];else{const p=rangePath(S.c1,[cs,cf]);S.c1=null;S.rm=false;if(p){S.path=p;S.box={s1:Math.min(...p.map(q=>q[0])),s2:Math.max(...p.map(q=>q[0])),f1:Math.min(...p.map(q=>q[1])),f2:Math.max(...p.map(q=>q[1]))}}}}}
  else if(!S.c1)S.c1=[cs,cf];else{const a1=S.c1;S.path=null;S.box={s1:Math.min(a1[0],cs),s2:Math.max(a1[0],cs),f1:Math.min(a1[1],cf),f2:Math.max(a1[1],cf)};S.c1=null;S.bm=false}}
 else if(a==='unbox'){S.box=null;S.c1=null;S.path=null;S.rm=false}
 else if(a==='sgrp'){S.g=v;S.t=GR[v][0];if(S.path){S.path=null;S.box=null}}
 else if(a==='sback'){S.r=null;S.box=null;S.c1=null;S.bm=false}
 else if(a==='sgo'){const p=parseScale(document.getElementById('sq').value);if(p){S.r=p.r;S.t=p.t;S.g=Object.keys(GR).find(g=>GR[g].includes(p.t))||'Main';S.box=null;S.c1=null;S.bm=false;smsg=p.fx?'Interpreting "'+document.getElementById('sq').value.trim()+'" as '+N[p.r]+' '+p.t+'.':''}else smsg='Scale not recognised. Try A dorian, Bb hirajoshi or E minor pentatonic.'}
 else if(a==='itop'){I.f[+v]=I.f[+v]===null?0:null}
 else if(a==='icell'){const i=+v.split(',')[0],fr=+v.split(',')[1];I.f[i]=I.f[i]===fr?0:fr}
 else if(a==='ishift')I.start=Math.max(1,Math.min(12,I.start+(+v)));
 else if(a==='iclear'){I.f=[null,null,null,null,null,null];I.start=1}
 else if(a==='iplay'){strum(I.f);return}
 else if(a==='mb'){M.bpm=Math.max(20,Math.min(300,M.bpm+(+v)));const mi=document.getElementById('mbpm');if(mi)mi.value=M.bpm;mlast();mRef();return}
 else if(a==='mgrp'){M.grp=!M.grp;const d=document.getElementById('mdots');if(d)d.innerHTML=mDots();const gg=document.getElementById('mgrp');if(gg)gg.innerHTML=mGrpHtml();mlast();mRef();return}
 else if(a==='mgo'){if(M.run)mStop();else mStart()}
 else if(a==='msave'){M.naming='new';TU.fresh=true}
 else if(a==='mrn'){M.naming='ren';TU.fresh=true}
 else if(a==='mcancel'){M.naming=null}
 else if(a==='msavego'){const nm=(document.getElementById('mname').value||'').trim().slice(0,28);if(nm){CM.push({id:uid(),name:nm,bpm:M.bpm,num:M.num,den:M.den,grp:M.grp});cmv();M.naming=null;SV.note='Saved settings: '+nm;toastOff()}}
 else if(a==='mrngo'){const c=CM.find(x=>x.id===v),nm=(document.getElementById('mname').value||'').trim().slice(0,28);if(c&&nm){c.name=nm;cmv();M.naming=null;SV.note='Renamed to '+nm;toastOff()}}
 else if(a==='msel'){const c=CM.find(x=>x.id===v);if(c){M.bpm=c.bpm;M.num=c.num;M.den=c.den;M.grp=c.grp;M.beat=0;M.naming=null;M.del=null;mlast()}}
 else if(a==='mdel'){if(M.del===v){CM=CM.filter(x=>x.id!==v);cmv();M.del=null}else M.del=v}
 else if(a==='mstop'){mStop()}
 else if(a==='zm'){Z[v]=!Z[v]}
 else if(a==='nt'){NT[v]=!NT[v]}
 else if(a==='ssave'){const tu=STD()?null:TU.m.slice(),dup=SS.find(x=>x.r===S.r&&x.t===S.t&&JSON.stringify(x.tu)===JSON.stringify(tu));if(dup)SV.note='Already saved: '+N[S.r]+' '+S.t;else{SS.push({id:uid(),r:S.r,t:S.t,tu:tu});ssv();SV.note='Saved '+N[S.r]+' '+S.t+' ('+tnOf(TU.m)+' tuning)'}toastOff()}
 else if(a==='sopen'){const s=SS.find(x=>x.id===v);if(s){TU.m=(s.tu||STDM).slice();tsv();setTab('scales');goTop=true;S.r=s.r;S.t=s.t;S.g=Object.keys(GR).find(g=>GR[g].includes(s.t))||'Main';S.box=null;S.c1=null;S.bm=false;S.rm=false;S.path=null;smsg='';Z={};NT={}}}
 else if(a==='srem'){SS=SS.filter(x=>x.id!==v);ssv()}
 else if(a==='vs'){const i=v.lastIndexOf('|'),key=v.slice(0,i),cnt=+v.slice(i+1);VI[key]=((VI[key]||0)+1)%cnt}
 else if(a==='gaddopen'){SV.adding=SV.adding===v?null:v;B={r:null,q:'maj',b:null};bmsg='';SV.open[v]=true;if(SV.adding)scrollB=true}
 else if(a==='broot'){B.r=+v;B.b=null;bmsg=''}
 else if(a==='bqual'){B.q=v;B.b=null}
 else if(a==='bgo'){const bi=document.getElementById('bq').value,p=parse2(bi);if(p){B={r:p.r,q:p.q,b:p.b};bmsg=p.fx?'Interpreting "'+bi.trim()+'" as '+N[p.r]+' '+ql(p.q)+'.':'';if(p.b!==null&&!SQ.some(x=>x[0]===p.q)){B.q='maj';bmsg='Slash chords cover major, minor, 7, minor 7 and major 7 chords.'}}else bmsg='Chord not recognised. Try Bb major, F#m7 or E/C.'}
 else if(a==='gadd'){const g=SV.groups.find(x=>x.id===SV.adding);if(g){g.chords.push({n:b.dataset.n,f:v.split(',').map(x=>x==='x'?null:+x),t:STD()?null:TU.m.slice()});gsv();SV.note='Added '+b.dataset.n+' to '+g.name;toastOff()}}
 else if(a==='mic'){mic(v);return}
 else if(a==='qgo'){const raw=document.getElementById('qs').value;qlast=raw;qmsg='';if(quick(raw))qlast='';else qmsg='Not sure what to open. Try "C chord", "D Ionian", "E over C", "tuner" or "metronome 6/8".'}
 else if(a==='tpre'){TU.m=PRE[+v][1].slice();tsv()}
 else if(a==='tsel'){const c=CT.find(x=>x.id===v);if(c){TU.m=c.m.slice();tsv()}}
 else if(a==='tsave'){TU.naming=true;TU.fresh=true}
 else if(a==='trn'){TU.ren=true;TU.fresh=true}
 else if(a==='trngo'){const c=CT.find(x=>x.id===v),nm=(document.getElementById('tname').value||'').trim().slice(0,28);if(c&&nm){c.name=nm;ctv();TU.ren=false;SV.note='Renamed to '+nm;toastOff()}}
 else if(a==='tsavecancel'){TU.naming=false;TU.ren=false}
 else if(a==='tsavego'){const nm=(document.getElementById('tname').value||'').trim().slice(0,28);if(nm){CT.push({id:uid(),name:nm,m:TU.m.slice()});ctv();TU.naming=false;SV.note='Saved tuning: '+nm;toastOff()}}
 else if(a==='tdel'){if(TU.del===v){CT=CT.filter(x=>x.id!==v);ctv();TU.del=null}else TU.del=v}
 else if(a==='tstep'){const p=v.split(',');TU.m[+p[0]]=Math.max(24,Math.min(84,TU.m[+p[0]]+(+p[1])));tsv()}
 else if(a==='treset'){TU.m=STDM.slice();tsv();S.path=null;S.box=null;S.c1=null;S.bm=false;S.rm=false}
 else if(a==='tall'){PT.forEach(clearTimeout);PT=[];TU.m.forEach((m,k)=>PT.push(setTimeout(()=>play(fq(m)),k*1400)));return}
 else if(a==='lang'){setLang(v)}else if(a==='notes'){setNM(v)}else if(a==='theme'){TH=v;applyTh();try{localStorage.setItem('gt-theme',v)}catch(e){}}
 else if(a==='isave'){if(I.f.some(x=>x!==null)){const m=nameChord(I.f).match(/<h2>(.*?)<\/h2>/);SV.pend={n:m?m[1].replace(/ \(no.*\)$/,''):'Custom shape',f:I.f.slice(),t:STD()?null:TU.m.slice()};SV.mk=false}}
 else if(a==='save'){SV.pend={n:b.dataset.n,f:v.split(',').map(x=>x==='x'?null:+x),t:STD()?null:TU.m.slice()};SV.mk=false}
 else if(a==='pick'){const g=SV.groups.find(x=>x.id===v);if(g&&SV.pend){g.chords.push(...(SV.pend.all||[{n:SV.pend.n,f:SV.pend.f,t:SV.pend.t}]));SV.note='Saved '+SV.pend.n+' to '+g.name;SV.pend=null;gsv();toastOff()}}
 else if(a==='pmk')SV.mk=true;
 else if(a==='pcancel'){SV.pend=null;SV.mk=false}
 else if(a==='gmk'){const nm=(document.getElementById('gname').value||'').trim()||'My group',g={id:uid(),name:nm,chords:[]};if(SV.pend){g.chords.push(...(SV.pend.all||[{n:SV.pend.n,f:SV.pend.f,t:SV.pend.t}]));SV.note='Saved '+SV.pend.n+' to '+nm}SV.groups.push(g);SV.pend=null;SV.mk=false;gsv();toastOff()}
 else if(a==='gnew')SV.edit='new';
 else if(a==='gtoggle'){if(isOpen(SV.groups.find(x=>x.id===v)||{id:v})){SV.open[v]=false;if(SV.edit===v)SV.edit=null;if(SV.adding===v)SV.adding=null}else SV.open[v]=true}
 else if(a==='gall'){const all=SV.groups.every(isOpen);SV.groups.forEach(g=>{SV.open[g.id]=!all});if(all){if(SV.edit&&SV.edit!=='new')SV.edit=null;SV.adding=null}}
 else if(a==='gren'){SV.edit=v;SV.open[v]=true}
 else if(a==='gcancel')SV.edit=null;
 else if(a==='gsave'){const nm=(document.getElementById('gname').value||'').trim();if(SV.edit==='new'){const ng={id:uid(),name:nm||'My group',chords:[]};SV.groups.push(ng);SV.open[ng.id]=true;SV.adding=ng.id;B={r:null,q:'maj',b:null};bmsg='';scrollB=true}else{const g=SV.groups.find(x=>x.id===SV.edit);if(g&&nm)g.name=nm}SV.edit=null;gsv()}
 else if(a==='gdel'){if(SV.del===v){SV.groups=SV.groups.filter(x=>x.id!==v);SV.del=null;gsv()}else SV.del=v}
 else if(a==='crem'){const p=v.split(','),g=SV.groups.find(x=>x.id===p[0]);if(g){g.chords.splice(+p[1],1);gsv()}}
 else if(a==='gplay'){const g=SV.groups.find(x=>x.id===v);if(g){PT.forEach(clearTimeout);PT=[];stopAll();g.chords.forEach((c,k)=>PT.push(setTimeout(()=>strum(Object.assign(c.f.slice(),{tt:c.t||STDM})),k*1400)))}return}
 else if(a==='scale'){playScale()}
 else if(a==='kroot'){KH.r=+v;khv()}
 else if(a==='kmode'){KH.m=v==='min'?'min':'maj';khv()}
 else if(a==='ksev')KH.sev=!KH.sev;
 else if(a==='kplay'){PT.forEach(clearTimeout);PT=[];stopAll();keyShapes().forEach((c,k)=>PT.push(setTimeout(()=>strum(Object.assign(c.f.slice(),{tt:c.t||STDM})),k*1400)));return}
 else if(a==='ksave'){const L=keyShapes();if(L.length){SV.pend={n:L.length+' chords',all:L,gn:N[KH.r]+(KH.m==='min'?' minor':' major')};SV.mk=false}}
 else if(a==='cfit'||a==='ckeys'){const q=v.split(',');setTab('chords');C.r=+q[0];C.v=q[2]==='o'?'more':'main';C.only=q[1];C.b=null;msg='';C.kp=a==='ckeys';C.kpk=C.r+'|'+C.only+'|'+C.v;goTop=true;Z={};NT={}}
 else if(a==='kopen'){const q=v.split(',');KH.r=+q[0];KH.m=q[1];khv();setTab('keys');goTop=true;Z={};NT={}}
 else if(a==='sfc'){S.fc=S.fc===v?null:v}
 else if(a==='sfit'){const q=v.split(',');setTab('scales');S.r=+q[0];S.t=q[1];S.g=Object.keys(GR).find(g=>GR[g].includes(q[1]))||'Main';S.box=null;S.c1=null;S.bm=false;S.rm=false;S.path=null;smsg='';goTop=true;Z={};NT={}}
 else if(a==='drone'){if(DR)droneStop();else droneStart()}
 else if(a==='dtype'){S.dt=+v?1:0;if(DR)droneStart()}
 else if(a==='mtap'){const n=Date.now(),T=M.taps;if(T.length&&n-T[T.length-1]>2500)T.length=0;T.push(n);if(T.length>6)T.shift();if(T.length>=2){M.bpm=Math.max(20,Math.min(300,Math.round(60000/((T[T.length-1]-T[0])/(T.length-1)))));const mi=document.getElementById('mbpm');if(mi)mi.value=M.bpm;mlast();mRef()}return}
 else if(a==='mci'){M.ci=+v;mxv()}
 else if(a==='mtr'){M.tr.on=!M.tr.on;mxv()}
 else if(a==='gtr'){SV.tr=SV.tr===v?null:v;SV.trv=2}
 else if(a==='trstep'){SV.trv=Math.max(-12,Math.min(12,(SV.trv||0)+(+v)))}
 else if(a==='trgo'){const g=SV.groups.find(x=>x.id===v),k=SV.trv||0;if(g&&k){const ng={id:uid(),name:g.name+' ('+(k>0?'+':'')+k+')',chords:g.chords.map(c=>trChord(c,k))};SV.groups.splice(SV.groups.indexOf(g)+1,0,ng);SV.open[ng.id]=true;SV.tr=null;gsv();SV.note='Made a transposed copy: '+ng.name;toastOff()}}
 if(DR&&(tab!=='scales'||S.r===null))droneStop();else if(DR&&DR.r!==S.r)droneStart();
 render();
});
document.addEventListener('change',e=>{const id=e.target.id;
 if(/^tn\d$/.test(id)){if(HOLD.fr){stopHold(true);try{stopAll()}catch(e){}}const i=+id[2],base=STDM[i];let d=(+e.target.value-base%12+12)%12;if(d>6)d-=12;TU.m[i]=base+d;tsv();render();return}
 if(id==='mtb'||id==='mts'||id==='mtm'){const q=parseInt(e.target.value,10),k={mtb:['bars',1,32],mts:['step',1,50],mtm:['max',20,300]}[id];if(!isNaN(q))M.tr[k[0]]=Math.max(k[1],Math.min(k[2],q));e.target.value=M.tr[k[0]];mxv();return}
 if(id!=='mbpm'&&id!=='mnum'&&id!=='mden')return;
 const v=parseInt(e.target.value,10);let bad='';
 if(id==='mbpm'){if(!isNaN(v))M.bpm=Math.max(20,Math.min(300,v))}
 else if(id==='mnum'){if(!isNaN(v))M.num=Math.max(1,Math.min(32,v))}
 else if([1,2,4,8,16,32].includes(v))M.den=v;else bad='The bottom number must be 1, 2, 4, 8, 16 or 32.';
 e.target.value=id==='mbpm'?M.bpm:id==='mnum'?M.num:M.den;
 M.beat%=M.num;const d=document.getElementById('mdots');if(d)d.innerHTML=mDots();const gg=document.getElementById('mgrp');if(gg)gg.innerHTML=mGrpHtml();
 mlast();mRef();const n=document.getElementById('mmsg');if(n)n.textContent=bad});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rec){micCancel();return}if(e.key!=='Enter')return;if(e.target.id==='q')document.querySelector('[data-a="go"]').click();else if(e.target.id==='sq')document.querySelector('[data-a="sgo"]').click();else if(e.target.id==='gname'){const gb=document.querySelector('[data-a="gsave"],[data-a="gmk"]');if(gb)gb.click()}else if(['mbpm','mnum','mden'].includes(e.target.id))e.target.blur();else if(e.target.id==='qs')document.querySelector('[data-a="qgo"]').click();else if(e.target.id==='bq')document.querySelector('[data-a="bgo"]').click();else if(e.target.id==='tname')document.querySelector('[data-a="tsavego"],[data-a="trngo"]').click();else if(e.target.id==='mname')document.querySelector('[data-a="msavego"],[data-a="mrngo"]').click()});
render();i18Start();

if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
