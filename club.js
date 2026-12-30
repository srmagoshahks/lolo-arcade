'use strict'
const $=q=>document.querySelector(q), canvas=$('canvas'), c=canvas.getContext('2d')
c.scale(2,2)
const titles=['Garra',null,'Galáctico',null,'Kermés','Match']
const tips=['Tocá cuando la garra pase por el peluche pedido. Tenés 8 intentos.',null,'Mové la nave en ambas direcciones con el dedo, el mouse o las flechas. Dispara sola.',null,'Tocá los blancos en movimiento. El centro vale triple. Tenés 20 tiros.','Deslizá o tocá dos juguetes vecinos para juntar 3 iguales. Rompé las cajas combinando encima.']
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

const icons=[0,1,2,12,15],cells=Array.from({length:64},(_,i)=>i)
const cx=i=>33+i%8*42, cy=i=>141+Math.floor(i/8)*42
function swap(a,b){[s.board[a],s.board[b]]=[s.board[b],s.board[a]]}
function runs(){
 const hits=new Set()
 for(const i of cells)for(const d of [1,8]){
 if((d===1&&i%8>5)||i+2*d>=64)continue
 if(s.board[i]===s.board[i+d]&&s.board[i]===s.board[i+d*2]){
 hits.add(i);hits.add(i+d);hits.add(i+2*d)
 }}
 return hits
}
function hint(){
 for(const a of cells)for(const b of [a+1,a+8]){
 if(b>63||b===a+1&&a%8===7)continue
 swap(a,b)
 const matches=runs()
 swap(a,b)
 if(matches.has(b))return [a,b]
 if(matches.has(a))return [b,a]
 }}
function freshBoard(){
 do{
 s.board=[]
 for(const i of cells){
 let n
 do{n=rand(5)}while((i%8>=2&&n===s.board[i-1]&&n===s.board[i-2])||(i>=16&&n===s.board[i-8]&&n===s.board[i-16]))
 s.board.push(n)
 }
 s.hint=hint()
 }while(!s.hint)
}
function level(){
 s.moves=20;s.need=6+2*s.level;s.selected=-1;s.boxes=new Set()
 while(s.boxes.size<3+s.level*2)s.boxes.add(16+rand(48))
 freshBoard();s.idle=s.t;s.chain=0;s.fall=[]
}
function settle(){
 const hits=runs()
 if(hits.size){
 s.hits=hits;s.due=s.t+.24;s.chain++;return
 }
 s.hits=null;s.idle=s.t
 if(!s.need&&!s.boxes.size){
 s.score+=s.moves*25
 if(s.level===5)return end('¡Completaste los 5 niveles!')
 s.level++;level();pop(180,255,'¡Nivel '+s.level+'!')
 }else if(!s.moves)end('Sin movimientos')
 else if(!(s.hint=hint())){freshBoard();pop(180,260,'¡Mezcla!')}
}
function collapse(){
 for(const i of s.hits){
 s.boxes.delete(i)
 if(s.board[i]===0&&s.need)s.need--
 s.score+=10*s.chain
 }
 if(s.chain>1)pop(180,272,'Combo ×'+s.chain)
 s.fall=[]
 for(let col=0;col<8;col++){
 let dst=56+col
 for(let src=dst;src>=0;src-=8)if(!s.hits.has(src)){
 s.board[dst]=s.board[src];s.fall[dst]=(dst-src)/8;dst-=8
 }
 const count=Math.floor(dst/8)+1
 for(;dst>=0;dst-=8){s.board[dst]=rand(5);s.fall[dst]=count}
 }
 s.hits=null;s.until=s.t+.3
}
function drawMatchHint(from,to){
 c.save()
 c.translate(cx(from),cy(from))
 c.rotate(Math.atan2(cy(to)-cy(from),cx(to)-cx(from)))
 c.translate(3*sin(s.t*6),0)
 c.beginPath()
 c.moveTo(-6,-4)
 c.lineTo(25,-4)
 c.lineTo(25,-11)
 c.lineTo(43,0)
 c.lineTo(25,11)
 c.lineTo(25,4)
 c.lineTo(-6,4)
 c.closePath()
 c.lineJoin='round'
 c.strokeStyle='#301950'
 c.lineWidth=4
 c.stroke()
 c.fillStyle='#fff3a1'
 c.fill()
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
 s.selected=-1;swap(a,b)
 if(!runs().size){swap(a,b);pop(180,111,'Probá otra pareja');return}
 s.moves--;s.chain=0;settle()
 },
 draw(){
 if(s.hits&&s.t>=s.due)collapse()
 if(s.until&&s.t>=s.until){s.until=0;settle()}
 const visibleHint=!s.hits&&!s.until&&s.t-s.idle>5?s.hint:null
 backdrop('#59c6ff','#dff6ff')
 for(let i=0;i<30;i++)box(i*83%360,i*79%500,3,3,'#fff6')
 box(10,14,111,78,'#152576');box(239,14,111,78,'#152576')
 txt('OBJETIVOS',65,37,13);piece(0,30,63,32);txt(s.need,55,70,16)
 box(73,54,19,19,'#ff9946',4);txt(s.boxes.size,106,70,15)
 txt('JUGADAS',294,37,13);txt(s.moves,294,76,35,'#9afaff')
 piece(13,180,55+3*sin(s.t*3),100)
 box(5,113,350,350,'#efbdff',17);box(8,116,344,344,'#271773',15)
 for(const i of cells){
 const x=cx(i),y=cy(i),pick=s.selected===i||visibleHint?.[0]===i
 const destination=visibleHint?.[1]===i
 box(x-20,y-20,40,40,pick?'#ffffac':destination?'#9afaff':s.boxes.has(i)?'#ffa34b':(i+Math.floor(i/8))%2?'#7662c4':'#6550b1',7)
 if(s.boxes.has(i))box(x-16,y-16,32,32,'#ad4b24',5)
 }
 c.save();c.beginPath();c.rect(12,120,336,336);c.clip()
 for(const i of cells){
 const y=cy(i)-(s.until?42*s.fall[i]*((s.until-s.t)/.3)**2:0)
 const size=s.hits?.has(i)?Math.max(0,40*(s.due-s.t)/.24):37
 piece(icons[s.board[i]],cx(i),y,size)
 }
 c.restore()
 if(visibleHint)drawMatchHint(...visibleHint)
 txt(visibleHint?'Deslizá la ficha siguiendo la flecha':'Juntá conejos y rompé las cajas naranjas',180,486,14)
 s.status='Nivel '+s.level+'/5'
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
