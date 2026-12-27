// node sim/run.js [seed]  ->  docs/day-1.json + sim/day-1.log
// No language model runs in this loop: it is needs, traits, relationships and dice.
import {writeFileSync} from 'node:fs';
import {places,people,facts,outcomes,yesterdays,passengers} from './world.js';
const seed=+(process.argv[2]??1);
let s=seed*2654435761>>>0;
const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(R()*a.length)], cap=x=>x[0].toUpperCase()+x.slice(1);
const START=360, STEP=5, END=1440;
const A=people.map(p=>({...p,at:p.post,hunger:.3+R()*.3,thirst:.3+R()*.3,lonely:R()*.5,tired:0,busy:0,doing:'waking',rel:{},knows:{},buttons:10,yday:null,told:{},trusted:{}}));
const by=Object.fromEntries(A.map(a=>[a.id,a]));
for(const a of A)for(const b of A)if(a!==b)a.rel[b.id]=0; // strangers, all of them
const T={loaves:6,flour:24,water:100,leak:.28,oil:1,lampLit:false,named:null,leader:null,ship:null};
const M={}; // open mysteries
const log=[],frames=[],stats={chats:0,rows:0,confided:0,loavesEaten:0,sold:0,goatAte:[],waterByHour:[]};
let now=START;
const hhmm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const say=(kind,text,at,who=[],big=0)=>log.push({t:now,time:hhmm(now),kind,at,who,big,text});
const human=a=>a.id!=='gravy', here=l=>A.filter(a=>a.at===l&&a.doing!=='asleep');
const learn=(a,f,v=0,from)=>{if(!human(a)||f in a.knows)return false;a.knows[f]=v;return true};
const like=(a,b,d)=>{a.rel[b.id]=Math.max(-1,Math.min(1,a.rel[b.id]+d))};
const open=(id,at,need)=>{M[id]={id,at,need,got:0,by:new Set(),solved:null}};
// things the world does whether or not anyone is ready
const bellAt=START+STEP*Math.floor(18+R()*40), tideOut=780, tideIn=960, shipAt=1270;

