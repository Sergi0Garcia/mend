import {island,person} from './town.js';
const $=id=>document.getElementById(id);
const mm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
export async function start(){
  const d=await (await fetch('day-1.json')).json();
  const P=Object.entries(d.places),N=d.frames.length;
  $('map').innerHTML=`<defs><linearGradient id="fade" x1="1" x2="0"><stop stop-color="#ffe9a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient></defs>${island}<path id="night" d="M-4000-1500h8000v5000h-8000z" fill="#071a33" pointer-events="none"/>
   <g id="glow" fill="#ffd76a"><path d="M352 420h14v14h-14zM394 420h14v14h-14zM594 510h16v16h-16zM650 510h16v16h-16zM646 330h12v14h-12zM702 330h12v14h-12z"/><path id="beam" d="M850 158L200 40V330Z" fill="url(#fade)"/><circle cx="850" cy="156" r="16"/></g>
   <g id="boat" class="off"><path d="M486 838h104q-8 34-26 34h-54q-18 0-24-34z" fill="#c22f55"/><path d="M516 838v-26h40v26z" fill="#fff4dd"/><path d="M526 820h12v10h-12z" fill="#ffd76a"/><path d="M546 812v-14h7v14z" fill="#1c1a20"/></g>
   <circle id="ping" r="46" fill="none" stroke="#fff" stroke-width="5"/>`+d.people.map(p=>`<g class="who" id="w-${p.id}"><title>${p.name}, ${p.role}</title><g class="peg"><ellipse cy="32" rx="18" ry="5" fill="#0004"/>${person(p.id)}</g></g>`).join('');
  let i=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,seen=true,hold=0;
  function draw(){
    const t=d.start+i*d.step,slots={};
    const total={};for(const c of d.frames[i])total[c]=(total[c]||0)+1;
    d.people.forEach((p,k)=>{const c=d.frames[i][k],n=slots[c]=(slots[c]??-1)+1,pl=P[parseInt(c,36)][1];
      const row=Math.floor(n/5),inRow=Math.min(5,total[c]-row*5);
      $('w-'+p.id).style.transform=`translate(${pl.x*10+(n%5-(inRow-1)/2)*30}px,${pl.y*10+16+row*30}px)`});
    const dark=t<450?.42*(450-t)/90:t>1080?Math.min(.62,(t-1080)/180*.62):0;
    $('night').style.opacity=dark;$('glow').style.opacity=t>=1140?1:0;$('beam').style.display=t>=1200?'':'none';
    $('tide').classList.toggle('off',t<780||t>=960);$('boat').classList.toggle('off',t<1270);
    const past=d.log.filter(e=>e.t<=t);
    const best=past.filter(e=>e.t>t-20&&e.big).sort((a,b)=>b.big-a.big||b.t-a.t)[0]||past.filter(e=>e.big).pop()||past.pop();
    $('clock').textContent=mm(t);$('cap').textContent=best.text;$('capt').textContent=best.time;
    const q=d.places[best.at];$('ping').setAttribute('transform',`translate(${q.x*10} ${q.y*10-10})`);
    $('time').value=i;$('time').setAttribute('aria-valuetext',mm(t));
    return d.log.some(e=>e.t===t&&e.big>1);
  }
  const btn=()=>{$('play').textContent=playing?'Pause':'Play';};
  $('time').max=N-1;
  $('time').oninput=e=>{i=+e.target.value;playing=false;btn();draw()};
  $('play').onclick=()=>{playing=!playing;if(playing&&i>=N-1)i=0;btn()};
  new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('map'));
  if(!playing)i=d.log.find(e=>e.kind==='civic'&&e.big===2).t/5-d.start/5;
  btn();draw();document.documentElement.dataset.ready='1';
  setInterval(()=>{if(!playing||!seen||document.hidden)return;if(hold-->0)return;if(i>=N-1){playing=false;btn();return}i++;if(draw())hold=8},330);
}
