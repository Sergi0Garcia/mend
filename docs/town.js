// Drawings shared by the map and the portraits.
export const look = { // skin, coat, hair, hat
  odalys:['#8d5a3b','#fff4dd','#2b1a14','cap'], tomasz:['#f0c6a4','#3b4a63','#8a8a8a','visor'], ines:['#c98d63','#2f86a6','#1d1512','bun'],
  barto:['#e0a37c','#20406b','#d9d4c8','captain'], yusra:['#b97a50','#6b3f69','#1a1210','scarf'], fenn:['#5f3b28','#e2a31c','#17100d','cap'],
  marguerite:['#f3d0b5','#1d1b22','#f1eee6','wig'], dov:['#eebf9b','#5a4a3a','#7a4a25','flat'], priya:['#a86a43','#ffffff','#15100f','long'],
  cosmo:['#f2c39c','#c22f55','#3a2013','top'], nell:['#f6cfae','#ef4a2b','#c8571f','pigtails'], ignatius:['#6e452f','#4b6b4f','#1b1411','flat'],
  hanne:['#f5d2b8','#b9a88a','#e4b94f','scarf'], rafa:['#c58a5e','#e8662a','#241711','long'], sunniva:['#e9b48f','#f2cf1f','#a33d1e','rain'],
  perpetua:['#d79f78','#e9c14b','#dcd7cc','veil'],
};
const hats = {
  cap:(c,h)=>`<path d="M-14-6a14 14 0 0 1 28 0z" fill="${h}"/><path d="M-15-9q0-13 15-13t15 13z" fill="${c}" stroke="#0002"/>`,
  visor:(c,h)=>`<path d="M-14-5a14 14 0 0 1 28 0l-4-5h-20z" fill="${h}"/><path d="M-16-7h32l-3-5h-26z" fill="#2f7d4f"/>`,
  bun:(c,h)=>`<circle cy="-18" r="7" fill="${h}"/><path d="M-14-2a14 14 0 0 1 28 0q-6-9-14-9t-14 9z" fill="${h}"/>`,
  captain:(c,h)=>`<path d="M-12 6q12 14 24 0v-4h-24z" fill="${h}"/><path d="M-16-12q0-10 16-10t16 10l-2 5h-28z" fill="#fff"/><path d="M-15-9h30v4h-30z" fill="${c}"/>`,
  scarf:(c,h)=>`<path d="M-16 8q-3-28 16-28t16 28l-5 2q3-20-11-20t-11 20z" fill="${c}"/>`,
  wig:(c,h)=>`<path d="M-17 9q-4-29 17-29t17 29h-6q2-17-11-17t-11 17z" fill="${h}"/><circle cx="-15" cy="5" r="4" fill="${h}"/><circle cx="15" cy="5" r="4" fill="${h}"/>`,
  flat:(c,h)=>`<path d="M-14-3a14 14 0 0 1 28 0l-3-5h-22z" fill="${h}"/><path d="M-17-8q2-12 17-12t15 12z" fill="${c}" stroke="#0003"/>`,
  long:(c,h)=>`<path d="M-15 13q-5-33 15-33t15 33l-5-3q3-18-6-19-6 5-14 3z" fill="${h}"/>`,
  top:(c,h)=>`<path d="M-14-3a14 14 0 0 1 28 0l-3-5h-22z" fill="${h}"/><path d="M-18-9h36v-3h-8v-16h-20v16h-8z" fill="#1c1a20"/><path d="M-10-16h20v4h-20z" fill="${c}"/><path d="M-7 6q3.500-3 7 0 3.500-3 7 0" fill="none" stroke="${h}" stroke-width="2.500"/>`,
  pigtails:(c,h)=>`<path d="M-14-1a14 14 0 0 1 28 0q-7-8-14-8t-14 8z" fill="${h}"/><path d="M-14-2q-10 2-7 14 6-3 8-12zM14-2q10 2 7 14-6-3-8-12z" fill="${h}"/>`,
  rain:(c,h)=>`<path d="M-15 10q-2-10 1-16h28q3 6 1 16l-4-9h-22z" fill="${h}"/><path d="M-20-5q6-17 20-17t20 17z" fill="${c}" stroke="#0003"/>`,
  veil:(c,h)=>`<path d="M-14-4a14 14 0 0 1 28 0z" fill="${h}"/><path d="M-21-8h42l-7-4q-3-9-14-9t-14 9z" fill="${c}"/><path d="M-19-8h38l-4 24h-30z" fill="#fff5" stroke="#0002"/>`,
};
export function person(id){
  if(id==='gravy')return `<path d="M-19 32q-1-18 14-18h9q14 0 14 18z" fill="#f4f0e6"/><path d="M-9-10q-7-12-15-9 6 3 8 12zM9-10q7-12 15-9-6 3-8 12z" fill="#b59b72"/><path d="M-11-3l-12 1q3 8 12 6zM11-3l12 1q-3 8-12 6z" fill="#e2dac8"/><path d="M-11-8q11-7 22 0l-3 18q-8 9-16 0z" fill="#fffdf6"/><path d="M-5 13q5 4 10 0l-5 12z" fill="#e2dac8"/><path d="M-8-1h5M3-1h5" stroke="#1c1a20" stroke-width="2.500"/><path d="M-3 9l3 2 3-2" fill="none" stroke="#b77" stroke-width="2"/>`;
  const[sk,co,ha,hat]=look[id];
  return `<path d="M-20 32q0-18 14-18h12q14 0 14 18z" fill="${co}"/><path d="M4 14h2q14 0 14 18h-10z" fill="#0002"/><path d="M-5 8h10v8q-5 4-10 0z" fill="${sk}"/><circle r="13" fill="${sk}"/>${hats[hat](co,ha)}<circle cx="-5" cy="0" r="1.700" fill="#1c1a20"/><circle cx="5" cy="0" r="1.700" fill="#1c1a20"/>`;
}
export const portrait=(id,cls='')=>`<svg class="${cls}" viewBox="-26 -31 52 63" aria-hidden="true">${person(id)}</svg>`;
const house=(x,y,w,h,wall,roof,extra='')=>`<g transform="translate(${x} ${y})"><path d="M${-w/2} 0h${w+34}l-26-12z" fill="#0003"/><path d="M${-w/2} 0v${-h}h${w}v${h}z" fill="${wall}"/><path d="M${w/4} 0v${-h}h${w/4}v${h}z" fill="#0002"/><path d="M${-w/2-8} ${-h}l16-26h${w-16}l16 26z" fill="${roof}"/><path d="M${w/4} ${-h}v-26h${w/4-8}l16 26z" fill="#0002"/><path d="M-7 0v-20q7-8 14 0v20z" fill="#3b2a26"/>${extra}</g>`;
const tree=(x,y,s=1,f='')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="9" rx="22" ry="6" fill="#0003"/><path d="M-3 0v-22h6v22z" fill="#6b4a2b"/><circle cy="-32" r="19" fill="#5d8f3a"/><path d="M4-51a19 19 0 0 1 0 38q12-18 0-38z" fill="#3f6e2c"/>${f}</g>`;
const fruit='<circle cx="-8" cy="-30" r="3.500" fill="#ef4a2b"/><circle cx="3" cy="-40" r="3.500" fill="#ef4a2b"/><circle cx="2" cy="-23" r="3.500" fill="#ef4a2b"/>';
const land='M130 470C110 330 200 235 330 225 430 195 560 215 640 250 720 265 770 215 860 215 940 220 940 320 880 345 810 365 800 430 800 520 800 610 790 670 730 690 650 712 560 690 480 730 420 770 330 770 260 730 170 690 140 590 130 470Z';
export const island=`
<path d="${land}" fill="none" stroke="#2b8a92" stroke-width="150" stroke-linejoin="round" opacity=".55"/>
<path d="${land}" fill="none" stroke="#f3d694" stroke-width="84" stroke-linejoin="round"/>
<path d="${land}" fill="#9dbb52"/><path d="M130 470C140 590 170 690 260 730 330 770 420 770 480 730 560 690 650 712 730 690 790 670 800 610 800 520 770 640 640 640 520 665 380 720 190 660 130 470Z" fill="#7da03f"/>
<g fill="none" stroke="#e8cf92" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="M500 545L380 460 270 330M500 545L570 440 680 380 850 300M570 440L470 320M500 545L630 575 720 740M500 545L400 740M380 460L200 570 310 670 400 740"/></g>
<ellipse cx="500" cy="548" rx="72" ry="34" fill="#e8cf92"/>
<path d="M340 742h120v112h-120z" fill="#a8773f"/><path d="M340 762h120M340 782h120M340 802h120M340 822h120M340 842h120" stroke="#7d5427" stroke-width="3"/>
<g id="tide" class="off"><path d="M700 742q90-44 180 14t10 98q-100 40-180-10t-10-102z" fill="#e2c07a"/><path d="M800 772h62l12 52h-72z" fill="#5b3a22"/><path d="M808 779h48l9 38h-56z" fill="#8a5a33"/><circle cx="852" cy="800" r="4" fill="#ffd23e"/></g>
${tree(165,500)}${tree(240,520,1,fruit)}${tree(185,555,1,fruit)}${tree(150,590,.9,fruit)}${tree(330,270,.8)}${tree(560,260,.9)}${tree(600,300,.8)}${tree(745,470,1)}${tree(770,560,.9)}${tree(560,650,.9)}${tree(240,430,.8)}${tree(385,330,.9)}
${house(380,440,78,46,'#fff4dd','#ef4a2b','<path d="M18-72h12v-22h-12z" fill="#c9b08a"/>')}
${house(630,550,96,60,'#f7c65b','#1f5f6b')}
${house(680,360,84,44,'#ffffff','#c23a22','<path d="M-9-70h18v-20l-9-10-9 10z" fill="#fff"/><circle cy="-82" r="4" fill="#ffd23e"/>')}
<g transform="translate(270 300)"><path d="M-22 0h84l-34-12z" fill="#0003"/><path d="M-24 0l8-66h32l8 66z" fill="#fff4dd"/><path d="M4 0v-66h12l8 66z" fill="#0002"/><path d="M-19-66q19-32 38 0z" fill="#7a4a25"/><g id="sails" fill="#fff" stroke="#7a4a25" stroke-width="2"><path d="M-3-68l-5-52h14l-3 52zM3-68l52-5v14l-52-3zM3-64l5 52h-14l3-52zM-3-64l-52 5v-14l52 3z"/></g></g>
<g transform="translate(470 300)"><path d="M-18 0h78l-30-12z" fill="#0003"/><path d="M-18 0v-86h36v86z" fill="#d8cdb8"/><path d="M4 0v-86h14v86z" fill="#0002"/><path d="M-10-54v-20q10-10 20 0v20z" fill="#3b2a26"/><path d="M-6-58q0-14 6-14t6 14z" fill="#ffd23e"/><path d="M-24-86l24-34 24 34z" fill="#1f5f6b"/></g>
<g transform="translate(570 420)"><ellipse rx="26" ry="10" fill="#8d8678"/><path d="M-24-22v22q24 16 48 0v-22z" fill="#c9c0ae"/><ellipse cy="-22" rx="24" ry="9" fill="#174b57"/><path d="M-22-22v-34M22-22v-34" stroke="#6b4a2b" stroke-width="5"/><path d="M-32-54l32-20 32 20z" fill="#ef4a2b"/></g>
<g transform="translate(850 270)"><path d="M-20 0h90l-34-14z" fill="#0003"/><path d="M-20 0l7-104h26l7 104z" fill="#fff"/><path d="M-18.500-24l1.800-26h33.400l1.800 26zM-15-74l1.600-24h26.800l1.600 24z" fill="#ef4a2b"/><path d="M4 0v-104h9l7 104z" fill="#0002"/><path d="M-12-104h24v-20h-24z" fill="#ffe9a0"/><path d="M-17-124l17-18 17 18z" fill="#1c1a20"/></g>
<g transform="translate(310 640)"><path d="M-80 20q80-70 160 0z" fill="#8fae48"/><path d="M-46-2v-20q8-9 16 0v20zM18-8v-20q8-9 16 0v20z" fill="#d8d2c2"/><path d="M-14 8l34 0 6 9h-46z" fill="#4a3322"/></g>`;
