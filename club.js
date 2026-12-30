'use strict'
const $=q=>document.querySelector(q), canvas=$('canvas'), c=canvas.getContext('2d')
c.scale(2,2)
const titles=['Garra',null,'Galáctico',null,'Kermés','Match']
const tips=['Tocá cuando la garra pase por el peluche pedido. Tenés 8 intentos.',null,'Mové la nave en ambas direcciones con el dedo, el mouse o las flechas. Dispara sola.',null,'Tocá los blancos en movimiento. El centro vale triple. Tenés 20 tiros.','Deslizá para juntar 3 o más figuras iguales (2×2 = voladora, 4 = rayo, T/L = bomba, 5 = arcoíris). Objetivo: juntá la figura pedida y combiná encima de los casilleros remarcados en naranja para romperlos.']
if(['#turbo','#penales'].includes(location.hash))location.replace('juegos.html#arcade')
// Preserve game indexes for the cover atlas and personal records.
const mode=Math.max(0,['garra',null,'galactico',null,'kermes','match'].indexOf(location.hash.slice(1)))
const atlas=new Image(),covers=new Image()
atlas.src='assets/piezas.png';covers.src='assets/portadas.png?v=2'
const R=Math.random, rand=n=>Math.floor(R()*n),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sin=Math.sin
function box(x,y,w,h,color,r=10){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function txt(s,x,y,size=17,color='white'){
 c.font='900 '+size+'px Trebuchet MS, sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)
}
function piece(n,x,y,w,h=w){
 const a=atlas.width/4,b=atlas.height/4
 c.drawImage(atlas,n%4*a,Math.floor(n/4)*b,a,b,x-w/2,y-h/2,w,h)
}
function backdrop(a,b){
 const g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,360,500,g,0)
}
function cover(n,x,y,w){c.drawImage(covers,n%3*512,Math.floor(n/3)*512,512,512,x,y,w,w)}
let player='Invitado',saved={},key
try{player=localStorage.getItem('lolo_player_name')||player;key='club.v1:'+player.toLowerCase();saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
let s,phase='ready',last=0,keys={},effects=[],pointer=null
function pop(x,y,message,color='#fff49a'){effects.push({x,y,message,color,life:.8})}
function hud(){
 $('#points').textContent=s.score+' pts'
 $('#state').textContent=s.status
 $('#wallet').textContent='★ '+(saved.coins||0)+' LOLO'
 $('footer').textContent=s.help||tips[mode]
}
function panel(title,msg,action){
 $('article').hidden=false;$('h2').textContent=title;$('p').textContent=msg;$('#start').textContent=action
}
function end(msg){
 if(phase!=='play')return
 phase='end'
 let reward=Math.min(30,Math.floor(s.score/50))
 saved.coins=(saved.coins||0)+reward
 saved[mode]=Math.max(s.score,saved[mode]||0)
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
 panel(msg,s.score+' puntos · Récord '+saved[mode]+' · +'+reward+' LOLO Coins','Volver a jugar')
}
function pause(){
 if(phase!=='play')return
 phase='pause';keys={};pointer=null;panel('Pausa',tips[mode],'Continuar')
}
$('#pause').onclick=()=>phase==='pause'?$('#start').click():pause()
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function start(){
 if(phase!=='pause'){
 s={score:0,t:0,x:180,goal:180,lives:3,status:'',items:[],next:0,shots:[],tries:8,target:rand(3),y:68,dir:0,balls:20,level:1}
 effects=[];games[mode].init?.()
 }
 $('article').hidden=true;phase='play';last=performance.now()
}
const toys=['Conejo','Oso','Gatito']
const garra={
 init(){
 s.swingAngle=0
 s.items=Array.from({length:5},(_,i)=>({n:i%3,x:48+66*i,y:300+R()*64}))
 s.target=s.items[rand(5)].n
 },
 tap(){if(!s.dir)s.dir=1},
 draw(dt){
 backdrop('#59c6ff','#d6f2ff')
 for(let i=0;i<18;i++)box(8+i*20,9,7,7,i%2?'#feec87':'#92ffff')
 box(12,24,336,395,'#1d165b88',24)
 box(25,86,310,298,'#9b7aff55',18)
 for(let i=0;i<8;i++)piece(i%3,22+45*i,392+sin(i)*12,58)
 for(const p of s.items)piece(p.n,p.x,p.y,66)
 if(!s.dir){
 const completedAttempts=8-s.tries
 s.swingAngle+=dt*(.65+completedAttempts*.065)
 s.x=180+141*sin(s.swingAngle)
 }
 else{
 s.y+=s.dir*dt*290
 const p=s.items.find(p=>Math.abs(p.x-s.x)<24)
 if(s.dir===1&&s.y>=(p?p.y-24:368)){s.held=p;s.dir=-1}
 if(s.y<=68){
 s.dir=0;s.y=68;s.tries--
 if(s.held){
 const hit=s.held.n===s.target
 s.score+=hit?200:50;pop(s.x,140,hit?'+200':'+50')
 saved.collection=saved.collection||[0,0,0];saved.collection[s.held.n]++
 s.items.push({n:rand(3),x:s.held.slot,y:310+R()*50});s.held=null
 s.target=s.items[rand(s.items.length)].n
 }
 if(!s.tries)end('¡Fin de la feria!')
 }
 }
 if(s.held){if(!s.held.slot){s.held.slot=s.held.x;s.items.splice(s.items.indexOf(s.held),1)}piece(s.held.n,s.x,s.y+37,63)}
 box(s.x-3,18,6,s.y-25,'#bfccff');piece(3,s.x,s.y,86)
 box(9,423,342,68,'#27124e');piece(s.target,48,457,57);txt('Buscá: '+toys[s.target],187,462,19);piece(13,305,455,58)
 s.status=s.tries+' intentos';s.help='Colección · '+toys.map((t,i)=>t+' '+(saved.collection?.[i]||0)).join(' · ')
 }}

function steer(dt){
 const horizontal=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 const vertical=Number(!!keys.ArrowDown)-Number(!!keys.ArrowUp)
 if(horizontal)s.goal=s.x+horizontal*dt*320
 if(vertical)s.goalY=s.y+vertical*dt*230
 s.x=clamp(s.x+clamp(s.goal-s.x,-dt*550,dt*550),42,318)
 s.y=clamp(s.y+clamp(s.goalY-s.y,-dt*400,dt*400),265,448)
}
function damage(){
 if(s.t<(s.safe||0))return
 s.safe=s.t+1.65
 pop(s.x,s.y-38,'−1 ♥','#ff818d')
 if(!--s.lives)end('¡Otra oportunidad!')
}
const bossArrival=24
const bossHealth=12
const space={
 init(){
 s.y=s.goalY=431
 s.fire=0
 s.next=1.1
 s.hp=bossHealth
 s.enemyFire=bossArrival+2
 },
 draw(dt){
 steer(dt);backdrop('#1f4b94','#4ba2ea')
 for(let i=0;i<75;i++)box(i*73%360,(i*97+s.t*(40+i))%500,i%3+1,i%3+1,'#fff9')
 const boss=s.t>=bossArrival
 const bossAge=Math.max(0,s.t-bossArrival)
 const bx=180+96*sin(bossAge+Math.max(0,bossAge-8)*.32)
 if(!boss&&s.t>=s.next){s.items.push({x:32+rand(296),y:-20,n:9+rand(2)});s.next=s.t+1.65-s.t*.035}
 if(boss){
 piece(11,bx,76,110);box(60,8,240,10,'#100535');box(60,8,240*s.hp/bossHealth,10,'#ff476c')
 if(s.t>=s.enemyFire){
 const volley=bossAge<8?[0]:[-53,0,53]
 for(const vx of volley)s.items.push({x:bx,y:96,n:0,vx})
 s.enemyFire=s.t+(bossAge<8?1.75:1.28)
 }
 }
 if(s.t>s.fire){s.shots.push({x:s.x,y:s.y-30});s.fire=s.t+.17}
 for(const p of s.items){
 p.x+=(p.vx||0)*dt;p.y+=dt*(p.n?77+s.t*2:143)
 if(p.n)piece(p.n,p.x,p.y,54);else box(p.x-6,p.y,12,18,'#ff5665')
 if(Math.hypot(p.x-s.x,p.y-s.y)<(p.n?35:23)){p.y=600;damage()}
 }
 for(const b of s.shots){
 b.y-=dt*460;box(b.x-3,b.y,6,22,'#6fffff')
 let p=s.items.find(p=>p.n&&Math.hypot(p.x-b.x,p.y-b.y)<30)
 if(p){pop(p.x,p.y,'+50');b.y=-50;p.y=600;s.score+=50}
 else if(boss&&Math.hypot(b.x-bx,b.y-76)<51){s.hp--;b.y=-50;s.score+=25;if(!s.hp){s.score+=500;end('¡Galaxia a salvo!');break}}
 }
 s.items=s.items.filter(p=>p.y<540);s.shots=s.shots.filter(b=>b.y>0)
 if(s.t<s.safe)c.globalAlpha=.45
 piece(8,s.x,s.y,83);piece(13,s.x,s.y+1,33);c.globalAlpha=1
 s.status='♥ '+s.lives+' · '+(boss?'Jefe '+s.hp:s.t>bossArrival-2?'Se acerca el jefe':'Oleada '+(1+Math.floor(s.t/6)))
 }}
const fair={
 init(){s.items=Array.from({length:6},(_,i)=>({x:0,y:0,off:0,i}))},
 tap(x,y){
 s.balls--;const p=s.items.find(p=>p.off<=s.t&&Math.hypot(x-p.x,y-p.y)<36)
 if(p){let v=Math.hypot(x-p.x,y-p.y)<13?150:50;s.score+=v;p.off=s.t+.75;pop(x,y,'+'+v)}
 else pop(x,y,'¡Casi!')
 if(!s.balls)end('¡Fin de la kermés!')
 },
 draw(dt){
 backdrop('#59c6ff','#ffe8a8')
 for(let i=0;i<10;i++){box(i*36,-12,36,68,i%2?'#ff546f':'#fff5d4',14);box(i*36+13,63,10,10,'#fff8ac')}
 for(let i=0;i<3;i++)box(0,161+118*i,360,15,'#e38d51')
 for(const p of s.items){
 p.x=92+176*(p.i%2)+52*sin(s.t*(1.6+p.i*.4)+p.i)
 p.y=123+118*Math.floor(p.i/2)+11*sin(s.t*3+p.i)
 if(p.off<=s.t)piece(14,p.x,p.y,80)
 }
 for(let i=0;i<7;i++)piece(i===3?13:i%3,27+i*51,453,57)
 s.status=s.balls+' tiros'
 }}

/* ==================== LOLO MATCH (formas clásicas + combos + niveles infinitos) ==================== */
const cells=Array.from({length:64},(_,i)=>i)
const cx=i=>33+i%8*42, cy=i=>141+Math.floor(i/8)*42
// 0-3: 4 formas clásicas. Desde N3 rombo rojo, N6 rombo verde, N12 cuadrado naranja, N18 esfera violeta.
const PIECE_DEFS=[
 {shape:'square',   fill:'#2b8fff', hi:'#9cd0ff', stroke:'#103a7a'}, // 0 Cuadrado azul
 {shape:'diamond',  fill:'#ffca28', hi:'#fff2a6', stroke:'#8a5a00'}, // 1 Rombo amarillo
 {shape:'circle',   fill:'#ff4d5e', hi:'#ffb3ba', stroke:'#871625'}, // 2 Esfera roja
 {shape:'triangle', fill:'#27c96f', hi:'#a8f5c7', stroke:'#0e5c31'}, // 3 Triángulo verde
 {shape:'diamond',  fill:'#e62e3d', hi:'#ff9aa2', stroke:'#6e0d15'}, // 4 Rombo rojo (N3+)
 {shape:'diamond',  fill:'#14b866', hi:'#90f0bc', stroke:'#094f2b'}, // 5 Rombo verde (N6+)
 {shape:'square',   fill:'#ff851b', hi:'#ffd099', stroke:'#7d3800'}, // 6 Cuadrado naranja (N12+)
 {shape:'circle',   fill:'#8e54e9', hi:'#d3b8ff', stroke:'#3e1c78'}  // 7 Esfera violeta (N18+)
]
function activeKinds(lv){
 if(lv>=18)return 8
 if(lv>=12)return 7
 if(lv>=6)return 6
 if(lv>=3)return 5
 return 4
}
function drawGeo(type,x,y,size,sp){
 const r=size*0.44
 c.save();c.translate(x,y)
 if(sp==='rainbow'){
  const gr=c.createRadialGradient(-r*0.25,-r*0.25,2,0,0,r)
  gr.addColorStop(0,'#ffffff')
  gr.addColorStop(0.28,'#ffea59')
  gr.addColorStop(0.55,'#ff5e99')
  gr.addColorStop(0.8,'#36b9ff')
  gr.addColorStop(1,'#4d36a8')
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=gr;c.fill()
  c.lineWidth=2.5;c.strokeStyle='#122a5a';c.stroke()
  // Estrellita blanca girando
  c.rotate(s.t*2.4);c.fillStyle='#fff'
  for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-r*0.65);c.lineTo(r*0.18,0);c.lineTo(0,r*0.65);c.lineTo(-r*0.18,0);c.closePath();c.fill()}
  c.restore();return
 }
 const d=PIECE_DEFS[type]||PIECE_DEFS[0]
 c.beginPath()
 if(d.shape==='square'){
  c.roundRect(-r*0.86,-r*0.86,r*1.72,r*1.72,r*0.32)
 }else if(d.shape==='diamond'){
  c.moveTo(0,-r*1.04);c.lineTo(r*0.96,0);c.lineTo(0,r*1.04);c.lineTo(-r*0.96,0);c.closePath()
 }else if(d.shape==='circle'){
  c.arc(0,0,r*0.92,0,Math.PI*2)
 }else{
  c.moveTo(0,-r*0.96);c.lineTo(r*0.98,r*0.8);c.lineTo(-r*0.98,r*0.8);c.closePath()
 }
 const g=c.createLinearGradient(-r,-r,r,r)
 g.addColorStop(0,d.hi);g.addColorStop(0.45,d.fill);g.addColorStop(1,d.fill)
 c.fillStyle=g;c.fill()
 c.lineWidth=2.4;c.strokeStyle=d.stroke;c.lineJoin='round';c.stroke()
 // Brillo sutil arriba a la izquierda
 c.fillStyle='rgba(255,255,255,0.48)'
 c.beginPath();c.ellipse(-r*0.26,-r*0.3,r*0.24,r*0.13,-0.5,0,Math.PI*2);c.fill()
 // Marca de pieza especial
 if(sp==='lineH'||sp==='lineV'){
  c.strokeStyle='#fff';c.lineWidth=3.2;c.lineCap='round'
  if(sp==='lineH'){c.beginPath();c.moveTo(-r*0.6,0);c.lineTo(r*0.6,0);c.stroke()}
  else{c.beginPath();c.moveTo(0,-r*0.6);c.lineTo(0,r*0.6);c.stroke()}
 }else if(sp==='bomb'){
  c.beginPath();c.arc(0,0,r*0.36,0,Math.PI*2);c.fillStyle='#fff6a8';c.fill()
  c.lineWidth=2;c.strokeStyle='#122a5a';c.stroke()
 }else if(sp==='prop'){
  // Bolita / hélice voladora (Royal Match)
  c.save();c.rotate(s.t*4.5)
  c.fillStyle='#fff6a8';c.strokeStyle='#122a5a';c.lineWidth=1.8
  for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,-r*0.36,r*0.18,r*0.3,0,0,Math.PI*2);c.fill();c.stroke()}
  c.restore()
  c.beginPath();c.arc(0,0,r*0.2,0,Math.PI*2);c.fillStyle='#2b8fff';c.fill();c.strokeStyle='#122a5a';c.lineWidth=1.6;c.stroke()
 }
 c.restore()
}
function swap(a,b){
 const tb=s.board[a];s.board[a]=s.board[b];s.board[b]=tb
 const ts=s.special[a];s.special[a]=s.special[b];s.special[b]=ts
}
function analyzeMatches(lastSwap){
 const B=s.board,hits=new Set(),spawns=[]
 const hRuns=[],vRuns=[]
 // Líneas horizontales >=3
 for(let r=0;r<8;r++){
  let c0=0
  while(c0<8){
   const t=B[r*8+c0];if(t<0){c0++;continue}
   let c1=c0+1;while(c1<8&&B[r*8+c1]===t)c1++
   if(c1-c0>=3){
    const arr=[];for(let k=c0;k<c1;k++)arr.push(r*8+k)
    hRuns.push({type:t,cells:arr})
    for(const i of arr)hits.add(i)
   }
   c0=c1
  }
 }
 // Líneas verticales >=3
 for(let col=0;col<8;col++){
  let r0=0
  while(r0<8){
   const t=B[r0*8+col];if(t<0){r0++;continue}
   let r1=r0+1;while(r1<8&&B[r1*8+col]===t)r1++
   if(r1-r0>=3){
    const arr=[];for(let k=r0;k<r1;k++)arr.push(k*8+col)
    vRuns.push({type:t,cells:arr})
    for(const i of arr)hits.add(i)
   }
   r0=r1
  }
 }
 // Detectar T / L (intersección H + V del mismo tipo)
 const usedAnchor=new Set()
 for(const h of hRuns)for(const v of vRuns){
  if(h.type!==v.type)continue
  const cross=h.cells.find(i=>v.cells.includes(i))
  if(cross!==undefined&&!usedAnchor.has(cross)){
   usedAnchor.add(cross)
   spawns.push({idx:cross,type:h.type,sp:'bomb',label:'¡Bomba T/L!'})
  }
 }
 // Líneas de 5+ -> Arcoíris; líneas de 4 -> Rayo H/V
 for(const run of [...hRuns,...vRuns]){
  if(run.cells.some(i=>usedAnchor.has(i)))continue
  const pickAnchor=()=>lastSwap?.find(i=>run.cells.includes(i))??run.cells[Math.floor(run.cells.length/2)]
  if(run.cells.length>=5){
   const a=pickAnchor();usedAnchor.add(a)
   spawns.push({idx:a,type:run.type,sp:'rainbow',label:'¡Arcoíris ×5!'})
  }else if(run.cells.length===4){
   const a=pickAnchor();usedAnchor.add(a)
   const isH=hRuns.includes(run)
   spawns.push({idx:a,type:run.type,sp:isH?'lineH':'lineV',label:'¡Rayo ×4!'})
  }
 }
 // Detectar cuadrados 2×2 del mismo tipo
 for(let r=0;r<7;r++)for(let col=0;col<7;col++){
  const a=r*8+col,b=a+1,d=a+8,e=a+9
  const t=B[a]
  if(t<0)continue
  if(B[b]===t&&B[d]===t&&B[e]===t){
   hits.add(a);hits.add(b);hits.add(d);hits.add(e)
   const anchor=[a,b,d,e].find(i=>lastSwap?.includes(i))??a
   if(!usedAnchor.has(anchor)){
    usedAnchor.add(anchor)
    spawns.push({idx:anchor,type:t,sp:'prop',label:'¡Voladora 2×2!'})
   }
  }
 }
 return {hits,spawns}
}
function expandSpecials(hits){
 const queue=[...hits],seen=new Set(queue)
 while(queue.length){
  const i=queue.shift(),sp=s.special[i]
  if(!sp)continue
  const r=Math.floor(i/8),col=i%8
  const add=j=>{if(j>=0&&j<64&&!seen.has(j)){seen.add(j);hits.add(j);queue.push(j)}}
  if(sp==='lineH'){for(let k=0;k<8;k++)add(r*8+k);pop(cx(i),cy(i),'¡Línea!','#fff28a')}
  else if(sp==='lineV'){for(let k=0;k<8;k++)add(k*8+col);pop(cx(i),cy(i),'¡Columna!','#fff28a')}
  else if(sp==='bomb'){
   for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    const nr=r+dr,nc=col+dc
    if(nr>=0&&nr<8&&nc>=0&&nc<8)add(nr*8+nc)
   }
   pop(cx(i),cy(i),'¡Boom 3×3!','#ffdf4d')
  }else if(sp==='prop'){
   // Prioridad: caja con vida > ficha objetivo > celda aleatoria
   const cands=[]
   for(const j of cells)if(!seen.has(j)&&s.boxes[j]>0)cands.push(j)
   if(!cands.length)for(const j of cells)if(!seen.has(j)&&s.board[j]===s.targetType)cands.push(j)
   if(!cands.length)for(const j of cells)if(!seen.has(j))cands.push(j)
   if(cands.length){
    const tgt=cands[rand(cands.length)]
    s.flyers=s.flyers||[]
    s.flyers.push({x0:cx(i),y0:cy(i),x1:cx(tgt),y1:cy(tgt),t0:s.t,dur:.34})
    add(tgt)
    pop(cx(tgt),cy(tgt),'¡Pum!','#fff58c')
   }
  }
 }
}
function hint(){
 for(const a of cells)for(const b of [a+1,a+8]){
  if(b>63||(b===a+1&&a%8===7))continue
  if(s.special[a]==='rainbow'||s.special[b]==='rainbow')return [a,b]
  swap(a,b)
  const {hits}=analyzeMatches([a,b])
  swap(a,b)
  if(hits.size)return [a,b]
 }
 return null
}
function freshBoard(){
 const K=activeKinds(s.level)
 let tries=0
 do{
  s.board=[];s.special=Array(64).fill(null)
  for(const i of cells){
   let n,g=0
   do{n=rand(K);g++}while(g<25&&((i%8>=2&&n===s.board[i-1]&&n===s.board[i-2])||(i>=16&&n===s.board[i-8]&&n===s.board[i-16])))
   s.board.push(n)
  }
  s.hint=hint();tries++
 }while(!s.hint&&tries<30)
}
function boxCount(){let n=0;for(const v of s.boxes)if(v>0)n++;return n}
function level(){
 const lv=s.level
 const K=activeKinds(lv)
 s.kinds=K
 // Dificultad progresiva: niveles 1-2 muy amigables, 10+ exigente, 21+ muy difícil
 s.moves=lv<=2?24:lv<=5?22:lv<=10?21:lv<=16?20:lv<=22?18:Math.max(14,19-Math.floor((lv-20)/4))
 s.targetType=lv%K
 s.need=lv<=2?6+lv*2:lv<=8?10+lv*2:lv<=18?16+lv:22+Math.floor(lv*0.9)
 s.selected=-1;s.boxes=Array(64).fill(0)
 const totalBoxes=Math.min(32,lv<=2?3+lv*2:lv<=10?6+lv*2:14+Math.floor(lv*0.7))
 const maxHp=lv>=18?3:lv>=6?2:1
 let placed=0,guard=0
 while(placed<totalBoxes&&guard<200){
  guard++
  const idx=16+rand(48)
  if(s.boxes[idx]>0)continue
  const hp=maxHp===1?1:maxHp===2?(rand(100)<Math.min(75,lv*6)?2:1):(rand(100)<35?3:rand(100)<70?2:1)
  s.boxes[idx]=hp;placed++
 }
 freshBoard();s.idle=s.t;s.chain=0;s.fall=[];s.hits=null;s.spawns=[];s.lastSwap=null;s.flyers=[]
 if(lv===3)pop(180,220,'¡Nuevo: Rombo rojo!','#ff9aa2')
 else if(lv===6)pop(180,220,'¡Nuevo: Rombo verde!','#90f0bc')
 else if(lv===12)pop(180,220,'¡Nuevo: Cuadrado naranja!','#ffd099')
 else if(lv===18)pop(180,220,'¡Nuevo: Esfera violeta!','#d3b8ff')
}
function settle(lastSwap){
 const res=analyzeMatches(lastSwap)
 if(res.hits.size){
  expandSpecials(res.hits)
  s.hits=res.hits;s.spawns=res.spawns;s.due=s.t+.22;s.chain++
  for(const sp of s.spawns)pop(cx(sp.idx),cy(sp.idx)-16,sp.label,'#fff58c')
  return
 }
 s.hits=null;s.spawns=[];s.idle=s.t
 if(!s.need&&!boxCount()){
  s.score+=s.moves*30+s.level*40
  s.level++;level();pop(180,250,'¡Nivel '+s.level+'!','#fff58c')
 }else if(!s.moves)end('Sin jugadas · Llegaste al Nivel '+s.level)
 else if(!(s.hint=hint())){freshBoard();pop(180,260,'¡Mezcla!','#fff58c')}
}
function collapse(){
 for(const i of s.hits){
  if(s.boxes[i]>0)s.boxes[i]--
  if(s.board[i]===s.targetType&&s.need>0)s.need--
  s.score+=15*s.chain
 }
 if(s.chain>1)pop(180,272,'Combo ×'+s.chain,'#fff58c')
 // Crear piezas especiales (bomba/rayo/arcoíris) en las celdas ancla
 const keep=new Set()
 for(const sp of (s.spawns||[])){
  if(s.hits.has(sp.idx)){
   s.hits.delete(sp.idx);keep.add(sp.idx)
   s.board[sp.idx]=sp.type;s.special[sp.idx]=sp.sp
  }
 }
 const K=s.kinds||4
 s.fall=[]
 for(let col=0;col<8;col++){
  let dst=56+col
  for(let src=dst;src>=0;src-=8)if(!s.hits.has(src)){
   s.board[dst]=s.board[src];s.special[dst]=s.special[src]
   s.fall[dst]=(dst-src)/8;dst-=8
  }
  const count=Math.floor(dst/8)+1
  for(;dst>=0;dst-=8){s.board[dst]=rand(K);s.special[dst]=null;s.fall[dst]=count}
 }
 s.hits=null;s.spawns=[];s.until=s.t+.26
}
function drawMatchHint(from,to){
 c.save()
 c.translate(cx(from),cy(from))
 c.rotate(Math.atan2(cy(to)-cy(from),cx(to)-cx(from)))
 c.translate(3*sin(s.t*6),0)
 c.beginPath()
 c.moveTo(-6,-4);c.lineTo(25,-4);c.lineTo(25,-11);c.lineTo(43,0);c.lineTo(25,11);c.lineTo(25,4);c.lineTo(-6,4);c.closePath()
 c.lineJoin='round';c.strokeStyle='#122a5a';c.lineWidth=4;c.stroke();c.fillStyle='#fff3a1';c.fill()
 c.restore()
}
const match={
 init:level,
 tap(x,y){
  if(s.hits||s.until)return
  const col=Math.floor((x-12)/42),row=Math.floor((y-120)/42)
  if(col<0||col>=8||row<0||row>=8)return
  const b=row*8+col,a=s.selected;s.idle=s.t
  if(a<0||Math.abs(cx(a)-cx(b))+Math.abs(cy(a)-cy(b))!==42){s.selected=a===b?-1:b;return}
  s.selected=-1
  // Intercambio con Esfera Arcoíris: limpia todas las fichas del otro tipo
  const ra=s.special[a]==='rainbow',rb=s.special[b]==='rainbow'
  if(ra||rb){
   const target=ra?s.board[b]:s.board[a]
   const hits=new Set([a,b])
   for(const i of cells)if(s.board[i]===target)hits.add(i)
   expandSpecials(hits)
   s.moves--;s.chain=1;s.hits=hits;s.spawns=[];s.due=s.t+.24
   pop(180,250,'¡ARCOÍRIS!','#fff58c')
   return
  }
  swap(a,b)
  if(!analyzeMatches([a,b]).hits.size){swap(a,b);pop(180,111,'Probá otra pareja','#fff58c');return}
  s.moves--;s.chain=0;settle([a,b])
 },
 draw(){
  if(s.hits&&s.t>=s.due)collapse()
  if(s.until&&s.t>=s.until){s.until=0;settle(null)}
  const visibleHint=!s.hits&&!s.until&&s.t-s.idle>4.5?s.hint:null
  backdrop('#59c6ff','#dff6ff')
  // Nubes suaves
  for(let i=0;i<5;i++){c.fillStyle='rgba(255,255,255,0.45)';c.beginPath();c.ellipse((i*97+s.t*6)%420-30,40+i*18,44,14,0,0,Math.PI*2);c.fill()}
  // Paneles superiores estilo pastel Lolo
  box(10,12,118,82,'#122a5a',16);box(13,15,112,76,'#fffef6',13)
  txt('OBJETIVOS',69,32,11.5,'#122a5a')
  drawGeo(s.targetType,33,60,26,null);txt(s.need,55,66,16,'#122a5a')
  // Ícono igual al casillero remarcado en naranja del tablero
  box(72,49,22,22,'#e0914c',5);box(75,52,16,16,'#f5b56e',3)
  c.strokeStyle='#122a5a';c.lineWidth=1.8;c.strokeRect(72,49,22,22)
  txt(boxCount(),107,66,16,'#122a5a')
  txt('casilleros',92,84,8.5,'#8c3f14')
  box(232,12,118,82,'#122a5a',16);box(235,15,112,76,'#fffef6',13)
  txt('JUGADAS',291,34,12,'#122a5a');txt(s.moves,291,74,34,s.moves<=5?'#e62e3d':'#122a5a')
  // Badge nivel en el centro
  box(138,24,84,56,'#122a5a',16);box(141,27,78,50,'#ffca28',13)
  txt('NIVEL',180,45,11,'#122a5a');txt(s.level,180,69,24,'#122a5a')
  // Tablero pastel celeste con borde azul marino
  box(5,113,350,350,'#122a5a',18);box(9,117,342,342,'#b8e8ff',14)
  for(const i of cells){
   const x=cx(i),y=cy(i),pick=s.selected===i||visibleHint?.[0]===i
   const destination=visibleHint?.[1]===i
   const bhp=s.boxes[i]
   const cellCol=pick?'#fff58c':destination?'#9ff0ff':(i+Math.floor(i/8))%2?'#f4fbff':'#dceeff'
   box(x-20,y-20,40,40,cellCol,7)
   if(bhp>0){
    const bc=bhp===1?'#e0914c':bhp===2?'#b55d24':'#6e2c14'
    box(x-19,y-19,38,38,bc,6)
    box(x-15,y-15,30,30,bhp===1?'#f5b56e':bhp===2?'#8c3f14':'#471a0a',4)
    if(bhp>1)txt(bhp,x,y+5,13,'#fff5c2')
   }
  }
  c.save();c.beginPath();c.rect(12,120,336,336);c.clip()
  for(const i of cells){
   const y=cy(i)-(s.until?42*s.fall[i]*((s.until-s.t)/.26)**2:0)
   const size=s.hits?.has(i)?Math.max(0,40*(s.due-s.t)/.22):38
   if(size>1)drawGeo(s.board[i],cx(i),y,size,s.special[i])
  }
  c.restore()
  if(visibleHint)drawMatchHint(...visibleHint)
  // Animación de hélices / bolitas voladoras hacia su objetivo
  if(s.flyers&&s.flyers.length){
   for(const f of s.flyers){
    const u=Math.min(1,(s.t-f.t0)/f.dur)
    const fx=f.x0+(f.x1-f.x0)*u
    const fy=f.y0+(f.y1-f.y0)*u-Math.sin(u*Math.PI)*34
    drawGeo(1,fx,fy,32,'prop')
   }
   s.flyers=s.flyers.filter(f=>s.t-f.t0<f.dur)
  }
  txt(visibleHint?'Deslizá la ficha siguiendo la flecha':'3 línea · 2×2 voladora · 4 rayo · T/L bomba · 5 arcoíris',180,484,11.2,'#122a5a')
  s.status='Nivel '+s.level
 }}