function world(){
  T.water=Math.max(0,T.water-T.leak);
  if(now%60===0)stats.waterByHour.push(Math.round(T.water));
  if(now===bellAt){open('bell','tower',9);say('world','The bell rings once. Nobody is holding the rope.','tower',[],2);for(const a of A)if(['tower','square','bakery','well'].includes(a.at))learn(a,'bell')}
  if(now===tideOut){open('door','shore',12);say('world','The tide goes out much further than it should and uncovers a door, set flat in the seabed.','shore',[],2);for(const a of here('shore'))learn(a,'door')}
  if(now===tideIn){say('world',M.door.solved?'The tide comes back in over the open door.':'The tide comes back in. Nobody got the door open.','shore',[],2)}
  if(!M.well&&T.water<72&&by.ines.at==='well'){open('well','well',10);learn(by.ines,'well');say('world',`Ines Cobb measures the well: ${Math.round(T.water)}% of what it held at dawn.`,'well',['ines'],1)}
  if(now===600){learn(by.tomasz,'meeting');say('civic','Tomasz Pell pins up a notice: town meeting at seven, to decide what this place is called and who is in charge.','square',['tomasz'],1)}
  if(now===1200){ // dusk
    const f=by.fenn;if(f.at==='light'){T.lampLit=true;say('world','Dusk. Fenn Adeyo climbs the lighthouse alone and lights the lamp.','light',['fenn'],2)}
    else say('world',`Dusk. The lighthouse stays dark. Fenn Adeyo is at ${places[f.at].name}.`,'light',['fenn'],2)}
  if(!T.lampLit&&now>1200&&now<shipAt&&by.fenn.at==='light'){T.lampLit=true;say('world','Fenn Adeyo lights the lamp, late.','light',['fenn'],2)}
  if(now===shipAt){if(T.lampLit){T.ship=pick(passengers);say('world',`A boat follows the light in and ties up. On board: ${T.ship}.`,'jetty',[],3)}else{T.ship='passed';say('world','A boat passes close by in the dark, slows where the lighthouse should be, and carries on.','jetty',[],3)}}
}
function choose(a){
  if(now>=1350||(a.tired>.92&&now>1290)){a.at=human(a)?(R()<.5?'inn':a.post):'square';a.doing='asleep';a.busy=999;return}
  if(now>=1130&&now<1140&&(a.knows.meeting!==undefined||a.at==='square')){a.at='square';a.doing='meeting';a.busy=Math.ceil((1175-now)/STEP);return}
  const opt=[],add=(w,at,doing,d)=>opt.push([w+R()*.35,at,doing,d]);
  const work=now>=420&&now<1020;
  add(a.hunger*1.25,'bakery','eating',2); add(a.thirst*1.2,'well','drinking',1);
  if(work)add(.35+a.diligent*.45,a.post,'working',5);
  const pal=A.filter(b=>b!==a&&b.doing!=='asleep').sort((x,y)=>a.rel[y.id]-a.rel[x.id])[0];
  add(a.lonely*(.5+a.warm*.6),a.rel[pal.id]>.25?pal.at:pick(['square','inn']),'mingling',3);
  for(const m of Object.values(M))if(!m.solved&&(a.knows[m.id]!==undefined||a.at===m.at)&&!(m.id==='door'&&(now>=tideIn)))add(a.curious*.55+a.nerve*.35-.05*(a.knows[m.id]??0),m.at,'investigating',4);
  if(a.id==='fenn'&&now>=1150&&!T.lampLit)add(.75-.35*(1-a.nerve),'light','working',4);
  if(!human(a))add(.6,pick(Object.keys(places)),'wandering',3);
  opt.sort((x,y)=>y[0]-x[0]);const[,at,doing,d]=opt[0];a.at=at;a.doing=doing;a.busy=d+Math.floor(R()*2);
}
function act(a){
  a.hunger=Math.min(1,a.hunger+.0075);a.thirst=Math.min(1,a.thirst+.011);a.lonely=Math.min(1,a.lonely+.012);a.tired=Math.min(1,a.tired+.0047);
  if(a.doing==='drinking'&&T.water>0){a.thirst=0;T.water-=.35;if(T.water<=0){T.water=0;T.dry=hhmm(now);say('trouble',`${a.name} drinks the last of the water. The well is dry.`,'well',[a.id],3)}}
  if(a.doing==='eating'&&a.hunger>.25){
    if(T.loaves>0){T.loaves--;stats.loavesEaten++;a.hunger=0;if(!human(a)){stats.goatAte.push('a loaf');say('goat','Gravy eats a loaf off the bakery counter without paying.','bakery',['gravy'],1)}}
    else{if(learn(a,'bread')&&human(a))say('trouble',`${a.name} finds the bakery shelves empty.`,'bakery',[a.id],1);a.busy=0}}
  if(a.doing==='working'){
    if(a.id==='odalys'&&T.flour>=1&&R()<.75){T.flour--;T.loaves+=2;if(T.flour<1&&!T.flourOut&&(T.flourOut=hhmm(now)))say('trouble','Odalys Brink uses the last of the flour.','bakery',['odalys'],1)}
    if(a.id==='hanne'&&R()<.3)T.flour++;
  }
  const m=Object.values(M).find(m=>!m.solved&&m.at===a.at);
  if(m&&a.doing==='investigating'&&!(m.id==='door'&&now>=tideIn)){
    if(!m.by.has(a.id)){m.by.add(a.id);learn(a,m.id);say('mystery',`${a.name} ${human(a)?`goes to look at the ${m.id}`:`stands on or near the ${m.id}`}.`,m.at,[a.id])}
    m.got+=.12+a.curious*.2+a.nerve*.1;
    if(m.got>=m.need){m.solved=pick(outcomes[m.id]);m.time=hhmm(now);m.last=a.id;if(m.id==='well')T.leak=0;
      say('mystery',`${a.name} gets to the bottom of the ${m.id}: ${m.solved}.`,m.at,[a.id,...here(m.at).filter(b=>b!==a).map(b=>b.id)],3)}
  }
  if(!human(a)&&R()<.022){const x=pick(['the town notice','a hat','page one of the law','a bee-keeping veil','a chair cushion','somebody\'s left boot']);stats.goatAte.push(x);say('goat',`Gravy eats ${x}.`,a.at,['gravy'],1)}
}
function meet(a,b){ // a starts it
  if(!human(a))[a,b]=[b,a];
  const L=a.at;a.lonely=Math.max(0,a.lonely-.35);b.lonely=Math.max(0,b.lonely-.35);
  if(!human(b)){like(a,b,.1);if(R()<.12&&!a.trusted.gravy&&a.secret){a.trusted.gravy=1;say('secret',`${a.name} tells the goat a secret: ${a.name.split(' ')[0]} ${a.secret}.`,L,[a.id,'gravy'],1)}return}
  if(a.id==='cosmo'||b.id==='cosmo'){
    const c=by.cosmo,o=a===c?b:a;
    if(!o.yday&&o.knows.fraud===undefined&&o.buttons>=3&&R()<.12+.3*o.curious){o.yday=pick(yesterdays);o.buttons-=3;c.buttons+=3;stats.sold++;like(o,c,.12);say('trade',`Cosmo Bray sells ${o.name} a yesterday for three buttons: ${o.yday}.`,L,['cosmo',o.id],1);return}
    if(o.knows.fraud!==undefined&&o.yday&&!o.told.refund){o.told.refund=1;like(o,c,-.6);const ok=R()<.4;if(ok){o.buttons+=3;c.buttons-=3;o.yday=null}say('trouble',`${o.name} demands a refund on a used yesterday. Cosmo ${ok?'pays up':'explains that yesterdays are final sale'}.`,L,[o.id,'cosmo'],1);return}
  }
  if(a.yday&&a.yday===b.yday&&a.knows.fraud===undefined&&b.knows.fraud===undefined){learn(a,'fraud');learn(b,'fraud');say('trouble',`${a.name} and ${b.name} compare yesterdays and find they were sold the same one: ${a.yday}.`,L,[a.id,b.id],2);return}
  const k='s:'+b.id; // a has heard b's secret second-hand
  if(a.knows[k]&&a.knows[k]!==b.id&&!b.told[k]&&R()<.5){b.told[k]=1;const leak=by[a.knows[k]];like(b,leak,-.55);say('secret',`${a.name} lets slip that everyone knows ${b.name} ${b.secret}. ${b.name.split(' ')[0]} only ever told ${leak.name}.`,L,[a.id,b.id,leak.id],2);return}
  const mood=(a.warm+b.warm)/2+a.rel[b.id]*.5-(a.hunger+b.hunger)*.3-(a.tired+b.tired)*.12+R()*.5-.25;
  if(mood<.08){stats.rows++;like(a,b,-.22);like(b,a,-.22);
    const why=a.hunger+b.hunger>1.1?'bread':pick(['whose bench it is','what day it is','the correct way to coil a rope','which of them was here first','whether the hill was there this morning','the goat']);
    say('row',`${a.name} and ${b.name} fall out over ${why}.`,L,[a.id,b.id],1);return}
  stats.chats++;like(a,b,.05+.07*b.warm);like(b,a,.05+.07*a.warm);
  if(a.rel[b.id]>.42&&!a.trusted[b.id]&&Object.keys(a.trusted).length<2&&R()<.3){a.trusted[b.id]=1;stats.confided++;b.knows['s:'+a.id]=a.id;say('secret',`${a.name} confides in ${b.name}: ${a.name.split(' ')[0]} ${a.secret}.`,L,[a.id,b.id],1);return}
  for(const[x,y]of[[a,b],[b,a]]){ // gossip
    const news=Object.keys(x.knows).filter(f=>!(f in y.knows)&&f!=='s:'+y.id&&!(f==='meeting'&&now>=1140));if(!news.length)continue;
    const f=pick(news);
    if(f.startsWith('s:')){if(R()<.28*(1.2-x.honest)){y.knows[f]=x.knows[f]===f.slice(2)?x.id:x.knows[f];const o=by[f.slice(2)];say('secret',`${x.name} tells ${y.name} that ${o.name} ${o.secret}.`,L,[x.id,y.id,o.id],1)}continue}
    let v=x.knows[f];if(v<facts[f].length-1&&R()<.34-.2*x.honest)v++;y.knows[f]=v;
    say('rumour',`${x.name} tells ${y.name}: "${cap(facts[f][v])}."`,L,[x.id,y.id],v>x.knows[f]?1:0);
  }
}
function meeting(){
  const present=here('square'),voters=present.filter(human);
  stats.present=present.map(a=>a.id);
  say('civic',`The town meeting opens. ${voters.length} of 16 residents are there${present.length>voters.length?', and the goat':''}.`,'square',stats.present,2);
  const loved=a=>voters.reduce((n,v)=>n+(v===a?0:v.rel[a.id]),0);
  const cand=[...voters].sort((x,y)=>loved(y)-loved(x)).slice(0,5);
  const tally=(opts,score)=>{const n={};for(const v of voters){const w=opts.map(o=>[score(v,o)+R()*.25,o]).sort((x,y)=>y[0]-x[0])[0][1];(n[w.id]??=[]).push(v.id)}return Object.entries(n).sort((x,y)=>y[1].length-x[1].length)};
  stats.nameVotes=tally(cand,(v,c)=>v===c?.6:v.rel[c.id]).map(([id,v])=>({name:by[id].town,by:id,votes:v.length,voters:v}));
  T.named=stats.nameVotes[0].name;say('civic',`The vote on a name: ${stats.nameVotes.map(n=>`${n.name} ${n.votes}`).join(', ')}. The town is called ${T.named}.`,'square',[stats.nameVotes[0].by],3);
  stats.leadVotes=tally(present,(v,c)=>v===c?-.1+.35*v.nerve*(1-v.honest):v.rel[c.id]).map(([id,v])=>({id,votes:v.length,voters:v}));
  T.leader=stats.leadVotes[0].id;say('civic',`The vote on who is in charge: ${stats.leadVotes.map(n=>`${by[n.id].name} ${n.votes}`).join(', ')}.${stats.leadVotes[1]?.votes===stats.leadVotes[0].votes?' A tie, broken by whoever was counted first.':''} ${by[T.leader].name} is in charge.`,'square',[T.leader],3);
}
for(;now<END;now+=STEP){
  world();
  for(const a of A){if(a.busy>0)a.busy--;else choose(a)}
  for(const a of A)if(a.doing!=='asleep')act(a);
  for(const l of Object.keys(places)){const c=here(l).sort(()=>R()-.5);for(let i=0;i+1<c.length;i+=2)if(R()<.42)meet(c[i],c[i+1])}
  if(now===1140)meeting();
  frames.push(A.map(a=>Object.keys(places).indexOf(a.at).toString(36)).join(''));
}
now=END-5;say('world','Midnight. Everyone is asleep. Day one is over.','square',[],1);
const pairs=[];for(const a of A)for(const b of A)if(a.id<b.id)pairs.push([+((a.rel[b.id]+b.rel[a.id])/2).toFixed(2),a.id,b.id]);pairs.sort((x,y)=>y[0]-x[0]);
const know=Object.fromEntries(Object.keys(facts).map(f=>[f,A.filter(a=>f in a.knows).map(a=>[a.id,a.knows[f]])]));
const out={seed,start:START,step:STEP,places,people:people.map(({id,name,role,post})=>({id,name,role,post})),frames,log,
 end:{...T,water:Math.round(T.water),flour:Math.floor(T.flour),mysteries:Object.values(M).map(m=>({...m,by:[...m.by],got:+m.got.toFixed(1)})),stats,friends:pairs.slice(0,6),enemies:pairs.slice(-6).reverse(),know,buttons:Object.fromEntries(A.map(a=>[a.id,a.buttons]))}};
writeFileSync(new URL('../docs/day-1.json',import.meta.url),JSON.stringify(out));
writeFileSync(new URL('./day-1.log',import.meta.url),log.map(e=>`${e.time} [${e.kind}] ${e.text}`).join('\n')+'\n');
console.log(log.length,'events');console.log(JSON.stringify(out.end,null,0));
