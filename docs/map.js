import {token,spots} from './town.js';
const $=id=>document.getElementById(id);
const mm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
export async function start(){
  const d=await (await fetch('day-1.json')).json();
  const P=Object.keys(d.places),N=d.frames.length;
  $('live').innerHTML=`<i id="ping"></i>`+d.people.map(p=>`<span class="who" id="w-${p.id}" title="${p.name}, ${p.role}">${token(p.id)}</span>`).join('');
  let i=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,seen=true,hold=0;
  function draw(){
    const t=d.start+i*d.step,slots={},total={};
    for(const c of d.frames[i])total[c]=(total[c]||0)+1;
    d.people.forEach((p,k)=>{const c=d.frames[i][k],n=slots[c]=(slots[c]??-1)+1,[x,y]=spots[P[parseInt(c,36)]];
      const row=Math.floor(n/5),inRow=Math.min(5,total[c]-row*5),s=$('w-'+p.id).style;
      s.left=x+'%';s.top=y+'%';s.setProperty('--dx',n%5-(inRow-1)/2);s.setProperty('--dy',row)});
    const dusk=t<450?.5*(450-t)/90:t>1080?Math.min(.6,(t-1080)/120*.6):0; // the lamps come on at eight
    $('dusk').style.opacity=dusk;$('m-low').style.opacity=t>=780&&t<960?1:0;
    $('m-night').style.opacity=t>=1200?1:0;$('m-nightboat').style.opacity=t>=1270?1:0;
    const past=d.log.filter(e=>e.t<=t);
    const best=past.filter(e=>e.t>t-20&&e.big).sort((a,b)=>b.big-a.big||b.t-a.t)[0]||past.filter(e=>e.big).pop()||past.pop();
    $('clock').textContent=mm(t);$('cap').textContent=best.text;$('capt').textContent=best.time;
    [$('ping').style.left,$('ping').style.top]=spots[best.at].map(v=>v+'%');
    $('time').value=i;$('time').setAttribute('aria-valuetext',mm(t));
    return d.log.some(e=>e.t===t&&e.big>1);
  }
  const btn=()=>{$('play').textContent=playing?'Pause':'Play'};
  $('time').max=N-1;
  $('time').oninput=e=>{i=+e.target.value;playing=false;btn();draw()};
  $('play').onclick=()=>{playing=!playing;if(playing&&i>=N-1)i=0;btn()};
  new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('map'));
  if(!playing)i=(1140-d.start)/d.step;
  btn();draw();
  setInterval(()=>{if(!playing||!seen||document.hidden)return;if(hold-->0)return;if(i>=N-1){playing=false;btn();return}i++;if(draw())hold=8},330);
}
