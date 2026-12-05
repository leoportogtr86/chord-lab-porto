import assert from 'node:assert/strict';
import {makeChord,generate,voicing,eventsFor,midiBytes,SCALES,voicedChord} from '../dist/music.mjs';
import {manualChord,ROOTS,TYPES,inScale,validChords} from '../dist/manual.mjs';
const base={key:'0',scale:'major',style:'pop',mood:'inspiring',complexity:'triad',voicing:'standard',rhythm:'block',timbre:'piano',bars:'1',bpm:90};
assert.deepEqual([0,4,5,3].map(d=>makeChord(d,base).name),['C','G','Am','F']);
assert.equal(makeChord(4,{...base,key:'9',scale:'harmonic'}).name,'E');
assert.equal(makeChord(1,{...base,complexity:'seventh'}).name,'Dm7');
assert.equal(makeChord(6,{...base,complexity:'seventh'}).name,'Bm7♭5');
assert.equal(makeChord(0,{...base,style:'blues',complexity:'seventh'}).name,'C7');
let configurations=0;
for(let key=0;key<12;key++)for(const scale of Object.keys(SCALES))for(const complexity of ['triad','seventh','ninth'])for(let degree=0;degree<7;degree++){
 const c=makeChord(degree,{...base,key,scale,complexity});assert(c.notes.every(n=>Number.isInteger(n)&&n>=0&&n<=127));assert(c.notes.every(n=>SCALES[scale].includes((n-key+120)%12)));assert.equal(c.notes.length,{triad:3,seventh:4,ninth:5}[complexity]);configurations++;
}
const chords=[0,4,5,3].map(d=>makeChord(d,base));chords[0].locked=true;for(let i=0;i<50;i++)assert.deepEqual(generate(base,chords)[0],chords[0]);
assert.deepEqual(voicing([48,52,55],'open'),[48,55,64]);assert.deepEqual(voicing([48,52,55],'inversions',1),[52,55,60]);
function parse(bytes){assert.equal(String.fromCharCode(...bytes.slice(0,4)),'MThd');assert.equal(String.fromCharCode(...bytes.slice(14,18)),'MTrk');assert.equal(new DataView(bytes.buffer).getUint32(18),bytes.length-22);const noteOns=[];let i=22,tick=0,ons=0,offs=0,tempo=null,program=null,end=null;const active=new Set();while(i<bytes.length){let delta=0,b;do{b=bytes[i++];delta=(delta<<7)|(b&127);}while(b&128);tick+=delta;const status=bytes[i++];if(status===255){const type=bytes[i++],length=bytes[i++];if(type===81)tempo=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2];if(type===47)end=tick;i+=length;}else if(status===192){program=bytes[i++];}else{const note=bytes[i++],velocity=bytes[i++];assert(note<128&&velocity<128);if(status===144){assert(!active.has(note));active.add(note);noteOns.push(note);ons++;}else if(status===128){assert(active.has(note));active.delete(note);offs++;}else assert.fail('Invalid MIDI event');}}assert.equal(ons,offs);assert.equal(active.size,0);return{ons,tempo,program,end,noteOns};}
for(const rhythm of ['block','strum','arp'])for(const bars of ['0.5','1','2'])for(const timbre of ['piano','synth','organ']){
 const config={...base,rhythm,bars,timbre};const midi=parse(midiBytes(chords,config));assert.equal(midi.ons,eventsFor(chords,config).length);assert.equal(midi.tempo,Math.round(60000000/90));assert.equal(midi.end,4*4*Number(bars)*480);assert.equal(midi.program,timbre==='piano'?0:timbre==='synth'?89:16);
}
console.log(`PASS: ${configurations} chord/scale combinations; locks; voicings; 27 independently parsed MIDI exports with balanced note events, tempo and exact duration.`);

const borrowed=manualChord({root:'Ab',quality:'maj7'});
assert.deepEqual(borrowed.notes,[56,60,63,67]);
assert.equal(inScale(borrowed,base),false);
assert.equal(inScale(manualChord({root:'C',quality:'major'}),base),true);
assert.equal(borrowed.locked,true);
assert.deepEqual(generate(base,[borrowed],4)[0],borrowed);
assert(validChords(JSON.parse(JSON.stringify([borrowed,...chords]))));
assert(validChords(chords));
assert(!validChords([{...borrowed,name:'<script>alert(1)</script>'}]));
assert(!validChords([{...borrowed,notes:[48]}]));
assert.throws(()=>manualChord({root:'H'}));
assert.throws(()=>manualChord({quality:'custom',intervals:[0]}));
assert.throws(()=>manualChord({quality:'custom',intervals:[0,99]}));
const slash=manualChord({root:'F#',quality:'minor7',bass:'A'});
assert.equal(slash.name,'F#m7/A');
for(const mode of ['standard','open','inversions'])assert.equal(voicedChord(slash,mode,3)[0],45);
const freely=manualChord({root:'C',quality:'custom',intervals:[0,1,6,10],bass:'Db'});
assert.deepEqual(freely.notes,[37,48,49,54,58]);
assert.deepEqual(parse(midiBytes([freely],base)).noteOns,freely.notes);
for(const rhythm of ['block','strum','arp'])for(const mode of ['standard','open','inversions']){
 const config={...base,rhythm,voicing:mode};const sequence=[borrowed,slash,freely];
 const decoded=parse(midiBytes(sequence,config));assert.equal(decoded.ons,eventsFor(sequence,config).length);
 assert.deepEqual([...new Set(decoded.noteOns)].sort((a,b)=>a-b),[...new Set(eventsFor(sequence,config).map(e=>e.note))].sort((a,b)=>a-b));
}
let manualCount=0;
for(const root of Object.keys(ROOTS))for(const quality of Object.keys(TYPES)){
 const ch=manualChord({root,quality});assert(validChords([ch]));
 for(const mode of ['standard','open','inversions'])for(let i=0;i<12;i++){
  const notes=voicedChord(ch,mode,i);assert.equal(notes.length,new Set(notes).size);assert(notes.every(n=>n>=0&&n<=127));
 }
 manualCount++;
}
console.log(`PASS: ${manualCount} manual chord combinations; borrowed chords; slash bass; custom notes; persistence compatibility; MIDI fidelity and preserved locks.`);
