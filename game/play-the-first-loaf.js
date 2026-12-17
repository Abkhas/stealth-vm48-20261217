// THE FIRST-LOAF BAKERY — inhabited dawn stealth.
// One illustrated bakery fills the sheet: brick ovens with fire,
// long tables of loaves, flour sacks, shelves of jars, a chalk
// menu, and four bakers with bodies, aprons and props. Three
// lamps SWING on chains, so amber light pools sweep the floor
// every 6s and teal table-shade slides with them — the forecast
// is printed before they move. Red cones are where bakers look.
import { campaignTotals } from './campaign-first-loaf.js';
import { COVER_BAKERS, tickBaker } from './bakers-and-timers.js';
import { suspicionRate, applySuspicion, coolInShade, NEAR_MISS } from './suspicion-and-cooling.js';
import { NEXT_MOVES, TRICKS, FORECAST, LOOT, LAMP_SWING } from './priced-dawn-moves.js';
import { bakeryAudio } from './synthesized-bakery-audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1024, H = 640, HEAD = 44, FOOT = 498;
const totals = campaignTotals();
const shot = new URLSearchParams(location.search).get('shot') || '1';
const INK = '#2b1a12', SHADE = 'rgba(14,149,148,0.80)', SHADE_D = '#0b6e6d';
const LAMP = 'rgba(255,176,0,0.84)', CONE = 'rgba(215,38,61,0.5)';

// Same living room, four moments — no duplicate panels.
const SCENES = {
  '1': { banner: 'DASH 2.4s OF LAMP-LIGHT OR LOSE THE $1,340 CROWN LOAF',
    bakers: [{x:618,y:268,f:2.75},{x:322,y:258,f:0.55},{x:798,y:252,f:3.35},{x:918,y:408,f:3.6}],
    hero: {x:398,y:420}, ghost: null, roll: {x:662,y:404},
    heroLabel: 'YOU — UNDER TABLE, HIDDEN', lampShift: 0 },
  '2': { banner: 'NEAR MISS 82% — ODILE HUNTS THE GHOST, YOU COOL IN SHADE',
    bakers: [{x:700,y:300,f:0.25},{x:322,y:258,f:0.55},{x:798,y:252,f:3.35},{x:918,y:408,f:3.6}],
    hero: {x:400,y:424}, ghost: {x:812,y:420}, roll: null,
    heroLabel: 'YOU — COOLING 82% TO 18%', lampShift: 46 },
  '3': { banner: 'LAMPS SWING EAST 05:50 — FORECAST PRINTED FIRST',
    bakers: [{x:618,y:268,f:2.2},{x:322,y:258,f:0.9},{x:798,y:252,f:3.9},{x:918,y:408,f:3.6}],
    hero: {x:668,y:426}, ghost: null, roll: {x:520,y:350},
    heroLabel: 'YOU — SHADE SLID TO YOU', lampShift: 118, arrows: true },
  '4': { banner: 'UNSEEN AT DAWN — CROWN LOAF WHOLE, $1,340 KEPT',
    bakers: [{x:560,y:262,f:3.1},{x:322,y:258,f:0.2},{x:760,y:252,f:2.6},{x:850,y:300,f:1.2}],
    hero: {x:946,y:420}, ghost: null, roll: null,
    heroLabel: 'YOU — OUT, UNSEEN', lampShift: 70, grade: true },
};
const scene = SCENES[shot] || SCENES['1'];
const bakers = COVER_BAKERS.map((b, i) => ({ ...b, ...scene.bakers[i] }));
const hero = { ...scene.hero, r: 24 };
let loafValue = LOOT.value, gameOver = null, swingT = 0;

