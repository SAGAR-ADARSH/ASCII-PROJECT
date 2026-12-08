import { useEffect, useRef } from 'react';

export type Creature = { id: string; name: string; color: string; accent: string; kind: string; description?: string };
export type Params = { amount:number; corner:boolean; direction:number; speed:number; spread:number; size:number; depth:number; bias:number; hold:number; separation:number; flutter:number; glide:number; flap:number; hue:number; shimmer:number; sparkle:number; fade:number; trail:number; pixel:number; grid:number; detail:number };

export const species: Creature[] = [
 {id:'butterfly',name:'Butterfly',color:'#3B82F6',accent:'#60A5FA',kind:'butterfly'},
 {id:'koi',name:'Koi',color:'#F97316',accent:'#FF5500',kind:'koi'},
 {id:'jellyfish',name:'Jellyfish',color:'#C084FC',accent:'#E879F9',kind:'jellyfish'},
 {id:'dragonfly',name:'Dragonfly',color:'#2DD4BF',accent:'#5EEAD4',kind:'dragonfly'},
 {id:'frog',name:'Frog',color:'#4ADE80',accent:'#86EFAC',kind:'frog'},
 {id:'crane',name:'Crane',color:'#F3F4F6',accent:'#CBD5E1',kind:'crane'},
 {id:'crab',name:'Crab',color:'#FB7185',accent:'#FDA4AF',kind:'crab'}
];

export const initialParams: Params = {amount:16,corner:true,direction:42,speed:1.1,spread:70,size:56,depth:56,bias:50,hold:40,separation:58,flutter:42,glide:28,flap:55,hue:0,shimmer:24,sparkle:18,fade:54,trail:44,pixel:40,grid:18,detail:50};

type Props = { creature:Creature; params:Params; live?:boolean; className?:string; seed?:number };
type Mover = {x:number;y:number;vx:number;vy:number;phase:number;z:number;seed:number};
type Point = [number, number];
type DrawKit = { ctx:CanvasRenderingContext2D; time:number; phase:number; p:Params; body:string; mid:string; edge:string; accent:string; dark:string };

const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hex=(h:string)=>{const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255] as [number,number,number]};
const shade=(h:string,f:number)=>{const [r,g,b]=hex(h);return `rgb(${Math.round(r*f)},${Math.round(g*f)},${Math.round(b*f)})`;};
const fillPoly=(c:CanvasRenderingContext2D,pts:Point[],fill:string)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();};
const stroke=(c:CanvasRenderingContext2D,pts:Point[],color:string,width=3,close=false)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(close)c.closePath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='butt';c.lineJoin='miter';c.stroke();};
const ellipse=(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string,rotation=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),rotation,0,Math.PI*2);c.fillStyle=color;c.fill();};

