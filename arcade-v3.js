'use strict'
const $=id=>document.getElementById(id), c=$('board').getContext('2d'), names=['Lolo Flipper','Lolo Skate Park','Lolo Atrapa Regalos'], hints=['Lanzá con espacio. Usá ← y → para mover las paletas y golpear las estrellas. Tenés 3 bolas.','Cambiá de carril con ← y →. Saltá con espacio o por las rampas. Esquivá conos y juntá estrellas.','Mantené ← o → o arrastrá a Lolo. ¡Atrapá todos los regalos que puedas! No perdés vidas.']
c.scale(2,2)
let level=0,banner=0,count=0,mode,state='menu',score,t,life,ball,arms,x,lane,jump,items,next,flash,dist,pops,drag
const taps={},held=new Map(),best=names.map(n=>{try{return +localStorage.getItem(n)||0}catch{return 0}})
function menu(){
 state='menu';$('game').hidden=true;$('menu').hidden=false
 names.forEach((n,i)=>{
 let el=$('pick'+i)||document.createElement('button')
 el.id='pick'+i;el.innerHTML='<img alt="" src="assets/game'+i+'.webp">'+n+'<small>'+['Golpeá las estrellas','Saltá y esquivá conos','Juntá juguetes'][i]+' · Récord '+best[i]+'</small><span>Jugar</span>'
 el.onclick=()=>{mode=i;$('menu').hidden=true;$('game').hidden=false;$('titlebar').textContent=n;$('action').hidden=i===2;$('action').textContent=i?'Saltar':'Lanzar';init();dialog('ready')}
 $('menu').append(el)
 })
}
const rounds=[
 ['Barrio',0,0,'#ffdf62'],['Vidrieras',3,1,'#ff95b8'],['Parque',1,0,'#a1ff88'],['Atardecer',0,1,'#ff9543'],
 ['Feria',1,1,'#69ffff'],['Luces',2,2,'#91eaff'],['Festival',3,2,'#ff83ef'],['Gran final',2,1,'#fff368']
]
let theme,checkpoint,goal,limit,focus,previous,buffer,stuck,launches,spanJump
const toys=['gift','ball','toy','star']
const patterns=['ssrs','scrs','scsrs','srcsc','scsrcs','sccrs','scrscs','sccrscs']
function init(){level=checkpoint=0;startRound()}
function startRound(){
 score=checkpoint
 count=banner=t=jump=flash=dist=buffer=stuck=launches=0
 theme=rounds[level][2];focus=[0,1,2,3,4,0,1,2][level]
 goal=[[500,600,700,800,900,1000,1100,1200],[40,50,60,70,80,90,100,110],[40,50,60,70,80,90,100,110]][mode][level]
 limit=[55,32,30][mode]
 life=3;x=180;lane=previous=1;next=.35;items=[];pops=[];arms=[.36,.36];serve();clear()
 if(mode===0){
  stars[0][1]=[72,90,76,84,92,78,88,73][level]
  stars[1][1]=[163,153,176,165,177,151,174,160][level]
  stars[2][1]=[163,176,153,177,160,174,152,169][level]
 }
}
function objective(){
 return 'Nivel '+(level+1)+'/8 · '+rounds[level][0]+' · Sumá '+goal+' puntos en '+limit+' s. '+[
 'La estrella con halo vale doble.',
 'Las rampas te impulsan y suman 25.',
 'Buscá '+['los paquetes','las pelotas','los ositos','las estrellas'][level%4]+' con halo. Valen doble.'
 ][mode]
}
function serve(){ball={x:328,y:419,u:0,v:0,wait:true}}
function clear(){taps.left=taps.right=0;held.clear();drag=null;for(let k of ['left','right','action'])$(k).classList.remove('on')}
function dialog(s){
 clear();state=s;$('panel').hidden=s==='play'
 if(s==='play')return
 $('reset').hidden=!['pause','retry'].includes(s)
 $('head').textContent=({next:'¡Nivel '+(level+1)+' superado!',retry:'¡Probá otra vez!',end:'¡Completaste los 8 niveles!',pause:'Pausa'})[s]||names[mode]
 let result=score+' puntos · Récord '+best[mode]
 $('msg').textContent=s==='ready'?hints[mode]+' '+objective():s==='next'?result+' · Sigue '+rounds[level+1][0]+' · Meta '+(goal+(mode?10:100))+' puntos.'+(mode===2?' Doble por '+['paquetes','pelotas','ositos','estrellas'][(level+1)%4]+'.':''):s==='end'?result:result+' · '+objective()
 $('go').textContent=({next:'Ir al nivel '+(level+2),retry:'Reintentar nivel',end:'Otra partida',pause:'Seguir'})[s]||'¡Jugar!'
 $('go').focus()
}
$('home').onclick=$('back').onclick=menu
$('go').onclick=()=>{
 if(state==='end')init()
 else if(state==='next'){checkpoint=score;level++;startRound()}
 else if(state==='retry')startRound()
 dialog('play')
}
$('reset').onclick=()=>{init();dialog('play')}
$('pause').onclick=()=>{if(state==='play')dialog('pause');else if(state==='pause')dialog('play');$('pause').blur()}
window.onblur=()=>{if(state==='play')dialog('pause')}
function press(id,k){
 if(state!=='play'||held.has(id))return
 taps[k]=t+.115;held.set(id,k);$(k).classList.add('on')
 if(k==='action'){
 if(mode===0&&ball.wait)Object.assign(ball,{wait:false,v:-1040})
 if(mode===1)buffer=.16
 }else if(mode===1)lane=Math.max(0,Math.min(2,lane+(k==='left'?-1:1)))
}
const down=k=>t<taps[k]||[...held.values()].includes(k)
function release(id){let k=held.get(id);held.delete(id);if(k&&!down(k))$(k).classList.remove('on')}
for(let k of ['left','right','action']){
 $(k).onpointerdown=e=>{e.preventDefault();$(k).setPointerCapture(e.pointerId);press(e.pointerId,k)}
 $(k).onlostpointercapture=e=>release(e.pointerId)
}
$('board').onpointerdown=e=>{if(mode===2&&state==='play'){$('board').setPointerCapture(e.pointerId);drag=e.offsetX*360/$('board').clientWidth}}
$('board').onpointermove=e=>{if(drag!=null)drag=e.offsetX*360/$('board').clientWidth}
$('board').onlostpointercapture=()=>drag=null
window.onkeydown=e=>{
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)$('pause').click();return}
 let k={ArrowLeft:'left',ArrowRight:'right',Space:'action',ArrowUp:'action'}[e.code]
 if(k&&state==='play'){e.preventDefault();if(!e.repeat)press(e.code,k)}
}
window.onkeyup=e=>release(e.code)
function add(n,X,Y){
 score+=n
 banner=.25
 pops.push({X,Y,n,a:.65})
 if(score>best[mode]){best[mode]=score;try{localStorage.setItem(names[mode],score)}catch{}}
}
menu()
const walls=[[17,170,17,350],[17,350,76,404],[311,170,311,350],[311,350,252,404],[343,170,343,455],[343,455,311,455]]
for(let i=0;i<24;i++){
 let a=i*Math.PI/24,b=a+Math.PI/24
 walls.push([180-163*Math.cos(a),170-153*Math.sin(a),180-163*Math.cos(b),170-153*Math.sin(b)])
}
const ramps=[[60,230,65,156],[65,156,88,128],[268,230,263,156],[263,156,240,128],[64,315,84,360],[264,315,244,360]]
const stars=[[164,72,23],[114,163,21],[214,163,21],[66,269,16],[262,269,16]]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function arm(i){
 let s=i?-1:1,a=arms[i],X=i?252:76
 return [X,404,X+s*66*Math.cos(a),404+66*Math.sin(a)]
}
// Resolve penetration and reflect relative to the moving contact point.
function hit([X,Y,B,D],r,w=0,kick=0){
 let b=ball,dx=B-X,dy=D-Y,q=clamp(((b.x-X)*dx+(b.y-Y)*dy)/(dx*dx+dy*dy||1),0,1)
 let nx=b.x-X-q*dx,ny=b.y-Y-q*dy,d=Math.hypot(nx,ny)
 if(d>=r+10||!d)return
 nx/=d;ny/=d;b.x+=nx*(r+10-d);b.y+=ny*(r+10-d)
 let vn=(b.u+w*q*dy)*nx+(b.v-w*q*dx)*ny
 if(vn>=0)return
 let impulse=kick?Math.max(495+level*16,-vn*1.03)-vn:-1.82*vn
 b.u+=nx*impulse;b.v+=ny*impulse
 if(w&&b.v< -100&&t>=(b.flip||0)){b.flip=t+.3;add(100,b.x,b.y)}
 if(kick&&t>=(b.cool||0)){
 b.lastHit=t;b.cool=t+.11
 add(kick-1===focus?200:100,X,Y)
 if(kick-1===focus)focus=(focus+level%4+1)%5
 }
}
function pin(dt){
 let b=ball
 if(!b.wait){
 b.v+=(765+level*19)*dt;b.u*=1-.07*dt;b.x+=dt*b.u;b.y+=dt*b.v
 for(let l of walls)hit(l,4)
 for(let l of ramps)hit(l,7)
 stars.forEach(([X,Y,r],i)=>hit([X,Y,X,Y],r,0,i+1))
 if(b.y<150&&!b.entered){b.entered=true;b.u=-475-((launches++*47+level*29+t*37)%180);b.lastHit=t}
 if(b.entered&&b.y>125&&b.x>300)hit([311,170,344,143],4)
 }
 for(let i=0;i<2;i++){
 let delta=clamp((down(i?'right':'left')?-.56:.36)-arms[i],-13*dt,8*dt)
 arms[i]+=delta
 hit(arm(i),10,(i?-1:1)*delta/dt)
 }
 let f=Math.max(1,Math.hypot(b.u,b.v)/1150);b.u/=f;b.v/=f
 if(!b.wait){
 stuck=Math.hypot(b.u,b.v)<70?stuck+dt:0
 if(stuck>.65||t-b.lastHit>5){b.lastHit=t;b.v=-540;b.u=b.x<164?170:-170;stuck=0}
 if(b.y>500){life--;serve();stuck=0}
 }
}
function run(dt){
 jump=Math.max(0,jump-dt);flash=Math.max(0,flash-dt)
 const skate=mode===1,speed=skate?158+14*level:106+10*level
 dist+=speed*dt
 x=clamp(x+(skate?clamp(180+100*(lane-1)-x,-550*dt,550*dt):drag!=null?clamp(drag-x,-600*dt,600*dt):dt*330*(down('right')-down('left'))),40,320)
 if(buffer>0&&!jump){jump=spanJump=.68;buffer=0}
 buffer=Math.max(0,buffer-dt)
 if(t>=next){
 if(skate){
 let pattern=patterns[level],key=pattern[count%pattern.length]
 let track=count===0?1:clamp(previous+Math.floor(Math.random()*3)-1,0,2)
 let kind=({s:'star',r:'ramp',c:'cone'})[key]
 items.push({row:count,kind,x:80+100*track,y:72})
 if(kind==='cone'){
 previous=track===1?(count%2?0:2):1
 items.push({row:count,kind:'star',x:80+100*previous,y:72})
 if(level>=5&&count%3===1)items.push({row:count,kind:'cone',x:80+100*(3-track-previous),y:72})
 }else previous=track
 }else{
 let k=count%3===0?level%4:Math.floor(Math.random()*Math.min(4,level+2))
 let a=count?clamp(previous+(Math.random()-.5)*(250+16*level),57,303):180
 previous=a
 items.push({kind:toys[k],x:a,origin:a,y:-20,bonus:k===level%4,phase:count})
 }
 count++;next=t+(skate?1.23-.058*level:1.31-.066*level)
 }
 for(let o of items){
 o.y+=speed*dt
 if(!skate&&level>=2)o.x=clamp(o.origin+(level-1)*5*Math.sin(o.y*.016+o.phase),43,317)
 if(o.y>=(skate?368:339)&&o.y<=(skate?415:413)&&Math.abs(o.x-x)<(skate?39:55)){
 if(o.kind==='cone'){if(!jump&&!flash){life--;flash=1}}else{
 if(o.kind==='ramp')jump=spanJump=.85
 add(o.kind==='ramp'?25:o.bonus?20:10,o.x,o.y-60)
 }
 if(skate)for(let other of items)if(other.row===o.row)other.y=600
 o.y=600
 }
 }
 items=items.filter(o=>o.y<510)
}
const cyan='#54faff',navy='#03165e',gold='#ffea00',white='white'
function path(points,fill,stroke,width=2){
 c.beginPath();points.forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.fillStyle=fill;c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line([a,b,d,e],w,color){
 c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineCap='round';c.lineWidth=w;c.stroke()
}
function disk(a,b,r,color){c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,7);c.fill()}
function orb(a,b,r,light,dark){
 let g=c.createRadialGradient(a-r*.35,b-r*.48,1,a,b,r)
 g.addColorStop(0,white);g.addColorStop(.33,light);g.addColorStop(.8,dark);g.addColorStop(1,light);disk(a,b,r,g)
}
function star(a,b,r){
 path(Array.from({length:10},(_,i)=>[a+Math.sin(i*.6283)*r*(i%2?.49:1),b-Math.cos(i*.6283)*r*(i%2?.49:1)]),gold,white,2)
}
function rect(a,b,w,h,color){c.fillStyle=color;c.fillRect(a,b,w,h)}
const loadImage=name=>{let im=new Image;im.src='assets/'+name;return im}
const poses=loadImage('poses.png'),sky=[0,1,2,3].map(i=>loadImage('sky'+i+'.webp'))
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function box(x,y,w,h,r,f,s){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()
 if(s){c.strokeStyle=s;c.lineWidth=1.7;c.stroke()}
}
function oval(x,y,w,h,f){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill()}
function place(a,b,z,fn){
 c.save();c.translate(a,b);c.scale(z,z);fn();c.restore()
}
function coin(a,b,r){
 disk(a,b+2,r+1,'#ac500e');disk(a,b,r+1,'#fffaaa')
 disk(a,b,r,grad(b-r,2*r,'#fff988','#ffb90b','#ec7209','#ffdb35'))
 disk(a,b,r*.78,'#df790d');disk(a,b+1,r*.72,'#ffae0a')
 star(a,b,r*.62);oval(a-r*.4,b-r*.72,r*.23,1.4,white)
}
function object(kind){
 if(kind==='star'){coin(0,-5,20);return}
 if(kind==='cone'){
 box(-24,9,48,12,5,'#ac371b',navy);box(-24,7,48,10,5,'#ff8426')
 oval(0,10,18,5,'#d74014')
 let g=c.createLinearGradient(-15,0,15,0)
 ;['#e5380a','#ff9825','#ff5216','#c22911'].forEach((v,i)=>g.addColorStop(i/3,v))
 path([[-16,10],[-4,-30],[4,-30],[16,10],[9,13],[-9,13]],g)
 for(let y of [-20,-5]){
 let a=4+(30+y)*.3
 path([[-a,y],[0,y+2],[a,y],[a+2,y+7],[0,y+9],[-a-2,y+7]],grad(y,9,white,'#d3e5fa'))
 }
 oval(0,-30,4,2,'#ffbe43');oval(0,-30,2,1,'#a83212')
 }else if(kind==='ramp'){
 path([[-36,22],[-27,-25],[27,-25],[36,22]],grad(-25,47,'#753eff','#1943ae','#11c8f5'),navy,4)
 for(let s of [-1,1])line([s*34,19,s*26,-23],4,white)
 for(let j of [-9,5,19])path([[-18,j],[0,j-10],[18,j],[18,j+4],[0,j-4],[-18,j+4]],'#ffe227')
 }else if(kind==='gift'){
 let f=grad(-16,36,'#ff8aad','#fa185d','#a80d53')
 box(-19,-10,38,32,4,f,'#9c1446');box(-21,-15,42,11,3,f,'#a90c44')
 box(-5,-15,10,37,1,grad(-15,37,'#fff977','#ff9813','#ffe735'))
 for(let s of [-1,1]){
 c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(s*18,-42,s*25,-13,0,-15);c.strokeStyle='#ffca24';c.lineWidth=5;c.stroke()
 }
 orb(0,-15,6,gold,'#ee8a00')
 }else if(kind==='ball'){
 orb(0,0,22,'#38d5ff','#2516b1')
 c.beginPath();c.arc(0,0,16,-1.8,1.4);c.strokeStyle='#ff415e';c.lineWidth=8;c.stroke();star(-4,-1,10)
 }else{
 const fur=(a,b,r)=>orb(a,b,r,'#ffbf6a','#a64b27')
 fur(0,10,14)
 for(let s of [-1,1]){fur(s*13,-18,8);fur(s*11,19,8);fur(s*15,6,6)}
 fur(0,-7,18);oval(0,-1,9,6,'#ffe7b5')
 for(let s of [-1,1]){disk(s*7,-9,2.6,'#361633');disk(s*7-.7,-10,1,white)}
 oval(0,-4,3.6,2.4,'#441934');line([-7,10,7,10],5,'#fa2354')
 }
}
function road(){
 c.drawImage(sky[rounds[level][1]],140+25*Math.sin(t*.36),0,1000,450,0,0,360,145)
 rect(0,145,360,335,grad(145,335,...[['#b3df74','#43897a'],['#e3f77d','#2e9681'],['#7052cd','#180f44']][theme]))
 const half=y=>42+.49*(y-145)
 function strip(a,b,y1,y2,f){
 path([[180+a*half(y1),y1],[180+b*half(y1),y1],[180+b*half(y2),y2],[180+a*half(y2),y2]],f)
 }
 strip(-1.23,1.23,145,480,'#b6c5df')
 strip(-1.08,1.08,145,480,'#293f77')
 strip(-1,1,145,480,grad(145,335,...[['#98b1ce','#617baa','#2c3b70'],['#987bd9','#674eae','#3e316e'],['#4d499d','#2a245f','#161132']][theme]))
 strip(-.33,.33,145,480,'#cde9ff15')
 for(let s of [-1,1]){
 strip(s*.97,s,145,480,theme===2?'#54fbff':white)
 for(let i=0;i<8;i++){
 let u=((dist/360+i/8)%1),y=145+345*u**1.55
 strip(.32*s,.34*s,y,y+5+29*u,'#f3faffdd')
 strip(s,s*1.07,y,y+5+22*u,i%2?'#ff596f':'#ffdf67')
 if(i%2&&y<315)place(180+s*half(y)*1.38,y,.25+u*.94,()=>{
 oval(0,0,22,5,'#19205c55')
 if(theme===2||i===3){
 line([0,0,0,-82],6,'#20245b');disk(0,-83,24,'#fff8a82e');orb(0,-83,10,white,'#ffce58')
 }else{
 line([0,0,0,-52],8,'#864b43')
 for(let [a,b,r] of [[0,-54,24],[-15,-43,16],[14,-44,17],[0,-67,17]])disk(a,b,r,grad(b-r,r*2,'#ccf470','#67ba47','#147d74'))
 }
 })
 }
 }
}
function storeScene(){
 let edge=['#9e5572','#8359bb','#2b2888'][theme]
 rect(0,0,360,480,grad(0,480,edge,'#ffdda9'))
 box(32,39,296,317,15,'#fff1cc')
 c.drawImage(sky[rounds[level][1]],240,0,800,450,39,52,282,286)
 rect(39,52,282,286,'#f0fcff50')
 for(let i=0;i<3;i++){
 let a=61+i*105
 path([[a,53],[a+45,53],[a-12,330],[a-35,330]],'#ffffff26')
 }
 for(let a of [124,236])rect(a,50,6,284,'#fff5dc')
 rect(0,333,360,80,grad(333,80,'#ffd699',edge))
 rect(0,392,360,88,grad(392,88,'#f7d1ac','#e39eb1'))
 for(let i=-6;i<=6;i++)line([180+35*i,392,180+70*i,480],2,'#fff6')
 for(let j of [396,426,475])line([0,j,360,j],2,'#fff8')
 for(let a of [0,310]){
 box(a,73,50,316,6,edge,'#ffdb94')
 for(let j=0;j<4;j++){
 let y=145+j*72
 box(a+4,y-62,42,57,5,grad(y-62,57,'#321643','#a15c83'))
 place(a+25,y-25,.75,()=>object(['toy','gift','ball'][(j+level+(a?1:0))%3]))
 box(a-2,y-5,54,10,3,grad(y-5,10,'#fffbc2','#e48d47'))
 }
 }
 for(let i=0;i<10;i++){
 let f=i%2?grad(0,64,'#fffef7','#ffdfad'):grad(0,64,['#ff83a8','#9f8cff','#6ef7ff'][theme],['#da346a','#7351c9','#2684dc'][theme])
 box(i*36,-20,36,87,17,'#38144444');box(i*36,-24,36,86,17,f)
 }
}
function scene(){
 const skate=mode===1
 if(skate)road();else storeScene()
 for(let o of items){
 const y=skate?145+(o.y-72)*.777:o.y,z=skate?.32+.68*(y-145)/245:1
 place(skate?180+(o.x-180)*z:o.x,y,z,()=>{
 if(skate)oval(0,19,27,6,'#10164659')
 c.shadowColor='#20154f66';c.shadowBlur=6;c.shadowOffsetY=4
 if(!skate)c.rotate(.14*Math.sin(t*3+o.x))
 if(o.bonus){disk(0,0,31+2*Math.sin(t*6),'#ffed7777');c.shadowColor=gold;c.shadowBlur=16}
 object(o.kind)
 })
 }
 let h=skate?100:114,up=105*Math.sin(Math.PI*jump/spanJump),pose=jump?6+Math.min(3,Math.floor(up/27)):[0,1,2,3,4,5,4,3,2,1][Math.floor(t*9)%10]
 oval(x,421,38-up*.15,7,'#100e4259')
 if(!flash||Math.floor(flash*10)%2)c.drawImage(poses,224*pose,0,224,256,x-h*.4375,429-h-up,h*.875,h)
}
function table(){
 rect(0,0,360,480,grad(0,480,'#10082e',['#164699','#6c28a9','#05205e'][theme],'#0f0d47'))
 c.save();c.globalAlpha=.3;c.drawImage(sky[rounds[level][1]],0,0,1280,450,10,100,340,250);c.restore()
 for(let i=0;i<30;i++){
 let a=i*Math.PI/15
 path([[164,250],[164+460*Math.cos(a),250+460*Math.sin(a)],[164+460*Math.cos(a+.085),250+460*Math.sin(a+.085)]],'#90cbff0a')
 }
 for(let i=0;i<3;i++){
 c.beginPath();c.arc(164,277,86+i*6,0,7);c.strokeStyle='#6aeaff60';c.lineWidth=2;c.stroke()
 }
 for(let [w,f] of [[17,'#0a0734'],[13,'#5456df'],[9,'#1540a8'],[5,cyan],[1,white]])for(let l of walls)line(l,w,f)
 for(let i=0;i<12;i++){
 let a=(i+.5)*Math.PI/12
 disk(180-150*Math.cos(a),170-141*Math.sin(a),3,i%2?gold:cyan)
 }
 c.save();c.shadowColor=white;c.shadowBlur=9
 for(let i=0;i<2;i++)c.drawImage($('logo'),230,36,794,1160,107,193,114,167)
 c.restore()
 for(let l of ramps){
 for(let [w,f] of [[24,'#071248'],[21,'#b8feff'],[17,'#1260ed'],[12,'#16c7ff'],[6,'#0489f4']])line(l,w,f)
 let [a,b,d,e]=l
 for(let q of [.33,.67]){
 let X=a+(d-a)*q,Y=b+(e-b)*q
 line([X-4,Y+2,X,Y-2],3,gold);line([X+4,Y+2,X,Y-2],3,gold)
 }
 }
 for(let [a,b,r] of stars){
 if(stars[focus][0]===a&&stars[focus][1]===b)disk(a,b,r+7+2*Math.sin(t*6),gold)
 disk(a,b+6,r+4,'#060634');disk(a,b+3,r+3,'#733acf')
 disk(a,b,r+2,white);orb(a,b,r,'#55faff','#1416aa');disk(a,b,r*.76,'#2723c6');star(a,b,r*.74)
 }
 for(let i=0;i<2;i++){
 let l=arm(i);line(l,26,'#080832');line(l,22,'#ff8e03');line(l,17,gold)
 let [a,b,d,e]=l;line([a,b-5,d,e-5],4,'#fff9a0');disk(a,b,8,navy);orb(a,b,6,cyan,'#2d15c1')
 }
 for(let i=0;i<4;i++)line([320,437+i*5,335,437+i*5],3,white)
 for(let i=0;i<7;i++)disk(327,212+i*26,2,cyan)
 oval(ball.x+1,ball.y+5,12,10,'#0006')
 disk(ball.x,ball.y,11,'#0e1656')
 disk(ball.x,ball.y,10,grad(ball.y-10,20,'#90a6df',white,'#afd5ff','#153663','#46618c',white))
 oval(ball.x-3,ball.y-5,4,2,white)
}
let last=0,acc=0
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(state!=='menu'){
 if(state==='play'){
 acc+=dt
 while(acc>=1/240){
 acc-=1/240;t+=1/240
 if(mode)run(1/240);else pin(1/240)
 if(score-checkpoint>=goal){dialog(level===7?'end':'next');break}
 if(!life||t>=limit){dialog('retry');break}
 }
 banner-=dt;pops=pops.filter(p=>(p.a-=dt)>0)
 }
 let g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,[mode?cyan:navy,"#ff916e","#351477"][theme]);g.addColorStop(.6,['#0888ef','#cb3682','#603ede'][theme]);g.addColorStop(1,navy);rect(0,0,360,480,g)
 if(mode)scene();else table()
 c.font='900 23px sans-serif';c.textAlign='center'
 for(let p of pops){c.fillStyle=white;c.fillText('+'+p.n,p.X,p.Y-65*(.65-p.a))}
 const earned=score-checkpoint
 const color=rounds[level][3]
 box(6,4,348,23,11,'#111544e8')
 c.font='bold 13px Arial';c.fillStyle=white
 c.fillText(rounds[level][0]+'   ·   '+earned+' / '+goal,111,20)
 box(207,12,130,7,4,'#635f91')
 if(earned)box(207,12,130*Math.min(1,earned/goal),7,4,banner>0?white:color)
 if(!mode&&ball.wait&&launches&&state==='play'){
 box(71,447,186,25,12,navy);c.fillStyle=gold;c.fillText('Lanzá otra bola',164,464)
 }
 $('level').textContent='Nivel '+(level+1)+'/8'
 $('points').textContent=score
 $('statusbar').innerHTML=(mode===2?'':'<i>'+'♥'.repeat(life)+'</i>　')+Math.max(0,Math.ceil(limit-t))+' s'
 }
 requestAnimationFrame(frame)
}
Promise.all([$('logo'),poses,...sky].map(im=>im.decode())).then(()=>requestAnimationFrame(frame))
