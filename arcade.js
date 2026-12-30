'use strict'
const $=id=>document.getElementById(id), c=$('board').getContext('2d')
const names=['Lolo Flipper','Lolo Skate Park','Lolo Atrapa Regalos','Lolo Rompeladrillos','Lolo Burbujas','Lolo Memoria','Lolo Constructor','Lolo Repartidor','Lolo Clasificador','Lolo Luces']
const cats=['arcade','arcade','didactico','arcade','arcade','didactico','didactico','didactico','didactico','didactico']
let curCat=location.hash==='#arcade'?'arcade':'all'
const hints=[
 'Lanzá con espacio o el botón. Mové paletas con ← y →. Bajá las 3 tarjetas para +500 y sumá puntos para ganar bolas extra.',
 'Cambiá de carril con ← y →. Saltá con espacio o por las rampas. Llegá a la meta del recorrido con tus 3 vidas.',
 'Mantené ← o → o arrastrá a Lolo. ¡Juntá puntos atrapando regalos y juguetes! Tenés 3 vidas.',
 'Arrastrá o usá ← y → para mover a Lolo. Lanzá con espacio o el botón. ¡Rompé todos los bloques con la patineta sobre la cabeza!',
 'Apuntá arrastrando o con ← y →. Lanzá con espacio o el botón. ¡Limpiá todas las burbujas juntando 3 iguales!',
 'Tocá dos tarjetas para encontrar pares (+50 pts). Empieza con 6 y suma más en cada nivel. Solo perdés 1 corazón si errás 3 veces seguidas.',
 'Tocá la pantalla, Espacio o Soltar para apilar la caja justo arriba de la anterior. ¡Construí la torre más alta con tus 3 vidas!',
 'Movete con las flechas o deslizando el dedo. Recogé cada paquete y llevalo a la casa del mismo color. ¡Sin apuro y con 3 vidas!',
 'Tocá la caja correcta (o usá ← / → con 2 cajas) para clasificar cada juguete. ¡Arranca con 2 cajas y llega hasta 6!',
 'Mirá y escuchá el orden de las luces, luego repetilo tocando los 4 botones de colores. ¡Arranca con 2 luces y suma más!'
]
c.scale(2,2)
let level=0,banner=0,count=0,mode,state='menu',score,t,life,ball,arms,x,lane,jump,items,next,flash,dist,pops,drag
const taps={},held=new Map(),best=names.map(n=>{try{return +localStorage.getItem(n)||0}catch{return 0}})
let topTab=0
// Limpieza única de cachés locales viejos previos a Supabase
try{
 if(localStorage.getItem('lolo_reset_v17')!=='1'){
  names.forEach(n=>{localStorage.removeItem('lolo_top10_'+n);localStorage.removeItem(n)})
  localStorage.removeItem('lolo_player_name')
  localStorage.setItem('lolo_reset_v17','1')
 }
}catch{}
// Configuración opcional de base de datos gratis en la nube (Supabase REST).
// Al completar url y anonKey, el Top 10 se comparte entre todos los dispositivos y no se borra al subir a GitHub.
const CLOUD_DB=window.LOLO_DB_CONFIG||null
function getPlayer(){
 try{return (localStorage.getItem('lolo_player_name')||'').trim()}catch{return ''}
}
function setPlayer(name){
 try{localStorage.setItem('lolo_player_name',name)}catch{}
}
function getTop(i){
 try{const r=JSON.parse(localStorage.getItem('lolo_top10_'+names[i])||'[]');return Array.isArray(r)?r:[]}catch{return []}
}
function saveTop(i,list){
 try{localStorage.setItem('lolo_top10_'+names[i],JSON.stringify(list))}catch{}
}
function cloudHeaders(extra){
 const h={apikey:CLOUD_DB.anonKey,...extra}
 if(CLOUD_DB.anonKey.startsWith('eyJ'))h.Authorization='Bearer '+CLOUD_DB.anonKey
 return h
}
async function syncCloudTop(i){
 if(!CLOUD_DB||!CLOUD_DB.url||!CLOUD_DB.anonKey)return
 try{
  const res=await fetch(CLOUD_DB.url+'/rest/v1/lolo_scores?game=eq.'+encodeURIComponent(names[i])+'&order=score.desc&limit=10',{
   headers:cloudHeaders()
  })
  if(!res.ok)return
  const rows=await res.json()
  if(Array.isArray(rows)){saveTop(i,rows.map(r=>({name:r.player_name,score:+r.score||0})));if(state==='menu'&&topTab===i)renderTop()}
 }catch{}
}
async function pushCloudScore(i,player,sc){
 if(!CLOUD_DB||!CLOUD_DB.url||!CLOUD_DB.anonKey)return
 try{
  await fetch(CLOUD_DB.url+'/rest/v1/lolo_scores?on_conflict=game,player_name',{
   method:'POST',
   headers:cloudHeaders({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'}),
   body:JSON.stringify({game:names[i],player_name:player,score:sc})
  })
 }catch{}
}
function submitScore(i,sc){
 const p=getPlayer()
 if(!p||sc<=0)return ''
 const list=getTop(i)
 const key=p.toLowerCase()
 const idx=list.findIndex(e=>(e.name||'').trim().toLowerCase()===key)
 if(idx>=0){
  if(sc<=list[idx].score)return ''
  list[idx].score=sc
 }else{
  list.push({name:p,score:sc})
 }
 list.sort((a,b)=>b.score-a.score)
 saveTop(i,list.slice(0,10))
 if(sc>best[i]){best[i]=sc;try{localStorage.setItem(names[i],sc)}catch{}}
 pushCloudScore(i,p,sc)
 return ' · ¡Récord de '+p+' actualizado en el Top 10!'
}
function renderPlayerBar(){
 const lbl=$('player-label'),btn=$('edit-player'),form=$('player-form'),inp=$('global-name')
 if(!lbl||!btn||!form)return
 const p=getPlayer()
 if(p){
  lbl.textContent='👤 Jugador: '+p
  btn.textContent='Cambiar'
  form.hidden=true
 }else{
  lbl.textContent='👤 Poné tu nombre una vez para guardar tus récords:'
  btn.textContent='Elegir'
  form.hidden=false
  if(inp)inp.value=''
 }
}
const ACTIVE_MODES=new Set([0,3]) // Activos: Lolo Flipper (0) y Lolo Rompeladrillos (3)
function renderTop(){
 const tabs=$('top-tabs'),ol=$('top-list'),note=$('top-note')
 if(!tabs||!ol)return
 if(!ACTIVE_MODES.has(topTab))topTab=0
 tabs.innerHTML=''
 names.forEach((n,i)=>{
  if(!ACTIVE_MODES.has(i))return
  if(curCat!=='all'&&cats[i]!==curCat)return
  const b=document.createElement('button')
  b.textContent=n.replace('Lolo ','')
  if(i===topTab)b.className='active'
  b.onclick=()=>{topTab=i;renderTop();syncCloudTop(i)}
  tabs.append(b)
 })
 const list=getTop(topTab)
 ol.innerHTML=''
 if(!list.length){
  const li=document.createElement('li');li.className='empty';li.textContent='Todavía no hay récords. ¡Sé el primero!';ol.append(li)
 }else{
  list.forEach((entry,idx)=>{
   const li=document.createElement('li')
   const nameEl=document.createElement('span');nameEl.textContent=(idx+1)+'. '+entry.name
   const scoreEl=document.createElement('b');scoreEl.textContent=entry.score+' pts'
   li.append(nameEl,scoreEl);ol.append(li)
  })
 }
 if(note)note.textContent=CLOUD_DB&&CLOUD_DB.url?'Ranking global conectado en la nube.':'Guardado en este dispositivo. Conectá Supabase/Firebase para hacerlo global.'
}
if($('edit-player'))$('edit-player').onclick=()=>{
 const form=$('player-form'),inp=$('global-name'),err=$('player-err')
 form.hidden=!form.hidden
 if(err)err.textContent=''
 if(!form.hidden&&inp){inp.value=getPlayer();inp.focus()}
}
if($('save-player'))$('save-player').onclick=()=>{
 const inp=$('global-name'),err=$('player-err')
 const raw=(inp.value||'').trim()
 if(!raw){err.textContent='Escribí tu nombre o apodo.';return}
 setPlayer(raw)
 if(err)err.textContent=''
 renderPlayerBar()
}
if($('global-name'))$('global-name').onkeydown=e=>{e.stopPropagation();if(e.code==='Enter'&&$('save-player'))$('save-player').click()}
function applyCatFilter(){
 const ct=$('cat-tabs')
 if(ct){
  ct.querySelectorAll('button').forEach(b=>{
   b.classList.toggle('active',b.dataset.cat===curCat)
   b.onclick=()=>{
    curCat=b.dataset.cat
    if(curCat!=='all'&&cats[topTab]!==curCat){
     const first=cats.findIndex(c=>c===curCat)
     if(first>=0)topTab=first
    }
    applyCatFilter()
    renderTop()
    syncCloudTop(topTab)
   }
  })
 }
 document.querySelectorAll('#menu > button[data-cat]').forEach(el=>{
  el.hidden=curCat!=='all'&&el.dataset.cat!==curCat
 })
}
function menu(){
 state='menu';$('game').hidden=true;$('menu').hidden=false
 const soonSep=$('soon-sep'),topBox=$('top10')
 if(!$('club-match')){
  const entries=[
   [5,'match','Match','Combiná figuras'],
   [0,'garra','Garra','Coleccioná peluches'],
   [2,'galactico','Galáctico','Defendé la galaxia'],
   [4,'kermes','Kermés','Apuntá al centro']
  ]
  for(const [i,slug,title,sub] of entries){
   const card=document.createElement('button')
   card.id='club-'+slug
   card.className='card coming-soon'
   card.dataset.cat='arcade'
   card.disabled=true
   card.setAttribute('aria-disabled','true')
   card.innerHTML=`<i aria-hidden="true" style="width:100%;aspect-ratio:1;flex:none;background:url(assets/portadas.png?v=2) ${i%3*50}% ${i<3?0:100}% / 300% 200%;border-bottom:3px solid #122a5a;margin-bottom:16px"></i>LOLO ${title}<small>${sub}</small><span>Próximamente</span>`
   if(topBox)$('menu').insertBefore(card,topBox);else $('menu').append(card)
  }
 }
 const pw=$('pick-words')
 if(pw)pw.onclick=()=>{location.href='palabras.html'}
 const plat=$('pick-plat')
 if(plat)plat.onclick=()=>{
  mode=-1;$('menu').hidden=true;$('game').hidden=false;$('titlebar').textContent='Lolo sobre ruedas'
  $('action').hidden=true;$('left').hidden=true;$('right').hidden=true
  $('panel').hidden=false;state='plat-ready'
  $('reset').hidden=true
  $('head').textContent='Lolo sobre ruedas'
  $('msg').textContent='Movete con ← y →, saltá con espacio (doble salto para pirueta) y recuperá los paquetes. En celular se juega en horizontal.'
  const pc=$('practice-check'),hp=$('hide-practice')
  if(pc&&hp){
   let hideIntro=false
   try{hideIntro=localStorage.getItem('lolo_hide_intro_Lolo sobre ruedas')==='1'}catch{}
   pc.hidden=hideIntro
   if(!hideIntro)hp.checked=false
  }
  $('go').textContent='¡Jugar!'
  $('go').focus()
 }
 names.forEach((n,i)=>{
  const active=ACTIVE_MODES.has(i)
  let el=$('pick'+i)||document.createElement('button')
  const imgSrc=i>=3?'assets/game'+i+'.jpg':'assets/game'+i+'.webp'
  const sub=['Golpeá estrellas y tarjetas','Saltá y esquivá conos','Juntá regalos y ositos','Rebotá con la patineta','Juntá 3 burbujas iguales','Encontrá los pares','Apilá la torre de cajas','Entregá los paquetes','Ordená los juguetes','Repetí las luces'][i]
  el.id='pick'+i;el.dataset.cat=cats[i]
  if(active){
   el.className='card';el.disabled=false;el.removeAttribute('aria-disabled')
   el.innerHTML='<img alt="" src="'+imgSrc+'">'+n+'<small>'+sub+' · Récord '+best[i]+'</small><span>Jugar</span>'
   el.onclick=()=>{mode=i;$('menu').hidden=true;$('game').hidden=false;$('titlebar').textContent=n;$('left').hidden=i===5||i===6||i===9;$('right').hidden=i===5||i===6||i===9;$('action').hidden=i===2||i===5||i===8||i===9;$('action').textContent=i===1?'Saltar':i===6?'Soltar':i===7?'↑ / ↓':'Lanzar';init();dialog('ready')}
   if(soonSep)$('menu').insertBefore(el,soonSep);else $('menu').append(el)
  }else{
   el.className='card coming-soon';el.disabled=true;el.setAttribute('aria-disabled','true')
   el.innerHTML='<img alt="" src="'+imgSrc+'">'+n+'<small>'+sub+'</small><span>Próximamente</span>'
   el.onclick=null
   if(topBox)$('menu').insertBefore(el,topBox);else $('menu').append(el)
  }
 })
 applyCatFilter()
 renderPlayerBar()
 renderTop()
 syncCloudTop(topTab)
}
const TOTAL_LEVELS=30
const rounds=[
 ['Barrio',0,0,'#ffcf33'],
 ['Juguetería',3,1,'#ff7fa8'],
 ['Parque',1,0,'#6bd94b'],
 ['Plaza Sol',0,1,'#ff9b3d'],
 ['Skate Park',1,2,'#44d6ff'],
 ['Vidrieras',3,1,'#a98cff'],
 ['Festival',1,2,'#ff72c6'],
 ['Feria',2,0,'#ffd836'],
 ['Paseo Norte',0,1,'#52e0b4'],
 ['Gran Esquina',3,2,'#ff8e5c']
]
const roundInfo=lv=>rounds[lv%rounds.length]
// Flipper: 6 mesas distintas que van rotando en los 30 niveles
const pinTables=[
 {name:'El Barrio',skyTop:'#56c6ff',skyBot:'#c5f0ff',grass:'#75cf55',grassDark:'#4fa93c',board:'#f5e2ba',board2:'#ebd09b',trim:'#c9713a',shops:['CAFÉ','LOLO'],starCols:['#ffd836','#ff9e22']},
 {name:'Juguetería',skyTop:'#ff9ec8',skyBot:'#ffe4f1',grass:'#87d96c',grassDark:'#54aa46',board:'#fff0d6',board2:'#f5d8b2',trim:'#d95a7e',shops:['JUGUETES','LOLO'],starCols:['#6ee7ff','#1ea8e8']},
 {name:'Skate Park',skyTop:'#3ec6ff',skyBot:'#d2f7ff',grass:'#66d6b0',grassDark:'#359e83',board:'#e6f2fa',board2:'#cce4f2',trim:'#3a7bd5',shops:['BICIS','LOLO'],starCols:['#ffe246','#ff8c1a']},
 {name:'Parque Verde',skyTop:'#62d8a8',skyBot:'#d9ffec',grass:'#5cc458',grassDark:'#348a3b',board:'#f3f7dc',board2:'#dce8b8',trim:'#689938',shops:['KIOSCO','CAFÉ'],starCols:['#ffaa33','#e85d22']},
 {name:'Feria del Sol',skyTop:'#ffb359',skyBot:'#ffe9a8',grass:'#7ecf5e',grassDark:'#4b9e3f',board:'#fff2cc',board2:'#f2d493',trim:'#c84e2a',shops:['CAFÉ','JUGUETES'],starCols:['#ffdf33','#ff5f7e']},
 {name:'Plaza Estrella',skyTop:'#7fb3ff',skyBot:'#e2efff',grass:'#72cc96',grassDark:'#3f9468',board:'#eef5ff',board2:'#d4e3f7',trim:'#4a5eb8',shops:['LIBROS','LOLO'],starCols:['#ff88d1','#9e42e8']}
]
let theme,checkpoint,goal,limit,focus,previous,buffer,stuck,launches,spanJump,shieldT,cards,cardsTimer,cardsCombo,loseMsg
let selectedMesa=0,extraBallIdx=0,extraBallPrev=0,totalBricks=1,totalBubbles=1
const extraBallGoals=[3000,8000,15000,25000]
function extraBallTarget(){
 if(extraBallIdx<extraBallGoals.length)return extraBallGoals[extraBallIdx]
 return 25000+(extraBallIdx-extraBallGoals.length+1)*10000
}
function checkExtraBall(){
 if(mode!==0)return
 while(score>=extraBallTarget()){
  extraBallPrev=extraBallTarget()
  extraBallIdx++
  life++
  pops.push({X:164,Y:190,n:0,label:'¡BOLA EXTRA +1 ♥!',a:1.1})
 }
}
let bricks=[],bballs=[],powers=[],padW=92,wideT=0,slowT=0
let bGrid=[],bShot=null,bAngle=-Math.PI/2,bCurCol=0,bNextCol=1,bShotsCount=0
let memCards=[],memOpen=[],memLock=0,memMiss=0,memPairs=0,memTotalPairs=3
let stBoxes=[],stCur=null,stDir=1,stGoal=10,stCamY=0
let dlMap=[],dlP={r:1,c:1,dr:0,dc:0,carry:-1},dlPacks=[],dlHomes=[],dlCoins=[],dlHaz=[],dlDone=0,dlTotal=2,dlStepT=0,dlSwipe=null
let clCur=null,clLeft='toy',clRight='gift',clDone=0,clGoal=10,clBoxes=[]
const clPool=[
 {kind:'toy',lbl:'Ositos',c1:'#ffd84d',c2:'#ffaa18'},
 {kind:'gift',lbl:'Regalos',c1:'#ff7fa8',c2:'#e83b72'},
 {kind:'star',lbl:'Estrellas',c1:'#5cd4ff',c2:'#1c94e8'},
 {kind:'balloon',lbl:'Globos',c1:'#c28cff',c2:'#894de0'},
 {kind:'crown',lbl:'Coronas',c1:'#ffe566',c2:'#f59f00'},
 {kind:'ball',lbl:'Pelotas',c1:'#7ee072',c2:'#38a84b'}
]
let siSeq=[],siPos=0,siPhase='show',siLit=-1,siLitT=0,siShowIdx=0,siTimer=0,siAudio=null,siDone=false,siNextT=0,siPads=[]
const siPalette=[
 {col:'#ff5a7a',lit:'#ffb8c8',freq:523.25}, // Do
 {col:'#ffd836',lit:'#fff5a3',freq:587.33}, // Re
 {col:'#39b5ff',lit:'#b5e6ff',freq:659.25}, // Mi
 {col:'#5fd958',lit:'#c1ffb8',freq:698.46}, // Fa
 {col:'#ff9633',lit:'#ffd2a1',freq:783.99}, // Sol
 {col:'#b47bff',lit:'#e2ccff',freq:880.00}, // La
 {col:'#29d6c5',lit:'#a8fff6',freq:987.77}, // Si
 {col:'#ff5ec4',lit:'#ffc2e8',freq:1046.50} // Do alto
]
function layoutSimonPads(lv){
 const n=lv<4?4:lv<9?6:8
 const cols=2,rows=n/2
 const gap=10,areaX=34,areaY=102,areaW=292,areaH=300
 const pw=Math.floor((areaW-(cols-1)*gap)/cols)
 const ph=Math.floor((areaH-(rows-1)*gap)/rows)
 siPads=siPalette.slice(0,n).map((p,i)=>{
  const r=Math.floor(i/cols),col=i%cols
  return {...p,x:areaX+col*(pw+gap),y:areaY+r*(ph+gap),w:pw,h:ph}
 })
}
function siBeep(idx){
 try{
  if(!siAudio)siAudio=new (window.AudioContext||window.webkitAudioContext)()
  if(siAudio.state==='suspended')siAudio.resume()
  const osc=siAudio.createOscillator(),gain=siAudio.createGain()
  osc.type='sine';osc.frequency.value=siPads[idx].freq
  gain.gain.setValueAtTime(0.001,siAudio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.18,siAudio.currentTime+0.02)
  gain.gain.exponentialRampToValueAtTime(0.001,siAudio.currentTime+0.32)
  osc.connect(gain);gain.connect(siAudio.destination)
  osc.start();osc.stop(siAudio.currentTime+0.34)
 }catch{}
}
const dlCols=['#ff4d7d','#39a9ff','#ffd836','#5ed958']
const dlMazes=[
 [
  '#########',
  '#...#...#',
  '#.#.#.#.#',
  '#.......#',
  '###.#.###',
  '#...#...#',
  '#.#.#.#.#',
  '#.......#',
  '#.#.#.#.#',
  '#########'
 ],
 [
  '#########',
  '#.....#.#',
  '#.##.#..#',
  '#....##.#',
  '#.#.....#',
  '#.#.##.##',
  '#.......#',
  '#.##.##.#',
  '#.......#',
  '#########'
 ],
 [
  '#########',
  '#...#...#',
  '#.#...#.#',
  '#.#.#.#.#',
  '#.......#',
  '##.###.##',
  '#...#...#',
  '#.#...#.#',
  '#...#...#',
  '#########'
 ]
]
const stColors=[['#ff7fa8','#e83b72'],['#ffd84d','#ffaa18'],['#5cd4ff','#1c94e8'],['#8ee06b','#44b047'],['#c28cff','#894de0']]
const memKinds=['lolo','gift','toy','ball','star','balloon','crown','heart']
const bCols=['#ff4d7d','#3cc8ff','#ffd836','#5ed958','#b47bff']
const BR=18,B_TOP=56,B_ROW_H=31,B_ORIGIN_X=36,B_COLS=8
const toys=['gift','ball','toy','star','balloon','crown']
// Skate Park: arranca súper fácil y suma variedad de obstáculos de a poco
const patterns=[
 'ssrsg',
 'ssrcsg',
 'srsbcs',
 'scrpsg',
 'scbrss',
 'scrkcs',
 'scbsrpg',
 'sccrbskg'
]
const levelDuration=lv=>lv<2?90:Math.min(180,90+(lv-1)*5) // N1 y N2 = 1:30 (práctica); desde N3 sube +5s por nivel hasta 3:00
function makeCards(){
 const m=Math.floor(level/2)%pinTables.length
 const cy=[246,236,252,240,248,232][m]
 return [
  {x:126,y:cy,w:30,h:34,down:false,col:'#4dbdff',hi:'#a9e4ff',hitT:0},
  {x:164,y:cy,w:30,h:34,down:false,col:'#ff72a6',hi:'#ffc2d9',hitT:0},
  {x:202,y:cy,w:30,h:34,down:false,col:'#ffd83a',hi:'#fff49e',hitT:0}
 ]
}
function init(){level=checkpoint=0;startRound()}
function makeBricks(lv){
 bricks=[];powers=[];wideT=0;slowT=0;padW=92
 const cols=6,rows=lv<2?3:Math.min(6,3+Math.floor((lv-1)/2))
 const bw=50,bh=22,gap=5,ox=18,oy=66
 const palette=[['#ff6b8f','#ff3d6d'],['#ffd84d','#ffaa18'],['#54d2ff','#1c94e8'],['#8ee06b','#44b047'],['#c28cff','#894de0']]
 const shape=lv%5
 for(let r=0;r<rows;r++){
  for(let col=0;col<cols;col++){
   if(shape===1&&r>0&&(col<r-1||col>cols-r))continue
   if(shape===2&&(r+col)%2===1&&lv>=2)continue
   if(shape===3&&r===1&&(col===2||col===3))continue
   const tough=lv>=2&&r===0&&((col+lv)%2===0)?2:1
   const colPair=palette[(r+col+lv)%palette.length]
   const roll=Math.random()
   const power=lv<1&&r===1&&col===2?'wide':roll<.14?'wide':roll<.24?'multi':roll<.32?'slow':null
   bricks.push({x:ox+col*(bw+gap),y:oy+r*(bh+gap),w:bw,h:bh,hp:tough,maxHp:tough,c1:colPair[0],c2:colPair[1],kind:['gift','star','toy','ball'][(r+col)%4],power})
  }
 }
 if(!bricks.length)bricks.push({x:155,y:88,w:50,h:22,hp:1,maxHp:1,c1:'#ffd84d',c2:'#ffaa18',kind:'star',power:'wide'})
}
function bPos(r,col){
 return {x:B_ORIGIN_X+col*(BR*2+2)+(r%2?BR+1:0),y:B_TOP+r*B_ROW_H}
}
function bNeighbors(r,col){
 const odd=r%2
 const offs=odd?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]]
 return offs.map(([dr,dc])=>[r+dr,col+dc]).filter(([nr,nc])=>nr>=0&&nr<12&&nc>=0&&nc<(nr%2?B_COLS-1:B_COLS))
}
function makeBubbles(lv){
 bGrid=[];bShot=null;bShotsCount=0;bAngle=-Math.PI/2
 const nColors=lv<2?3:lv<9?4:5
 const rows=lv<2?4:Math.min(7,4+Math.floor((lv-1)/3))
 const shape=lv%5
 for(let r=0;r<12;r++){
  const maxC=r%2?B_COLS-1:B_COLS
  const row=Array(maxC).fill(-1)
  if(r<rows){
   for(let col=0;col<maxC;col++){
    if(shape===1&&col<Math.floor(r/2)||shape===1&&col>=maxC-Math.floor(r/2))continue
    if(shape===2&&(r===rows-1)&&(col===0||col===maxC-1))continue
    if(shape===3&&r>0&&(col===Math.floor(maxC/2)-1&&r%2===0))continue
    row[col]=Math.floor(Math.random()*nColors)
   }
  }
  bGrid.push(row)
 }
 bCurCol=Math.floor(Math.random()*nColors)
 bNextCol=Math.floor(Math.random()*nColors)
}
function pickNextBubble(){
 const present=new Set()
 for(let r=0;r<bGrid.length;r++)for(let col=0;col<bGrid[r].length;col++)if(bGrid[r][col]>=0)present.add(bGrid[r][col])
 const pool=present.size?[...present]:[0,1,2]
 bShotsCount++
 // Cada 7 tiros aparece una burbuja comodín estrella (color -2)
 if(bShotsCount%7===0)return -2
 return pool[Math.floor(Math.random()*pool.length)]
}
function fireBubble(){
 if(bShot)return
 const spd=480
 bShot={x:180,y:394,u:Math.cos(bAngle)*spd,v:Math.sin(bAngle)*spd,col:bCurCol}
 bCurCol=bNextCol
 bNextCol=pickNextBubble()
}
function popMatches(sr,sc,color){
 // Buscar grupo conectado del mismo color
 const seen=new Set(),group=[]
 const q=[[sr,sc]]
 while(q.length){
  const [r,col]=q.pop(),k=r+','+col
  if(seen.has(k))continue;seen.add(k)
  const v=bGrid[r]&&bGrid[r][col]
  if(v==null||v<0)continue
  if(v!==color&&color!==-2)continue
  if(color===-2&&group.length>0&&v!==bGrid[group[0][0]][group[0][1]])continue
  group.push([r,col])
  if(color===-2&&group.length===1){
   // Comodín toma el color del primer vecino que encuentre
   let found=-1
   for(const [nr,nc] of bNeighbors(r,col))if(bGrid[nr][nc]>=0){found=bGrid[nr][nc];break}
   if(found>=0){color=found;bGrid[r][col]=found}
  }
  for(const [nr,nc] of bNeighbors(r,col))if(!seen.has(nr+','+nc))q.push([nr,nc])
 }
 if(group.length>=3||bGrid[sr][sc]===-2){
  let pts=0
  for(const [r,col] of group){
   const p=bPos(r,col)
   bGrid[r][col]=-1;pts+=20
   pops.push({X:p.x,Y:p.y,n:20,a:.55})
  }
  // Buscar burbujas sueltas sin conexión al techo (r===0)
  const reach=new Set(),stack=[]
  for(let col=0;col<bGrid[0].length;col++)if(bGrid[0][col]>=0){stack.push([0,col]);reach.add('0,'+col)}
  while(stack.length){
   const [r,col]=stack.pop()
   for(const [nr,nc] of bNeighbors(r,col)){
    const k=nr+','+nc
    if(!reach.has(k)&&bGrid[nr][nc]>=0){reach.add(k);stack.push([nr,nc])}
   }
  }
  let dropped=0
  for(let r=0;r<bGrid.length;r++)for(let col=0;col<bGrid[r].length;col++){
   if(bGrid[r][col]>=0&&!reach.has(r+','+col)){
    const p=bPos(r,col);bGrid[r][col]=-1;dropped++;pts+=30
    pops.push({X:p.x,Y:p.y,n:30,label:'+30',a:.65})
   }
  }
  if(level>=9&&life<3&&group.length+dropped>=5){life++;add(pts,180,220,'¡+1 ♥!')}
  else add(pts,180,210,dropped?'¡Cascada +'+pts+'!':group.length>=5?'¡Combo +'+pts+'!':null)
 }
}
function bubblesLeft(){
 let n=0
 for(let r=0;r<bGrid.length;r++)for(let col=0;col<bGrid[r].length;col++)if(bGrid[r][col]>=0)n++
 return n
}
function snapBubble(bx,by,col){
 let bestR=0,bestC=0,bestD=1e9
 for(let r=0;r<bGrid.length;r++){
  for(let cIdx=0;cIdx<bGrid[r].length;cIdx++){
   if(bGrid[r][cIdx]>=0)continue
   const p=bPos(r,cIdx),d=Math.hypot(bx-p.x,by-p.y)
   if(d<bestD){bestD=d;bestR=r;bestC=cIdx}
  }
 }
 bGrid[bestR][bestC]=col
 popMatches(bestR,bestC,col)
 // Chequear si alguna burbuja llegó abajo
 let danger=false
 for(let r=9;r<bGrid.length;r++)for(let cIdx=0;cIdx<bGrid[r].length;cIdx++)if(bGrid[r][cIdx]>=0)danger=true
 if(danger){
  loseLife(180,350,'¡Se llenó la pantalla!')
  if(life>0){for(let r=8;r<bGrid.length;r++)bGrid[r].fill(-1)}
 }
}
function bubblesUpdate(dt){
 if(down('left'))bAngle=clamp(bAngle-1.9*dt,-Math.PI+.28,-.28)
 if(down('right'))bAngle=clamp(bAngle+1.9*dt,-Math.PI+.28,-.28)
 if(!bShot)return
 bShot.x+=bShot.u*dt;bShot.y+=bShot.v*dt
 if(bShot.x<18){bShot.x=18;bShot.u=Math.abs(bShot.u)}
 if(bShot.x>342){bShot.x=342;bShot.u=-Math.abs(bShot.u)}
 let hit=bShot.y<=B_TOP
 if(!hit){
  for(let r=0;r<bGrid.length&&!hit;r++){
   for(let cIdx=0;cIdx<bGrid[r].length;cIdx++){
    if(bGrid[r][cIdx]<0)continue
    const p=bPos(r,cIdx)
    if(Math.hypot(bShot.x-p.x,bShot.y-p.y)<BR*1.85){hit=true;break}
   }
  }
 }
 if(hit){
  const s=bShot;bShot=null
  snapBubble(s.x,s.y,s.col)
 }
}
function drawBubble(x,y,r,col){
 if(col===-2){
  disk(x,y,r,navy);orb(x,y,r-2,'#fff988','#ff66aa');star(x,y,r*.6,white,navy);return
 }
 disk(x,y,r,navy)
 const base=bCols[col%bCols.length]
 disk(x,y,r-2.2,base)
 oval(x-r*.32,y-r*.35,r*.28,r*.18,'#ffffffcc')
}
function bubblesScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.24;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((55+t*6)%420-40,70,.8);cloud((265+t*5)%420-40,60,.65)
 // Locales y piso suave
 miniShop(10,278,66,94,p.shopL,p.awnA,white)
 miniShop(284,278,66,94,p.shopR,p.awnB,white)
 rect(0,372,360,108,grad(372,108,p.grassA,p.grassB,p.grassC))
 rect(0,418,360,62,grad(418,62,p.floorA,p.floorB,p.floorC))
 // Línea de peligro sutil
 c.save();c.setLineDash([7,6]);line([12,350,348,350],2.5,'#ff3d68aa');c.restore()
 // Burbujas del tablero
 for(let r=0;r<bGrid.length;r++){
  for(let cIdx=0;cIdx<bGrid[r].length;cIdx++){
   const col=bGrid[r][cIdx]
   if(col<0)continue
   const pt=bPos(r,cIdx)
   drawBubble(pt.x,pt.y,BR,col)
  }
 }
 // Guía punteada de puntería
 c.save();c.fillStyle='#ffffffcc';c.strokeStyle=navy;c.lineWidth=1.4
 for(let k=1;k<=7;k++){
  let ax=180+Math.cos(bAngle)*k*28,ay=394+Math.sin(bAngle)*k*28
  if(ax<18)ax=36-ax
  if(ax>342)ax=684-ax
  if(ay<B_TOP)break
  c.beginPath();c.arc(ax,ay,3.6,0,7);c.fill();c.stroke()
 }
 c.restore()
 // Burbuja en vuelo
 if(bShot)drawBubble(bShot.x,bShot.y,BR,bShot.col)
 // Mascota ORIGINAL de Lolo (assets/lolo.png) disparando burbujas
 oval(180,468,30,6,'#122a5a44')
 c.drawImage($('logo'),250,60,760,655,146,404,68,60)
 // Burbuja actual lista para lanzar y la siguiente al costado
 drawBubble(180,394,BR,bCurCol)
 box(112,424,36,36,12,'#fffef4ee',navy,2)
 drawBubble(130,442,12,bNextCol)
}
function serveBreakout(){
 bballs=[{x:x,y:370,u:110,v:-240,wait:true}]
}
function applyPinMesa(m){
 const idx=m%pinTables.length
 const layouts=[
  [[164,74,22],[112,160,20],[216,160,20],[64,268,15],[264,268,15]],
  [[164,86,23],[102,152,19],[226,152,19],[66,262,15],[262,262,15]],
  [[164,70,21],[118,168,21],[210,168,21],[62,258,16],[266,258,16]],
  [[164,78,24],[108,156,21],[220,156,21],[66,272,16],[262,272,16]],
  [[164,68,22],[96,154,19],[232,154,19],[70,264,15],[258,264,15]],
  [[164,82,22],[116,148,20],[212,148,20],[60,270,15],[268,270,15]]
 ][idx]
 stars.length=0;layouts.forEach(s=>stars.push(s.slice()))
}
function renderMesaPicker(){
 const box=$('mesa-picker')
 if(!box)return
 box.innerHTML=''
 pinTables.forEach((tb,i)=>{
  const b=document.createElement('button')
  b.type='button'
  b.textContent=tb.name
  if(i===selectedMesa)b.className='active'
  b.onclick=()=>{
   selectedMesa=i
   level=i*2
   applyPinMesa(selectedMesa)
   cards=makeCards()
   renderMesaPicker()
   $('msg').textContent=hints[0]+' '+objective()
  }
  box.append(b)
 })
}
function makeMemory(lv){
 memOpen=[];memLock=0;memMiss=0;memPairs=0
 const pairs=lv===0?3:lv===1?4:lv<4?6:8
 memTotalPairs=pairs
 const pool=memKinds.slice(0,pairs)
 const deck=[]
 pool.forEach(k=>{deck.push(k,k)})
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));const tmp=deck[i];deck[i]=deck[j];deck[j]=tmp
 }
 const cols=pairs===3?3:4
 const rows=Math.ceil(deck.length/cols)
 const gap=10,areaW=324,areaH=360
 const cw=Math.min(92,Math.floor((areaW-(cols-1)*gap)/cols))
 const ch=Math.min(112,Math.floor((areaH-(rows-1)*gap)/rows))
 const startX=Math.floor((360-(cols*cw+(cols-1)*gap))/2)
 const startY=Math.floor(62+(380-(rows*ch+(rows-1)*gap))/2)
 memCards=deck.map((kind,idx)=>{
  const r=Math.floor(idx/cols),col=idx%cols
  return {kind,x:startX+col*(cw+gap),y:startY+r*(ch+gap),w:cw,h:ch,open:false,done:false}
 })
}
function memoryClick(px,py){
 if(memLock>0||memOpen.length>=2)return
 const hit=memCards.find(cd=>!cd.open&&!cd.done&&px>=cd.x&&px<=cd.x+cd.w&&py>=cd.y&&py<=cd.y+cd.h)
 if(!hit)return
 hit.open=true;memOpen.push(hit)
 if(memOpen.length===2){
  const [a,b]=memOpen
  if(a.kind===b.kind){
   a.done=b.done=true;memOpen=[];memPairs++;memMiss=0
   add(50,b.x+b.w/2,b.y+b.h/2,'¡Par +50!')
  }else{
   memLock=.75;memMiss++
   if(memMiss>=3){
    memMiss=0
    loseLife(180,250,'¡3 fallos seguidos!')
   }
  }
 }
}
function memoryUpdate(dt){
 if(memLock>0){
  memLock-=dt
  if(memLock<=0){memOpen.forEach(cd=>cd.open=false);memOpen=[]}
 }
}
function memoryScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.2;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((55+t*5)%420-40,70,.75);cloud((265+t*4)%420-40,62,.62)
 rect(0,396,360,84,grad(396,84,p.grassA,p.grassB,p.grassC))
 for(const cd of memCards){
  box(cd.x,cd.y+4,cd.w,cd.h,12,'#122a5a33')
  if(cd.open||cd.done){
   box(cd.x,cd.y,cd.w,cd.h,12,cd.done?'#e7ffeb':'#fffef8',cd.done?'#2fa04c':navy,2.6)
   const cx=cd.x+cd.w/2,cy=cd.y+cd.h/2
   if(cd.kind==='lolo'){
    const s=Math.min(cd.w,cd.h)*.72
    c.drawImage($('logo'),250,60,760,655,cx-s/2,cy-s/2,s,s*.88)
   }else{
    place(cx,cy+2,Math.min(cd.w,cd.h)/80,()=>object(cd.kind))
   }
  }else{
   box(cd.x,cd.y,cd.w,cd.h,12,grad(cd.y,cd.h,'#6bd0ff','#2f96e8'),navy,2.6)
   box(cd.x+6,cd.y+6,cd.w-12,cd.h-12,8,null,'#ffffff88',1.6)
   star(cd.x+cd.w/2,cd.y+cd.h/2,Math.min(cd.w,cd.h)*.22,'#ffea55',navy)
  }
 }
 if(memMiss>0){
  c.font='900 12px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy
  c.fillText('Errores seguidos: '+memMiss+'/3',180,468)
 }
}
function makeStacker(lv){
 stGoal=10+lv*2
 stCamY=0;stDir=1
 const baseW=lv<2?170:Math.max(125,165-lv*3)
 stBoxes=[{x:180-baseW/2,w:baseW,y:406,h:28,c1:'#e5a664',c2:'#bd7438',base:true}]
 spawnStackBox()
}
function spawnStackBox(){
 const top=stBoxes[stBoxes.length-1]
 const col=stColors[stBoxes.length%stColors.length]
 stCur={x:20,w:top.w,y:top.y-32,h:28,c1:col[0],c2:col[1]}
 stDir=stBoxes.length%2?1:-1
 if(stDir<0)stCur.x=340-stCur.w
}
function dropStackBox(){
 if(!stCur)return
 const top=stBoxes[stBoxes.length-1]
 const left=Math.max(stCur.x,top.x)
 const right=Math.min(stCur.x+stCur.w,top.x+top.w)
 const overlap=right-left
 if(overlap<=4){
  loseLife(stCur.x+stCur.w/2,stCur.y-stCamY,'¡Se cayó la caja!')
  if(life>0)spawnStackBox()
  return
 }
 const diff=Math.abs(stCur.x-top.x)
 if(diff<=7){
  // Encastre perfecto: mantiene todo el ancho
  stBoxes.push({x:top.x,w:top.w,y:top.y-28,h:28,c1:stCur.c1,c2:stCur.c2})
  add(40,top.x+top.w/2,top.y-42-stCamY,'¡Perfecto +40!')
 }else{
  stBoxes.push({x:left,w:overlap,y:top.y-28,h:28,c1:stCur.c1,c2:stCur.c2})
  add(20,left+overlap/2,top.y-42-stCamY,'+20')
 }
 const built=stBoxes.length-1
 if(built<stGoal)spawnStackBox()
 else stCur=null
}
function stackerUpdate(dt){
 const spd=95+Math.min(185,level*14+(stBoxes.length*4))
 const targetCam=Math.min(0,stBoxes[stBoxes.length-1].y-270)
 stCamY+=(targetCam-stCamY)*Math.min(1,dt*8)
 if(!stCur)return
 stCur.x+=stDir*spd*dt
 if(stCur.x<12){stCur.x=12;stDir=1}
 if(stCur.x+stCur.w>348){stCur.x=348-stCur.w;stDir=-1}
}
function stackerScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.22;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((65+t*6)%420-40,78,.8);cloud((265+t*5)%420-40,62,.65)
 c.save();c.translate(0,-stCamY)
 // Piso y locales en la base de la torre
 miniShop(8,332,68,94,p.shopL,p.awnA,white)
 miniShop(284,332,68,94,p.shopR,p.awnB,white)
 rect(0,420,360,120,grad(420,120,p.grassA,p.grassB,p.grassC))
 rect(0,434,360,80,grad(434,80,p.floorA,p.floorB,p.floorC))
 line([0,434,360,434],2.5,navy)
 // Mascota original de Lolo alentando al lado de la torre
 c.drawImage($('logo'),250,60,760,655,14,368,66,58)
 // Cajas apiladas
 for(const b of stBoxes){
  box(b.x,b.y+3,b.w,b.h,5,'#122a5a33')
  box(b.x,b.y,b.w,b.h,5,grad(b.y,b.h,b.c1,b.c2),navy,2.3)
  if(!b.base){
   line([b.x+b.w/2,b.y+2,b.x+b.w/2,b.y+b.h-2],4,'#fff49e')
  }else{
   line([b.x+8,b.y+14,b.x+b.w-8,b.y+14],2.5,'#8a4f1f')
  }
 }
 // Caja en movimiento
 if(stCur){
  box(stCur.x,stCur.y+3,stCur.w,stCur.h,5,'#122a5a33')
  box(stCur.x,stCur.y,stCur.w,stCur.h,5,grad(stCur.y,stCur.h,stCur.c1,stCur.c2),navy,2.4)
  line([stCur.x+stCur.w/2,stCur.y+2,stCur.x+stCur.w/2,stCur.y+stCur.h-2],4,'#fff49e')
 }
 c.restore()
}
function makeDelivery(lv){
 dlMap=dlMazes[lv%dlMazes.length]
 dlP={r:1,c:1,dr:0,dc:0,carry:-1}
 dlDone=0;dlStepT=0;dlHaz=[];dlCoins=[]
 const floorCells=[]
 for(let r=1;r<dlMap.length-1;r++){
  for(let col=1;col<dlMap[0].length-1;col++){
   if(dlMap[r][col]==='.'&&!(r===1&&col===1))floorCells.push([r,col])
  }
 }
 // Mezclar celdas libres para paquetes, casas y estrellas
 for(let i=floorCells.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));const tmp=floorCells[i];floorCells[i]=floorCells[j];floorCells[j]=tmp
 }
 const count=lv<2?2:Math.min(4,2+Math.floor(lv/2))
 dlTotal=count
 dlPacks=[];dlHomes=[]
 for(let i=0;i<count;i++){
  const pk=floorCells.pop(),hm=floorCells.pop()
  if(pk)dlPacks.push({r:pk[0],c:pk[1],col:i,done:false})
  if(hm)dlHomes.push({r:hm[0],c:hm[1],col:i,done:false})
 }
 // Algunas monedas estrella para sumar puntos extra
 for(let i=0;i<6&&floorCells.length;i++){
  const cc=floorCells.pop()
  dlCoins.push({r:cc[0],c:cc[1],got:false})
 }
 // Desde Nivel 3 aparecen conos patrullando con suavidad (no enemigos violentos)
 if(lv>=2){
  const nHaz=Math.min(3,1+Math.floor((lv-2)/3))
  for(let i=0;i<nHaz&&floorCells.length;i++){
   const hc=floorCells.pop()
   dlHaz.push({r:hc[0],c:hc[1],dir:i%2?1:-1,axis:i%2?'r':'c',t:0})
  }
 }
}
function dlMove(dr,dc){
 const nr=dlP.r+dr,nc=dlP.c+dc
 if(!dlMap[nr]||dlMap[nr][nc]!=='.')return
 dlP.r=nr;dlP.c=nc
 // Monedas
 for(const cn of dlCoins){
  if(!cn.got&&cn.r===nr&&cn.c===nc){cn.got=true;add(15,36+nc*36,68+nr*36,'+15')}
 }
 // Recoger paquete si no lleva ninguno
 if(dlP.carry<0){
  const pk=dlPacks.find(p=>!p.done&&p.r===nr&&p.c===nc)
  if(pk){dlP.carry=pk.col;pk.done=true;pops.push({X:36+nc*36,Y:60+nr*36,n:0,label:'¡Paquete!',a:.65})}
 }else{
  // Entregar en la casa del mismo color
  const hm=dlHomes.find(h=>!h.done&&h.r===nr&&h.c===nc&&h.col===dlP.carry)
  if(hm){
   hm.done=true;dlP.carry=-1;dlDone++
   add(100,36+nc*36,60+nr*36,'¡Entregado +100!')
  }
 }
}
function deliveryUpdate(dt){
 if(flash>0)flash=Math.max(0,flash-dt)
 dlStepT+=dt
 // Movimiento suave de conos patrulla desde Nivel 3
 for(const hz of dlHaz){
  hz.t+=dt
  if(hz.t>=Math.max(.38,.78-level*.025)){
   hz.t=0
   const nr=hz.r+(hz.axis==='r'?hz.dir:0),nc=hz.c+(hz.axis==='c'?hz.dir:0)
   if(dlMap[nr]&&dlMap[nr][nc]==='.'){hz.r=nr;hz.c=nc}
   else hz.dir*=-1
  }
  if(!flash&&hz.r===dlP.r&&hz.c===dlP.c){
   flash=1.3
   loseLife(36+dlP.c*36,68+dlP.r*36,'¡Te chocaste un cono!')
   dlP.r=1;dlP.c=1
  }
 }
}
function deliveryScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 const cs=36,ox=18,oy=58
 // Sombra exterior del laberinto
 box(ox-4,oy-4,9*cs+8,10*cs+8,12,'#122a5a33')
 for(let r=0;r<dlMap.length;r++){
  for(let col=0;col<dlMap[0].length;col++){
   const x0=ox+col*cs,y0=oy+r*cs
   if(dlMap[r][col]==='#'){
    box(x0+1,y0+1,cs-2,cs-2,6,grad(y0,cs,p.grassA,p.grassB),navy,2)
   }else{
    box(x0,y0,cs,cs,2,'#fff3db')
    c.strokeStyle='#122a5a14';c.lineWidth=1;c.strokeRect(x0,y0,cs,cs)
   }
  }
 }
 // Monedas estrella
 for(const cn of dlCoins){
  if(cn.got)continue
  place(ox+cn.c*cs+cs/2,oy+cn.r*cs+cs/2,.42,()=>coin(0,0,20))
 }
 // Casas destino
 for(const hm of dlHomes){
  const cx=ox+hm.c*cs+cs/2,cy=oy+hm.r*cs+cs/2,col=dlCols[hm.col%dlCols.length]
  box(cx-13,cy-6,26,19,3,'#fffef4',navy,2)
  path([[cx-16,cy-5],[cx,cy-17],[cx+16,cy-5]],hm.done?'#99aabb':col,navy,2)
  if(hm.done)star(cx,cy+3,6,'#5ed958',navy)
  else box(cx-4,cy+2,8,11,2,'#d99559',navy,1.5)
 }
 // Paquetes para recoger
 for(const pk of dlPacks){
  if(pk.done)continue
  const cx=ox+pk.c*cs+cs/2,cy=oy+pk.r*cs+cs/2,col=dlCols[pk.col%dlCols.length]
  box(cx-11,cy-10,22,20,4,col,navy,2)
  line([cx,cy-10,cx,cy+10],3,'#fff8aa');line([cx-11,cy,cx+11,cy],3,'#fff8aa')
 }
 // Conos patrulla amigables
 for(const hz of dlHaz){
  place(ox+hz.c*cs+cs/2,oy+hz.r*cs+cs/2+3,.52,()=>object('cone'))
 }
 // Mascota original de Lolo en el laberinto
 const lx=ox+dlP.c*cs+cs/2,ly=oy+dlP.r*cs+cs/2
 if(!flash||Math.floor(flash*10)%2){
  c.drawImage($('logo'),250,60,760,655,lx-17,ly-16,34,30)
 }
 if(dlP.carry>=0){
  const col=dlCols[dlP.carry%dlCols.length]
  box(lx+6,ly-18,14,13,3,col,navy,1.8)
  line([lx+13,ly-18,lx+13,ly-5],2,'#fff8aa')
 }
 // Mini flechas de ayuda abajo para celular
 c.font='900 12px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy
 c.fillText(dlP.carry>=0?'¡Llevalo a la casa del mismo color!':'Buscá un paquete de regalo',180,446)
}
function layoutClassBoxes(lv){
 const n=Math.min(6,2+Math.floor(lv/2))
 const items=clPool.slice(0,n)
 const rows=n<=3?1:2
 const topN=rows===1?n:Math.ceil(n/2)
 const botN=rows===1?0:n-topN
 const bh=rows===1?88:66,gap=8,baseY=rows===1?332:298
 const out=[]
 items.forEach((it,idx)=>{
  const r=idx<topN?0:1
  const count=r===0?topN:botN
  const ci=r===0?idx:idx-topN
  const bw=Math.floor((336-(count-1)*gap)/count)
  const ox=Math.floor((360-(count*bw+(count-1)*gap))/2)
  out.push({...it,x:ox+ci*(bw+gap),y:baseY+r*(bh+gap),w:bw,h:bh})
 })
 return out
}
function makeClassifier(lv){
 clBoxes=layoutClassBoxes(lv)
 clDone=0;clGoal=10+lv*2
 spawnClassItem()
}
function spawnClassItem(){
 const pick=clBoxes[Math.floor(Math.random()*clBoxes.length)]
 clCur={kind:pick.kind,x:180,y:58}
}
function classifyPickBox(bx){
 if(!clCur||!bx)return
 if(clCur.kind===bx.kind){
  clDone++
  add(20,bx.x+bx.w/2,bx.y+10,'¡Bien +20!')
 }else{
  loseLife(bx.x+bx.w/2,bx.y+10,'¡Caja equivocada!')
 }
 if(clDone<clGoal&&life>0)spawnClassItem()
 else clCur=null
}
function classifySend(side){
 if(!clBoxes.length)return
 classifyPickBox(side==='left'?clBoxes[0]:clBoxes[clBoxes.length-1])
}
function classifyClick(px,py){
 const hit=clBoxes.find(bx=>px>=bx.x&&px<=bx.x+bx.w&&py>=bx.y&&py<=bx.y+bx.h)
 if(hit)classifyPickBox(hit)
 else if(clBoxes.length===2)classifySend(px<180?'left':'right')
}
function classifierUpdate(dt){
 if(!clCur)return
 const limitY=clBoxes.length<=3?304:272
 // Caída bien larga y tranquila para chicos (N1–N8: ~7 a 11 s; recién desde N9 acelera suave)
 const spd=level<8?(22+level*1.6):Math.min(60,35+(level-8)*2.5)
 clCur.y+=spd*dt
 if(clCur.y>limitY){
  loseLife(180,limitY,'¡Se pasó el juguete!')
  if(life>0)spawnClassItem()
  else clCur=null
 }
}
function classifierScene(){
 const p=dayPalettes[level%dayPalettes.length]
 const limitY=clBoxes.length<=3?326:292
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.2;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((55+t*5)%420-40,70,.75);cloud((265+t*4)%420-40,62,.62)
 // Tobogán/cinta central
 box(136,40,88,limitY-40,18,'#fff4dc',navy,2.6)
 for(let y=64;y<limitY-12;y+=28)line([144,y,216,y],2,'#122a5a22')
 // Piso cálido
 rect(0,limitY,360,480-limitY,grad(limitY,480-limitY,p.grassA,p.grassB,p.grassC))
 rect(0,444,360,36,grad(444,36,p.floorA,p.floorB,p.floorC))
 // Cajas clasificadoras (2 hasta 6 según el nivel)
 for(const bx of clBoxes){
  box(bx.x,bx.y+3,bx.w,bx.h,12,'#122a5a33')
  box(bx.x,bx.y,bx.w,bx.h,12,grad(bx.y,bx.h,bx.c1,bx.c2),navy,2.5)
  const ih=bx.h-24
  box(bx.x+6,bx.y+5,bx.w-12,ih,8,'#fffef4ee',navy,1.6)
  place(bx.x+bx.w/2,bx.y+5+ih/2,Math.min(bx.w,ih)/58,()=>object(bx.kind))
  c.font='900 11px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy
  c.fillText(bx.lbl,bx.x+bx.w/2,bx.y+bx.h-6)
 }
 // Mascota original de Lolo alentando arriba a la derecha
 c.drawImage($('logo'),250,60,760,655,274,64,62,53)
 // Juguete cayendo por la cinta
 if(clCur){
  oval(clCur.x,clCur.y+22,20,5,'#122a5a33')
  place(clCur.x,clCur.y,1.02,()=>object(clCur.kind))
 }
}
function makeSimon(lv){
 layoutSimonPads(lv)
 const len=2+lv // sin límite de niveles ni de secuencia
 siSeq=Array.from({length:len},()=>Math.floor(Math.random()*siPads.length))
 siPos=0;siPhase='show';siLit=-1;siLitT=0;siShowIdx=0;siTimer=.55;siDone=false;siNextT=0
}
function simonClick(px,py){
 if(siPhase!=='input'||siDone)return
 const idx=siPads.findIndex(p=>px>=p.x&&px<=p.x+p.w&&py>=p.y&&py<=p.y+p.h)
 if(idx<0)return
 const pd=siPads[idx]
 siLit=idx;siLitT=.26;siBeep(idx)
 if(idx===siSeq[siPos]){
  siPos++
  add(20,pd.x+pd.w/2,pd.y+pd.h/2,'+20')
  if(siPos>=siSeq.length){
   siDone=true;siPhase='next';siNextT=.95
   add(100,180,230,'¡Nivel '+(level+2)+'!')
   submitScore(9,score)
  }
 }else{
  loseLife(pd.x+pd.w/2,pd.y+pd.h/2,'¡Orden equivocado!')
  if(life>0){siPos=0;siPhase='show';siShowIdx=0;siTimer=.85}
 }
}
function simonUpdate(dt){
 if(siLitT>0){siLitT-=dt;if(siLitT<=0)siLit=-1}
 if(siPhase==='next'){
  siNextT-=dt
  if(siNextT<=0){
   checkpoint=score;level++
   makeSimon(level)
  }
  return
 }
 if(siPhase==='show'){
  siTimer-=dt
  if(siTimer<=0){
   if(siShowIdx<siSeq.length){
    const idx=siSeq[siShowIdx]
    siLit=idx;siLitT=.46;siBeep(idx)
    siShowIdx++
    siTimer=.72
   }else{
    siPhase='input';siLit=-1
   }
  }
 }
}
function simonScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,480,grad(0,480,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.2;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((55+t*5)%420-40,68,.75);cloud((265+t*4)%420-40,60,.62)
 rect(0,398,360,82,grad(398,82,p.grassA,p.grassB,p.grassC))
 // Cartel de turno
 box(58,46,244,34,17,'#fffef4ee',navy,2.4)
 c.font='900 15px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy
 c.fillText(siPhase==='next'?'¡Nivel '+(level+2)+'!':siPhase==='show'?'¡Mirá y escuchá!':'¡Tu turno! ('+siPos+'/'+siSeq.length+')',180,69)
 // Base del tablero musical
 box(26,94,308,308,28,'#fffef4',navy,3.2)
 // 4 botones grandes de colores
 siPads.forEach((pd,i)=>{
  const on=siLit===i
  box(pd.x,pd.y+4,pd.w,pd.h,22,'#122a5a33')
  box(pd.x,pd.y,pd.w,pd.h,22,on?pd.lit:pd.col,on?white:navy,on?4.2:2.8)
  if(on){
   c.save();c.globalAlpha=.45;disk(pd.x+pd.w/2,pd.y+pd.h/2,44,white);c.restore()
  }
  oval(pd.x+42,pd.y+28,22,10,'#ffffff66')
 })
 // Mascota ORIGINAL de Lolo (centro en 4 botones, o arriba a la derecha en 6/8)
 if(siPads.length===4){
  disk(180,252,44,navy);disk(180,252,40,'#fffef4')
  c.drawImage($('logo'),250,60,760,655,148,224,64,55)
 }else{
  c.drawImage($('logo'),250,60,760,655,152,412,56,48)
 }
}
function startRound(){
 score=checkpoint
 count=banner=t=jump=flash=dist=buffer=stuck=launches=shieldT=cardsTimer=cardsCombo=0
 spanJump=.72
 loseMsg=''
 const r=roundInfo(level)
 theme=r[2];focus=0
 limit=levelDuration(level)
 // Metas naturales por juego (sin cronómetro)
 if(mode===0){level=selectedMesa*2;extraBallIdx=0;extraBallPrev=0;goal=extraBallGoals[0]}
 else if(mode===1)goal=500+level*150 // metros de recorrido
 else if(mode===2)goal=400+level*150 // puntos de regalos
 else goal=100
 life=3;x=180;lane=previous=1;next=.5;items=[];pops=[];arms=[.36,.36];cards=makeCards();serve();clear()
 if(mode===3){makeBricks(level);totalBricks=Math.max(1,bricks.length);serveBreakout()}
 if(mode===4){makeBubbles(level);totalBubbles=Math.max(1,bubblesLeft())}
 if(mode===5){makeMemory(level)}
 if(mode===6){makeStacker(level)}
 if(mode===7){makeDelivery(level)}
 if(mode===8){makeClassifier(level)}
 if(mode===9){makeSimon(level)}
 if(mode===0)applyPinMesa(selectedMesa)
}
function fmtTime(sec){
 const s=Math.max(0,Math.ceil(sec)),m=Math.floor(s/60),r=s%60
 return m+':'+(r<10?'0':'')+r
}
function objective(){
 if(mode===0){
  const mesa=pinTables[selectedMesa%pinTables.length].name
  return 'Mesa '+mesa+' · 3 bolas · Próxima bola extra a los '+extraBallTarget()+' pts.'
 }
 if(mode===1){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Recorrido: '+goal+' m hasta la meta.'
 }
 if(mode===3){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Rompé los bloques de juguetes y regalos con tu patineta.'
 }
 if(mode===4){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Limpiá las burbujas juntando 3 iguales. La estrella es comodín.'
 }
 if(mode===5){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Encontrá los '+memTotalPairs+' pares iguales.'
 }
 if(mode===6){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Apilá '+stGoal+' cajas para completar la torre.'
 }
 if(mode===7){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Entregá los '+dlTotal+' paquetes en sus casas.'
 }
 if(mode===8){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Clasificá '+clGoal+' juguetes en sus cajas.'
 }
 if(mode===9){
  return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Repetí la secuencia de '+siSeq.length+' luces.'
 }
 return 'Nivel '+(level+1)+' · '+roundInfo(level)[0]+' · Meta: '+goal+' pts. Doble por '+['los paquetes','las pelotas','los ositos','las estrellas','los globos','las coronas'][level%6]+' con halo.'
}
function serve(){ball={x:328,y:419,u:0,v:0,wait:true,entered:false,cool:0,flip:0,lastHit:t};shieldT=0}
function clear(){taps.left=taps.right=0;held.clear();drag=null;for(let k of ['left','right','action'])$(k).classList.remove('on')}
function dialog(s){
 clear();state=s;$('panel').hidden=s==='play'
 if(s==='play')return
 $('reset').hidden=!['pause','retry'].includes(s)
 $('head').textContent=mode===0&&s==='retry'?'¡Fin de la partida!':({next:'¡Nivel '+(level+1)+' completado!',retry:'¡Probá otra vez!',end:'¡Completaste los niveles!',pause:'Pausa'})[s]||names[mode]
 let recNote=['next','retry','end'].includes(s)?submitScore(mode,score):''
 let result=score+' puntos · Récord '+best[mode]+recNote
 if(s==='ready'){
  $('msg').textContent=hints[mode]+' '+objective()
 }else if(s==='next'){
  const nextInfo=roundInfo(level+1)[0]
  $('msg').textContent=result+' · Sigue Nivel '+(level+2)+' ('+nextInfo+').'
 }else if(s==='retry'){
  $('msg').textContent=(loseMsg?loseMsg+' · ':'')+result+' · '+objective()
 }else if(s==='end'){
  $('msg').textContent='¡Genial! '+result
 }else{
  $('msg').textContent=result+' · '+objective()
 }
 $('go').textContent=({next:'Ir al nivel '+(level+2),retry:mode===0?'Jugar otra vez':'Reintentar nivel',end:'Otra partida',pause:'Seguir'})[s]||'¡Jugar!'
 const mp=$('mesa-picker')
 if(mp){
  mp.hidden=!(mode===0&&(s==='ready'||s==='retry'))
  if(!mp.hidden)renderMesaPicker()
 }
 const pc=$('practice-check'),hp=$('hide-practice')
 if(pc&&hp){
  let hideIntro=false
  try{hideIntro=localStorage.getItem('lolo_hide_intro_'+names[mode])==='1'}catch{}
  pc.hidden=!(mode!==0&&s==='ready'&&!hideIntro)
  if(!pc.hidden)hp.checked=false
 }
 $('go').focus()
}
$('home').onclick=$('back').onclick=menu
$('go').onclick=()=>{
 if(state==='plat-ready'){
  if($('hide-practice')&&$('hide-practice').checked){
   try{localStorage.setItem('lolo_hide_intro_Lolo sobre ruedas','1')}catch{}
  }
  location.href='LOLO-sobre-ruedas.html'
  return
 }
 if(state==='ready'&&$('hide-practice')&&$('hide-practice').checked){
  try{localStorage.setItem('lolo_hide_intro_'+names[mode],'1')}catch{}
 }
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
 if(mode===0&&ball.wait){Object.assign(ball,{wait:false,v:-1030,lastHit:t});shieldT=4.5}
 if(mode===1)buffer=.16
 if(mode===3){
  bballs.forEach(bb=>{if(bb.wait){bb.wait=false;bb.u=(Math.random()>.5?1:-1)*(105+Math.min(70,level*4));bb.v=-(255+Math.min(130,level*7))}})
 }
 if(mode===4)fireBubble()
 if(mode===6)dropStackBox()
 if(mode===7)dlMove(-1,0)
 }else if(mode===1)lane=Math.max(0,Math.min(2,lane+(k==='left'?-1:1)))
 else if(mode===7)dlMove(0,k==='left'?-1:1)
 else if(mode===8)classifySend(k)
}
const down=k=>t<taps[k]||[...held.values()].includes(k)
function release(id){let k=held.get(id);held.delete(id);if(k&&!down(k))$(k).classList.remove('on')}
for(let k of ['left','right','action']){
 $(k).onpointerdown=e=>{e.preventDefault();$(k).setPointerCapture(e.pointerId);press(e.pointerId,k)}
 $(k).onlostpointercapture=e=>release(e.pointerId)
}
$('board').onpointerdown=e=>{
 if(state!=='play')return
 if(mode===2||mode===3){$('board').setPointerCapture(e.pointerId);drag=e.offsetX*360/$('board').clientWidth}
 if(mode===4){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  bAngle=clamp(Math.atan2(py-394,px-180),-Math.PI+.28,-.28)
  $('board').setPointerCapture(e.pointerId);drag=px
 }
 if(mode===5){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  memoryClick(px,py)
 }
 if(mode===6)dropStackBox()
 if(mode===7){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  dlSwipe={x:px,y:py}
  $('board').setPointerCapture(e.pointerId)
 }
 if(mode===8){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  classifyClick(px,py)
 }
 if(mode===9){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  simonClick(px,py)
 }
}
$('board').onpointermove=e=>{
 if(drag==null)return
 const px=e.offsetX*360/$('board').clientWidth
 drag=px
 if(mode===4){
  const py=e.offsetY*480/$('board').clientHeight
  bAngle=clamp(Math.atan2(py-394,px-180),-Math.PI+.28,-.28)
 }
}
$('board').onpointerup=e=>{
 if(mode===4&&drag!=null&&state==='play')fireBubble()
 if(mode===7&&dlSwipe&&state==='play'){
  const px=e.offsetX*360/$('board').clientWidth,py=e.offsetY*480/$('board').clientHeight
  const dx=px-dlSwipe.x,dy=py-dlSwipe.y
  if(Math.hypot(dx,dy)>18){
   if(Math.abs(dx)>Math.abs(dy))dlMove(0,dx>0?1:-1)
   else dlMove(dy>0?1:-1,0)
  }
  dlSwipe=null
 }
 drag=null
}
$('board').onlostpointercapture=()=>{drag=null;dlSwipe=null}
window.onkeydown=e=>{
 if(document.activeElement===$('global-name'))return
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)$('pause').click();return}
 if(mode===7&&state==='play'){
  if(e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();dlMove(-1,0);return}
  if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();dlMove(1,0);return}
  if(e.code==='ArrowLeft'||e.code==='KeyA'){e.preventDefault();dlMove(0,-1);return}
  if(e.code==='ArrowRight'||e.code==='KeyD'){e.preventDefault();dlMove(0,1);return}
 }
 let k={ArrowLeft:'left',ArrowRight:'right',Space:'action',ArrowUp:'action'}[e.code]
 if(k&&state==='play'){e.preventDefault();if(!e.repeat)press(e.code,k)}
}
window.onkeyup=e=>release(e.code)
function add(n,X,Y,label){
 score+=n
 banner=.28
 pops.push({X,Y,n,label,a:.75})
 if(score>best[mode]){best[mode]=score;try{localStorage.setItem(names[mode],score)}catch{}}
 if(mode===0)checkExtraBall()
}
function loseLife(X,Y,reason){
 if(life<=0)return
 life--
 pops.push({X:X||180,Y:Y||260,n:0,label:'-1 ♥',a:.85,bad:true})
 if(life<=0)loseMsg=reason||'¡Sin vidas!'
}
menu()
const walls=[[17,170,17,350],[17,350,76,404],[311,170,311,350],[311,350,252,404],[343,170,343,455],[343,455,311,455]]
for(let i=0;i<24;i++){
 let a=i*Math.PI/24,b=a+Math.PI/24
 walls.push([180-163*Math.cos(a),170-153*Math.sin(a),180-163*Math.cos(b),170-153*Math.sin(b)])
}
const ramps=[[60,230,65,156],[65,156,88,128],[268,230,263,156],[263,156,240,128],[64,315,84,360],[264,315,244,360]]
const stars=[[164,74,22],[112,160,20],[216,160,20],[64,268,15],[264,268,15]]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
function arm(i){
 let s=i?-1:1,a=arms[i],X=i?252:76
 return [X,404,X+s*66*Math.cos(a),404+66*Math.sin(a)]
}
function hit([X,Y,B,D],r,w=0,kick=0){
 let b=ball,dx=B-X,dy=D-Y,q=clamp(((b.x-X)*dx+(b.y-Y)*dy)/(dx*dx+dy*dy||1),0,1)
 let nx=b.x-X-q*dx,ny=b.y-Y-q*dy,d=Math.hypot(nx,ny)
 if(d>=r+10||!d)return false
 nx/=d;ny/=d;b.x+=nx*(r+10-d);b.y+=ny*(r+10-d)
 let vn=(b.u+w*q*dy)*nx+(b.v-w*q*dx)*ny
 if(vn>=0)return false
 let impulse=kick?Math.max(480+level*15,-vn*1.03)-vn:-1.82*vn
 b.u+=nx*impulse;b.v+=ny*impulse
 if(w&&b.v<-100&&t>=(b.flip||0)){b.flip=t+.3;add(100,b.x,b.y)}
 if(kick&&t>=(b.cool||0)){
  b.lastHit=t;b.cool=t+.11
  const pts=(kick-1===focus?200:100)
  add(pts,X,Y,kick-1===focus?'¡x2 +200!':null)
  if(kick-1===focus)focus=(focus+1)%stars.length
 }
 return true
}
function pin(dt){
 let b=ball
 if(shieldT>0)shieldT=Math.max(0,shieldT-dt)
 if(cardsTimer>0){
  cardsTimer-=dt
  if(cardsTimer<=0){
   cards.forEach(cd=>{cd.down=false;cd.hitT=0})
   pops.push({X:164,Y:220,n:0,label:'¡Tarjetas arriba!',a:.85})
  }
 }
 if(!b.wait){
  b.v+=(735+level*16)*dt;b.u*=1-.06*dt;b.x+=dt*b.u;b.y+=dt*b.v
  for(let l of walls)hit(l,4)
  for(let l of ramps)hit(l,7)
  stars.forEach(([X,Y,r],i)=>hit([X,Y,X,Y],r,0,i+1))
  // 3 tarjetas abatibles (drop targets)
  for(let cd of cards){
   if(cd.down)continue
   if(cd.hitT>0)cd.hitT=Math.max(0,cd.hitT-dt)
   const cx=clamp(b.x,cd.x-cd.w/2,cd.x+cd.w/2),cy=clamp(b.y,cd.y-cd.h/2,cd.y+cd.h/2)
   const dx=b.x-cx,dy=b.y-cy,dist=Math.hypot(dx,dy)
   if(dist<11){
    const nx=dist?dx/dist:0,ny=dist?dy/dist:-1
    b.x+=nx*(11-dist);b.y+=ny*(11-dist)
    const vn=b.u*nx+b.v*ny
    if(vn<0){b.u-=1.85*vn*nx;b.v-=1.85*vn*ny}
    cd.down=true;cd.hitT=.25;b.lastHit=t
    add(150,cd.x,cd.y-18,'¡Bajó! +150')
    if(cards.every(k=>k.down)){
     cardsCombo++
     cardsTimer=1.25
     shieldT=Math.max(shieldT,4)
     if(level>=9&&life<3&&cardsCombo%2===0){
      life++
      add(500,164,200,'¡3/3 +500 y +1 ♥!')
     }else{
      add(500,164,200,'¡3/3 BONUS +500!')
     }
    }
   }
  }
  // Salvavidas temporal al inicio de cada bola o al bajar las 3 tarjetas
  if(shieldT>0&&b.y>436&&b.x>88&&b.x<240&&b.v>0){
   b.y=436;b.v=-Math.max(580,Math.abs(b.v)*0.95);b.u+=(164-b.x)*1.2;b.lastHit=t
   pops.push({X:b.x,Y:420,n:0,label:'¡Escudo!',a:.65})
  }
  if(b.y<150&&!b.entered){b.entered=true;b.u=-465-((launches++*47+level*29+t*37)%160);b.lastHit=t}
  if(b.entered&&b.y>125&&b.x>300)hit([311,170,344,143],4)
 }
 for(let i=0;i<2;i++){
  let delta=clamp((down(i?'right':'left')?-.56:.36)-arms[i],-13*dt,8*dt)
  arms[i]+=delta
  hit(arm(i),10,(i?-1:1)*delta/dt)
 }
 let f=Math.max(1,Math.hypot(b.u,b.v)/1120);b.u/=f;b.v/=f
 if(!b.wait){
  stuck=Math.hypot(b.u,b.v)<70?stuck+dt:0
  if(stuck>.65||t-b.lastHit>5){b.lastHit=t;b.v=-540;b.u=b.x<164?170:-170;stuck=0}
  if(b.y>500){loseLife(164,430,'¡Te quedaste sin bolas!');serve();stuck=0}
 }
}
function run(dt){
 jump=Math.max(0,jump-dt);flash=Math.max(0,flash-dt)
 const skate=mode===1
 // Ritmo relajado y progresivo a lo largo de los 30 niveles
 const speed=skate?(112+Math.min(130,5.5*level)):(82+Math.min(95,4.2*level))
 dist+=speed*dt
 x=clamp(x+(skate?clamp(180+100*(lane-1)-x,-560*dt,560*dt):drag!=null?clamp(drag-x,-640*dt,640*dt):dt*340*(down('right')-down('left'))),42,318)
 if(buffer>0&&!jump){jump=spanJump=.72;buffer=0}
 buffer=Math.max(0,buffer-dt)
 if(t>=next){
  if(skate){
   let pattern=patterns[level%patterns.length],key=pattern[count%pattern.length]
   if(level===0&&count>0&&count%6===5)key='c'
   else if(level===0)key=count%4===2?'r':count%4===3?'g':'s'
   let track=count===0?1:clamp(previous+Math.floor(Math.random()*3)-1,0,2)
   const map={s:'star',r:'ramp',g:'gift',c:'cone',b:'barrier',p:'puddle',k:'crate'}
   let kind=map[key]||'star'
   // Variedad progresiva de obstáculos según el nivel
   if(kind==='barrier'&&level<1)kind='cone'
   if(kind==='puddle'&&level<2)kind='star'
   if(kind==='crate'&&level<3)kind='cone'
   // Desde Nivel 10, si falta una vida aparece un corazón extra
   if(level>=9&&life<3&&count>0&&count%14===0&&!['cone','barrier','crate'].includes(kind))kind='heart'
   items.push({row:count,kind,x:80+100*track,y:72})
   if(['cone','barrier','crate'].includes(kind)){
    previous=track===1?(count%2?0:2):1
    items.push({row:count,kind:count%3?'star':'gift',x:80+100*previous,y:72})
    if(level>=10&&count%4===1)items.push({row:count,kind:'cone',x:80+100*(3-track-previous),y:72})
   }else previous=track
  }else{
   const poolCount=Math.min(toys.length,3+Math.floor(level/2))
   const giveHeart=level>=9&&life<3&&count>0&&count%12===0
   let k=count%3===0?(level%poolCount):Math.floor(Math.random()*poolCount)
   const maxJump=level<=1?115:Math.min(240,130+7*level)
   let a=count?clamp(previous+(Math.random()-.5)*2*maxJump,58,302):180
   previous=a
   items.push({kind:giveHeart?'heart':toys[k],x:a,origin:a,y:-20,bonus:!giveHeart&&k===(level%poolCount),phase:count})
  }
  count++
  next=t+(skate?Math.max(.68,1.58-.03*level):Math.max(.65,1.48-.028*level))
 }
 for(let o of items){
  o.y+=speed*dt
  if(!skate&&level>=3)o.x=clamp(o.origin+Math.min(28,(level-2)*2.4)*Math.sin(o.y*.015+o.phase),46,314)
  if(o.y>=(skate?366:336)&&o.y<=(skate?418:418)&&Math.abs(o.x-x)<(skate?40:58)){
   const isBad=o.kind==='cone'||o.kind==='barrier'||o.kind==='crate'
   if(isBad){
    if(!jump&&!flash){loseLife(o.x,360,'¡Chocaste 3 obstáculos!');flash=1.35}
   }else if(o.kind==='puddle'){
    if(!jump){score=Math.max(checkpoint,score-5);pops.push({X:o.x,Y:360,n:0,label:'¡Splash!',a:.7})}
   }else if(o.kind==='heart'){
    if(life<3)life++
    add(25,o.x,o.y-50,'¡+1 ♥!')
   }else{
    if(o.kind==='ramp')jump=spanJump=.88
    const pts=o.kind==='ramp'?25:o.kind==='crown'?30:o.kind==='gift'?15:o.bonus?20:10
    add(pts,o.x,o.y-50,o.kind==='ramp'?'¡Rampa +25!':o.kind==='crown'?'¡Corona +30!':o.bonus?'¡Doble +'+pts+'!':null)
   }
   if(skate)for(let other of items)if(other.row===o.row)other.y=600
   o.y=600
  }
  if(!skate&&o.y>436&&o.y<520){
   if(o.kind!=='heart'&&!flash){loseLife(o.x,410,'¡Se cayeron 3 regalos!');flash=.9}
   o.y=600
  }
 }
 items=items.filter(o=>o.y<510)
}
const cyan='#54faff',navy='#122a5a',gold='#ffd836',white='#ffffff'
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
function star(a,b,r,fill=gold,stroke=white){
 path(Array.from({length:10},(_,i)=>[a+Math.sin(i*.6283)*r*(i%2?.49:1),b-Math.cos(i*.6283)*r*(i%2?.49:1)]),fill,stroke,2)
}
function rect(a,b,w,h,color){c.fillStyle=color;c.fillRect(a,b,w,h)}
const loadImage=name=>{let im=new Image;im.src='assets/'+name;return im}
const poses=loadImage('poses.png'),sky=[0,1,2,3].map(i=>loadImage('sky'+i+'.webp'))
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function box(x,y,w,h,r,f,s,lw=2){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()
 if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}
}
function oval(x,y,w,h,f){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=f;c.fill()}
function place(a,b,z,fn){c.save();c.translate(a,b);c.scale(z,z);fn();c.restore()}
function cloud(a,b,s=1){
 place(a,b,s,()=>{
  c.fillStyle='#ffffffef'
  disk(-18,4,13,'#ffffffef');disk(0,-4,17,'#ffffffef');disk(18,4,13,'#ffffffef');rect(-18,2,36,15,'#ffffffef')
 })
}
function miniShop(x,y,w,h,label,awningA,awningB){
 box(x,y,w,h,4,'#fff0d4',navy,2)
 box(x+6,y+h-26,w-12,26,3,'#8bd6ff',navy,1.8)
 // puerta
 box(x+w/2-9,y+h-24,18,24,2,'#d99559',navy,1.6)
 // toldo rayado
 const n=5,sw=w/n
 for(let i=0;i<n;i++){
  box(x+i*sw-1,y+12,sw+2,11,4,i%2?awningB:awningA,navy,1.5)
 }
 // cartel
 box(x+4,y-8,w-8,18,5,'#fffdf2',navy,2)
 c.font='900 10px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy
 c.fillText(label,x+w/2,y+4.5)
}
function coin(a,b,r){
 disk(a,b+2,r+1.5,navy);disk(a,b,r+1.5,navy)
 disk(a,b,r,grad(b-r,2*r,'#fff988','#ffb90b','#e57b09','#ffe242'))
 disk(a,b,r*.78,'#df7f0d');disk(a,b+1,r*.72,'#ffbb1c')
 star(a,b,r*.62,'#fff999','#ffffff');oval(a-r*.38,b-r*.66,r*.23,1.5,white)
}
function object(kind){
 if(kind==='star'){coin(0,-5,20);return}
 if(kind==='cone'){
  box(-24,9,48,12,5,'#b83a14',navy,2.2);box(-23,7,46,9,4,'#ff8c28')
  let g=c.createLinearGradient(-15,0,15,0)
  ;['#e5380a','#ff9825','#ff5216','#c22911'].forEach((v,i)=>g.addColorStop(i/3,v))
  path([[-16,10],[-4,-30],[4,-30],[16,10],[9,13],[-9,13]],g,navy,2.2)
  for(let y of [-20,-5]){
   let a=4+(30+y)*.3
   path([[-a,y],[0,y+2],[a,y],[a+2,y+7],[0,y+9],[-a-2,y+7]],grad(y,9,white,'#d9ecff'),navy,1.2)
  }
  oval(0,-30,4,2,'#ffbe43')
 }else if(kind==='ramp'){
  path([[-36,22],[-27,-24],[27,-24],[36,22]],grad(-24,46,'#ffe966','#ffbb1c','#ff8f14'),navy,3)
  for(let s of [-1,1])line([s*32,19,s*25,-21],3.5,white)
  for(let j of [-9,5,17])path([[-16,j],[0,j-9],[16,j],[16,j+4],[0,j-3],[-16,j+4]],white,navy,1.2)
 }else if(kind==='gift'){
  let f=grad(-16,36,'#ff8aad','#fa2668','#c41456')
  box(-19,-10,38,32,5,f,navy,2.2);box(-21,-15,42,11,4,f,navy,2.2)
  box(-5,-15,10,37,1,grad(-15,37,'#fff977','#ffb018','#ffe735'),navy,1.5)
  for(let s of [-1,1]){
   c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(s*18,-40,s*25,-12,0,-15);c.strokeStyle='#ffd12a';c.lineWidth=6;c.stroke()
   c.strokeStyle=navy;c.lineWidth=1.5;c.stroke()
  }
  orb(0,-15,6,gold,'#ee8a00')
 }else if(kind==='ball'){
  disk(0,0,23,navy);orb(0,0,21,'#49ddff','#1f4cd4')
  c.beginPath();c.arc(0,0,15,-1.8,1.4);c.strokeStyle='#ff4867';c.lineWidth=7;c.stroke();star(-4,-1,10)
 }else if(kind==='balloon'){
  line([0,18,0,34],2.5,navy);oval(0,0,16,20,navy);oval(0,0,14,18,grad(-18,36,'#ffb3e1','#ff4fa3','#c91c74'));oval(-5,-7,4,6,'#ffffff88')
 }else if(kind==='crown'){
  path([[-20,12],[-22,-12],[-8,-2],[0,-18],[8,-2],[22,-12],[20,12]],grad(-18,30,'#fff585','#ffca1a','#e08a00'),navy,2.6)
  disk(-12,3,3,'#ff4a6e');disk(0,3,3.5,'#42d6ff');disk(12,3,3,'#62e056')
 }else if(kind==='barrier'){
  box(-28,2,56,14,4,'#fff4d6',navy,2.2)
  for(let i=-24;i<24;i+=14)path([[i,2],[i+8,2],[i+2,16],[i-6,16]],'#ff4252')
  for(let s of [-1,1])box(s*22-3,-6,6,26,2,'#8c5230',navy,1.8)
 }else if(kind==='puddle'){
  oval(0,12,28,11,navy);oval(0,12,26,9,grad(3,18,'#a3e8ff','#3fb5ff'));oval(-8,9,8,2.5,'#ffffffaa')
 }else if(kind==='crate'){
  box(-20,-16,40,36,4,grad(-16,36,'#f0b36a','#c47936'),navy,2.4)
  line([-16,-12,16,12],3,'#8a4f1f');line([16,-12,-16,12],3,'#8a4f1f')
 }else if(kind==='heart'){
  disk(0,0,22,'#ff9cb566')
  c.beginPath();c.moveTo(0,16)
  c.bezierCurveTo(-22,2,-22,-18,0,-7)
  c.bezierCurveTo(22,-18,22,2,0,16);c.closePath()
  c.fillStyle=grad(-16,32,'#ff8aa8','#ff2d55','#c91038');c.fill()
  c.strokeStyle=navy;c.lineWidth=2.5;c.stroke()
  oval(-7,-6,4,2.5,'#ffffffaa')
 }else{
  const fur=(a,b,r)=>{disk(a,b,r+1.6,navy);orb(a,b,r,'#ffc878','#b85e2a')}
  fur(0,10,14)
  for(let s of [-1,1]){fur(s*13,-18,8);fur(s*11,19,8);fur(s*15,6,6)}
  fur(0,-7,18);oval(0,-1,9,6,'#ffebbf')
  for(let s of [-1,1]){disk(s*7,-9,2.6,'#361633');disk(s*7-.7,-10,1,white)}
  oval(0,-4,3.6,2.4,'#441934');line([-7,10,7,10],5,'#ff3864')
 }
}
const dayPalettes=[
 {skyA:'#4ec3ff',skyB:'#9be4ff',skyC:'#dff7ff',grassA:'#9be36b',grassB:'#68c254',grassC:'#409c48',awnA:'#ff4e78',awnB:'#39a9ff',floorA:'#f2cfa4',floorB:'#dfaa78',floorC:'#c98c5c',shopL:'JUGUETES',shopR:'LOLO'},
 {skyA:'#ff9fb8',skyB:'#ffd1df',skyC:'#fff0f5',grassA:'#b4ea7a',grassB:'#75cc5c',grassC:'#489e47',awnA:'#a370ff',awnB:'#ff8c42',floorA:'#f8d9c4',floorB:'#e7b6a2',floorC:'#d09480',shopL:'REGALOS',shopR:'CAFÉ'},
 {skyA:'#62d6d0',skyB:'#aef0ec',skyC:'#e8fffe',grassA:'#8de39e',grassB:'#53c47e',grassC:'#33945f',awnA:'#ffca28',awnB:'#26b0ff',floorA:'#e8dec2',floorB:'#d4c39c',floorC:'#b8a279',shopL:'PARQUE',shopR:'LOLO'},
 {skyA:'#ffa85c',skyB:'#ffd394',skyC:'#fff2d4',grassA:'#b7df6a',grassB:'#7fbc4f',grassC:'#4f913d',awnA:'#ff5a7a',awnB:'#5c7cfa',floorA:'#f5caa0',floorB:'#de9e6f',floorC:'#c27d50',shopL:'FERIA',shopR:'JUGUETES'},
 {skyA:'#73b4ff',skyB:'#b8dbff',skyC:'#edf6ff',grassA:'#8ae0b8',grassB:'#4ec292',grassC:'#2e8f6b',awnA:'#ff6ec4',awnB:'#ffbe2e',floorA:'#e6e0f8',floorB:'#cbc0ea',floorC:'#ab9bd6',shopL:'LIBROS',shopR:'LOLO'}
]
function road(){
 const p=dayPalettes[level%dayPalettes.length]
 // Cielo que cambia en cada nivel estilo Lolo sobre ruedas
 rect(0,0,360,148,grad(0,148,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.26;c.drawImage(sky[roundInfo(level)[1]],140+20*Math.sin(t*.3),0,1000,450,0,0,360,148);c.restore()
 cloud((65+t*8)%420-40,58,.9);cloud((245+t*6)%420-40,48,.75);cloud((160+t*5)%420-40,88,.62)
 // Pasto luminoso
 rect(0,145,360,335,grad(145,335,p.grassA,p.grassB,p.grassC))
 const half=y=>44+.51*(y-145)
 function strip(a,b,y1,y2,f){
  path([[180+a*half(y1),y1],[180+b*half(y1),y1],[180+b*half(y2),y2],[180+a*half(y2),y2]],f)
 }
 // Vereda cálida y calzada gris limpia
 strip(-1.28,1.28,145,480,'#e8d4b7')
 strip(-1.09,1.09,145,480,navy)
 strip(-1,1,145,480,grad(145,335,'#9cb2c9','#748ba6','#4d6482'))
 strip(-.33,.33,145,480,'#ffffff1c')
 for(let s of [-1,1]){
  strip(s*.97,s,145,480,white)
  for(let i=0;i<8;i++){
   let u=((dist/360+i/8)%1),y=145+345*u**1.55
   strip(.32*s,.34*s,y,y+5+28*u,'#ffffffee')
   strip(s,s*1.07,y,y+5+22*u,i%2?'#ff5268':'#ffde4d')
   if(i%2&&y<320)place(180+s*half(y)*1.42,y,.28+u*.92,()=>{
    oval(0,0,22,5,'#122a5a44')
    if(i===3){
     miniShop(-26,-62,52,62,s<0?p.shopR:p.shopL,s<0?p.awnB:p.awnA,white)
    }else{
     line([0,0,0,-48],8,'#8c5230')
     for(let [a,b,r] of [[0,-52,23],[-14,-41,15],[14,-42,16],[0,-64,16]]){disk(a,b,r+1.6,navy);disk(a,b,r,grad(b-r,r*2,'#cbf56e','#6bc445','#2c8a3f'))}
    }
   })
  }
 }
}
function storeScene(){
 const p=dayPalettes[level%dayPalettes.length]
 // Plaza abierta que cambia cielo, vereda, toldos y locales por nivel
 rect(0,0,360,340,grad(0,340,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.24;c.drawImage(sky[roundInfo(level)[1]],200,0,860,450,0,0,360,320);c.restore()
 cloud((70+t*7)%420-40,72,.88);cloud((260+t*5)%420-40,62,.72);cloud((170+t*6)%420-40,122,.6)
 // Arbustos verdes de fondo
 for(let bx of [118,165,215,250]){disk(bx,312,26,navy);disk(bx,312,24,p.grassB);disk(bx-6,304,10,p.grassA)}
 // Locales a ambos lados
 miniShop(8,148,88,186,p.shopL,p.awnA,white)
 miniShop(264,148,88,186,p.shopR,p.awnB,white)
 // Ositos, regalos, globos y coronas en vidriera según el nivel
 const showcase=['toy','gift','ball','balloon','crown']
 for(let [tx,ty,k] of [[30,276,showcase[level%5]],[64,276,showcase[(level+1)%5]],[290,276,showcase[(level+2)%5]],[324,276,showcase[(level+3)%5]]]){
  place(tx,ty,.55,()=>object(k))
 }
 // Vereda y cordón cálido de ladrillos
 rect(0,330,360,150,grad(330,150,p.floorA,p.floorB,p.floorC))
 rect(0,326,360,8,'#fff0cc');line([0,326,360,326],2.5,navy);line([0,334,360,334],2,navy)
 for(let i=-6;i<=6;i++)line([180+34*i,334,180+70*i,480],2,'#122a5a26')
 for(let j of [356,390,432,475])line([0,j,360,j],2,'#122a5a22')
 // Estantes/cajones chiquitos a los costados con juguetes
 for(let a of [0,318]){
  box(a,298,42,36,4,'#d99352',navy,2)
  place(a+21,286,.58,()=>object(showcase[(level+(a?4:0))%5]))
 }
 // Toldo decorativo en la parte superior, despejado debajo de la barra
 for(let i=0;i<10;i++){
  let f=i%2?white:p.awnA
  box(i*36,24,36,34,12,f,navy,2)
 }
}
function scene(){
 const skate=mode===1
 if(skate)road();else storeScene()
 for(let o of items){
  const y=skate?145+(o.y-72)*.777:o.y,z=skate?.34+.66*(y-145)/245:1
  place(skate?180+(o.x-180)*z:o.x,y,z,()=>{
   if(skate)oval(0,19,27,6,'#122a5a55')
   c.shadowColor='#122a5a44';c.shadowBlur=4;c.shadowOffsetY=3
   if(!skate)c.rotate(.12*Math.sin(t*3+o.x))
   if(o.bonus){disk(0,0,30+2.5*Math.sin(t*6),'#fff17699');c.shadowColor=gold;c.shadowBlur=12}
   object(o.kind)
  })
 }
 let h=skate?100:114,up=jump>0&&spanJump>0?105*Math.sin(Math.PI*jump/spanJump):0,pose=jump?6+Math.min(3,Math.floor(up/27)):[0,1,2,3,4,5,4,3,2,1][Math.floor(t*9)%10]
 oval(x,421,38-up*.15,7,'#122a5a50')
 if(!flash||Math.floor(flash*10)%2)c.drawImage(poses,224*pose,0,224,256,x-h*.4375,429-h-up,h*.875,h)
}
function brickLine(l,w){
 line(l,w+5,navy);line(l,w,'#d16f3b');line(l,w-5,'#ee9358')
}
function drawCards(){
 for(let cd of cards){
  const drop=cd.down?11:0
  if(cd.down){
   // ranura donde bajó la tarjeta
   box(cd.x-cd.w/2,cd.y+cd.h/2-6,cd.w,9,4,'#122a5a66',navy,1.8)
  }
  box(cd.x-cd.w/2,cd.y-cd.h/2+drop,cd.w,cd.h-(cd.down?12:0),6,cd.down?'#8ba4be':grad(cd.y-cd.h/2,cd.h,cd.hi,cd.col),navy,2.6)
  if(!cd.down){
   star(cd.x,cd.y+1,9.5,'#fff999',navy)
  }
 }
}
function table(){
 const m=pinTables[Math.floor(level/2)%pinTables.length]
 // Cielo soleado y pasto de fondo
 rect(0,0,360,480,grad(0,480,m.skyTop,m.skyBot))
 rect(0,95,360,385,grad(95,385,m.grass,m.grassDark))
 cloud(52,54,.65);cloud(298,48,.58)
 // Locales pequeños arriba del tablero
 miniShop(34,54,68,54,m.shops[0],'#ff5a7a',white)
 miniShop(248,54,68,54,m.shops[1],'#3da8ff',white)
 // Borde exterior de ladrillo / madera y campo de juego claro
 c.save()
 c.beginPath();c.arc(180,170,166,Math.PI,0);c.lineTo(346,458);c.lineTo(14,458);c.closePath()
 c.fillStyle=m.trim;c.fill();c.lineWidth=4;c.strokeStyle=navy;c.stroke()
 c.beginPath();c.arc(180,170,158,Math.PI,0);c.lineTo(338,452);c.lineTo(22,452);c.closePath()
 c.fillStyle=grad(20,440,m.board,m.board2);c.fill();c.lineWidth=2.5;c.strokeStyle=navy;c.stroke()
 c.restore()
 // Logo sutil de Lolo en la mesa
 c.save();c.globalAlpha=.26
 c.drawImage($('logo'),230,36,794,1160,108,266,112,148)
 c.restore()
 // Paredes con estilo ladrillo/barrio
 for(let l of walls)brickLine(l,10)
 // Luces de arco superior
 for(let i=0;i<11;i++){
  let a=(i+.5)*Math.PI/11
  disk(180-149*Math.cos(a),170-140*Math.sin(a),4,navy)
  disk(180-149*Math.cos(a),170-140*Math.sin(a),2.8,i%2?gold:white)
 }
 // Rampas / guías laterales amarillas-ladrillo
 for(let l of ramps){
  line(l,20,navy);line(l,15,'#ffcf33');line(l,9,'#fff28f')
 }
 // 3 tarjetas abatibles en el medio
 drawCards()
 // Estrellas parachoques
 stars.forEach(([a,b,r],i)=>{
  if(i===focus)disk(a,b,r+8+2.5*Math.sin(t*7),'#ffe246aa')
  disk(a,b+4,r+3,navy)
  disk(a,b,r+2.5,navy)
  orb(a,b,r,m.starCols[0],m.starCols[1])
  star(a,b,r*.64,white,navy)
 })
 // Escudo salvavidas temporal
 if(shieldT>0){
  c.save();c.globalAlpha=Math.min(1,shieldT)*(.65+.35*Math.sin(t*12))
  box(90,432,148,10,5,grad(432,10,'#9fffe0','#2bd999'),navy,2)
  c.restore()
 }
 // Paletas amarillas con borde azul marino
 for(let i=0;i<2;i++){
  let l=arm(i);line(l,26,navy);line(l,21,'#ff9b14');line(l,15,'#ffe84a')
  let [a,b,d,e]=l;line([a,b-4,d,e-4],3.5,'#fffcb0');disk(a,b,8,navy);orb(a,b,5.5,'#57d5ff','#1c6ad4')
 }
 // Resorte carril derecho
 for(let i=0;i<4;i++)line([319,436+i*5,336,436+i*5],3,navy)
 for(let i=0;i<7;i++)disk(327,212+i*26,2.5,navy)
 // Bola plateada brillante
 oval(ball.x+1,ball.y+5,11,9,'#122a5a44')
 disk(ball.x,ball.y,11,navy)
 disk(ball.x,ball.y,9.2,grad(ball.y-9,18,'#9fb7d8',white,'#d6ecff','#46648c',white))
 oval(ball.x-3,ball.y-4,3.5,2,white)
}
function breakout(dt){
 if(wideT>0){wideT=Math.max(0,wideT-dt);if(!wideT)padW=92}
 if(slowT>0)slowT=Math.max(0,slowT-dt)
 const half=padW/2
 x=clamp(x+(drag!=null?clamp(drag-x,-700*dt,700*dt):dt*360*(down('right')-down('left'))),half+8,352-half)
 const padY=384,padH=13
 const speedMul=slowT>0?.68:1
 for(let bb of bballs){
  if(bb.wait){bb.x=x;bb.y=padY-12;continue}
  bb.x+=bb.u*speedMul*dt;bb.y+=bb.v*speedMul*dt
  if(bb.x<12){bb.x=12;bb.u=Math.abs(bb.u)}
  if(bb.x>348){bb.x=348;bb.u=-Math.abs(bb.u)}
  if(bb.y<40){bb.y=40;bb.v=Math.abs(bb.v)}
  // Rebote en la patineta que sostiene Lolo sobre la cabeza
  if(bb.v>0&&bb.y+9>=padY-padH/2&&bb.y-9<=padY+padH/2&&Math.abs(bb.x-x)<=half+7){
   bb.y=padY-padH/2-9
   const hitPos=clamp((bb.x-x)/half,-1,1)
   const spd=Math.min(430,Math.max(270,Math.hypot(bb.u,bb.v)*1.02))
   bb.u=hitPos*spd*0.78
   bb.v=-Math.sqrt(Math.max(120*120,spd*spd-bb.u*bb.u))
   pops.push({X:bb.x,Y:padY-18,n:0,label:'¡Pum!',a:.35})
  }
  // Colisión con bloques
  for(let i=bricks.length-1;i>=0;i--){
   const br=bricks[i]
   const cx=clamp(bb.x,br.x,br.x+br.w),cy=clamp(bb.y,br.y,br.y+br.h)
   const dx=bb.x-cx,dy=bb.y-cy
   if(dx*dx+dy*dy<=81){
    if(Math.abs(dx)>Math.abs(dy))bb.u=-bb.u;else bb.v=-bb.v
    br.hp--
    if(br.hp<=0){
     add(br.maxHp>1?25:15,br.x+br.w/2,br.y+10)
     let pw=br.power
     if(!pw&&level>=9&&life<3&&Math.random()<.12)pw='heart'
     if(pw)powers.push({x:br.x+br.w/2,y:br.y+br.h/2,kind:pw})
     bricks.splice(i,1)
    }else{
     add(10,br.x+br.w/2,br.y+10,'¡Crack!')
    }
    break
   }
  }
 }
 // Eliminar bolas que cayeron abajo
 bballs=bballs.filter(bb=>bb.y<495)
 if(!bballs.length){
  loseLife(x,420,'¡Se cayeron las 3 bolas!')
  if(life>0)serveBreakout()
 }
 // Poderes cayendo
 for(let pw of powers){
  pw.y+=115*dt
  if(pw.y>=padY-16&&pw.y<=padY+52&&Math.abs(pw.x-x)<=half+20){
   if(pw.kind==='wide'){wideT=12;padW=138;add(30,x,padY-26,'¡Patineta larga!')}
   else if(pw.kind==='slow'){slowT=10;add(30,x,padY-26,'¡Pelota lenta!')}
   else if(pw.kind==='multi'){
    if(bballs.length<3){
     const ref=bballs[0]||{x,y:padY-12,u:120,v:-260}
     bballs.push({x:ref.x,y:ref.y,u:-ref.u||130,v:-Math.abs(ref.v||260),wait:false})
    }
    add(40,x,padY-26,'¡Multibola!')
   }else if(pw.kind==='heart'){
    if(life<3)life++
    add(40,x,padY-26,'¡+1 ♥!')
   }
   pw.y=600
  }
 }
 powers=powers.filter(pw=>pw.y<520)
}
function drawLoloPaddle(){
 const half=padW/2,padY=384,lx=x
 oval(lx,465,30,6,'#122a5a44')
 // Mascota ORIGINAL de Lolo (assets/lolo.png, sin el texto de abajo)
 const lw=82,lh=72
 c.drawImage($('logo'),250,60,760,655,lx-lw/2,padY+4,lw,lh)
 // Patineta sobre la cabeza (es la barra!)
 box(lx-half,padY-7,padW,13,6,grad(padY-7,13,wideT>0?'#fff585':'#ffe84a',wideT>0?'#ff9b14':'#ffb514'),navy,2.8)
 // Rueditas chiquitas a los lados
 for(let sx of [-half+12,half-12]){disk(lx+sx,padY+8,4.2,navy);disk(lx+sx,padY+8,2.2,'#49d8ff')}
}
function breakoutScene(){
 const p=dayPalettes[level%dayPalettes.length]
 rect(0,0,360,360,grad(0,360,p.skyA,p.skyB,p.skyC))
 c.save();c.globalAlpha=.24;c.drawImage(sky[roundInfo(level)[1]],180,0,900,450,0,0,360,340);c.restore()
 cloud((60+t*6)%420-40,78,.82);cloud((260+t*5)%420-40,66,.7)
 // Locales de fondo bajitos
 miniShop(12,248,74,108,p.shopL,p.awnA,white)
 miniShop(274,248,74,108,p.shopR,p.awnB,white)
 rect(0,350,360,130,grad(350,130,p.grassA,p.grassB,p.grassC))
 rect(0,418,360,62,grad(418,62,p.floorA,p.floorB,p.floorC))
 line([0,418,360,418],2.5,navy)
 // Bloques de juguetes y regalos
 for(let br of bricks){
  box(br.x,br.y+3,br.w,br.h,6,'#122a5a44')
  box(br.x,br.y,br.w,br.h,6,grad(br.y,br.h,br.c1,br.c2),navy,2.2)
  if(br.maxHp>1&&br.hp===2){box(br.x+3,br.y+3,br.w-6,br.h-6,4,null,white,1.8)}
  if(br.power){
   disk(br.x+br.w/2,br.y+br.h/2,6.5,navy);disk(br.x+br.w/2,br.y+br.h/2,4.5,'#fff48a')
  }else if(br.kind==='star'){
   star(br.x+br.w/2,br.y+br.h/2,6,'#fff999',navy)
  }else{
   line([br.x+br.w/2,br.y+2,br.x+br.w/2,br.y+br.h-2],3,'#ffffff88')
  }
 }
 // Poderes cayendo
 for(let pw of powers){
  if(pw.kind==='heart'){place(pw.x,pw.y,.58,()=>object('heart'));continue}
  const col={wide:'#ffcf33',multi:'#59d4ff',slow:'#93f06e'}[pw.kind]||'#ffcf33'
  const txt={wide:'↔',multi:'×2',slow:'⏱'}[pw.kind]||'★'
  disk(pw.x,pw.y,13,navy);disk(pw.x,pw.y,10.5,col)
  c.font='900 12px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillStyle=navy;c.fillText(txt,pw.x,pw.y+4)
 }
 // Lolo con la patineta sobre la cabeza
 drawLoloPaddle()
 // Bolas
 for(let bb of bballs){
  disk(bb.x,bb.y,9.5,navy)
  disk(bb.x,bb.y,7.8,grad(bb.y-8,16,'#fff8a8',white,'#b8dcff','#3f6294',white))
  oval(bb.x-2.5,bb.y-3,2.5,1.5,white)
 }
 if(bballs.some(bb=>bb.wait)&&state==='play'){
  box(84,316,192,26,13,'#fff38c',navy,2.5);c.fillStyle=navy;c.font='900 13px "Trebuchet MS",sans-serif';c.textAlign='center';c.fillText('Tocá Lanzar o Espacio',180,334)
 }
}
let last=0,acc=0
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(state!=='menu'&&state!=='plat-ready'){
  if(state==='play'){
   acc+=dt
   while(acc>=1/240){
    acc-=1/240;t+=1/240
    if(mode===9)simonUpdate(1/240)
    else if(mode===8)classifierUpdate(1/240)
    else if(mode===7)deliveryUpdate(1/240)
    else if(mode===6)stackerUpdate(1/240)
    else if(mode===5)memoryUpdate(1/240)
    else if(mode===4)bubblesUpdate(1/240)
    else if(mode===3)breakout(1/240)
    else if(mode)run(1/240)
    else pin(1/240)
    // Objetivos naturales por juego (sin cronómetro)
    const cleared=(mode===1&&(dist/16)>=goal)||(mode===2&&(score-checkpoint)>=goal)||(mode===3&&!bricks.length)||(mode===4&&!bubblesLeft())||(mode===5&&memPairs>=memTotalPairs)||(mode===6&&stBoxes.length-1>=stGoal)||(mode===7&&dlDone>=dlTotal)||(mode===8&&clDone>=clGoal)
    if(cleared){dialog(level===TOTAL_LEVELS-1?'end':'next');break}
    if(!life){if(!loseMsg)loseMsg='¡Sin vidas!';dialog('retry');break}
   }
   banner-=dt;pops=pops.filter(p=>(p.a-=dt)>0)
  }
  rect(0,0,360,480,'#62c8ff')
  if(mode===9)simonScene()
  else if(mode===8)classifierScene()
  else if(mode===7)deliveryScene()
  else if(mode===6)stackerScene()
  else if(mode===5)memoryScene()
  else if(mode===4)bubblesScene()
  else if(mode===3)breakoutScene()
  else if(mode)scene()
  else table()
  // Textos flotantes de puntaje / bonus
  c.font='900 19px "Trebuchet MS",sans-serif';c.textAlign='center'
  for(let p of pops){
   const txt=p.label||('+'+p.n),py=p.Y-60*(.85-p.a)
   c.lineWidth=4.5;c.strokeStyle=navy;c.strokeText(txt,p.X,py)
   c.fillStyle=p.bad?'#ff6b85':p.label?'#fff066':white;c.fillText(txt,p.X,py)
  }
  const rInfo=roundInfo(level)
  const color=rInfo[3]
  let barLabel='',barRatio=0
  if(mode===0){
   const nextB=extraBallTarget()
   barLabel='Bola extra: '+nextB
   barRatio=clamp((score-extraBallPrev)/(nextB-extraBallPrev||1),0,1)
  }else if(mode===1){
   const m=Math.min(goal,Math.floor(dist/16))
   barLabel=rInfo[0]+' · '+m+'/'+goal+' m 🏁'
   barRatio=clamp(m/goal,0,1)
  }else if(mode===2){
   const earned=Math.max(0,score-checkpoint)
   barLabel=rInfo[0]+' · '+earned+'/'+goal+' pts'
   barRatio=clamp(earned/goal,0,1)
  }else if(mode===3){
   barLabel=rInfo[0]+' · '+bricks.length+' bloques'
   barRatio=clamp((totalBricks-bricks.length)/totalBricks,0,1)
  }else if(mode===4){
   const leftB=bubblesLeft()
   barLabel=rInfo[0]+' · '+leftB+' burbujas'
   barRatio=clamp((totalBubbles-leftB)/totalBubbles,0,1)
  }else if(mode===5){
   barLabel=rInfo[0]+' · '+memPairs+'/'+memTotalPairs+' pares'
   barRatio=clamp(memPairs/Math.max(1,memTotalPairs),0,1)
  }else if(mode===6){
   const built=Math.max(0,stBoxes.length-1)
   barLabel=rInfo[0]+' · '+built+'/'+stGoal+' cajas'
   barRatio=clamp(built/Math.max(1,stGoal),0,1)
  }else if(mode===7){
   barLabel=rInfo[0]+' · '+dlDone+'/'+dlTotal+' entregas'
   barRatio=clamp(dlDone/Math.max(1,dlTotal),0,1)
  }else if(mode===8){
   barLabel=rInfo[0]+' · '+clDone+'/'+clGoal+' ordenados'
   barRatio=clamp(clDone/Math.max(1,clGoal),0,1)
  }else if(mode===9){
   barLabel=rInfo[0]+' · '+siPos+'/'+siSeq.length+' luces'
   barRatio=clamp(siPos/Math.max(1,siSeq.length),0,1)
  }
  // Barra superior de progreso natural estilo Lolo
  box(8,5,344,24,12,'#fffef4f0',navy,2.4)
  c.font='900 12px "Trebuchet MS",sans-serif';c.fillStyle=navy
  c.fillText(barLabel,112,21)
  box(206,11,134,12,6,'#d8e8f5',navy,1.8)
  if(barRatio>0)box(208,13,Math.max(8,130*barRatio),8,4,banner>0?'#ffea4d':color)
  if(!mode&&ball.wait&&launches&&state==='play'){
   box(74,444,180,26,13,'#fff38c',navy,2.5);c.fillStyle=navy;c.font='900 13px "Trebuchet MS",sans-serif';c.fillText('Lanzá otra bola',164,462)
  }
  $('level').textContent=mode===0?('Mesa: '+pinTables[selectedMesa%pinTables.length].name):('Nivel '+(level+1))
  $('points').textContent=score
  $('statusbar').innerHTML='<i>'+'♥'.repeat(Math.max(0,life))+'</i>'+(life<3?'♡'.repeat(3-life):'')
 }
 requestAnimationFrame(frame)
}
Promise.all([$('logo'),poses,...sky].map(im=>im.decode())).then(()=>requestAnimationFrame(frame))
