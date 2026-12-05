import {SCALES} from './music.mjs';
export const ROOTS={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
export const TYPES={
major:{label:'Maior',suffix:'',intervals:[0,4,7]},minor:{label:'Menor',suffix:'m',intervals:[0,3,7]},power:{label:'Power chord (5)',suffix:'5',intervals:[0,7]},dim:{label:'Diminuto',suffix:'dim',intervals:[0,3,6]},aug:{label:'Aumentado',suffix:'aug',intervals:[0,4,8]},sus2:{label:'Suspenso com 2ª',suffix:'sus2',intervals:[0,2,7]},sus4:{label:'Suspenso com 4ª',suffix:'sus4',intervals:[0,5,7]},six:{label:'Maior com 6ª',suffix:'6',intervals:[0,4,7,9]},minor6:{label:'Menor com 6ª',suffix:'m6',intervals:[0,3,7,9]},seven:{label:'Dominante com 7ª',suffix:'7',intervals:[0,4,7,10]},maj7:{label:'Maior com 7ª maior',suffix:'maj7',intervals:[0,4,7,11]},minor7:{label:'Menor com 7ª',suffix:'m7',intervals:[0,3,7,10]},minorMajor7:{label:'Menor com 7ª maior',suffix:'m(maj7)',intervals:[0,3,7,11]},dim7:{label:'Diminuto com 7ª',suffix:'dim7',intervals:[0,3,6,9]},halfDim:{label:'Meio-diminuto',suffix:'m7b5',intervals:[0,3,6,10]},sevenSus:{label:'7ª com 4ª suspensa',suffix:'7sus4',intervals:[0,5,7,10]},add9:{label:'Maior com 9ª adicionada',suffix:'add9',intervals:[0,4,7,14]},minorAdd9:{label:'Menor com 9ª adicionada',suffix:'m(add9)',intervals:[0,3,7,14]},sixNine:{label:'Maior com 6ª e 9ª',suffix:'6(9)',intervals:[0,4,7,9,14]},nine:{label:'Dominante com 9ª',suffix:'9',intervals:[0,4,7,10,14]},maj9:{label:'Maior com 9ª',suffix:'maj9',intervals:[0,4,7,11,14]},minor9:{label:'Menor com 9ª',suffix:'m9',intervals:[0,3,7,10,14]},eleven:{label:'Dominante com 11ª',suffix:'11',intervals:[0,4,7,10,14,17]},minor11:{label:'Menor com 11ª',suffix:'m11',intervals:[0,3,7,10,14,17]},thirteen:{label:'Dominante com 13ª',suffix:'13',intervals:[0,4,7,10,14,21]},maj13:{label:'Maior com 13ª',suffix:'maj13',intervals:[0,4,7,11,14,21]},minor13:{label:'Menor com 13ª',suffix:'m13',intervals:[0,3,7,10,14,21]},sevenFlat9:{label:'7ª com 9ª bemol',suffix:'7(b9)',intervals:[0,4,7,10,13]},sevenSharp9:{label:'7ª com 9ª sustenida',suffix:'7(#9)',intervals:[0,4,7,10,15]},sevenFlat5:{label:'7ª com 5ª bemol',suffix:'7(b5)',intervals:[0,4,6,10]},sevenSharp5:{label:'7ª com 5ª aumentada',suffix:'7(#5)',intervals:[0,4,8,10]},majSharp11:{label:'7ª maior com 11ª sustenida',suffix:'maj7(#11)',intervals:[0,4,7,11,18]},custom:{label:'Personalizado · escolher notas',suffix:'(livre)',intervals:[0,4,7]}
};
export function manualChord({root='C',quality='major',bass=null,intervals=[0,4,7],locked=true}={}){
 if(!Object.hasOwn(ROOTS,root)||!Object.hasOwn(TYPES,quality)||(bass!==null&&!Object.hasOwn(ROOTS,bass)))throw new Error('Escolha uma fundamental, um tipo e um baixo válidos.');
 let shape=TYPES[quality].intervals;
 if(quality==='custom'){
  if(!Array.isArray(intervals)||intervals.some(n=>!Number.isInteger(n)||n<0||n>11))throw new Error('Escolha notas válidas para o acorde.');
  shape=[...new Set(intervals)].sort((a,b)=>a-b);
  if(shape.length<2||!shape.includes(0))throw new Error('Escolha pelo menos duas notas, incluindo a fundamental.');
 }
 let notes=shape.map(n=>48+ROOTS[root]+n);
 if(bass!==null)notes.unshift(36+ROOTS[bass]);
 return{source:'manual',root,quality,bass,intervals:[...shape],degree:null,notes,name:root+TYPES[quality].suffix+(bass===null?'':'/'+bass),roman:'Livre',locked:!!locked};
}
export function inScale(chord,cfg){const scale=SCALES[cfg.scale];return chord.notes.every(n=>scale.includes((n-Number(cfg.key)+120)%12));}
export function validChords(cs){return Array.isArray(cs)&&cs.length>=1&&cs.length<=12&&cs.every(c=>{
 if(!c||!Array.isArray(c.notes))return false;
 if(c.source==='manual'){try{const canonical=manualChord(c);return c.name===canonical.name&&c.roman==='Livre'&&c.degree===null&&JSON.stringify(c.notes)===JSON.stringify(canonical.notes);}catch{return false;}}
 return Number.isInteger(c.degree)&&c.degree>=0&&c.degree<7&&c.notes.length>=3&&c.notes.length<=5&&c.notes.every(n=>Number.isInteger(n)&&n>=0&&n<100)&&typeof c.name==='string'&&/^[A-G][a-zA-Z0-9#♭()]*$/.test(c.name)&&typeof c.roman==='string'&&/^[ivIV]+°?$/.test(c.roman);
});}