const games=[garra,null,space,null,fair,match],game=games[mode]
function point(e){
 const r=canvas.getBoundingClientRect()
 return [clamp((e.clientX-r.left)*360/r.width,0,359),clamp((e.clientY-r.top)*500/r.height,0,499)]
}
canvas.onpointerdown=e=>{
 if(phase!=='play'||pointer)return
 canvas.setPointerCapture(e.pointerId);pointer=point(e)
 if(game===space)[s.goal,s.goalY]=pointer
 game.tap?.(...pointer)
}
canvas.onpointermove=e=>{
 if(!pointer||phase!=='play')return
 const [x,y]=point(e)
 if(game===space){s.goal=x;s.goalY=y}
 if(game===match&&s.selected>=0){
 const dx=x-pointer[0],dy=y-pointer[1]
 if(Math.max(Math.abs(dx),Math.abs(dy))>20){
 const horizontal=Math.abs(dx)>Math.abs(dy)
 match.tap(cx(s.selected)+(horizontal?42*Math.sign(dx):0),cy(s.selected)+(horizontal?0:42*Math.sign(dy)));pointer=null
 }}
}
canvas.onlostpointercapture=()=>pointer=null
window.onkeydown=e=>{
 if(e.code==='Escape'){if(phase==='pause')start();else pause();return}
 if(phase!=='play')return
 if(game===space&&e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=true
 if(e.code==='Space'){e.preventDefault();if(!e.repeat&&game===garra)game.tap()}
}
window.onkeyup=e=>keys[e.code]=false
function frame(now){
 const dt=Math.max(0,Math.min(.04,(now-last)/1000));last=now
 if(phase==='play'){
 s.t+=dt;game.draw(dt)
 for(const e of effects){e.life-=dt;e.y-=dt*44;txt(e.message,e.x,e.y,21,e.color)}
 effects=effects.filter(e=>e.life>0);hud()
 }
 requestAnimationFrame(frame)
}
$('h1').textContent='LOLO '+titles[mode]
$('#start').disabled=true
Promise.all([atlas.decode(),covers.decode()]).then(()=>{
 backdrop('#59c6ff','#dff6ff');cover(mode,0,0,360)
 panel('LOLO '+titles[mode],tips[mode],'Jugar')
 $('#wallet').textContent='★ '+(saved.coins||0)+' LOLO'
 $('#points').textContent='Récord '+(saved[mode]||0)
 $('footer').textContent=player+' · Monedas en este dispositivo'
 $('#start').disabled=false;$('#start').onclick=start;requestAnimationFrame(frame)
}).catch(()=>panel('No se cargaron las imágenes','Volvé a abrir el juego desde el menú.','Sin conexión'))