function drawButterfly({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const flapPhase=time*(1.3+p.flap/27)+phase;
 const gliding=Math.sin(time*.34+phase)>1-p.glide/72;
 const span=gliding?1:.15+.85*Math.abs(Math.cos(flapPhase));
 const beat=Math.sin(flapPhase)*(.08+p.flutter/240);
 for(const side of [-1,1]){
  c.save();c.scale(side*span,1);c.translate(0,0);c.rotate(side*beat);
  // Swept forewing: three nested panels leave a black V-notch at the hinge.
  fillPoly(c,[[3,-7],[65,-68],[73,-39],[58,-8],[29,1]],edge);
  fillPoly(c,[[4,-7],[57,-57],[64,-37],[50,-9],[27,-1]],mid);
  fillPoly(c,[[4,-8],[41,-39],[48,-22],[31,-7],[15,-3]],body);
  // Teardrop hindwing stays distinctly separated from the forewing.
  fillPoly(c,[[3,23],[46,30],[52,57],[39,76],[25,61],[8,49]],edge);
  fillPoly(c,[[4,25],[39,32],[44,54],[36,67],[24,54],[9,46]],mid);
  fillPoly(c,[[5,27],[27,32],[32,47],[24,55],[12,44]],body);
  stroke(c,[[6,-8],[41,-44],[62,-62]],accent,1.4);
  stroke(c,[[8,30],[31,43],[42,59]],accent,1.3);
  c.restore();
 }
 // Delicate thorax, abdomen and paired antennae hold the four wings apart.
 stroke(c,[[0,-22],[0,29]],body,3.2);
 ellipse(c,0,-10,3.2,5,mid);ellipse(c,0,22,2.2,7,edge);
 stroke(c,[[0,-20],[-9,-39]],accent,1.25);stroke(c,[[0,-20],[9,-39]],accent,1.25);
}

function drawKoi({ctx:c,time,phase,p,body,mid,edge}:DrawKit){
 const swim=time*(1.25+p.flap*.025)+phase;
 const points:Point[]=[];const widths=[6,10,14,17,17,14,10,5];
 for(let i=0;i<8;i++){const y=-54+i*15;const x=Math.sin(swim-i*.65)*(i*2.2);points.push([x,y]);}
 // Eight stepped, interlocking spine plates form one long sinuous body.
 for(let i=0;i<7;i++){
  const [x1,y1]=points[i],[x2,y2]=points[i+1],w1=widths[i],w2=widths[i+1];
  fillPoly(c,[[x1-w1,y1],[x1+w1,y1],[x2+w2,y2],[x2-w2,y2]],i%2===0?'#FFFFFF':shade('#FFFFFF',.9));
  if(i===1||i===3||i===5){fillPoly(c,[[x1+1,y1+2],[x1+w1-1,y1+3],[x2+w2-2,y2-3],[x2+1,y2-2]],'#FF5500');}
  if(i===2||i===5){ellipse(c,x1-w1*.45,y1+4,3.4,4,'#1E293B');}
 }
 // Orange saddle patches and dark calico spots sit on alternating plates.
 for(const i of [1,4,6]){const [x,y]=points[i];ellipse(c,x+widths[i]*.27,y,4.2,7,'#FF5500',-.2);}
 for(const i of [2,5]){const [x,y]=points[i];ellipse(c,x-widths[i]*.45,y+2,2.6,3.4,'#1E293B');}
 const [tailX,tailY]=points[7];
 // Forked caudal fin with an unpainted notch at its center.
 fillPoly(c,[[tailX,tailY-2],[tailX-6,tailY+1],[tailX-29,tailY+32],[tailX-10,tailY+25],[tailX,tailY+13],[tailX+10,tailY+25],[tailX+29,tailY+32],[tailX+6,tailY+1]],mid);
 fillPoly(c,[[tailX-4,tailY+3],[tailX-20,tailY+25],[tailX-9,tailY+20],[tailX-1,tailY+11]],'#FF5500');fillPoly(c,[[tailX+4,tailY+3],[tailX+20,tailY+25],[tailX+9,tailY+20],[tailX+1,tailY+11]],'#FF5500');
 // Swept-back pectoral fins.
 for(const side of [-1,1]){fillPoly(c,[[side*12,-10],[side*27,-4],[side*48,23],[side*24,16],[side*11,5]],mid);fillPoly(c,[[side*16,-5],[side*37,15],[side*25,11]],'#FF5500');}
 ellipse(c,points[0][0],-52,7,6,'#FFFFFF');ellipse(c,points[0][0]-3,-54,1.7,1.7,'#1E293B');
 stroke(c,points,'#1E293B',1.1);
}

function drawJellyfish({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const pulsePhase=time*(.9+p.flap/55)+phase;const power=Math.max(0,Math.sin(pulsePhase));
 c.save();c.translate(0,-13);c.scale(1-.28*power,1+.24*power);
 // Dome bell with a deliberate three-lobe scalloped lip.
 c.beginPath();c.moveTo(-38,4);c.bezierCurveTo(-38,-20,-23,-39,0,-40);c.bezierCurveTo(24,-39,39,-20,38,4);c.quadraticCurveTo(29,15,19,5);c.quadraticCurveTo(9,17,0,5);c.quadraticCurveTo(-10,17,-20,5);c.quadraticCurveTo(-30,15,-38,4);c.closePath();c.fillStyle=edge;c.fill();
 c.beginPath();c.moveTo(-31,1);c.bezierCurveTo(-28,-19,-17,-31,0,-33);c.bezierCurveTo(19,-31,29,-17,31,1);c.quadraticCurveTo(23,10,17,1);c.quadraticCurveTo(8,11,0,1);c.quadraticCurveTo(-8,11,-17,1);c.quadraticCurveTo(-25,10,-31,1);c.closePath();c.fillStyle=body;c.fill();
 stroke(c,[[-27,-10],[-14,-23],[0,-27],[14,-23],[27,-10]],accent,1.8);
 c.restore();
 // Six separated trailing strands start below an empty horizontal band.
 for(let i=0;i<6;i++){
  const x=(i-2.5)*12;const delay=i*.31;const amp=4+Math.abs(i-2.5)*1.1;
  const y0=17, y1=40, y2=65, y3=91;
  const drift=(y:number)=>Math.sin(time*(1.35+p.flap/80)-delay-y*.045+phase)*amp;
  c.beginPath();c.moveTo(x,y0);c.bezierCurveTo(x+drift(22),y0+14,x+drift(42),y1-12,x+drift(48),y1);c.bezierCurveTo(x+drift(62),y1+15,x+drift(73),y2-13,x+drift(82),y2);c.bezierCurveTo(x+drift(96),y2+15,x+drift(108),y3-10,x+drift(116),y3);c.strokeStyle=i%2===0?mid:accent;c.lineWidth=i===2||i===3?3:2.1;c.lineCap='butt';c.stroke();
 }
}

function drawDragonfly({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const flap=time*(5+p.flap*.19)+phase;const dart=Math.sin(time*.24+phase)>0.55;const extension=dart?1:.72+.28*Math.abs(Math.sin(flap));
 // Narrow 8-plate abdomen trails behind the thorax.
 for(let i=0;i<8;i++){const y=7+i*11;const r=4.4-i*.36;ellipse(c,Math.sin(flap*.14-i*.18)*1.6,y,r,6.2,i%2?mid:body);if(i%2===0)stroke(c,[[-r*.7,y],[r*.7,y]],edge,1);}
 ellipse(c,0,-1,8,11,body);ellipse(c,0,-4,5,7,mid);
 // Four thin cross-wings: each polygon is isolated by a clear axial gap.
 for(const side of [-1,1]){
  const pivot=-8; c.save();c.translate(0,pivot);c.rotate(side*(dart?0:Math.sin(flap)*.09));
  const length=72*extension;
  fillPoly(c,[[side*4,-3],[side*length,-10],[side*(length-8),-2],[side*5,2]],edge);
  fillPoly(c,[[side*6,-2],[side*(length-11),-7],[side*(length-18),-3],[side*7,0]],mid);
  c.restore();
  c.save();c.translate(0,10);c.rotate(side*(.16+Math.sin(flap+1.1)*.1));
  fillPoly(c,[[side*4,1],[side*(length*.86),5],[side*(length*.78),12],[side*5,5]],edge);
  fillPoly(c,[[side*7,4],[side*(length*.75),7],[side*(length*.68),9],[side*8,5]],accent);
  c.restore();
 }
 ellipse(c,0,-13,5.4,6.3,mid);ellipse(c,-1.7,-14,1.2,1.3,'#FFFFFF');ellipse(c,1.7,-14,1.2,1.3,'#FFFFFF');
}

function drawFrog({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const cycle=time*(.82+p.flap/70)+phase;const propulsion=Math.max(0,Math.sin(cycle));
 // Compact pear/diamond body points toward negative Y (the direction of travel).
 fillPoly(c,[[-19,4],[-16,-11],[-8,-25],[0,-32],[8,-25],[18,-11],[20,5],[11,20],[0,25],[-11,20]],edge);
 fillPoly(c,[[-14,2],[-12,-11],[-5,-21],[0,-25],[6,-21],[14,-10],[15,4],[8,15],[0,19],[-8,15]],body);
 ellipse(c,-8,-28,7,8,mid);ellipse(c,8,-28,7,8,mid);ellipse(c,-8,-29,2.3,2.5,'#0B1510');ellipse(c,8,-29,2.3,2.5,'#0B1510');
 stroke(c,[[-3,-3],[0,1],[3,-3]],edge,1.4);
 // Two sharply bent forelimbs with little splayed toes.
 for(const side of [-1,1]){
  stroke(c,[[side*12,-5],[side*27,-13],[side*35,-5]],mid,5);
  stroke(c,[[side*35,-5],[side*43,-10]],accent,2);stroke(c,[[side*35,-5],[side*45,-4]],accent,2);stroke(c,[[side*35,-5],[side*42,1]],accent,2);
  // Hind limbs switch from tucked Z-folds to a wide propulsion V.
  const kick=propulsion*(1-p.glide/120);const kneeX=side*(40+14*kick),kneeY=12+12*kick;const ankleX=side*(11+35*kick),ankleY=23+16*kick;const footX=side*(34+48*kick),footY=30+22*kick;
  stroke(c,[[side*10,10],[kneeX,kneeY],[ankleX,ankleY],[footX,footY]],body,7);
  stroke(c,[[ankleX,ankleY],[footX+side*10,footY-5]],accent,2.5);
  stroke(c,[[ankleX,ankleY],[footX+side*7,footY+4]],mid,2.5);
 }
}

function drawCrane({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const wingPhase=time*(.55+p.flap/90)+phase;const inner=Math.sin(wingPhase)*.32, outer=Math.sin(wingPhase-.28)*.34;
 // Sleek body, recurved S-neck, tiny pointed beak, and two long trailing legs.
 fillPoly(c,[[-8,-3],[-6,11],[0,21],[6,11],[8,-3],[3,-18],[-3,-18]],body);
 c.beginPath();c.moveTo(1,-5);c.bezierCurveTo(-8,-18,8,-26,1,-39);c.bezierCurveTo(-3,-46,-8,-49,-12,-56);c.strokeStyle=body;c.lineWidth=6;c.lineCap='butt';c.stroke();
 fillPoly(c,[[-14,-54],[-4,-61],[1,-55],[-5,-48]],mid);fillPoly(c,[[-12,-57],[-28,-59],[-13,-52]],accent);
 ellipse(c,-8,-56,2,2,'#111827');
 stroke(c,[[-4,15],[-9,43],[-15,76]],edge,2.5);stroke(c,[[4,15],[10,45],[13,78]],edge,2.5);
 stroke(c,[[-15,76],[-22,80]],accent,2);stroke(c,[[13,78],[20,81]],accent,2);
 // Broad gull-shaped wings; the wrist and feathered tips lag behind the inner beat.
 for(const side of [-1,1]){
  c.save();c.translate(side*5,-4);c.rotate(side*inner);
  fillPoly(c,[[0,0],[side*35,-10],[side*82,-4],[side*68,5],[side*48,2],[side*32,12],[side*17,8]],edge);
  fillPoly(c,[[side*8,1],[side*38,-6],[side*70,-3],[side*60,1],[side*40,0],[side*22,7]],body);
  c.translate(side*60,0);c.rotate(side*outer);
  fillPoly(c,[[0,0],[side*12,-7],[side*25,-10],[side*19,-1],[side*30,0],[side*17,4],[side*27,9],[side*10,6]],mid);
  c.restore();
 }
}

function drawCrab({ctx:c,time,phase,p,body,mid,edge,accent}:DrawKit){
 const scuttle=time*(2+p.speed)+phase;
 // Flat, wide hexagonal carapace with a segmented highlight ridge.
 fillPoly(c,[[-40,-8],[-29,-24],[-12,-29],[12,-29],[29,-24],[40,-8],[35,13],[18,23],[-18,23],[-35,13]],edge);
 fillPoly(c,[[-34,-7],[-25,-19],[-10,-23],[10,-23],[25,-19],[34,-7],[29,10],[15,17],[-15,17],[-29,10]],body);
 stroke(c,[[-25,-14],[-12,-18],[0,-19],[12,-18],[25,-14]],mid,2);
 // Three articulated walking legs per side with alternating gait phases.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const gait=Math.sin(scuttle+i*Math.PI);const rootY=-4+i*12;const kneeX=side*(46+Math.abs(gait)*8),kneeY=rootY+gait*7;const footX=side*(63+Math.abs(gait)*10),footY=rootY+11+gait*10;
  stroke(c,[[side*27,rootY],[kneeX,kneeY],[footX,footY]],body,4.2);
  ellipse(c,kneeX,kneeY,2.6,2.6,accent);
  stroke(c,[[footX,footY],[footX+side*7,footY+4]],mid,2);
 }
 // Two oversized C-shaped open pincers, with an unpainted claw gap.
 for(const side of [-1,1]){
  stroke(c,[[side*27,-17],[side*42,-34],[side*51,-47]],body,5);
  c.beginPath();c.moveTo(side*51,-47);c.bezierCurveTo(side*69,-54,side*77,-39,side*67,-29);c.strokeStyle=mid;c.lineWidth=7;c.lineCap='butt';c.stroke();
  stroke(c,[[side*67,-29],[side*55,-32]],accent,3.2);
  stroke(c,[[side*51,-47],[side*55,-56]],edge,2);
  // Claws subtly open/close by shifting the movable finger.
  const opening=3+Math.sin(scuttle*1.5+side)*2.2;
  stroke(c,[[side*67,-29],[side*(57+opening),-25],[side*54,-27]],body,3.5);
 }
}

// Registry keeps the seven authored silhouettes and their articulated gaits separate.
const CreatureBlueprints:Record<string,(kit:DrawKit)=>void>={
 butterfly:drawButterfly,koi:drawKoi,jellyfish:drawJellyfish,dragonfly:drawDragonfly,frog:drawFrog,crane:drawCrane,crab:drawCrab
};

function Simulation({creature,params,live=true,className='',seed=0}:Props){
 const canvasRef=useRef<HTMLCanvasElement>(null);const paramsRef=useRef(params);const creatureRef=useRef(creature);const liveRef=useRef(live);const mouse=useRef({x:-1000,y:-1000});
 paramsRef.current=params;creatureRef.current=creature;liveRef.current=live;
 useEffect(()=>{const canvas=canvasRef.current;if(!canvas)return;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;const buffer=document.createElement('canvas');const bctx=buffer.getContext('2d',{willReadFrequently:true});if(!bctx)return;
 let w=0,h=0,dpr=1,bufferScale=4/11,bufferCell=11,raf=0,last=0,time=0,toneGain=2.3;let movers:Mover[]=[];
 const createMovers=()=>{movers=[];const p=paramsRef.current;const count=Math.max(2,Math.min(100,Math.round(p.amount)));for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=.25+Math.random()*.6;movers.push({x:Math.random()*w,y:Math.random()*h,vx:Math.cos(a)*s,vy:Math.sin(a)*s,phase:Math.random()*7,z:Math.random(),seed:Math.random()*100+seed});}};
 const cellSize=()=>Math.max(6,Math.round(12-(paramsRef.current.detail/100)*5+(100-paramsRef.current.pixel)/34));
 const configureBuffer=()=>{bufferCell=cellSize();bufferScale=4/bufferCell;buffer.width=Math.ceil(w*bufferScale);buffer.height=Math.ceil(h*bufferScale);bctx.setTransform(bufferScale,0,0,bufferScale,0,0);bctx.imageSmoothingEnabled=false;};
 const resize=()=>{dpr=Math.min(window.devicePixelRatio||1,1.5);const rect=canvas.getBoundingClientRect();w=rect.width||window.innerWidth;h=rect.height||window.innerHeight;canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);canvas.style.width=`${w}px`;canvas.style.height=`${h}px`;ctx.setTransform(dpr,0,0,dpr,0,0);configureBuffer();createMovers();};
 resize();window.addEventListener('resize',resize);const onMouse=(e:MouseEvent)=>{const rect=canvas.getBoundingClientRect();mouse.current={x:e.clientX-rect.left,y:e.clientY-rect.top};};window.addEventListener('pointermove',onMouse);const observer=new ResizeObserver(resize);observer.observe(canvas.parentElement||canvas);
 const drawCreature=(m:Mover,t:number,p:Params)=>{
  const creatureNow=creatureRef.current;const kind=creatureNow.kind;const [r,g,b]=hex(creatureNow.color);let hueColor=creatureNow.color;
  if(p.hue!==0){const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;let h0=max===r?((g-b)/delta)%6:max===g?(b-r)/delta+2:(r-g)/delta+4;h0=((h0*60+p.hue)%360+360)%360;const s=max===0?0:delta/max,v=max/255,k=v*s,x=k*(1-Math.abs((h0/60)%2-1)),mm=v-k;const q=h0<60?[k,x,0]:h0<120?[x,k,0]:h0<180?[0,k,x]:h0<240?[0,x,k]:h0<300?[x,0,k]:[k,0,x];hueColor='#'+q.map(z=>Math.round((z+mm)*255).toString(16).padStart(2,'0')).join('');}
  const body=kind==='koi'?'#FFFFFF':kind==='crane'?'#F3F4F6':hueColor;const mid=kind==='koi'?'#FF5500':shade(body,.65);const edge=kind==='koi'?'#1E293B':shade(body,.35);const accent=creatureNow.accent;const [toneR,toneG,toneB]=hex(body);toneGain=1/Math.max(.15,(toneR*.2126+toneG*.7152+toneB*.0722)/255);
  const direction=Math.atan2(m.vy,m.vx);const heading=kind==='crab'?direction:direction+Math.PI/2;
  const depthScale=.42+.65*m.z;const scale=(p.size/56)*depthScale*(.75+.5*p.depth/100)*(.9+p.bias/500);
  const alpha=clamp((.32+.68*m.z)*(.38+p.fade*.006),.18,1);
  bctx.save();bctx.translate(m.x,m.y);bctx.rotate(heading);bctx.scale(scale,scale);bctx.globalAlpha=alpha;bctx.lineCap='butt';bctx.lineJoin='miter';bctx.shadowBlur=0;bctx.shadowColor='transparent';
  const kit:DrawKit={ctx:bctx,time:t,phase:m.phase,p,body,mid,edge,accent,dark:'#000000'};
  const blueprint=CreatureBlueprints[kind];if(blueprint)blueprint(kit);else drawCustom(kit,kind);
  bctx.restore();
 };
 const drawCustom=(kit:DrawKit,kind:string)=>{const c=kit.ctx;if(kind.includes('turtle')){fillPoly(c,[[-32,11],[-27,-17],[-15,-30],[15,-30],[27,-17],[32,11],[20,27],[-20,27]],kit.edge);fillPoly(c,[[-27,8],[-23,-15],[-12,-24],[12,-24],[23,-15],[27,8],[17,20],[-17,20]],kit.body);stroke(c,[[-20,-12],[0,-18],[20,-12],[18,10],[0,17],[-18,10],[-20,-12]],kit.mid,2);for(const side of [-1,1])for(const y of [-13,15]){stroke(c,[[side*22,y],[side*40,y+9],[side*45,y+18]],kit.accent,5);}ellipse(c,0,-32,10,8,kit.mid);}else{fillPoly(c,[[-24,14],[-17,-15],[0,-29],[17,-15],[24,14],[10,26],[-10,26]],kit.edge);fillPoly(c,[[-19,12],[-13,-13],[0,-23],[13,-13],[19,12],[8,20],[-8,20]],kit.body);stroke(c,[[-10,4],[0,15],[10,4]],kit.accent,3);}}
 const frame=(now:number)=>{raf=requestAnimationFrame(frame);if(now-last<15)return;const dt=Math.min(.04,(now-last)/1000||.016);last=now;time+=dt;if(!liveRef.current)return;const p=paramsRef.current,cell=cellSize();if(cell!==bufferCell)configureBuffer();bctx.clearRect(0,0,w,h);
  let count=Math.max(2,Math.min(100,Math.round(p.amount)));while(movers.length<count)movers.push({x:Math.random()*w,y:Math.random()*h,vx:Math.random()-.5,vy:Math.random()-.5,phase:Math.random()*7,z:Math.random(),seed:Math.random()*90});if(movers.length>count)movers.length=count;
  const speed=.22+p.speed*.75,margin=100;
  movers.forEach((m,i)=>{m.phase+=dt*(.8+p.flap/40);m.z=clamp(m.z+Math.sin(time*.22+m.seed)*dt*.035);
   if(p.corner){const tx=(i%2?1:0)*w,ty=(i%3?1:0)*h,a=Math.atan2(ty-m.y,tx-m.x),persistence=.972+(p.hold/100)*.024;m.vx=m.vx*persistence+Math.cos(a)*speed*.018;m.vy=m.vy*persistence+Math.sin(a)*speed*.018;}else{const a=p.direction*Math.PI/180+Math.sin(time*.12+m.seed)*(1-p.hold/100)*.9;m.vx=m.vx*.98+Math.cos(a)*speed*.015;m.vy=m.vy*.98+Math.sin(a)*speed*.015;}
   const clustering=(1-p.spread/100)*.000004;m.vx+=(w/2-m.x)*clustering;m.vy+=(h/2-m.y)*clustering;
   movers.forEach((other,j)=>{if(i===j)return;const dx=m.x-other.x,dy=m.y-other.y,d2=dx*dx+dy*dy;if(d2<Math.pow(p.separation*1.4,2)&&d2>1){m.vx+=dx/d2*.09;m.vy+=dy/d2*.09;}});
   const dx=m.x-mouse.current.x,dy=m.y-mouse.current.y,distance=Math.hypot(dx,dy);if(distance<100){m.vx+=dx/(distance+1)*.025;m.vy+=dy/(distance+1)*.025;}
   const vmax=speed*(.5+m.z*.7),v=Math.hypot(m.vx,m.vy)||1;if(v>vmax){m.vx=m.vx/v*vmax;m.vy=m.vy/v*vmax;}m.x+=m.vx*dt*60;m.y+=m.vy*dt*60;
   if(m.x< -margin)m.x=w+margin;if(m.x>w+margin)m.x=-margin;if(m.y< -margin)m.y=h+margin;if(m.y>h+margin)m.y=-margin;
   drawCreature(m,time,p);
  });
  const image=bctx.getImageData(0,0,buffer.width,buffer.height),data=image.data;ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(7,8,10,${.16+(p.trail/100)*.19})`;ctx.fillRect(0,0,w,h);ctx.font=`${cell+1}px "SFMono-Regular",Consolas,monospace`;ctx.textBaseline='middle';
  const glyphs=' .:-=+*#%@';const fresh:{x:number;y:number;char:string;alpha:number}[]=[];
  for(let y=cell/2;y<h;y+=cell){for(let x=cell/2;x<w;x+=cell){const sx=Math.floor((x-cell/2)*bufferScale),sy=Math.floor((y-cell/2)*bufferScale);let best=-1,bestK=-1;for(let oy=0;oy<4;oy++)for(let ox=0;ox<4;ox++){const px=Math.min(image.width-1,sx+ox),py=Math.min(image.height-1,sy+oy),k=(py*image.width+px)*4,a=data[k+3]/255;if(a<.035)continue;const lum=(data[k]*.2126+data[k+1]*.7152+data[k+2]*.0722)/255;const score=lum*a;if(score>best){best=score;bestK=k;}}
   if(bestK<0)continue;const a=data[bestK+3]/255,br=(data[bestK]*.2126+data[bestK+1]*.7152+data[bestK+2]*.0722)/255;const shimmer=1+Math.sin(time*2+x*.025+y*.019)*p.shimmer/280;const density=clamp(br*toneGain*shimmer*a*(.65+p.detail/100));let char=glyphs[Math.min(glyphs.length-1,Math.floor(density*(glyphs.length-1)))];if(Math.random()<p.sparkle/1400&&br>.25)char='✦';const alpha=clamp(a*(.25+p.fade/115));const color=`rgba(${data[bestK]},${data[bestK+1]},${data[bestK+2]},${alpha})`;ctx.fillStyle=color;ctx.fillText(char,x,y);fresh.push({x,y,char,alpha});}}
  // Crisp cell lattice and a soft cursor-only illumination (never part of the creature raster).
  ctx.lineWidth=1;ctx.strokeStyle=`rgba(147,163,184,${p.grid/2400})`;for(let x=0;x<=w;x+=cell){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<=h;y+=cell){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  const mx=mouse.current.x,my=mouse.current.y;if(mx>=0){const radius=145,glow=ctx.createRadialGradient(mx,my,0,mx,my,radius);glow.addColorStop(0,'rgba(115,153,255,.075)');glow.addColorStop(1,'rgba(115,153,255,0)');ctx.fillStyle=glow;ctx.fillRect(mx-radius,my-radius,radius*2,radius*2);for(const g of fresh){const d=Math.hypot(g.x-mx,g.y-my);if(d<radius){ctx.fillStyle=`rgba(205,218,255,${(1-d/radius)*.35*g.alpha})`;ctx.fillText(g.char,g.x,g.y);}}}
  ctx.restore();
 };raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',onMouse);};
 },[seed]);
 return <canvas ref={canvasRef} className={`simulation-canvas ${className}`} aria-hidden="true"/>;
}

export default Simulation;
