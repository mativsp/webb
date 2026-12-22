/* Taller del día 22: diseño original y almacenamiento local de la adopción. */
const plush22Key='catalina-calendario-2026-peluche22';
const plush22Animals=['Osito','Conejito','Gatito','Perrito','Zorrito','Panda'];
const plush22Colors=['#c68b63','#f4d8bc','#dc91a8','#b9a3d8','#8fb7b0','#e6b65f','#a8badc','#ece8e2'];
const plush22Clothes=['Sin ropa','Suéter','Overol','Vestidito','Bufanda'];
const plush22Accessories=['Ninguno','Lacito','Corona','Sombrerito','Flor','Corazón'];
const plush22Faces=['Dulce','Feliz','Dormilón'];
const plush22Defaults={animal:0,color:0,clothes:1,clothColor:2,accessory:1,face:0,fill:0,heart:false,name:'',wish:0,step:0};
function normalizePlush22(v={}) {
  const p={...plush22Defaults};
  for(const [k,len] of Object.entries({animal:6,color:8,clothes:5,clothColor:8,accessory:6,face:3,wish:4,step:5})) if(Number.isInteger(v[k])&&v[k]>=0&&v[k]<len)p[k]=v[k];
  p.name=typeof v.name==='string'?v.name.slice(0,24):'';
  p.fill=Math.max(0,Math.min(100,Number(v.fill)||0));p.heart=v.heart===true;
  return p;
}
function readPlush22(part) {try {const raw=JSON.parse(localStorage.getItem(plush22Key+'-'+part)||'null');return raw&&typeof raw==='object'?normalizePlush22(raw):null;}catch{return null;}}
function savePlush22(part,p) {try{localStorage.setItem(plush22Key+'-'+part,JSON.stringify(p));return true;}catch{return false;}}
function drawPlush22(canvas,p) {
  p=normalizePlush22(p);const c=canvas.getContext('2d');if(!c)return;
  canvas.width=400;canvas.height=420;c.clearRect(0,0,400,420);
  const fur=plush22Colors[p.color], dark=p.animal===5?'#51434b':fur, outfit=plush22Colors[p.clothColor];
  function ellipse(x,y,rx,ry,f,angle=0,stroke='#754a4050') {
    c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);
    const g=c.createRadialGradient(-rx*.30,-ry*.38,1,0,0,Math.max(rx,ry)*1.15);
    g.addColorStop(0,f);g.addColorStop(.65,f);g.addColorStop(1,'#795449');c.fillStyle=g;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();
    c.clip();c.globalAlpha=.13;c.strokeStyle='#fff8ed';c.lineWidth=1.2;
    for(let i=-rx;i<rx;i+=8)for(let j=-ry;j<ry;j+=8){c.beginPath();c.moveTo(i,j);c.lineTo(i+2,j+3);c.stroke();}
    c.restore();
  }
  function flat(x,y,rx,ry,f,rot=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fill();}
  function path(points,fill,stroke='#80504455'){c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(q=>c.lineTo(...q));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
  function heart(x,y,s,color){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-30,-10,-17,-32,0,-15);c.bezierCurveTo(17,-32,30,-10,0,7);c.fillStyle=color;c.fill();c.restore();}
  flat(200,374,122,14,'#64453626');
  c.save();c.translate(200,200);const scale=.78+.22*p.fill/100;c.scale(scale,scale);c.translate(-200,-200);
  if(p.animal===2||p.animal===4)ellipse(294,275,24,64,dark,.7);
  ellipse(200,258,80,97,fur);
  ellipse(123,254,32,58,dark,.38);ellipse(277,254,32,58,dark,-.38);
  ellipse(151,337,44,34,dark,-.18);ellipse(249,337,44,34,dark,.18);
  ellipse(151,341,27,19,'#f7d8c8',-.18);ellipse(249,341,27,19,'#f7d8c8',.18);
  if(p.clothes===1||p.clothes===3||p.clothes===4||p.clothes===2){
    if(p.clothes===4){ellipse(200,202,76,20,outfit);path([[225,202],[254,203],[245,268],[219,276]],outfit);}
    else {
      ellipse(200,255,72,71,outfit);
      if(p.clothes===3){path([[154,249],[246,249],[285,313],[115,313]],outfit);for(let i=135;i<275;i+=23)flat(i,303,4,4,'#fff1da');}
      if(p.clothes===2){path([[153,201],[168,201],[180,253],[166,257]],outfit);path([[232,201],[247,201],[234,257],[220,253]],outfit);flat(177,250,6,6,'#ead09c');flat(223,250,6,6,'#ead09c');}
      c.save();c.setLineDash([3,5]);c.strokeStyle='#fff2da88';c.lineWidth=2;c.beginPath();c.ellipse(200,255,60,57,0,0,Math.PI*2);c.stroke();c.restore();
      if(p.clothes===1)heart(200,258,1.05,'#fff1dd');
    }
  }
  if(p.animal===1){ellipse(148,84,28,77,fur,-.22);ellipse(252,84,28,77,fur,.22);flat(148,80,14,55,'#eab1b5',-.22);flat(252,80,14,55,'#eab1b5',.22);}
  else if(p.animal===2||p.animal===4){path([[107,139],[116,54],[172,103]],fur);path([[293,139],[284,54],[228,103]],fur);path([[121,111],[125,78],[152,112]],'#eab1b5');path([[279,111],[275,78],[248,112]],'#eab1b5');}
  else {ellipse(123,118,p.animal===3?30:37,p.animal===3?65:36,dark,p.animal===3?.3:0);ellipse(277,118,p.animal===3?30:37,p.animal===3?65:36,dark,p.animal===3?-.3:0);if(p.animal!==3){flat(123,118,20,19,'#eab1a5');flat(277,118,20,19,'#eab1a5');}}
  ellipse(200,155,98,81,fur);
  if(p.animal===5){ellipse(161,153,26,33,'#554750',.3);ellipse(239,153,26,33,'#554750',-.3);}
  if(p.animal===4){flat(166,187,41,30,'#ffe9cf',.2);flat(234,187,41,30,'#ffe9cf',-.2);}
  else ellipse(200,184,46,30,'#f9dfc4');
  flat(140,176,15,7,'#ec9b9bb8');flat(260,176,15,7,'#ec9b9bb8');
  c.strokeStyle='#3c2a39';c.lineCap='round';c.lineWidth=4;
  for(const x of [161,239]){if(p.face===0){flat(x,151,9,12,'#372833');flat(x-2,147,3,4,'#fff');}else{c.beginPath();c.arc(x,p.face===1?155:145,11,p.face===1?Math.PI:0,p.face===1?2*Math.PI:Math.PI);c.stroke();}}
  flat(200,174,12,8,'#664552');c.beginPath();c.moveTo(200,181);c.lineTo(200,187);c.quadraticCurveTo(190,198,184,189);c.moveTo(200,187);c.quadraticCurveTo(210,198,216,189);c.stroke();
  if(p.accessory===1){path([[198,103],[174,83],[172,123]],'#be5e82');path([[202,103],[226,83],[228,123]],'#be5e82');ellipse(200,104,9,10,'#e391ab');}
  if(p.accessory===2)path([[174,99],[164,67],[185,80],[200,56],[215,80],[236,67],[226,99]],'#f6ce6f');
  if(p.accessory===3){ellipse(200,99,50,9,'#725168');path([[169,98],[177,60],[223,60],[231,98]],'#9d7294');}
  if(p.accessory===4){for(let i=0;i<6;i++)flat(264+Math.cos(i*Math.PI/3)*13,112+Math.sin(i*Math.PI/3)*13,11,11,'#ff9ab5');flat(264,112,8,8,'#f8df8e');}
  if(p.accessory===5)heart(270,260,1.5,'#d95b79');
  if(p.heart){heart(200,276,.6,'#f4a1b7');}
  c.restore();
}
function createPlushGift22(){
  const root=document.createElement('section');root.className='plush22';
  let p=readPlush22('draft')||readPlush22('adopted')||normalizePlush22(),saved=readPlush22('adopted'),draftOK=true;
  if(p.step>1&&p.fill<100)p.step=1;if(p.step>3&&!p.heart)p.step=3;
  const steps=['Elegir','Rellenar','Vestir','Dar cariño','Adoptar'], wishes=['Que nos acompañe siempre','Que cuide nuestros sueños','Que nos haga sonreír','Que guarde nuestros abrazos'];
  root.innerHTML='<div class="plush22-intro">Hoy hacemos un amiguito para nuestra cabañita, mi vida. 🧸</div><nav class="plush22-steps" aria-label="Etapas del taller"></nav><div class="plush22-layout"><div class="plush22-display"><div class="plush22-awning"></div><span class="plush22-spark s1">✦</span><span class="plush22-spark s2">✧</span><span class="plush22-spark s3">✦</span><div class="plush22-shelf"><canvas aria-label="Vista previa de su peluche"></canvas></div><strong class="plush22-label"></strong><button class="plush22-hug" type="button">♡ Abracito</button></div><div class="plush22-work"><div class="plush22-panel"></div><div class="plush22-nav"><button type="button" data-prev>← Atrás</button><button type="button" data-next>Continuar →</button></div><p role="status" class="plush22-status"></p></div></div>';
  const $=s=>root.querySelector(s),panel=$('.plush22-panel'),canvas=$('canvas');
  function save(){draftOK=savePlush22('draft',p);return draftOK;}
  function updatePreview(){drawPlush22(canvas,p);$('.plush22-label').textContent=p.name.trim()||plush22Animals[p.animal];}
  function celebrate(){const heart=document.createElement('span');heart.className='plush22-float';heart.textContent='♥';$('.plush22-display').append(heart);setTimeout(()=>heart.remove(),1000);canvas.classList.remove('plush22-bounce');void canvas.offsetWidth;canvas.classList.add('plush22-bounce');}
  function options(label,key,values,colors=false){let html='<h4>'+label+'</h4><div class="plush22-choices'+(colors?' swatches':'')+'">';values.forEach((v,i)=>html+='<button type="button" data-choice="'+key+'" data-val="'+i+'" aria-pressed="'+(p[key]===i)+'" '+(colors?'aria-label="Color '+(i+1)+'" style="--swatch:'+v+'"':'')+'>'+(colors?'':' '+v)+'</button>');return html+'</div>';}
  function render(){
    updatePreview();$('.plush22-steps').innerHTML=steps.map((s,i)=>'<button type="button" data-step="'+i+'" '+(i>p.step?'disabled':'')+' aria-current="'+(p.step===i?'step':'false')+'"><i>'+(i<p.step?'✓':i+1)+'</i>'+s+'</button>').join('');
    let h='';
    if(p.step===0)h='<h3>Elija a su amiguito</h3>'+options('Animalito','animal',plush22Animals)+options('Pelito','color',plush22Colors,true)+options('Carita','face',plush22Faces);
    if(p.step===1)h='<h3>Un poquito más esponjoso</h3><p>Toque la bolsita de algodón hasta rellenarlo por completo.</p><div class="plush22-meter"><i style="width:'+p.fill+'%"></i></div><strong>'+p.fill+'% de algodón</strong><button type="button" class="plush22-stuff" data-fill '+(p.fill===100?'disabled':'')+'>'+ (p.fill===100?'¡Suavecito y listo!':'☁ Añadir algodón +')+'</button>';
    if(p.step===2)h='<h3>Un look para nuestro peluchito</h3>'+options('Ropita','clothes',plush22Clothes)+options('Color de ropa','clothColor',plush22Colors,true)+options('Accesorios','accessory',plush22Accessories);
    if(p.step===3)h='<h3>Un corazón lleno de amor</h3><p>Elija un deseo y ponga un corazoncito dentro de su peluche.</p>'+options('Su deseo','wish',wishes)+'<button type="button" class="plush22-heart" data-heart '+(p.heart?'disabled':'')+'>'+(p.heart?'♥ Corazoncito colocado':'♡ Colocar corazón')+'</button>';
    if(p.step===4)h='<h3>Certificado de adopción</h3><div class="plush22-certificate"><p>Hecho con amor por Catalina</p><label>Nombre del peluchito<input maxlength="24" placeholder="Escriba su nombre aquí" autocomplete="off"></label><p>'+wishes[p.wish]+' ♥</p><small>22 de diciembre de 2026</small></div><button type="button" data-adopt class="plush22-adopt">Guardar en nuestra cabaña ♡</button><button type="button" data-cabin class="plush22-cabin" '+(!saved?'hidden':'')+'>Visitar la cabaña →</button>';
    panel.innerHTML=h;const input=panel.querySelector('input');if(input)input.value=p.name;
    $('[data-prev]').disabled=p.step===0;$('[data-next]').hidden=p.step===4;$('[data-next]').disabled=(p.step===1&&p.fill<100)||(p.step===3&&!p.heart);
    $('.plush22-status').textContent=!draftOK?'El navegador no permitió guardar el borrador.':saved?'Ya hay un peluchito adoptado en la cabaña.':'Su creación se guarda mientras avanza en este navegador.';
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.choice){p[b.dataset.choice]=Number(b.dataset.val);if(b.dataset.choice==='animal'&&p.animal===5)p.color=7;save();render();return;}
    if(b.hasAttribute('data-step')){p.step=Number(b.dataset.step);save();render();}
    if(b.hasAttribute('data-prev')){p.step=Math.max(0,p.step-1);save();render();}
    if(b.hasAttribute('data-next')&&p.step<4){p.step++;save();render();}
    if(b.hasAttribute('data-fill')){p.fill=Math.min(100,p.fill+10);save();render();celebrate();}
    if(b.hasAttribute('data-heart')){p.heart=true;save();render();celebrate();}
    if(b.classList.contains('plush22-hug'))celebrate();
    if(b.hasAttribute('data-adopt')){
      p.name=p.name.trim();if(!p.name){$('.plush22-status').textContent='Póngale un nombre a su peluchito, mi amor.';panel.querySelector('input').focus();return;}
      if(!savePlush22('adopted',p)){$('.plush22-status').textContent='No se pudo guardar. Revise el espacio o permisos de almacenamiento e inténtelo de nuevo.';return;}
      saved={...p};save();render();celebrate();$('.plush22-status').textContent='¡Adoptado! '+p.name+' ya está en nuestra cabañita. ♥';
    }
    if(b.hasAttribute('data-cabin'))document.querySelector('[data-day="24"]')?.click();
  });
  root.addEventListener('input',e=>{if(e.target.matches('input')){p.name=e.target.value;save();updatePreview();if(!draftOK) $('.plush22-status').textContent='El navegador no permitió guardar el borrador.';}});
  render();return root;
}
function attachCabinPlush22(room,viewer,onOpen){
  const p=readPlush22('adopted');if(!p)return;
  const b=document.createElement('button');b.type='button';b.className='cabin-plush22';b.setAttribute('aria-label','Abrazar a '+p.name);
  const canvas=document.createElement('canvas'),name=document.createElement('small');name.textContent=p.name;drawPlush22(canvas,p);b.append(canvas,name);room.append(b);
  b.onclick=()=>{onOpen(b);const figure=document.createElement('figure'),big=document.createElement('canvas'),label=document.createElement('figcaption');drawPlush22(big,p);label.textContent=p.name+' · Hecho con amor por Catalina ♥';figure.append(big,label);viewer.classList.remove('cabin-art-viewer19');viewer.classList.add('cabin-plush-viewer22');viewer.replaceChildren(figure);viewer.setAttribute('aria-label','Cerrar peluchito');viewer.hidden=false;viewer.focus();};
}
