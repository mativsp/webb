/* La feria de Matías y Catalina. Un mapa original y ocho juegos, sin librerías externas. */
function createFairGift20() {
  const W=1240,H=800, KEY='catalina-calendario-2026-feria20-v1';
  const booths=[
    {id:'balloons',name:'Tiro de globos',short:'GLOBOS',symbol:'🎈',color:'#df617f',x:150,y:158,desc:'Reviente 16 globos. Por cada cuatro seguidos en una racha gane dos segundos extra.'},
    {id:'rings',name:'Lanzamiento de aros',short:'ARITOS',symbol:'◎',color:'#e2ab57',x:460,y:158,desc:'Toque Lanzar cuando la bolita pase por la zona verde. Tiene siete aros.'},
    {id:'claw',name:'Máquina de peluches',short:'PELUCHE',symbol:'🧸',color:'#b691d5',x:790,y:158,desc:'Toque o arrastre sobre la máquina para apuntar. Baje la garra sobre un peluche. Tiene cuatro intentos.'},
    {id:'memory',name:'Parejitas de feria',short:'PAREJITAS',symbol:'♥',color:'#73b9b1',x:1100,y:158,desc:'Encuentre las ocho parejas escondidas.'},
    {id:'ducks',name:'Pesca de patitos',short:'PATITOS',symbol:'🦆',color:'#edb557',x:150,y:440,desc:'Toque el patito del color que le piden mientras nada por la laguna.'},
    {id:'hammer',name:'Martillo de fuerza',short:'MARTILLO',symbol:'🔨',color:'#e18469',x:460,y:440,desc:'Golpee rápidamente hasta hacer sonar la campanita.'},
    {id:'race',name:'Carrera de caballitos',short:'CARRERA',symbol:'🐎',color:'#77a9d0',x:790,y:440,desc:'Alterne izquierda y derecha para llegar antes que los otros caballitos.'},
    {id:'lights',name:'Luces de colores',short:'LUCECITAS',symbol:'✦',color:'#d77bad',x:1100,y:440,desc:'Mire la secuencia de lucecitas y repítala sin equivocarse.'}
  ];
  const prizeBooth={id:'prizes',name:'Tienda de premios',short:'PREMIOS',symbol:'🎁',color:'#cf9d52',x:240,y:655};
  const wheelBooth={id:'wheel',name:'Rueda de la fortuna',short:'RUEDA',symbol:'✧',color:'#e9bc69',x:1000,y:654};
  const memories=[
    ['puente',306,270,'El puente','recuerdo-puente','C + M','¿Se acuerda del corazoncito del puente, mi amor? Volvería a dibujarlo con usted mil veces.'],
    ['sillas',944,270,'Las sillitas','recuerdo-sillas','Una pausa','Yia, mi vida, descansemos un ratito en las sillas vibradoras como esa vez.'],
    ['oso',446,620,'El peluchito','04','Un abracito','Por muchos ositos que gane en la feria, mi abrazo favorito siempre va a ser el suyo.'],
    ['juntos',795,620,'Una fotito','02','Usted y yo','Hagámonos otra fotito así, mi amor. Quiero llenar un álbum entero de paseítos con usted.']
  ].map(([id,x,y,name,file,sign,note])=>({id,x,y,name,file,sign,note,color:'#f7bdba',symbol:'♡'}));
  const all=[...booths,prizeBooth,wheelBooth,...memories];
  const prizes=[
    {id:'teddy',icon:'🧸',name:'Osito de feria',cost:6,detail:'Para tener un abracito mientras no nos podemos ver.'},
    {id:'duck',icon:'🐤',name:'Patito de la suerte',cost:8,detail:'Un patito chiquitito para mi amor.'},
    {id:'flowers',icon:'💐',name:'Ramito de flores',cost:10,detail:'Para la flor más bonita de toda la feria.'},
    {id:'heart',icon:'💝',name:'Corazoncito gigante',cost:12,detail:'Este es suyo, igual que mi corazón.'},
    {id:'star',icon:'⭐',name:'Estrellita de noche',cost:15,detail:'Para acordarnos de esta cita juntitos.'}
  ];
  function load() {
    try{
      const s=JSON.parse(localStorage.getItem(KEY)||'null');
      if(s&&typeof s==='object')return {tickets:Math.max(0,Math.floor(Number(s.tickets)||0)),played:Array.isArray(s.played)?booths.filter(b=>s.played.includes(b.id)).map(b=>b.id):[],best:s.best&&typeof s.best==='object'?s.best:{},prizes:Array.isArray(s.prizes)?prizes.filter(p=>s.prizes.includes(p.id)).map(p=>p.id):[],wheel:!!s.wheel};
    }catch{}
    return {tickets:0,played:[],best:{},prizes:[],wheel:false};
  }
  let state=load(), saved=true;
  try{const prior=JSON.parse(localStorage.getItem(KEY)||'{}');state.found=memories.filter(m=>prior?.found?.includes(m.id)).map(m=>m.id)}catch{state.found=[]}
  const game=document.createElement('section');
  game.className='fair20';
  game.innerHTML=`
    <div class="fair20-top">
      <div class="fair20-ticket"><span aria-hidden="true">✦</span><strong data-count="tickets">0</strong><small>tickets</small></div>
      <div class="fair20-visit"><strong data-count="played">0/8</strong><small>puestos jugados</small></div>
      <button type="button" data-action="album" class="fair20-album">♡ Fotos <b>0/4</b></button>
      <button type="button" data-action="bag" class="fair20-bag">Premios <b data-count="prizes">0</b></button>
    </div>
    <div class="fair20-map-view">
      <div class="fair20-grid">
        <div class="fair20-map-wrap">
          <canvas class="fair20-map" width="800" height="520" tabindex="0" aria-label="Mapa de la feria. Toque el camino o un puesto para caminar. Use flechas o WASD y Enter para entrar."></canvas>
          <div class="fair20-map-label"><span></span><strong>Feria de las luces</strong></div>
          <div class="fair20-map-key"><i></i> Catalina <i></i> Matías</div>
        </div>
        <aside class="fair20-sidebar">
          <div class="fair20-radar"><span>Mapa de la feria</span><canvas width="200" height="129" role="img" aria-label="Plano general de la feria"></canvas></div>
          <div class="fair20-stop-list" role="group" aria-label="Puestos de la feria"></div>
        </aside>
      </div>
      <div class="fair20-map-footer">
        <div class="fair20-cross" role="group" aria-label="Mover personaje">
          <button type="button" data-move="up" aria-label="Arriba">▲</button><button type="button" data-move="left" aria-label="Izquierda">◀</button><button type="button" data-move="down" aria-label="Abajo">▼</button><button type="button" data-move="right" aria-label="Derecha">▶</button>
        </div>
        <div class="fair20-guide"><strong data-map-title>¡Llegamos, mi amor!</strong><span data-map-message>Toque un puesto para jugar o busque los corazones con fotos.</span></div>
        <button type="button" class="fair20-primary fair20-enter" disabled>Elegir puesto</button>
      </div>
    </div>
    <div class="fair20-mini" hidden>
      <div class="fair20-mini-head"><button type="button" data-action="back">‹ Volver a la feria</button><strong data-mini-title></strong></div>
      <div class="fair20-mini-body"></div>
    </div>
    <div class="fair20-storage" role="status"></div>`;
  const $=s=>game.querySelector(s), $$=s=>[...game.querySelectorAll(s)];
  const map=$('.fair20-map'), ctx=map.getContext('2d'), radar=$('.fair20-radar canvas'), rc=radar.getContext('2d');
  const mapView=$('.fair20-map-view'), miniView=$('.fair20-mini'), miniBody=$('.fair20-mini-body');
  const stopList=$('.fair20-stop-list'), enter=$('.fair20-enter'), mapTitle=$('[data-map-title]'), mapMessage=$('[data-map-message]');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skins=['Catalina','Matias'].map(name=>{const img=new Image();img.src='fotos/dia-14/'+name+'_Skin.webp';return img});
  let player={x:645,y:765,dir:'down',walk:0}, mate={x:592,y:763,dir:'down',walk:0};
  const trail=[{x:mate.x,y:mate.y},{x:player.x,y:player.y}];
  let cam={x:0,y:0}, route=[], pending=null, selectedStop=null, keys=new Set(), currentMini=null, miniTick=null, miniKey=null;
  let frameId=0, last=0, clock=0, stopped=false, timers=[];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const choice=arr=>arr[Math.floor(Math.random()*arr.length)];
  const shuffle=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(state));saved=true}catch{saved=false}
    $('.fair20-storage').textContent=saved?'El progreso de la feria se guarda en este navegador.':'No se pudo guardar el progreso fuera de esta visita.';
    updateHUD();
  }
  function updateHUD(){
    $('.fair20-album b').textContent=state.found.length+'/4';
    $('[data-count="tickets"]').textContent=state.tickets;
    $('[data-count="played"]').textContent=state.played.length+'/8';
    $('[data-count="prizes"]').textContent=state.prizes.length;
    for(const b of stopList.children){
      const id=b.dataset.stop;
      b.classList.toggle('visited',state.played.includes(id)||state.found.includes(id)||id==='wheel'&&state.wheel);
      if(id==='wheel')b.querySelector('small').textContent=state.played.length>=4?'¡Subamos!':state.played.length+'/4 juegos';
    }
  }
  function button(text,fn,cls=''){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;return b;
  }
  for(const b of all){
    const item=button('',()=>walkToStop(b),'fair20-stop');item.dataset.stop=b.id;
    const dot=document.createElement('i');dot.style.background=b.color;dot.textContent=b.symbol;
    const lbl=document.createElement('span');lbl.textContent=b.name;
    const info=document.createElement('small');info.textContent=b.id==='wheel'?'0/4 juegos':'';
    item.append(dot,lbl,info);stopList.append(item);
  }
  updateHUD(); $('.fair20-storage').textContent='El progreso de la feria se guarda en este navegador.';
  function later(fn,ms){const id=setTimeout(()=>{timers=timers.filter(t=>t!==id);if(!stopped)fn()},ms);timers.push(id);return id}
  function clearMini(){timers.forEach(clearTimeout);timers=[];miniTick=null;miniKey=null;keys.clear()}
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)))}
  function circle(c,x,y,r,color){c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.fillStyle=color;c.fill()}
  function line(c,x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  function box(c,x,y,w,h,r,fill,stroke){
    c.beginPath();
    if(typeof c.roundRect==='function')c.roundRect(x,y,w,h,r);
    else {r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
    c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
  }
  function label(c,txt,x,y,size=16,color='#fff1ce',align='center',weight=700){
    c.font=weight+' '+size+'px Arial, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y);
  }
  function heart(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x,y+r*.85);c.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.75,y-r*1.25,x,y-r*.37);c.bezierCurveTo(x+r*.75,y-r*1.25,x+r*1.7,y-r*.1,x,y+r*.85);c.fill()
  }
  function star(c,x,y,r,color){
    c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,s=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}c.closePath();c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');circle(c,x,y,r,g)}
  function avatar(c,img,x,y,dir='down',stride=0,scale=2.05,caption=''){
    c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
    c.fillStyle='#0a11266b';c.beginPath();c.ellipse(0,1,13*scale/2,4.5*scale/2,0,0,Math.PI*2);c.fill();
    if(img.naturalWidth){
      const s=scale, back=dir==='up', side=dir==='left'||dir==='right';
      const part=(u,v,w,h,dx,dy,ou,ov,dw=w,dh=h)=>{
        c.drawImage(img,u,v,w,h,Math.round(dx*s),Math.round(dy*s),dw*s,dh*s);
        if(ou!=null)c.drawImage(img,ou,ov,w,h,Math.round(dx*s),Math.round(dy*s),dw*s,dh*s)
      };
      if(side){
        c.save();if(dir==='left')c.scale(-1,1);
        part(0,20,4,12,-2,-12-stride,0,36);
        part(16,52,4,12,-1,-12+stride,0,52);
        part(16,20,4,12,-2,-24,16,36);
        part(40,20,4,12,-2+stride*.35,-24,40,36);
        part(0,8,8,8,-4,-32,32,8);c.restore();
      }else{
        part(back?12:4,20,4,12,-4,-12-stride,back?12:4,36);
        part(back?28:20,52,4,12,0,-12+stride,back?12:4,52);
        part(back?32:20,20,8,12,-4,-24,back?32:20,36);
        part(back?52:44,20,4,12,-8,-24+stride,back?52:44,36);
        part(back?44:36,52,4,12,4,-24-stride,back?60:52,52);
        part(back?24:8,8,8,8,-4,-32,back?56:40,8);
      }
    }else{
      rect(c,-8*scale,-23*scale,16*scale,13*scale,'#e6d3c4');rect(c,-4*scale,-32*scale,8*scale,8*scale,'#dfb09b');
      rect(c,-4*scale,-12*scale,3.5*scale,12*scale,'#63768f');rect(c,0,-12*scale,3.5*scale,12*scale,'#63768f');
    }
    if(caption){box(c,-33,-32*scale-24,66,18,7,'#17213bdc');label(c,caption,0,-32*scale-15,11,'#fff7df')}
    c.restore();
  }
  function boothIcon(c,b,x,y,s=1){
    c.save();c.translate(x,y);c.scale(s,s);
    if(b.id==='balloons'){
      for(let i=0;i<3;i++){const a=(i-1)*24;line(c,a,12,0,42,'#f2d7a7');circle(c,a,0,16,['#df617f','#f6cd65','#8dcbcf'][i]);circle(c,a-5,-6,4,'#ffffff70')}
    }else if(b.id==='rings'){
      for(let i=0;i<3;i++){rect(c,(i-1)*29-7,-7,14,35,['#76bd9d','#d7ad62','#9d82cc'][i]);rect(c,(i-1)*29-4,-15,8,10,'#ffedbd')}
      c.strokeStyle='#f68da4';c.lineWidth=5;c.beginPath();c.ellipse(0,20,31,10,-.15,0,Math.PI*2);c.stroke();
    }else if(b.id==='claw'||b.id==='prizes'){
      for(let i=0;i<3;i++) drawBear(c,(i-1)*28,6,12,['#b78765','#f1b6ba','#cbb3e8'][i]);
    }else if(b.id==='memory'){
      for(let i=0;i<3;i++){c.save();c.translate((i-1)*26,4);c.rotate((i-1)*.12);box(c,-12,-18,24,35,3,'#f5dca5');heart(c,0,0,8,'#b9527f');c.restore()}
    }else if(b.id==='ducks'){
      for(let i=0;i<3;i++)drawDuck(c,(i-1)*28,8,11,['#f6ca67','#e997b1','#9ed8dc'][i]);
    }else if(b.id==='hammer'){
      rect(c,-8,-22,15,57,'#633b42');rect(c,-22,-25,44,17,'#e5ad5c');rect(c,-3,-25,5,17,'#fff1ad');star(c,25,-12,9,'#ffdc81');
    }else if(b.id==='race'){
      for(let i=0;i<2;i++)drawHorse(c,-20+i*39,14,0.5,['#d6a16d','#df7290'][i],0);
    }else if(b.id==='lights'){
      for(let i=0;i<4;i++)circle(c,-36+i*24,0,10,['#e77790','#8ac7aa','#f8c76a','#9ea6f3'][i]);
    }
    c.restore()
  }
  function drawBear(c,x,y,r,col){circle(c,x-r*.8,y-r*.9,r*.44,col);circle(c,x+r*.8,y-r*.9,r*.44,col);circle(c,x,y-r*.17,r,col);circle(c,x,y+r*.6,r*.75,col);circle(c,x,y,r*.52,'#f6dfc5');circle(c,x-r*.38,y-r*.33,r*.091,'#39273c');circle(c,x+r*.38,y-r*.33,r*.091,'#39273c');circle(c,x,y-r*.03,r*.1,'#70434d')}
  function drawDuck(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r*1.2,r*.7,0,0,Math.PI*2);c.fill();circle(c,x+r*.65,y-r*.75,r*.64,col);rect(c,x+r*1.1,y-r*.76,r*.58,r*.25,'#e4854d');circle(c,x+r*.8,y-r*.88,r*.095,'#2b3142');c.fillStyle='#ffffff38';c.beginPath();c.ellipse(x-r*.35,y,r*.7,r*.35,-.25,0,Math.PI*2);c.fill()}
  function drawHorse(c,x,y,s,col,t){
    c.save();c.translate(x,y);c.scale(s,s);
    c.fillStyle=col;c.beginPath();c.ellipse(0,-2,34,18,0,0,Math.PI*2);c.fill();
    rect(c,16,-35,19,32,col);rect(c,19,-40,29,16,col);rect(c,18,-47,8,14,col);rect(c,35,-45,7,12,col);
    rect(c,10,-34,7,29,'#6b4c59');circle(c,36,-34,3,'#27253a');
    for(const k of [-1,1]){line(c,k*23,8,k*23+Math.sin(t+k)*9,33,'#5c3d43',7)}
    rect(c,-15,-23,27,11,'#eac66e');line(c,-30,-2,-44,15,'#573944',7);
    c.restore()
  }
  // El plano se dibuja una sola vez; los personajes, luces y cámara se actualizan encima.
  const world=document.createElement('canvas');world.width=W;world.height=H;const wc=world.getContext('2d');
  const blocks=all.filter(b=>!b.file).map(b=>b.id==='wheel'?{x:b.x-108,y:b.y-141,w:216,h:154}:{x:b.x-108,y:b.y-112,w:216,h:128});
  const pad=12, G=20;
  function passable(x,y){
    if(x<27||x>W-27||y<105||y>H-26)return false;
    return !blocks.some(b=>x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad);
  }
  function approach(b){return {x:b.x,y:b.y+48}}
  function routeTo(goal){
    const nx=Math.floor(W/G), ny=Math.floor(H/G);
    function nearest(p){let best=null,d=Infinity;for(let j=5;j<ny;j++)for(let i=1;i<nx;i++){const x=i*G+G/2,y=j*G+G/2;if(passable(x,y)){const a=Math.hypot(p.x-x,p.y-y);if(a<d){d=a;best={i,j,x,y}}}}return best}
    const a=nearest(player),z=nearest(goal);if(!a||!z)return [];
    const hash=(i,j)=>j*nx+i, start=hash(a.i,a.j), end=hash(z.i,z.j), open=[{i:a.i,j:a.j,f:0}], cost=new Map([[start,0]]), parent=new Map(), closed=new Set();
    while(open.length){
      open.sort((a,b)=>b.f-a.f);const p=open.pop(), id=hash(p.i,p.j);if(closed.has(id))continue;closed.add(id);
      if(id===end){
        const points=[];let k=id;
        while(k!==start){points.push({x:k%nx*G+G/2,y:Math.floor(k/nx)*G+G/2});k=parent.get(k)}
        points.reverse();if(passable(goal.x,goal.y))points.push(goal);return points;
      }
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const i=p.i+di,j=p.j+dj;if(i<1||j<5||i>=nx||j>=ny)continue;
        const q=hash(i,j),x=i*G+G/2,y=j*G+G/2;if(!passable(x,y)||closed.has(q))continue;
        const g=cost.get(id)+1;if(g>=(cost.get(q)??Infinity))continue;
        cost.set(q,g);parent.set(q,id);open.push({i,j,f:g+Math.abs(i-z.i)+Math.abs(j-z.j)});
      }
    }
    return [];
  }
  function stall(c,b){
    const x=b.x,y=b.y, left=x-108,top=y-112;
    rect(c,left+7,top+10,216,128,'#0a122b82');rect(c,left,top+30,216,98,'#5b3947');
    rect(c,left+7,top+34,202,88,'#f3dfb9');rect(c,left+14,top+41,188,63,'#43374e');
    rect(c,left+18,top+48,180,50,'#665068');boothIcon(c,b,x,top+70,.7);
    rect(c,left,top+99,216,23,'#ac7753');rect(c,left+4,top+96,208,9,'#f0c791');rect(c,left+6,top+121,204,7,'#694b49');
    for(let i=0;i<8;i++){
      const a=left+i*27;rect(c,a,top+18,27,27,i%2?'#f3e1c0':b.color);rect(c,a,top+45,27,6,i%2?'#c8a78c':b.color)
    }
    rect(c,left-3,top+15,222,6,'#f6d59c');rect(c,left+24,top-5,168,22,'#312540');box(c,left+24,top-7,168,24,5,b.color,'#ffe4ae');
    label(c,b.short,x,top+5,14,'#29213b');
    for(let i=0;i<8;i++){circle(c,left+12+i*27,top+18,3,'#fff8ce')}
    rect(c,left+12,top+48,5,48,'#d8ae7c');rect(c,left+198,top+48,5,48,'#d8ae7c');
    box(c,x-44,y+22,88,8,3,'#f4cc8360');
  }
  function drawWheel(c,x,y,r,time=0,foreground=false){
    const cy=y-r*.75;
    line(c,x,cy,x-r*.55,y+r*.62,'#ad7470',9);line(c,x,cy,x+r*.55,y+r*.62,'#ad7470',9);
    line(c,x-r*.8,y+r*.62,x+r*.8,y+r*.62,'#6d4252',9);
    c.strokeStyle='#f9ce78';c.lineWidth=7;c.beginPath();c.arc(x,cy,r,0,Math.PI*2);c.stroke();
    c.strokeStyle='#b97e9a';c.lineWidth=3;c.beginPath();c.arc(x,cy,r*.89,0,Math.PI*2);c.stroke();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+time;
      const px=x+Math.cos(a)*r,py=cy+Math.sin(a)*r;
      line(c,x,cy,px,py,'#c59fa7',2);
      circle(c,px,py,5,'#ffe0a0');box(c,px-r*.15,py+2,r*.30,r*.26,4,['#d47391','#81b6c8','#e9b864','#a6c2a4'][i%4],'#fff0c3');
      rect(c,px-r*.11,py+6,r*.22,r*.12,'#39334b');
    }
    circle(c,x,cy,11,'#9d5d76');star(c,x,cy,9,'#ffe8a1');
    if(!foreground){box(c,x-92,y+r*.49,184,22,5,'#392c48','#dfa563');label(c,'RUEDA DE LA FORTUNA',x,y+r*.49+11,13,'#ffe0ae')}
  }
  function drawWorld(){
    const g=wc.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14253e');g.addColorStop(.12,'#324c5b');g.addColorStop(.16,'#3b5153');g.addColorStop(1,'#233d42');rect(wc,0,0,W,H,g);
    for(let i=0;i<100;i++){const x=i*137%W,y=i*i*31%100;rect(wc,x,y,2,2,'#ffefad95')}
    for(let x=0;x<W;x+=26){const a=35+(x*19%55);rect(wc,x,96-a,23,a,'#1d3447');for(let k=0;k<3;k++)rect(wc,x+5,100-a+k*10,4,4,'#e5b77175')}
    rect(wc,0,100,W,700,'#244c48');
    for(let i=0;i<260;i++){const x=i*83%W,y=100+i*71%700;rect(wc,x,y,3+i%6,2,'#536d65')}
    const paths=[[24,204,1190,111],[24,486,1190,118],[315,205,112,505],[570,190,110,610],[886,206,106,488],[65,700,1110,74]];
    for(const [x,y,w,h] of paths){
      rect(wc,x,y,w,h,'#6c6b66');rect(wc,x+3,y+3,w-6,h-6,'#938b77');
      wc.save();wc.beginPath();wc.rect(x+3,y+3,w-6,h-6);wc.clip();
      for(let yy=y;yy<y+h;yy+=19){for(let xx=x-(yy/19%2>1?11:0);xx<x+w;xx+=28){rect(wc,xx+1,yy+1,26,17,'#a89a82');rect(wc,xx+2,yy+2,23,2,'#c0ae96')}}
      wc.restore();
    }
    for(let x=27;x<W-22;x+=24){rect(wc,x,105,5,15,'#bb9871');rect(wc,x,111,24,3,'#e2c29a')}
    for(let y=128;y<H;y+=33){rect(wc,12,y,9,22,'#b18e68');rect(wc,W-21,y,9,22,'#b18e68')}
    for(const x of [23,570,675,1215]){
      for(const y of [320,609]){
        rect(wc,x-3,y-34,6,35,'#704d49');circle(wc,x,y-36,16,'#364f53');circle(wc,x,y-38,12,'#65867b');circle(wc,x-5,y-43,5,'#96b3ac');rect(wc,x-8,y+1,16,4,'#4c4545');
      }
    }
    for(const [x,y] of [[280,371],[630,330],[976,371],[368,610],[630,610],[875,610]]){
      rect(wc,x-2,y-36,4,37,'#4b3945');rect(wc,x-8,y-39,16,4,'#5c4953');box(wc,x-6,y-35,12,15,3,'#ffdd84','#6f4f54');glow(wc,x,y-29,33,'#ffca7635');
    }
    for(const row of [booths.slice(0,4),booths.slice(4)]){
      const yy=row[0].y-124;
      for(let i=0;i<row.length-1;i++){
        const a=row[i],b=row[i+1];wc.strokeStyle='#8a6c62';wc.lineWidth=2;wc.beginPath();wc.moveTo(a.x,yy);wc.quadraticCurveTo((a.x+b.x)/2,yy+34,b.x,yy);wc.stroke();
        for(let j=0;j<12;j++){const t=j/11,xx=a.x+(b.x-a.x)*t,yyy=yy+68*t*(1-t);rect(wc,xx-2,yyy,5,8,['#e9b86a','#ef9a9b','#c3d6a6'][j%3])}
      }
      row.forEach(b=>stall(wc,b));
    }
    stall(wc,prizeBooth);
    // Pequeño arco de bienvenida y bancos.
    box(wc,530,611,190,38,12,'#29384b','#d2a86d');label(wc,'PASEO DE LAS LUCES',625,630,16,'#ffd696');
    for(const x of [570,672]){rect(wc,x,650,4,28,'#725344');rect(wc,x-8,647,25,8,'#a87957')}
    for(const [x,y] of [[515,586],[727,586]]){
      rect(wc,x-28,y-4,56,14,'#674d48');rect(wc,x-25,y-9,50,9,'#bf946d');rect(wc,x-25,y+9,5,10,'#423c46');rect(wc,x+20,y+9,5,10,'#423c46')
    }
  }
  function dressPark(){
    // Jardineras, pinos de invierno y guirnaldas a ambos lados de la entrada.
    for(const [x,y] of [[65,625],[85,672],[375,689],[524,667],[743,667],[856,694],[1154,633],[1200,693],[40,379],[1205,375],[300,159],[944,159],[612,145],[662,140]]){
      rect(wc,x-5,y-21,10,22,'#71484a');
      for(let j=0;j<3;j++){
        const r=31-j*5,base=y-12-j*19;
        for(let k=0;k<r;k+=3)rect(wc,x-k,base-r+k,2*k+1,4,k<7?'#bdd7cd':k<r*.8?'#397767':'#15453f');
        for(let i=0;i<4;i++)circle(wc,x+(i-1.5)*r*.43,base-6-i%2*5,2.6,['#ffd88a','#f08b93'][i%2]);
      }
      star(wc,x,y-73,7,'#ffe0a0');
    }
    for(const [x,y] of [[90,311],[474,311],[762,311],[1118,311],[93,518],[1096,518],[468,724],[786,724]]){
      box(wc,x-40,y-10,80,17,3,'#724653','#cf956c');
      for(let i=0;i<13;i++){const xx=x-35+i*6,yy=y-12-i*i%9;circle(wc,xx,yy,6,'#376353');circle(wc,xx,yy-3,3,['#ffe4ab','#e68b9e','#cba5ec'][i%3])}
    }
    for(const [x,y] of [[490,715],[760,715],[619,278],[617,521]]){
      for(let j=-1;j<=1;j++){line(wc,x,y,x+j*14,y-44+Math.abs(j)*8,'#f9e6b7',1);circle(wc,x+j*14,y-48+Math.abs(j)*8,10,['#ea829c','#ffcc7c','#9fcace'][j+1]);circle(wc,x+j*14-3,y-51+Math.abs(j)*8,2,'#fff9d4')}
    }
    for(const b of [...booths,prizeBooth]){
      const {x,y}=b;
      for(let i=-3;i<=3;i++){const xx=x+i*26;wc.fillStyle=i%2?b.color:'#ffe5ae';wc.beginPath();wc.moveTo(xx-9,y+1);wc.lineTo(xx+9,y+1);wc.lineTo(xx,y+13);wc.fill()}
      glow(wc,x,y-25,90,'#ffc57832');
    }
    // El puente lleva sus iniciales. Las dos butacas señalan el segundo recuerdo.
    rect(wc,246,211,120,67,'#31687b');
    for(let i=0;i<12;i++)rect(wc,253+i*9,235+Math.abs(6-i)*2,8,27,'#ba855b');
    for(let i=0;i<3;i++)box(wc,250+i*42,222,7,27,2,'#75454a');
    line(wc,251,225,347,225,'#f7d597',4);
    for(const x of [920,965]){
      box(wc,x-19,218,38,48,8,'#82465c','#f7cf9f');box(wc,x-17,246,34,15,5,'#d47c8b');rect(wc,x-23,233,7,31,'#eba486');rect(wc,x+16,233,7,31,'#eba486');
    }
    drawBear(wc,446,598,23,'#d79b70');
    box(wc,770,578,50,38,6,'#e9ba85','#fff2da');circle(wc,795,598,14,'#553d55');circle(wc,795,598,8,'#92c3c6');
  }
  drawWorld();dressPark();
  function twinkle(){
    const t=reduce?0:clock;
    for(const b of [...booths,prizeBooth]){
      if(Math.abs(b.x-player.x)>map.width+125)continue;
      for(let j=0;j<8;j++){
        const x=b.x-96+j*27,y=b.y-94;
        if(Math.sin(t*3+j)>.05){glow(ctx,x,y,15,'#ffcf717a');circle(ctx,x,y,3.4,'#fff6c8')}
      }
    }
    for(const m of memories){
      const y=m.y-82+Math.sin(t*2+m.x)*3;
      box(ctx,m.x-48,y-12,96,24,7,'#432d48','#ffcb9c');
      label(ctx,(state.found.includes(m.id)?'✓ ':'♡ ')+m.sign,m.x,y,13,'#ffe2be');
      heart(ctx,m.x,m.y+13+Math.sin(t*3)*3,9,'#ff9eb1');
    }
  }
  function setMapSize(){
    const mobile=window.innerWidth<=760&&window.innerHeight>=window.innerWidth;
    const w=mobile?460:860,h=mobile?550:540;
    if(map.width!==w||map.height!==h){map.width=w;map.height=h;map.style.aspectRatio=w+'/'+h}
    cam.x=clamp(player.x-map.width/2,0,W-map.width);cam.y=clamp(player.y-map.height/2,0,H-map.height)
  }
  setMapSize();window.addEventListener('resize',setMapSize);
  function walkToStop(b){
    if(mapView.hidden)return;
    keys.clear();pending=b;selectedStop=b;route=routeTo(approach(b));
    if(distance(player,approach(b))<28){route=[];pending=null;openStop(b);return}
    mapTitle.textContent=b.name;mapMessage.textContent='Vamos para allá juntitos…';enter.disabled=true;
  }
  function pointOnCanvas(canvas,e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
  map.addEventListener('pointerdown',e=>{
    e.preventDefault();map.focus({preventScroll:true});const p=pointOnCanvas(map,e);p.x+=cam.x;p.y+=cam.y;
    const b=memories.find(m=>Math.abs(p.x-m.x)<57&&p.y>m.y-101&&p.y<m.y+61)||
      all.find(b=>!b.file&&Math.abs(p.x-b.x)<120&&p.y>b.y-150&&p.y<b.y+62);
    if(b){walkToStop(b);return}
    pending=null;route=routeTo(p);
  });
  radar.addEventListener('pointerdown',e=>{
    const p=pointOnCanvas(radar,e);p.x=p.x/radar.width*W;p.y=p.y/radar.height*H;
    const b=all.reduce((a,b)=>distance(approach(b),p)<distance(approach(a),p)?b:a);
    if(distance(approach(b),p)<110)walkToStop(b);else{pending=null;route=routeTo(p)}
  });
  const keymap={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
  function mapKeyDown(e){
    if(stopped)return;
    if(!mapView.hidden){
      if(keymap[e.key]&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();keys.add(keymap[e.key]);route=[];pending=null}
      else if((e.key==='Enter'||e.key===' ')&&e.target===map&&selectedStop){e.preventDefault();enter.click()}
    }else if(miniKey)miniKey(e);
  }
  function mapKeyUp(e){if(keymap[e.key])keys.delete(keymap[e.key])}
  const clearKeys=()=>keys.clear();
  game.addEventListener('keydown',mapKeyDown);game.addEventListener('keyup',mapKeyUp);window.addEventListener('blur',clearKeys);
  for(const b of $$('[data-move]')){
    b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}route=[];pending=null;keys.add(b.dataset.move)};
    for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>keys.delete(b.dataset.move));
    b.onclick=e=>{if(e.detail===0){route=[];pending=null;keys.add(b.dataset.move);later(()=>keys.delete(b.dataset.move),120)}};
  }
  enter.onclick=()=>{if(selectedStop)openStop(selectedStop)};
  function motion(dt){
    let dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up')),moving=false;
    const old={x:player.x,y:player.y};
    if(dx||dy){const n=Math.hypot(dx,dy),speed=190*dt;dx=dx/n*speed;dy=dy/n*speed;route=[];pending=null;
      if(passable(player.x+dx,player.y))player.x+=dx;
      if(passable(player.x,player.y+dy))player.y+=dy;
    }else if(route.length){
      const q=route[0],d=distance(player,q),step=235*dt;
      if(d<step){player.x=q.x;player.y=q.y;route.shift()}
      else{player.x+=(q.x-player.x)*step/d;player.y+=(q.y-player.y)*step/d}
    }
    dx=player.x-old.x;dy=player.y-old.y;moving=Math.hypot(dx,dy)>.04;
    if(moving){
      player.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';player.walk+=dt*12;
      if(distance(trail[trail.length-1],player)>10)trail.push({x:player.x,y:player.y});
    }
    if(trail.length>5){
      const q=trail[0],d=distance(mate,q),step=270*dt;
      if(d<step){mate.x=q.x;mate.y=q.y;trail.shift()}
      else {const dx=q.x-mate.x,dy=q.y-mate.y;mate.x+=dx/d*step;mate.y+=dy/d*step;mate.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';mate.walk+=dt*12}
    }
    if(!route.length&&pending){const b=pending;pending=null;if(distance(player,approach(b))<35){openStop(b);return}}
    const near=all.find(b=>distance(player,approach(b))<78);
    if(!pending&&(near||null)!==selectedStop){
      selectedStop=near||null;enter.disabled=!near;
      enter.textContent=near?(near.file?'Ver foto':near.id==='prizes'?'Canjear premios':near.id==='wheel'?'Subir a la rueda':'Jugar aquí'):'Elegir puesto';
      mapTitle.textContent=near?near.name:'Paseemos juntitos';
      mapMessage.textContent=near?(near.file?'Descubra un recuerdo de los dos.':near.id==='wheel'?(state.played.length>=4?'¡Ya podemos subir, mi vida!':'Juegue en cuatro puestos distintos para subir.'):near.id==='prizes'?'Cambie sus tickets por un regalito.':'Toque el botón para entrar o siga explorando.'):'Toque un puesto del mapa para ir directamente.';
    }else if(!pending&&near)enter.disabled=false;
    const tx=clamp(player.x-map.width/2,0,W-map.width),ty=clamp(player.y-map.height/2,0,H-map.height);
    const f=reduce?1:Math.min(1,dt*7);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;
    return moving;
  }
  function drawMap(dt){
    const moving=motion(dt);if(mapView.hidden)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,map.width,map.height);
    ctx.save();ctx.translate(-Math.round(cam.x),-Math.round(cam.y));ctx.drawImage(world,0,0);
    twinkle();
    drawWheel(ctx,wheelBooth.x,wheelBooth.y-8,74,reduce?0:clock*.13);
    if(route.length){
      const q=route[route.length-1];ctx.strokeStyle='#fff4c1ac';ctx.lineWidth=2;ctx.setLineDash([4,9]);ctx.beginPath();ctx.moveTo(player.x,player.y);route.forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);circle(ctx,q.x,q.y,5,'#ffeaae');
    }
    for(const b of all){
      const a=approach(b);if(b.id==='wheel')a.y+=28;if(b.file&&b!==pending&&b!==selectedStop)continue;
      if(state.played.includes(b.id)){circle(ctx,b.x+93,b.y-91,11,'#3e856c');label(ctx,'✓',b.x+93,b.y-91,13)}
      if(b.id==='wheel'){glow(ctx,b.x,b.y-99,105,'#f7c66e1c')}
      const pulse=reduce?0:Math.sin(clock*4+b.x)*2;
      circle(ctx,a.x,a.y,11+pulse,b===pending||b===selectedStop?'#ffd680':'#f1ddb04d');
      label(ctx,b===pending?'↗':'✦',a.x,a.y+1,13,'#5a4052');
    }
    for(const [s,p,caption] of [[skins[1],mate,'Matías'],[skins[0],player,'Catalina']].sort((a,b)=>a[1].y-b[1].y)){
      avatar(ctx,s,p.x,p.y,p.dir,Math.sin(p.walk)*(p===player&&moving||p===mate&&trail.length>5?1.7:0),2.05,caption);
    }
    // Chispitas suaves, sin ocultar controles o personajes.
    if(!reduce)for(let i=0;i<22;i++){const x=(i*83+clock*10)%W,y=108+(i*63+clock*5)%692;circle(ctx,x,y,1.2,'#ffe3b7a8')}
    ctx.restore();
    rc.setTransform(1,0,0,1,0,0);rect(rc,0,0,radar.width,radar.height,'#263c47');rc.drawImage(world,0,0,radar.width,radar.height);
    const sx=radar.width/W,sy=radar.height/H;
    rc.strokeStyle='#f2e4bd99';rc.lineWidth=1;rc.strokeRect(cam.x*sx,cam.y*sy,map.width*sx,map.height*sy);
    for(const b of all)circle(rc,b.x*sx,(b.y+30)*sy,3.5,b.color);
    circle(rc,player.x*sx,player.y*sy,3.6,'#fff7ce');circle(rc,mate.x*sx,mate.y*sy,2.8,'#e57b9a');
  }
  function openPanel(title){
    clearMini();mapView.hidden=true;miniView.hidden=false;miniBody.replaceChildren();$('[data-mini-title]').textContent=title;
    game.closest('dialog')?.scrollTo(0,0);
  }
  function back(){
    clearMini();miniView.hidden=true;mapView.hidden=false;currentMini=null;miniBody.replaceChildren();pending=null;route=[];selectedStop=null;enter.disabled=true;enter.textContent='Elegir puesto';mapTitle.textContent='Paseemos juntitos';mapMessage.textContent='Toque un corazón para descubrir una foto.';updateHUD();
    game.closest('dialog')?.scrollTo(0,0);map.focus({preventScroll:true});
  }
  $('[data-action="back"]').onclick=back;
  $('[data-action="bag"]').onclick=()=>openPrizes(true);
  $('.fair20-album').onclick=album;
  function photo(m){
    const img=new Image();img.alt=m.name;img.src='fotos/'+m.file+'.jpg';return img;
  }
  function album(){
    openPanel('Nuestro álbum de feria');
    const grid=document.createElement('div');grid.className='fair20-photos';miniBody.append(grid);
    for(const m of memories){
      const seen=state.found.includes(m.id);
      const card=button('',()=>{if(seen)openStop(m);else{back();walkToStop(m)}});
      if(seen)card.append(photo(m));
      const title=document.createElement('span');title.textContent=seen?m.name:'♡ Ir a '+m.name.toLowerCase();card.append(title);grid.append(card);
    }
  }
  function openStop(b){
    if(b.file){
      const fresh=!state.found.includes(b.id);
      if(fresh){state.found.push(b.id);state.tickets+=2;save()}
      openPanel(b.name);
      const post=document.createElement('div');post.className='fair20-post';
      const note=document.createElement('p');note.textContent=b.note;
      post.append(photo(b),note,button(fresh?'Ver álbum · +2 tickets':'Ver nuestro álbum',album,'fair20-primary'),button('Seguir paseando',back));
      miniBody.append(post);return;
    }
    if(b.id==='prizes')return openPrizes(false);
    if(b.id==='wheel')return openWheel();
    currentMini=b;openPanel(b.symbol+' '+b.name);
    const intro=document.createElement('div');intro.className='fair20-game-intro';
    const icon=document.createElement('div');icon.className='fair20-game-icon';icon.textContent=b.symbol;icon.style.setProperty('--booth',b.color);
    const h=document.createElement('h3');h.textContent=b.name;const p=document.createElement('p');p.textContent=b.desc;
    const best=document.createElement('small');best.textContent=state.best[b.id]!=null?'Su récord: '+state.best[b.id]:'Gane tickets para canjear premios.';
    intro.append(icon,h,p,best,button('¡Vamos a jugar!',()=>startGame(b),'fair20-primary'));miniBody.append(intro);
  }
  function startGame(b){
    clearMini();currentMini=b;miniBody.replaceChildren();
    const status=document.createElement('div');status.className='fair20-game-status';
    const info=document.createElement('strong');const clockLabel=document.createElement('span');status.append(info,clockLabel);miniBody.append(status);
    const stage=document.createElement('div');stage.className='fair20-game-stage';miniBody.append(stage);
    const controls=document.createElement('div');controls.className='fair20-game-controls';miniBody.append(controls);
    const api={stage,controls,info,clock:clockLabel,set:(a,b='')=>{if(info.textContent!==a)info.textContent=a;if(clockLabel.textContent!==b)clockLabel.textContent=b},done:(score,max,msg)=>endGame(b,score,max,msg),schedule:later};
    const gameFactory={balloons:balloonGame,rings:ringGame,claw:clawGame,memory:memoryGame,ducks:duckGame,hammer:hammerGame,race:raceGame,lights:lightsGame}[b.id];
    const fn=gameFactory(api);miniTick=fn||null;
  }
  function endGame(b,score,max,msg=''){
    if(currentMini!==b||miniView.hidden)return;
    clearMini();score=Math.max(0,Math.round(score));const reward=Math.max(1,Math.min(12,Math.round(1+11*score/Math.max(1,max))));
    state.tickets+=reward;if(!state.played.includes(b.id))state.played.push(b.id);state.best[b.id]=Math.max(Number(state.best[b.id])||0,score);save();
    miniBody.replaceChildren();
    const result=document.createElement('div');result.className='fair20-game-result';
    const symbol=document.createElement('div');symbol.className='fair20-win-icon';symbol.textContent=score>=max*.65?'✦':'♥';
    const h=document.createElement('h3');h.textContent=score>=max*.65?'¡Lo hizo súper bien, mi vida!':'Muy bien, mi amorcito';
    const p=document.createElement('p');p.textContent=msg||'¡Otra cosita que hicimos juntitos!';
    const tickets=document.createElement('strong');tickets.className='fair20-earned';tickets.textContent='+'+reward+' tickets';
    result.append(symbol,h,p,tickets,button('Volver a jugar',()=>startGame(b),'fair20-primary'),button('Seguir paseando',back));miniBody.append(result);
  }
  function miniCanvas(api,width=600,height=350){
    const cv=document.createElement('canvas');cv.className='fair20-play-canvas';cv.width=width;cv.height=height;cv.setAttribute('aria-label','Zona de juego interactiva');api.stage.append(cv);return {cv,c:cv.getContext('2d'),w:width,h:height};
  }
  function playBackground(c,w,h,color='#29354e'){
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,color);g.addColorStop(1,'#1a263e');rect(c,0,0,w,h,g);
    for(let i=0;i<22;i++){circle(c,i*97%w,38+i*i*17%(h-40),1.5,'#e9cb9b49')}
    rect(c,0,0,w,20,'#e4b776');for(let x=0;x<w;x+=38)rect(c,x,0,19,20,'#a96384');
    for(let x=15;x<w;x+=38)circle(c,x,25,3,'#ffdf95');
  }
  function balloonGame(api){
    const {cv,c,w,h}=miniCanvas(api);let time=25,score=0,ended=false,flash=0,combo=0,lastPop=Infinity,burst=null;
    const colors=['#f1849b','#f6ce6b','#9dcdb6','#90bce8','#bd9be6'];
    const make=(i)=>({x:50+Math.random()*(w-100),y:75+Math.random()*(h-130),phase:Math.random()*6,r:23+Math.random()*5,col:colors[i%5],v:18+Math.random()*20});
    let balls=Array.from({length:8},(_,i)=>({...make(i),x:75+i%4*150,y:105+Math.floor(i/4)*145}));
    function end(){if(ended)return;ended=true;api.done(score,16,'Reventó '+score+' globitos. ♡')}
    cv.onpointerdown=e=>{
      if(ended)return;e.preventDefault();const p=pointOnCanvas(cv,e),i=balls.findIndex(b=>Math.hypot(p.x-b.x,p.y-b.y)<b.r+8);
      if(i>=0){combo=lastPop-time<1.4?combo+1:1;lastPop=time;score++;flash=.45;burst=balls[i];balls[i]=make(score);if(combo%4===0)time+=2;if(score>=16)end()}else combo=0;
    };
    return dt=>{
      time-=dt;flash=Math.max(0,flash-dt);if(time<=0){end();return}
      api.set('Globos: '+score+'/16','⏱ '+Math.ceil(time)+' s');playBackground(c,w,h);
      for(const b of balls){
        b.phase+=dt*1.5;b.x+=Math.sin(b.phase)*b.v*dt;b.y-=b.v*dt*.55;
        if(b.y<52)b.y=h-38;b.x=clamp(b.x,30,w-30);
        line(c,b.x,b.y+b.r,b.x+Math.sin(b.phase)*10,b.y+b.r+21,'#dfc6a666',1.5);
        c.fillStyle=b.col;c.beginPath();c.ellipse(b.x,b.y,b.r*.83,b.r,0,0,Math.PI*2);c.fill();
        circle(c,b.x-b.r*.32,b.y-b.r*.43,b.r*.19,'#ffffff99');star(c,b.x,b.y+b.r,4,b.col);
      }
      if(flash>0&&burst){
        if(!reduce)for(let i=0;i<10;i++){const a=i*Math.PI/5,r=(.45-flash)*105;star(c,burst.x+r*Math.cos(a),burst.y+r*Math.sin(a),flash*12,burst.col)}
        label(c,combo%4===0?'¡Racha de '+combo+'! +2 s':combo>1?'¡Racha de '+combo+'!':'¡POP!',w/2,48,20,'#ffe4a5')
      }
    };
  }
  function ringGame(api){
    const {cv,c,w,h}=miniCanvas(api);let attempts=0,hits=0,t=0,flight=0,needle=0,target=1,hit=false,releaseAt=0;
    const b=button('Lanzar aro',launch,'fair20-primary');api.controls.append(b);
    const bottles=[145,300,455];
    function launch(){
      if(flight>0||attempts>=7)return;attempts++;releaseAt=needle;hit=Math.abs(needle-bottles[target])<48;if(hit)hits++;flight=.65;b.disabled=true;
    }
    cv.onpointerdown=e=>{e.preventDefault();launch()};miniKey=e=>{if(e.code==='Space'&&e.target===cv){e.preventDefault();launch()}};
    return dt=>{
      t+=dt;api.set('Aros acertados: '+hits+'/7','Intentos '+attempts+'/7');
      if(flight>0){flight-=dt;if(flight<=0){if(attempts>=7){api.done(hits,7,'Encestó '+hits+' de 7 aritos.');return}target=Math.floor(Math.random()*3);b.disabled=false}}
      else needle=300+Math.sin(t*(1.65+attempts*.08))*218;
      playBackground(c,w,h,'#4b3a53');
      rect(c,40,200,520,110,'#9d765a');rect(c,34,193,532,17,'#e3b97d');
      for(let i=0;i<3;i++){
        const x=bottles[i];if(i===target){glow(c,x,160,73,'#ffdc8266');circle(c,x,102,9,'#eccc72')}
        rect(c,x-22,143,44,54,['#81b8a7','#b9a4db','#de8ba1'][i]);rect(c,x-12,112,24,32,['#81b8a7','#b9a4db','#de8ba1'][i]);rect(c,x-13,112,26,6,'#e9d4a1');rect(c,x-17,151,7,40,'#ffffff41');
      }
      box(c,45,275,510,24,12,'#2d3249');rect(c,bottles[target]-48,278,96,18,'#bcd2a3');circle(c,clamp(needle,50,550),287,12,'#ffcf7b');
      c.strokeStyle=hit&&flight>0?'#cae4ae':'#f0a9be';c.lineWidth=8;c.beginPath();
      if(flight>0){const p=1-Math.max(0,flight)/.65,x=300+((hit?bottles[target]:releaseAt)-300)*p,y=240-113*p-75*Math.sin(p*Math.PI);c.ellipse(x,y,31,11+p*3,0,0,Math.PI*2)}
      else {line(c,needle,269,needle,207,'#fff5cc99',2);c.ellipse(w/2,240,31,12,0,0,Math.PI*2)}c.stroke();
      if(flight>0&&flight<.3)label(c,hit?'¡Adentro!':'Casi, mi amor',w/2,62,21,hit?'#d0efb8':'#f7c6c3');
    };
  }
  function clawGame(api){
    const {cv,c,w,h}=miniCanvas(api);let x=w/2,target=x,attempts=0,score=0,phase=0,chosen=-1;
    const toys=Array.from({length:7},(_,i)=>({x:85+i*71,y:255+(i%2)*25,col:['#c8966f','#e6abb9','#c1a3df','#9cc5ce','#dcc68a'][i%5],gone:false}));
    const slider=document.createElement('input');slider.type='range';slider.min='54';slider.max='546';slider.value='300';slider.setAttribute('aria-label','Mover garra de izquierda a derecha');
    slider.oninput=()=>{if(!phase)target=Number(slider.value)};
    const left=button('◀',()=>{if(!phase){target=clamp(target-45,54,546);slider.value=target}}),right=button('▶',()=>{if(!phase){target=clamp(target+45,54,546);slider.value=target}}),drop=button('Bajar garrita',lower,'fair20-primary');
    api.controls.append(left,slider,right,drop);
    cv.onpointerdown=e=>{e.preventDefault();if(!phase){target=clamp(pointOnCanvas(cv,e).x,54,546);slider.value=target}};
    cv.onpointermove=e=>{if(e.buttons&&!phase)cv.onpointerdown(e)};
    function lower(){if(phase||attempts>=4)return;x=target;attempts++;phase=.001;chosen=-1;drop.disabled=slider.disabled=left.disabled=right.disabled=true}
    return dt=>{
      if(!phase)x+=(target-x)*Math.min(1,dt*9);
      else{phase+=dt;if(phase>=.8&&chosen===-1){let near=toys.reduce((n,t,i)=>!t.gone&&Math.abs(t.x-x)<33&&(n===-1||Math.abs(t.x-x)<Math.abs(toys[n].x-x))?i:n,-1);chosen=near===-1?-2:near}
        if(phase>=1.6){if(chosen>=0){toys[chosen].gone=true;score++}phase=0;drop.disabled=slider.disabled=left.disabled=right.disabled=false;if(attempts>=4){api.done(score,4,'Sacó '+score+' peluchitos de la máquina.');return}}
      }
      api.set('Peluchitos: '+score,'Intentos '+attempts+'/4');playBackground(c,w,h,'#40405b');
      box(c,33,40,w-66,284,15,'#46657b','#e3bc86');rect(c,44,58,w-88,10,'#cfc8b0');rect(c,44,303,w-88,12,'#f4d59a');
      rect(c,49,74,w-98,218,'#253a54');line(c,45,80,w-45,80,'#b8d4d7',6);
      for(const toy of toys){if(toy.gone||phase>.8&&toys[chosen]===toy)continue;drawBear(c,toy.x,toy.y,24,toy.col)}
      const cy=phase?90+Math.sin(Math.min(1,phase/1.6)*Math.PI)*163:90;
      if(!phase){c.setLineDash([5,7]);line(c,x,cy+22,x,290,'#fff4bdab',2);c.setLineDash([])}line(c,x,80,x,cy,'#c3bdc3',4);box(c,x-14,cy-8,28,16,3,'#d8c5be');line(c,x-12,cy,x-24,cy+18,'#e7d8c8',5);line(c,x+12,cy,x+24,cy+18,'#e7d8c8',5);
      if(phase>.8)label(c,chosen>=0?'¡Lo atrapó!':'Un poquito más al centro',w/2,49,16,'#fff0c2');if(phase>.8&&chosen>=0)drawBear(c,x,cy+34,24,toys[chosen].col);
      for(const xx of [48,w-48])rect(c,xx,62,6,223,'#b8e1d95c');
    };
  }
  function memoryGame(api){
    const icons=['♥','✿','★','☾',...memories],deck=shuffle([...icons,...icons]);
    const grid=document.createElement('div');grid.className='fair20-memory';api.stage.append(grid);
    const matched=new Set();let first=-1,locked=false,moves=0,score=0;
    const cards=deck.map((v,i)=>{
      const b=button('✧',()=>flip(i),'fair20-card');b.setAttribute('aria-label','Carta '+(i+1)+' boca abajo');grid.append(b);return b;
    });
    function show(i){const v=deck[i];cards[i].textContent='';if(v.file)cards[i].append(photo(v));else cards[i].textContent=v;cards[i].classList.add('flipped');cards[i].setAttribute('aria-label','Carta '+(v.name||v))}
    function hide(i){cards[i].textContent='✧';cards[i].classList.remove('flipped');cards[i].setAttribute('aria-label','Carta '+(i+1)+' boca abajo')}
    function flip(i){
      if(locked||matched.has(i)||first===i)return;show(i);
      if(first<0){first=i;return}
      const a=first;first=-1;moves++;
      if(deck[a]===deck[i]){
        matched.add(a);matched.add(i);cards[a].classList.add('matched');cards[i].classList.add('matched');cards[a].disabled=cards[i].disabled=true;score++;
        if(score===8){api.schedule(()=>api.done(Math.max(7,16-Math.max(0,moves-8)),16,'Encontró todas las parejas en '+moves+' intentos. ♡'),350);locked=true}
      }else{locked=true;api.schedule(()=>{hide(a);hide(i);locked=false},680)}
      api.set('Parejas: '+score+'/8','Intentos: '+moves)
    }
    api.set('Parejas: 0/8','Encuentre las iguales');
  }
  function duckGame(api){
    const {cv,c,w,h}=miniCanvas(api);let t=0,remain=32,score=0,target=0,flash='',until=0;
    const cols=['#f2c65f','#eaa3bd','#8cc9d0','#a4d1a4'],names=['amarillo','rosado','celeste','verde'];
    const ducks=Array.from({length:8},(_,i)=>({i:i%4,phase:i*Math.PI/4,x:0,y:0}));
    function choose(){target=(target+1+Math.floor(Math.random()*3))%4}
    choose();
    cv.onpointerdown=e=>{
      e.preventDefault();const p=pointOnCanvas(cv,e);const duck=ducks.find(d=>Math.hypot(p.x-d.x,p.y-d.y)<31);
      if(!duck)return;until=t+.6;if(duck.i===target){score++;flash='¡Ese mismo!';choose();if(score===8)api.done(score,8,'Pescó los ocho patitos de colores.')}
      else{flash='Busque el '+names[target]+' ♡';remain=Math.max(.1,remain-1)}
    };
    return dt=>{
      t+=dt;remain-=dt;if(remain<=0){api.done(score,8,'Encontró '+score+' patitos correctos.');return}
      api.set('Pesque el '+names[target]+' · '+score+'/8','⏱ '+Math.ceil(remain)+' s');
      playBackground(c,w,h,'#35536b');box(c,35,72,w-70,h-95,70,'#527e95','#c8dddf');
      for(let i=0;i<8;i++){c.strokeStyle='#9bd2dc55';c.lineWidth=2;c.beginPath();c.ellipse(w/2,h/2+18,60+i*25,26+i*10,0,0,Math.PI*2);c.stroke()}
      for(const d of ducks){const a=d.phase+t*.5;d.x=w/2+Math.cos(a)*202;d.y=h/2+20+Math.sin(a)*83;drawDuck(c,d.x,d.y,24,cols[d.i])}
      circle(c,50,48,11,cols[target]);label(c,t<until?flash:'Busque el '+names[target],w/2,48,15,'#fff2d7');
    };
  }
  function hammerGame(api){
    const {cv,c,w,h}=miniCanvas(api);let active=false,remain=7,power=0,best=0,bounce=0;
    const hit=button('¡Golpear!',strike,'fair20-primary fair20-hit');api.controls.append(hit);
    cv.onpointerdown=e=>{e.preventDefault();strike()};
    function strike(){
      if(!active){active=true;remain=7}
      power=Math.min(100,power+5.5);best=Math.max(best,power);bounce=.16;
      if(power>=100){api.done(100,100,'¡Hizo sonar la campanita! Qué fuerte, mi vida ♡')}
    }
    return dt=>{
      if(active){remain-=dt;power=Math.max(0,power-dt*4.5);if(remain<=0){api.done(best,100,'Su fuerza llegó al '+Math.round(best)+'%');return}}
      bounce=Math.max(0,bounce-dt);api.set('Fuerza: '+Math.round(power)+'% ',active?'⏱ '+Math.ceil(remain)+' s':'Toque para empezar');
      playBackground(c,w,h,'#4a3e59');rect(c,260,53,80,248,'#95665d');rect(c,274,66,52,220,'#29334d');
      const bar=power*2.15;rect(c,278,282-bar,44,bar,'#f4c36f');
      for(let i=0;i<10;i++)rect(c,270,71+i*22,60,1,'#fff2c45e');
      circle(c,300,57,22,'#f0c474');rect(c,286,69,28,11,'#c79153');glow(c,300,57,54,'#f6c97533');
      box(c,214,299,172,39,6,'#ba8963','#f2d19d');
      c.save();c.translate(415,251);c.rotate(-.28-(reduce?0:1.64*Math.sin(bounce/.16*Math.PI)));rect(c,-6,-90,12,99,'#85533d');box(c,-31,-103,62,30,5,'#e4b47c','#f6d6a2');c.restore();
      label(c,'¡Vamos, mi amor!',w/2,39,16,'#ffe2ae');
    };
  }
  function raceGame(api){
    const {cv,c,w,h}=miniCanvas(api);let t=0,active=false,progress=[0,0,0],expect='left',lastTap=0;
    const left=button('◀ Izquierda',()=>tap('left'),'fair20-primary'),right=button('Derecha ▶',()=>tap('right'),'fair20-primary');api.controls.append(left,right);
    function indicate(){left.classList.toggle('next',expect==='left');right.classList.toggle('next',expect==='right')}
    indicate();
    function tap(side){
      if(!active){active=true;t=0}
      if(side===expect){progress[0]=Math.min(1,progress[0]+.072);expect=side==='left'?'right':'left';lastTap=t;indicate()}
      if(progress[0]>=1){api.done(100,100,'¡Llegamos primeros! Se ganó un besito.')}
    }
    miniKey=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)tap(e.key==='ArrowLeft'?'left':'right')}};
    return dt=>{
      if(active){t+=dt;progress[1]=Math.min(1,t/10.7);progress[2]=Math.min(1,t/13);if(progress[1]>=1){api.done(Math.round(progress[0]*100),100,'Llegó al '+Math.round(progress[0]*100)+'% de la carrera.');return}}
      api.set('Su carrera: '+Math.round(progress[0]*100)+'%',active?'Toque '+(expect==='left'?'izquierda':'derecha'):'Alterne los botones');
      playBackground(c,w,h,'#394b62');for(let i=0;i<3;i++){
        const y=105+i*94;rect(c,26,y-42,w-52,81,i===0?'#846c7b':'#6f6271');rect(c,26,y+36,w-52,4,'#d9bc99');
        for(let xx=40;xx<w-35;xx+=42)rect(c,xx,y+24,22,3,'#ebd5ac6b');
        for(let j=0;j<5;j++)rect(c,w-63,y-40+j*16,12,8,'#ffebc9');
        const x=65+progress[i]*(w-138);drawHorse(c,x,y+6,.75,['#e58aac','#c69b64','#9bbbc9'][i],active?t*15+i:0);
        if(i<2)avatar(c,skins[i],x,y-12,'right',0,.73);label(c,['Catalina','Matías','Feria'][i],x,y-34,13,'#fff3cc');
      }
      label(c,'META',w-49,43,13,'#ffe7bb');
    };
  }
  function lightsGame(api){
    const colors=['#e986a3','#9bd3b7','#edc36d','#aab7f5'],names=['Rosita','Verde','Dorada','Lila'];
    const board=document.createElement('div');board.className='fair20-light-board';api.stage.append(board);
    const seq=[Math.floor(Math.random()*4),Math.floor(Math.random()*4)];let round=0,idx=0,accept=false,mistakes=0;
    const pads=colors.map((color,i)=>{
      const b=button(names[i],()=>press(i),'fair20-light');b.style.setProperty('--pad',color);board.append(b);return b;
    });
    function pulse(i){pads[i].classList.add('flash');api.schedule(()=>pads[i].classList.remove('flash'),370)}
    function display(){
      accept=false;idx=0;pads.forEach(b=>b.disabled=true);api.set('Nivel '+(round+1)+'/5','Mire las luces…');
      seq.forEach((i,n)=>api.schedule(()=>pulse(i),500+n*650));
      api.schedule(()=>{accept=true;pads.forEach(b=>b.disabled=false);api.set('Nivel '+(round+1)+'/5','Ahora repítalas')},550+seq.length*650)
    }
    function press(i){
      if(!accept)return;pulse(i);
      if(i!==seq[idx]){
        accept=false;mistakes++;pads.forEach(b=>b.disabled=true);
        if(mistakes>=3){api.schedule(()=>api.done(round,5,'Completó '+round+' secuencias de lucecitas.'),350)}
        else{api.set('Casi, mi vida','Otra oportunidad');api.schedule(display,880)}
      }else if(++idx===seq.length){
        accept=false;round++;pads.forEach(b=>b.disabled=true);
        if(round>=5)api.schedule(()=>api.done(5,5,'¡Se aprendió todas las lucecitas!'),420);
        else{seq.push(Math.floor(Math.random()*4));api.set('¡Muy bien!','Siguiente nivel');api.schedule(display,830)}
      }else api.set('Nivel '+(round+1)+'/5',idx+'/'+seq.length+' correctas')
    }
    display();
  }
  function openPrizes(bagOnly){
    currentMini=null;openPanel(bagOnly?'🎁 Nuestros premios':'🎁 Tiendita de premios');
    const head=document.createElement('p');head.className='fair20-shop-note';head.textContent=bagOnly?'Los regalitos que ha ganado se quedarán guardados aquí.':'Cambie los tickets que ganó jugando por regalitos de la feria.';
    const grid=document.createElement('div');grid.className='fair20-shop';miniBody.append(head,grid);
    function render(){
      grid.replaceChildren();
      for(const p of prizes){
        const owned=state.prizes.includes(p.id);if(bagOnly&&!owned)continue;
        const card=document.createElement('article');card.className='fair20-prize';
        const icon=document.createElement('span');icon.textContent=p.icon;
        const name=document.createElement('strong');name.textContent=p.name;
        const desc=document.createElement('p');desc.textContent=p.detail;
        const buy=button(owned?'✓ En sus premios':p.cost+' tickets',()=>{
          if(state.tickets<p.cost||state.prizes.includes(p.id))return;
          state.tickets-=p.cost;state.prizes.push(p.id);save();render();
        },owned?'':'fair20-primary');buy.disabled=owned||state.tickets<p.cost;card.append(icon,name,desc,buy);grid.append(card);
      }
      if(bagOnly&&!state.prizes.length){const p=document.createElement('p');p.className='fair20-shop-empty';p.textContent='Todavía no hay premios. ¡Vamos a jugar y ganar tickets!';grid.append(p)}
    }
    render();
    const nav=button(bagOnly?'Ir a la tiendita':'Seguir paseando',()=>{
      if(bagOnly){back();walkToStop(prizeBooth)}else back();
    },'fair20-primary fair20-shop-back');miniBody.append(nav);
  }
  function openWheel(){
    currentMini=null;openPanel('✦ Rueda de la fortuna');
    if(state.played.length<4){
      const card=document.createElement('div');card.className='fair20-game-intro';
      card.innerHTML='<div class="fair20-game-icon">🎡</div><h3>La sorpresa de nuestra cita</h3><p>Juegue al menos cuatro puestos distintos para que podamos subir juntitos.</p>';
      const progress=document.createElement('strong');progress.textContent=state.played.length+'/4 puestos jugados';
      card.append(progress,button('¡Sigamos jugando!',back,'fair20-primary'));miniBody.append(card);return;
    }
    const stage=document.createElement('div');stage.className='fair20-game-stage';miniBody.append(stage);
    const {cv,c,w,h}=miniCanvas({stage},720,390);
    const text=document.createElement('p');text.className='fair20-wheel-note';text.textContent='Venga, mi amorcito. Nos toca subir juntitos. ♡';miniBody.append(text);
    const action=button('Subir a la ruedita',ride,'fair20-primary fair20-shop-back');miniBody.append(action);
    let phase=0,elapsed=0,sparks=[];
    function ride(){if(phase===0){phase=1;elapsed=0;action.disabled=true;text.textContent='Estamos subiendo, mi amor… ♡'}else if(phase===2){phase=3;elapsed=0;action.textContent='Volver a la feria';text.textContent='Si pudiera, pararía el tiempo aquí para quedarme juntito a usted. La amo demasiado, mi vida preciosa. ♥';state.wheel=true;save()}else if(phase===3)back()}
    miniTick=dt=>{
      elapsed+=dt;
      if(phase===1&&elapsed>=8){phase=2;elapsed=0;action.disabled=false;action.textContent='Mirar el cielo juntitos ✦';text.textContent='Llegamos a lo más alto. Mire qué bonita se ve la feria con usted a mi lado.'}
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#19213e');sky.addColorStop(.58,'#675072');sky.addColorStop(1,'#f3b37e');rect(c,0,0,w,h,sky);
      for(let i=0;i<72;i++){const xx=i*97%w,yy=i*i*19%235;circle(c,xx,yy,1.1+(i%7===0?1:0),i%2?'#ffedc6':'#fff7e5')}
      circle(c,610,74,27,'#f6e5c3');circle(c,621,66,23,'#29304a');
      for(let i=0;i<27;i++){const x=i*28,hh=36+i*17%85;rect(c,x,340-hh,24,hh,'#36354d');for(let j=0;j<4;j++)rect(c,x+6,350-hh+j*13,4,5,'#ffd38d88')}
      rect(c,0,340,w,50,'#202a42');
      const progress=phase===0?0:phase===1?Math.min(1,elapsed/8):1;
      const ease=progress*progress*(3-2*progress);
      const a=Math.PI/2-ease*Math.PI, px=360+Math.cos(a)*131,py=266-131*.75+Math.sin(a)*131;
      const zoom=reduce?1:1+Math.max(0,ease-.65)*2.5;
      c.save();c.translate(360,195);c.scale(zoom,zoom);c.translate(-360,-195+ease*132);
      drawWheel(c,360,266,131,a,true);
      const size=1+ease*.5;
      c.translate(px,py);c.scale(size,size);
      box(c,-54,-4,108,64,9,'#693950','#ffde9c');
      rect(c,-49,1,98,46,'#2b314e');
      avatar(c,skins[0],-16,46,'down',0,1.3);avatar(c,skins[1],16,46,'down',0,1.3);
      box(c,-55,39,110,22,6,'#c46483','#ffe1a5');
      heart(c,0,50,8,'#fff0cb');
      if(phase>=2)heart(c,0,-15,reduce?8:8+Math.sin(clock*3),'#ff9eaf');
      c.restore();
      if(phase===3&&!reduce){
        if(Math.random()<dt*4){const xx=choice([55,530])+Math.random()*135,yy=35+Math.random()*155,color=choice(['#ffd58f','#f3a1b4','#bde4d3','#b8baf4']);for(let i=0;i<22;i++){const a=i/22*Math.PI*2;sparks.push({x:xx,y:yy,vx:Math.cos(a)*(26+Math.random()*60),vy:Math.sin(a)*(26+Math.random()*60),life:1.5,col:color})}}
        sparks=sparks.filter(p=>p.life>0);for(const p of sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=18*dt;c.globalAlpha=Math.min(1,p.life);circle(c,p.x,p.y,2,p.col)}c.globalAlpha=1;
      }
      if(phase===3&&reduce){for(const [x,y] of [[115,85],[580,137],[188,165]])star(c,x,y,11,'#ffe5a1')}
    }
  }
  function tick(time){
    if(stopped||!game.isConnected)return;
    const dt=Math.min(.05,Math.max(0,(time-(last||time))/1000));last=time;clock+=dt;
    if(!document.hidden){if(!mapView.hidden)drawMap(dt);else if(miniTick)miniTick(dt)}
    frameId=requestAnimationFrame(tick);
  }
  game.stopFair=()=>{
    if(stopped)return;stopped=true;clearMini();cancelAnimationFrame(frameId);window.removeEventListener('resize',setMapSize);window.removeEventListener('blur',clearKeys);
  };
  frameId=requestAnimationFrame(tick);
  return game;
}