// Light pools sweep with the swinging lamps; shade sits under
// tables and slides the other way. Both are real game state.
function pools() {
  const s = scene.lampShift + (shot ? 0 : Math.sin(swingT * Math.PI * 2 / LAMP_SWING.period) * 60);
  return {
    lamp: [{x:572+s,y:398,rx:132,ry:44},{x:806+s*0.7,y:336,rx:104,ry:38},{x:368+s*0.5,y:458,rx:92,ry:32}],
    shade: [{x:430-s*0.35,y:440,rx:146,ry:42},{x:742-s*0.3,y:450,rx:124,ry:40}],
  };
}
const inEllipse = (px, py, e) => ((px-e.x)/e.rx)**2 + ((py-e.y)/e.ry)**2 <= 1;
const heroInShade = () => pools().shade.some((e) => inEllipse(hero.x, hero.y, e));
const heroInLamp = () => pools().lamp.some((e) => inEllipse(hero.x, hero.y, e));
const FLOUR = [{x:240,y:484},{x:724,y:484}];
const heroOnFlour = () => FLOUR.some((t) => Math.hypot(hero.x-t.x, hero.y-t.y) < 34);
function inCone(b, px, py) {
  const dx = px-b.x, dy = py-(b.y-52);
  if (Math.hypot(dx, dy) > 205) return false;
  let d = Math.atan2(dy, dx) - b.f;
  while (d > Math.PI) d -= Math.PI*2;
  while (d < -Math.PI) d += Math.PI*2;
  return Math.abs(d) < 0.42;
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function pill(x,y,str,bg,fg='#fff',size=16){
  ctx.font=`800 ${size}px system-ui,sans-serif`;
  const w=ctx.measureText(str).width+22;
  ctx.fillStyle=bg;rr(x-w/2,y-size*0.85,w,size*1.6,9);ctx.fill();
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y);
}
function text(str,x,y,size,colour=INK,weight=700,align='left'){
  ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.fillStyle=colour;
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);
}
function loaf(x,y,s,crust='#c97b2d'){
  ctx.fillStyle='rgba(43,26,18,0.22)';ctx.beginPath();ctx.ellipse(x,y+s*0.32,s*0.95,s*0.24,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=crust;ctx.beginPath();ctx.ellipse(x,y,s,s*0.55,0,Math.PI,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#8a4d16';ctx.lineWidth=2.4;ctx.stroke();
  ctx.strokeStyle='#f3d9ae';ctx.lineWidth=3;
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(x+i*s*0.42-s*0.16,y-s*0.34);ctx.lineTo(x+i*s*0.42+s*0.16,y-s*0.12);ctx.stroke();}
}

function drawRoom(){
  // plaster wall + wainscot
  ctx.fillStyle='#f7e3c2';ctx.fillRect(0,HEAD,W,300);
  ctx.fillStyle='#e8c99a';ctx.fillRect(0,HEAD+252,W,48);
  ctx.strokeStyle='rgba(150,100,50,0.35)';ctx.lineWidth=2;
  for(let x=20;x<W;x+=46){ctx.beginPath();ctx.moveTo(x,HEAD+254);ctx.lineTo(x,HEAD+298);ctx.stroke();}
  // plank floor
  ctx.fillStyle='#a96f3c';ctx.fillRect(0,344,W,FOOT-344);
  for(let y=356;y<FOOT;y+=24){ctx.fillStyle=(y/24)%2?'#b57a44':'#9d6534';ctx.fillRect(0,y,W,22);}
  ctx.strokeStyle='rgba(70,40,18,0.5)';ctx.lineWidth=2;
  for(let x=-200;x<W;x+=92){ctx.beginPath();ctx.moveTo(x,FOOT);ctx.lineTo(x+130,344);ctx.stroke();}
  // rug
  ctx.fillStyle='#8e2f38';rr(330,404,360,76,14);ctx.fill();
  ctx.strokeStyle='#e8c99a';ctx.lineWidth=4;rr(342,412,336,60,10);ctx.stroke();
  ctx.fillStyle='#e8c99a';
  for(let x=368;x<680;x+=44){ctx.beginPath();ctx.moveTo(x,442);ctx.lineTo(x+12,428);ctx.lineTo(x+24,442);ctx.lineTo(x+12,456);ctx.closePath();ctx.fill();}
  // brick oven, left: courses, two arched mouths, fire, chimney
  ctx.fillStyle='#9c4a2f';rr(10,66,232,282,16);ctx.fill();
  ctx.strokeStyle='rgba(70,28,16,0.55)';ctx.lineWidth=2;
  for(let y=84;y<344;y+=18){ctx.beginPath();ctx.moveTo(12,y);ctx.lineTo(240,y);ctx.stroke();
    for(let x=12+((y/18)%2)*22;x<240;x+=44){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+18);ctx.stroke();}}
  ctx.fillStyle='#7c3822';rr(88,HEAD,76,34,8);ctx.fill();
  for(const [ox,oy] of [[70,196],[182,196]]){
    ctx.fillStyle='#2b140b';ctx.beginPath();ctx.arc(ox,oy,44,Math.PI,0);ctx.lineTo(ox+44,oy+62);ctx.lineTo(ox-44,oy+62);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#5d2a18';ctx.lineWidth=7;ctx.stroke();
    const g=ctx.createRadialGradient(ox,oy+44,4,ox,oy+40,46);
    g.addColorStop(0,'#ffe08a');g.addColorStop(0.55,'#ff8c2e');g.addColorStop(1,'rgba(200,60,10,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(ox,oy+40,36,24,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#4a2410';rr(ox-30,oy+52,60,9,4);ctx.fill();
    loaf(ox,oy+34,20,'#e0a050');
  }
  ctx.fillStyle='#6e4423';rr(22,292,208,14,5);ctx.fill();
  loaf(56,288,24);loaf(112,288,20,'#b9662a');loaf(166,288,24);loaf(212,288,17,'#d98e3d');
  pill(126,86,'BRICK OVENS','#5d2a18','#ffd9a0',15);
  // shelves of jars + loaves, centre back wall
  for(const sy of [118,168]){
    ctx.fillStyle='#7a4a24';rr(430,sy+22,300,10,4);ctx.fill();
    for(let i=0;i<6;i++){const jx=458+i*48;
      ctx.fillStyle=['#d9e6d0','#f3d9ae','#e8b4b8','#cfe3f5'][i%4];
      rr(jx-13,sy-16,26,38,6);ctx.fill();ctx.strokeStyle='#7a4a24';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#8a4d16';rr(jx-14,sy-22,28,9,4);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.65)';rr(jx-9,sy-10,6,24,3);ctx.fill();}
  }
  loaf(486,216,26);loaf(556,216,21,'#b9662a');loaf(626,216,26);loaf(694,216,20,'#d98e3d');
  ctx.fillStyle='#7a4a24';rr(448,222,276,10,4);ctx.fill();
  // chalk menu + clock + bunting
  ctx.fillStyle='#274156';rr(262,72,140,108,8);ctx.fill();
  ctx.strokeStyle='#7a4a24';ctx.lineWidth=6;ctx.stroke();
  text('TODAY',332,92,17,'#ffd60a',900,'center');
  ['crown loaf $1,340','rye ....... $6','saffron roll $4','cat: DO NOT FEED'].forEach((s,i)=>
    text(s,332,116+i*17,13.5,'#ffffff',700,'center'));
  ctx.fillStyle='#fff8ec';ctx.beginPath();ctx.arc(748,96,30,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#7a4a24';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(748,96);ctx.lineTo(748,76);ctx.stroke();
  ctx.beginPath();ctx.moveTo(748,96);ctx.lineTo(764,104);ctx.stroke();
  text('05:50',748,140,14,INK,900,'center');
  const bunt=['#b3001b','#ffb400','#1b998b','#1d6fb8','#7b2d8b'];
  ctx.strokeStyle='#7a4a24';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(250,58);ctx.quadraticCurveTo(560,92,880,56);ctx.stroke();
  for(let i=0;i<14;i++){const t=i/13,x=258+t*614,y=60+Math.sin(t*Math.PI)*26;
    ctx.fillStyle=bunt[i%5];ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+26,y+2);ctx.lineTo(x+13,y+24);ctx.closePath();ctx.fill();}
  // dawn window + shutters, right
  ctx.fillStyle='#ffd98a';rr(806,64,104,118,10);ctx.fill();
  ctx.strokeStyle='#7a4a24';ctx.lineWidth=6;ctx.stroke();
  ctx.beginPath();ctx.moveTo(858,64);ctx.lineTo(858,182);ctx.moveTo(806,123);ctx.lineTo(910,123);ctx.stroke();
  ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(884,92,17,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,190,60,0.28)';
  ctx.beginPath();ctx.moveTo(806,182);ctx.lineTo(910,182);ctx.lineTo(790,344);ctx.lineTo(640,344);ctx.closePath();ctx.fill();
  for(const sx of [788,912]){ctx.fillStyle='#1b998b';rr(sx,64,16,118,5);ctx.fill();
    ctx.strokeStyle='#0b6e5d';ctx.lineWidth=2;
    for(let y=78;y<176;y+=14){ctx.beginPath();ctx.moveTo(sx+2,y);ctx.lineTo(sx+14,y);ctx.stroke();}}
  // EXIT door
  ctx.fillStyle='#0e7c6b';rr(932,150,82,198,10);ctx.fill();
  ctx.strokeStyle='#084f44';ctx.lineWidth=6;ctx.stroke();
  ctx.fillStyle='#cfe8e8';rr(948,168,50,62,8);ctx.fill();ctx.strokeStyle='#084f44';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#ffd60a';ctx.beginPath();ctx.arc(946,262,7,0,Math.PI*2);ctx.fill();
  pill(973,132,'EXIT','#0b6e5d','#ffffff',24);
  ctx.fillStyle='#8e2f38';rr(926,352,94,20,6);ctx.fill();
  text('mat',973,362,12,'#e8c99a',700,'center');
  // long tables with cloth, loaves, bowls, rolling pins
  for(const [tx,tw] of [[268,300],[612,252]]){
    ctx.fillStyle='rgba(43,26,18,0.25)';ctx.beginPath();ctx.ellipse(tx+tw/2,392,tw/2,16,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#6e4423';rr(tx+14,338,16,52,5);ctx.fill();rr(tx+tw-30,338,16,52,5);ctx.fill();
    ctx.fillStyle='#8a5a30';rr(tx,318,tw,24,8);ctx.fill();
    ctx.fillStyle='#fff4e0';rr(tx+8,310,tw-16,18,7);ctx.fill();
    ctx.strokeStyle='#d9b98a';ctx.lineWidth=2;ctx.stroke();
    loaf(tx+52,306,27);loaf(tx+tw/2,304,31,'#b9662a');loaf(tx+tw-54,306,25,'#d98e3d');
    ctx.fillStyle='#1d6fb8';ctx.beginPath();ctx.ellipse(tx+tw*0.32,312,20,9,0,0,Math.PI);ctx.fill();
    ctx.fillStyle='#f3d9ae';ctx.beginPath();ctx.ellipse(tx+tw*0.32,311,17,6,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#c98d4e';ctx.lineWidth=7;ctx.beginPath();
    ctx.moveTo(tx+tw*0.66,314);ctx.lineTo(tx+tw*0.66+44,308);ctx.stroke();
  }
  // flour sacks + crates + cat bowl, bottom left
  for(const [sx,sy] of [[44,440],[102,452],[68,402]]){
    ctx.fillStyle='#e8dcc0';rr(sx-34,sy-30,68,62,18);ctx.fill();
    ctx.strokeStyle='#b39b6d';ctx.lineWidth=3;ctx.stroke();
    ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(sx-34,sy-12);ctx.lineTo(sx+34,sy-12);ctx.stroke();ctx.setLineDash([]);
    text('FLOUR',sx,sy+12,15,'#7a5c2e',900,'center');
  }
  ctx.fillStyle='#8a5a30';rr(196,428,74,54,6);ctx.fill();ctx.strokeStyle='#5d3a1a';ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.moveTo(196,446);ctx.lineTo(270,446);ctx.moveTo(196,464);ctx.lineTo(270,464);ctx.stroke();
  loaf(216,424,19);loaf(250,424,17,'#b9662a');
  ctx.fillStyle='#b3001b';ctx.beginPath();ctx.ellipse(300,486,26,10,0,0,Math.PI);ctx.fill();
  text('cat bowl',300,472,12,INK,800,'center');
  // crown loaf on its stand
  ctx.fillStyle='#5d3a1a';rr(180,442,12,44,4);ctx.fill();rr(152,484,68,10,4);ctx.fill();
  ctx.fillStyle='#ffd60a';ctx.beginPath();ctx.ellipse(186,440,44,11,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#b97d00';ctx.lineWidth=3;ctx.stroke();
  loaf(186,428,34,'#e8a83d');
  ctx.fillStyle='#b3001b';ctx.beginPath();ctx.arc(186,402,7,0,Math.PI*2);ctx.fill();
  pill(186,374,'$1,340 SAFFRON CROWN LOAF','#8a5a00','#ffffff',16);
}
function drawPools(){
  const p=pools();
  for(const e of p.shade){ctx.fillStyle=SHADE;ctx.beginPath();ctx.ellipse(e.x,e.y,e.rx,e.ry,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=SHADE_D;ctx.lineWidth=4;ctx.stroke();}
  for(const e of p.lamp){ctx.fillStyle=LAMP;ctx.beginPath();ctx.ellipse(e.x,e.y,e.rx,e.ry,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#b97d00';ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=5;
    for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(e.x+k*e.rx*0.45,e.y-e.ry*0.55);ctx.lineTo(e.x+k*e.rx*0.45,e.y-e.ry*0.1);ctx.stroke();}}
  // swinging lamps on chains above their pools
  p.lamp.forEach((e,i)=>{
    const sway=(scene.lampShift-40)*0.35+(i-1)*16;
    const lx=e.x+sway*0.4, ly=[104,112,196][i];
    ctx.strokeStyle='#4a3220';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(e.x,HEAD);ctx.lineTo(lx,ly);ctx.stroke();
    ctx.fillStyle='rgba(255,200,60,0.30)';ctx.beginPath();
    ctx.moveTo(lx,ly+16);ctx.lineTo(e.x-e.rx*0.8,e.y);ctx.lineTo(e.x+e.rx*0.8,e.y);ctx.closePath();ctx.fill();
    ctx.fillStyle='#2b4a5a';ctx.beginPath();ctx.moveTo(lx-30,ly+18);ctx.lineTo(lx+30,ly+18);ctx.lineTo(lx+13,ly-8);ctx.lineTo(lx-13,ly-8);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.arc(lx,ly+20,11,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#b97d00';ctx.lineWidth=3;ctx.stroke();
  });
  pill(p.lamp[0].x+96,p.lamp[0].y+p.lamp[0].ry+18,'LAMP-LIGHT = EXPOSED +38%/s','#8a5a00','#ffffff',17);
  const hp=p.shade[0];
  if(scene.arrows){
    ctx.strokeStyle=SHADE_D;ctx.fillStyle=SHADE_D;ctx.lineWidth=7;
    for(const y of [368,486]){ctx.beginPath();ctx.moveTo(500,y);ctx.lineTo(612,y);ctx.stroke();
      ctx.beginPath();ctx.moveTo(612,y);ctx.lineTo(590,y-13);ctx.lineTo(590,y+13);ctx.closePath();ctx.fill();}
    pill(556,344,'POOLS SWEEP EAST →',SHADE_D,'#ffffff',16);
  }
  for(const t of FLOUR){
    ctx.fillStyle='rgba(255,250,238,0.95)';ctx.beginPath();ctx.ellipse(t.x,t.y,40,17,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#e4572e';ctx.lineWidth=3.5;ctx.setLineDash([7,6]);ctx.stroke();ctx.setLineDash([]);
    text('FLOUR PUFF = NOISE',t.x,t.y,12,'#9a3412',900,'center');
  }
}
function drawBaker(b){
  const dir=Math.cos(b.f)>=0?1:-1, hy=b.y-52;
  ctx.fillStyle='rgba(43,26,18,0.28)';ctx.beginPath();ctx.ellipse(b.x,b.y+58,36,11,0,0,Math.PI*2);ctx.fill();
  // legs + shoes
  ctx.fillStyle='#3c4a5a';rr(b.x-19,b.y+22,15,34,6);ctx.fill();rr(b.x+5,b.y+22,15,34,6);ctx.fill();
  ctx.fillStyle='#2b1a12';rr(b.x-23,b.y+52,22,10,5);ctx.fill();rr(b.x+3,b.y+52,22,10,5);ctx.fill();
  // torso: coloured shirt, white apron with pocket + straps
  ctx.fillStyle=b.colour;rr(b.x-27,b.y-30,54,58,16);ctx.fill();
  ctx.strokeStyle='rgba(43,26,18,0.6)';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#fff8ec';rr(b.x-19,b.y-16,38,46,9);ctx.fill();
  ctx.strokeStyle='#cbb58f';ctx.lineWidth=2;ctx.stroke();
  rr(b.x-11,b.y+8,22,16,4);ctx.stroke();
  ctx.strokeStyle='#fff8ec';ctx.lineWidth=6;
  ctx.beginPath();ctx.moveTo(b.x-14,b.y-16);ctx.lineTo(b.x-10,b.y-34);ctx.stroke();
  ctx.beginPath();ctx.moveTo(b.x+14,b.y-16);ctx.lineTo(b.x+10,b.y-34);ctx.stroke();
  // arms + prop
  ctx.strokeStyle=b.colour;ctx.lineWidth=13;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(b.x-24,b.y-18);ctx.lineTo(b.x-40,b.y+12);ctx.stroke();
  ctx.beginPath();ctx.moveTo(b.x+24,b.y-18);ctx.lineTo(b.x+dir*44,b.y+2);ctx.stroke();
  ctx.fillStyle=b.skin;ctx.beginPath();ctx.arc(b.x-40,b.y+14,8,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(b.x+dir*46,b.y+2,8,0,Math.PI*2);ctx.fill();
  const px=b.x+dir*46, py=b.y+2;
  if(b.prop==='rolling pin'){ctx.strokeStyle='#c98d4e';ctx.lineWidth=11;
    ctx.beginPath();ctx.moveTo(px-dir*6,py-16);ctx.lineTo(px+dir*30,py+14);ctx.stroke();
    ctx.strokeStyle='#8a5a30';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(px+dir*30,py+14);ctx.lineTo(px+dir*40,py+22);ctx.stroke();}
  else if(b.prop==='long peel'){ctx.strokeStyle='#8a5a30';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+dir*66,py-34);ctx.stroke();
    ctx.fillStyle='#c98d4e';ctx.beginPath();ctx.ellipse(px+dir*80,py-40,24,13,dir*0.4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#8a5a30';ctx.lineWidth=2.5;ctx.stroke();}
  else if(b.prop==='tray of rolls'){ctx.fillStyle='#9aa7b1';rr(px-30,py-8,62,9,4);ctx.fill();
    ctx.strokeStyle='#5a6a75';ctx.lineWidth=2;ctx.stroke();
    loaf(px-16,py-12,13,'#d98e3d');loaf(px+4,py-14,14);loaf(px+22,py-12,12,'#b9662a');}
  else {ctx.strokeStyle='#8a5a30';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py-20);ctx.stroke();
    ctx.fillStyle='#ffd60a';ctx.beginPath();ctx.moveTo(px-14,py+8);ctx.lineTo(px+14,py+8);
    ctx.lineTo(px+8,py-16);ctx.lineTo(px-8,py-16);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#b97d00';ctx.lineWidth=2.5;ctx.stroke();}
  // head: skin, ears, nose toward facing, eyes, cheeks
  ctx.fillStyle=b.skin;ctx.beginPath();ctx.arc(b.x,hy,23,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(43,26,18,0.55)';ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.arc(b.x-23,hy+2,6,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(b.x+23,hy+2,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(230,120,110,0.55)';
  ctx.beginPath();ctx.arc(b.x-13,hy+9,6,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(b.x+13,hy+9,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=b.skin;ctx.beginPath();
  ctx.ellipse(b.x+dir*22,hy+3,7,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.arc(b.x-9,hy-3,6,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(b.x+9,hy-3,6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=INK;
  ctx.beginPath();ctx.arc(b.x-9+Math.cos(b.f)*3.4,hy-3+Math.sin(b.f)*3,3,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(b.x+9+Math.cos(b.f)*3.4,hy-3+Math.sin(b.f)*3,3,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(b.x+dir*4,hy+11,7,0.15*Math.PI,0.85*Math.PI);ctx.stroke();
  // hats
  if(b.hat==='tall toque'){ctx.fillStyle='#ffffff';rr(b.x-17,hy-52,34,32,9);ctx.fill();
    ctx.beginPath();ctx.arc(b.x-12,hy-50,13,0,Math.PI*2);ctx.arc(b.x+12,hy-50,13,0,Math.PI*2);ctx.arc(b.x,hy-58,15,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#cbb58f';ctx.lineWidth=2;rr(b.x-18,hy-26,36,9,4);ctx.stroke();}
  else if(b.hat==='gold scarf'){ctx.fillStyle='#ffb400';ctx.beginPath();ctx.arc(b.x,hy-6,24,Math.PI,0);ctx.closePath();ctx.fill();
    rr(b.x+14,hy-16,11,34,5);ctx.fill();ctx.strokeStyle='#b97d00';ctx.lineWidth=2;ctx.stroke();}
  else {ctx.fillStyle=b.hat==='flat cap'?'#3c4a5a':'#e8e3d5';
    ctx.beginPath();ctx.ellipse(b.x,hy-17,24,12,0,Math.PI,0);ctx.closePath();ctx.fill();
    ctx.fillStyle=b.hat==='flat cap'?'#2b3644':'#b3001b';
    ctx.beginPath();ctx.ellipse(b.x+dir*26,hy-14,15,5,0,0,Math.PI*2);ctx.fill();}
  pill(b.x,b.y+80,b.name,INK,'#ffffff',16);
}
function drawHero(){
  const x=hero.x,y=hero.y;
  ctx.fillStyle='rgba(43,26,18,0.3)';ctx.beginPath();ctx.ellipse(x,y+26,34,10,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#e07b2a';ctx.lineWidth=9;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-24,y+12);ctx.quadraticCurveTo(x-52,y-6,x-44,y-34);ctx.stroke();
  ctx.strokeStyle='#b85a18';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(x-47,y-20);ctx.lineTo(x-38,y-16);ctx.stroke();
  ctx.fillStyle='#f08c3a';ctx.beginPath();ctx.ellipse(x,y+8,30,21,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#b85a18';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#fff4e0';ctx.beginPath();ctx.ellipse(x+6,y+15,17,11,0,0,Math.PI*2);ctx.fill();
  for(const lx of [-16,14]){ctx.fillStyle='#f08c3a';rr(x+lx-6,y+20,12,14,5);ctx.fill();
    ctx.fillStyle='#fff4e0';ctx.beginPath();ctx.ellipse(x+lx,y+35,9,5,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#f08c3a';ctx.beginPath();ctx.arc(x+16,y-18,19,0,Math.PI*2);ctx.fill();ctx.stroke();
  for(const ex of [4,28]){ctx.beginPath();ctx.moveTo(x+ex-8,y-30);ctx.lineTo(x+ex,y-48);ctx.lineTo(x+ex+9,y-29);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#f2a7a7';ctx.beginPath();ctx.moveTo(x+ex-3,y-32);ctx.lineTo(x+ex,y-42);ctx.lineTo(x+ex+4,y-31);ctx.closePath();ctx.fill();ctx.fillStyle='#f08c3a';}
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x+10,y-20,5.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+24,y-20,5.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x+12,y-20,2.8,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x+26,y-20,2.8,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d95f6e';ctx.beginPath();ctx.moveTo(x+15,y-12);ctx.lineTo(x+21,y-12);ctx.lineTo(x+18,y-8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(43,26,18,0.7)';ctx.lineWidth=1.8;
  for(const wy of [-13,-9]){ctx.beginPath();ctx.moveTo(x+26,y+wy);ctx.lineTo(x+42,y+wy-2);ctx.stroke();}
  ctx.fillStyle='#b3001b';rr(x-2,y-4,30,10,5);ctx.fill();
  ctx.beginPath();ctx.moveTo(x+22,y+4);ctx.lineTo(x+34,y+22);ctx.lineTo(x+20,y+24);ctx.lineTo(x+14,y+6);ctx.closePath();ctx.fill();
  loaf(x-16,y-16,15,'#e8a83d');
  ctx.strokeStyle='#ffffff';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,40,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#ffd60a';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(x,y,46,0,Math.PI*2);ctx.stroke();
  pill(Math.min(x,W-118),y+60,scene.heroLabel,INK,'#ffd60a',16);
}
function drawScene(){
  drawRoom(); drawPools();
  for(const b of bakers){
    ctx.fillStyle=CONE;ctx.beginPath();ctx.moveTo(b.x,b.y-52);
    ctx.arc(b.x,b.y-52,192,b.f-0.42,b.f+0.42);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#b3001b';ctx.lineWidth=3.5;ctx.stroke();
  }
  if(scene.roll){
    ctx.strokeStyle='#29335c';ctx.lineWidth=3.5;ctx.setLineDash([8,7]);
    ctx.beginPath();ctx.moveTo(hero.x+24,hero.y-24);
    ctx.quadraticCurveTo((hero.x+scene.roll.x)/2,Math.min(hero.y,scene.roll.y)-86,scene.roll.x,scene.roll.y);
    ctx.stroke();ctx.setLineDash([]);
    loaf(scene.roll.x,scene.roll.y,14,'#d98e3d');
    pill(scene.roll.x,scene.roll.y-34,'YEAST-ROLL THROW -$18','#29335c','#ffffff',14);
  }
  if(scene.ghost){
    ctx.strokeStyle='#b3001b';ctx.lineWidth=5;ctx.setLineDash([9,7]);
    ctx.beginPath();ctx.arc(scene.ghost.x,scene.ghost.y,32,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='rgba(179,0,27,0.16)';ctx.beginPath();ctx.arc(scene.ghost.x,scene.ghost.y,32,0,Math.PI*2);ctx.fill();
    pill(scene.ghost.x-36,scene.ghost.y-54,'WARY GHOST — ODILE HUNTS HERE','#b3001b','#ffffff',15);
  }
  if(scene.grade){
    ctx.fillStyle=SHADE_D;ctx.beginPath();ctx.arc(120,300,58,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ffd60a';ctx.lineWidth=6;ctx.stroke();
    text('S',120,292,70,'#ffffff',900,'center');
    pill(120,372,'UNSEEN AT DAWN',INK,'#ffd60a',16);
  }
  bakers.forEach(drawBaker);
  drawHero();
  pill(308,392,'TABLE-SHADE = HIDDEN',SHADE_D,'#ffffff',16);
}
function drawHeadline(){
  ctx.fillStyle='#5d2a18';ctx.fillRect(0,0,W,HEAD);
  text(scene.banner,16,HEAD/2,24,'#ffffff',900);
  text(`${totals.levels} LEVELS`,W-16,HEAD/2,22,'#ffd60a',900,'right');
}
function drawFooter(){
  ctx.fillStyle=INK;ctx.fillRect(0,FOOT,W,H-FOOT);
  const y0=FOOT+16;
  text('NEXT MOVE — NO FREE SAFE MOVE',16,y0,15,'#ffd60a',900);
  NEXT_MOVES.forEach((m,i)=>{
    const y=y0+30+i*30;
    ctx.fillStyle=i===0?'#0e9594':'#6e4a30';rr(16,y-13,27,26,6);ctx.fill();
    text(m.key,29,y,15,'#ffffff',900,'center');
    text(m.verb,52,y,15,'#ffffff',800);
    text(m.cost?`-$${m.cost}`:'keep $1,340',356,y,15,m.cost?'#ff8fa3':'#7bf1d3',900,'right');
  });
  text('BAKER WATCH — ROLE · STATE · TIMER',376,y0,14,'#ffd60a',900);
  bakers.forEach((b,i)=>{
    const y=y0+28+i*24;
    ctx.fillStyle=b.colour;ctx.beginPath();ctx.arc(388,y,8,0,Math.PI*2);ctx.fill();
    text(`${b.name} · ${b.role}`,404,y,12,'#ffffff',800);
    text(`?${Math.round(b.suspicion)}% ${b.state.replace(' — HUNTS GHOST',' GHOST')} ${b.timer.toFixed(1)}s`,724,y,12,'#ff8fa3',800,'right');
  });
  text(`NEAR MISS ${NEAR_MISS.peak}% → ${coolInShade(82,4.6)}% in 4.6s shade`,736,y0,14,'#ffd60a',900);
  text('TRICKS roll-$18 puff-$26 shade-$52',736,y0+28,12.5,'#ffffff',700);
  text('lamp-$38 bowl-$22 · Q throws roll',736,y0+48,12.5,'#ffffff',700);
  text('FORECAST 05:50 swing · 06:10 shutters',736,y0+70,12,'#f3d9ae',700);
  text(`${totals.bakeries} bakeries × ${totals.dawns} dawns = ${totals.levels} levels`,736,y0+92,12.5,'#f3d9ae',700);
  text(`BOT UNSEEN ${totals.levels}/${totals.levels} · ${totals.medals.toLocaleString()} medals`,736,y0+114,12.5,'#7bf1d3',800);
}
const keys={};
addEventListener('keydown',(e)=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key==='1')applyMove(0);
  if(e.key==='2')applyMove(1);
  if(e.key==='3')applyMove(2);
  if(e.key.toLowerCase()==='q'){bakeryAudio.flourPuff();loafValue-=18;}
});
addEventListener('keyup',(e)=>{keys[e.key.toLowerCase()]=false;});
function applyMove(i){
  loafValue-=NEXT_MOVES[i].cost;
  if(i===0)hero.x=Math.min(W-50,hero.x+150);
  if(i===1){bakers[0].suspicion=18;bakeryAudio.flourPuff();}
  if(i===2){bakeryAudio.bell();bakers.forEach(b=>{b.f+=Math.PI;});}
}
let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;swingT+=dt;
  if(!gameOver&&!new URLSearchParams(location.search).has('shot')){
    const speed=165*dt;
    if(keys.arrowleft||keys.a)hero.x-=speed;
    if(keys.arrowright||keys.d)hero.x+=speed;
    if(keys.arrowup||keys.w)hero.y-=speed;
    if(keys.arrowdown||keys.s)hero.y+=speed;
    hero.x=Math.max(46,Math.min(W-46,hero.x));
    hero.y=Math.max(HEAD+120,Math.min(FOOT-46,hero.y));
    for(const b of bakers){
      tickBaker(b,dt);
      const event=applySuspicion(b,suspicionRate({
        inCone:inCone(b,hero.x,hero.y),inLamp:heroInLamp(),
        inShade:heroInShade(),flourPuff:heroOnFlour(),
        distance:Math.hypot(hero.x-b.x,hero.y-b.y)/W,
      }),dt);
      if(event==='caught'){gameOver='CAUGHT AT DAWN — the crown loaf is lost.';bakeryAudio.caught();}
      if(event==='near-miss')bakeryAudio.wary();
    }
    if(hero.x>920&&hero.y>330){gameOver=`UNSEEN — crown loaf kept: $${loafValue.toLocaleString()}.`;bakeryAudio.loaf();}
  }
  ctx.fillStyle='#f7e3c2';ctx.fillRect(0,0,W,H);
  drawScene();drawHeadline();drawFooter();
  if(gameOver)pill(W/2,280,gameOver,INK,'#ffd60a',24);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
