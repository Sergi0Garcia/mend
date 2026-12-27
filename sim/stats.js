import {readFileSync} from 'node:fs';import {people,facts} from './world.js';
const d=JSON.parse(readFileSync(new URL('../docs/day-1.json',import.meta.url)));
const n=Object.fromEntries(people.map(p=>[p.name,p.id]));const c=(o,k)=>o[k]=(o[k]||0)+1;
const rows={},leak={},knows={},lost={},rum={};
for(const e of d.log){if(e.kind==='row')e.who.forEach(w=>c(rows,w));
 if(e.kind==='rumour')c(rum,e.who[0]);
 let m;if(e.kind==='secret'){
  if(m=e.text.match(/^(.+?) tells the goat/)){(knows[n[m[1]]]??=new Set).add('gravy')}
  else if(m=e.text.match(/^(.+?) confides in (.+?):/)){(knows[n[m[1]]]??=new Set).add(n[m[2]])}
  else if(m=e.text.match(/^(.+?) lets slip that everyone knows (\w+ \w+)/)){c(leak,n[m[1]]);lost[n[m[2]]]=e.time+' via '+e.who[2]}
  else {(knows[e.who[2]]??=new Set).add(e.who[1]);c(leak,e.who[0])}}}
const s=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(', ');
console.log('rows',s(rows));console.log('leaks',s(leak));console.log('rumours',s(rum));console.log('confronted',lost);
for(const p of people)console.log(p.id.padEnd(11),(knows[p.id]?.size||0),[...(knows[p.id]||[])].join(' '));
const P=Object.keys(d.places);const at=(id,t)=>P[parseInt(d.frames[(t-360)/5][people.findIndex(p=>p.id===id)],36)];
console.log('19:00 whereabouts',people.map(p=>p.id+':'+at(p.id,1140)).join(' '));console.log('20:00',people.map(p=>p.id+':'+at(p.id,1200)).join(' '));
for(const p of people){const h={};for(let t=360;t<1440;t+=5)c(h,at(p.id,t));console.log(p.id,s(h))}
console.log('door watch',[780,800,840,900,955].map(t=>people.filter(p=>at(p.id,t)==='shore').map(p=>p.id).join('+')));
