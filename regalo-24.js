/* Nochebuena del 24: actividades, decoraciones y progreso local. */
const eve24Key='catalina-calendario-2026-nochebuena-v1';
const eve24Open=Date.UTC(2026,11,24,3);
const eve24Shapes=['Corazón','Estrella','Arbolito','Muñeco'];
const eve24ShapeClass=['heart','star','tree','person'];
const eve24Icing=['#fff5d8','#f18da7','#9ed0bb','#efb65d','#bc9de0'];
const eve24Lights=['#ffd685','#ff9bb7','#a9e5cf','#c2b8ff'];
const eve24Ornaments=['♥','★','●','❄','◆'];
const eve24Default=()=>({stage:0,shape:0,cookies:[null,null,null],baked:false,icing:0,ingredients:[false,false,false],stirs:0,topping:0,drinkReady:false,light:0,ornament:0,decor:Array(5).fill(null),garland:false,star:false,finished:false});
function normalizeEve24(raw){
  const v=eve24Default();if(!raw||typeof raw!=='object')return v;
  const bound=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  for(const [key,max] of Object.entries({stage:3,shape:3,icing:4,stirs:6,topping:3,light:3,ornament:4}))if(bound(raw[key],max))v[key]=raw[key];
  if(Array.isArray(raw.cookies))v.cookies=v.cookies.map((_,i)=>{const a=raw.cookies[i];return a&&bound(a.shape,3)?{shape:a.shape,dots:Array.isArray(a.dots)?a.dots.filter(d=>Array.isArray(d)&&bound(d[0],100)&&bound(d[1],100)&&bound(d[2],4)).slice(-240):[],icing:bound(a.icing,4)?a.icing:null}:null});
  if(Array.isArray(raw.ingredients))v.ingredients=v.ingredients.map((_,i)=>raw.ingredients[i]===true);
  if(Array.isArray(raw.decor))v.decor=v.decor.map((_,i)=>bound(raw.decor[i],4)?raw.decor[i]:null);
  v.baked=raw.baked===true&&v.cookies.every(Boolean);
  v.drinkReady=raw.drinkReady===true&&v.ingredients.every(Boolean)&&v.stirs===6;
  v.garland=raw.garland===true;v.star=raw.star===true;
  const ready=[v.baked&&v.cookies.every(x=>x&&x.icing!==null),v.drinkReady,v.garland&&v.star&&v.decor.every(x=>x!==null)];
  for(let i=0;i<3;i++)if(v.stage>i&&!ready[i])v.stage=i;
  v.finished=raw.finished===true&&ready.every(Boolean);
  return v;
}
function readEve24(){try{return normalizeEve24(JSON.parse(localStorage.getItem(eve24Key)||'null'))}catch{return eve24Default()}}
function saveEve24(state){try{localStorage.setItem(eve24Key,JSON.stringify(state));return true}catch{return false}}
function eve24Cookie(cookie,baked=true){if(!cookie)return '<span class="eve24-empty-cookie">+</span>';
  return '<span class="eve24-cookie '+eve24ShapeClass[cookie.shape]+(baked?' baked':' raw')+'" '+(cookie.icing===null||cookie.dots?.length?'':'style="--icing:'+eve24Icing[cookie.icing]+'"')+'><i></i>'+(cookie.dots||[]).map(d=>'<b class="frost24" style="left:'+d[0]+'%;top:'+d[1]+'%;background:'+eve24Icing[d[2]]+'"></b>').join('')+'</span>';
}
function eve24Cup(topping,ready=true){return '<div class="eve24-cup '+(ready?'full':'')+'"><i class="steam one"></i><i class="steam two"></i><div class="eve24-cup-top">'+(ready?['','<b>● ● ●</b>','<b>✧ ✧ ✧</b>','<b>♡</b>'][topping]:'')+'</div><div class="eve24-cup-body"><span>♡</span></div></div>'}
function applyEve24Decor(room,state){
  const tree=room.querySelector('.cabin-tree');
  if(!tree)return;
  room.style.setProperty('--eve24-light',eve24Lights[state.light]);
  room.classList.toggle('eve24-decorated',state.garland||state.star||state.decor.some(x=>x!==null));
  room.classList.toggle('eve24-garland-on',state.garland);
  tree.classList.toggle('eve24-star-on',state.star);
  let layer=tree.querySelector('.eve24-cabin-ornaments');
  if(!layer){layer=document.createElement('div');layer.className='eve24-cabin-ornaments';layer.setAttribute('aria-hidden','true');tree.append(layer);}
  layer.innerHTML=state.decor.map((v,i)=>v===null?'':'<span style="--pos:'+i+'">'+eve24Ornaments[v]+'</span>').join('');
  let treats=room.querySelector('.eve24-cabin-treats');
  if(state.finished&&!treats){treats=document.createElement('div');treats.className='eve24-cabin-treats';treats.setAttribute('aria-label','Galletitas y chocolate de Nochebuena');room.append(treats);}
  if(treats)treats.innerHTML=state.cookies.map(c=>eve24Cookie(c)).join('')+eve24Cup(state.topping);
}
function drawEve24Couple(canvas){
  const ctx=canvas.getContext('2d');if(!ctx)return;
  canvas.width=176;canvas.height=112;ctx.imageSmoothingEnabled=false;
  const imgs=['Catalina','Matias'].map(name=>{const image=new Image();return {image,src:'fotos/dia-14/'+name+'_Skin.webp'}});
  function render(){
    ctx.clearRect(0,0,176,112);
    const ellipse=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
    ellipse(88,101,58,7,'#24121b66');
    function part(img,u,v,w,h,x,y,dw,dh,ou,ov){if(!img.naturalWidth)return;ctx.drawImage(img,u,v,w,h,x,y,dw,dh);ctx.drawImage(img,ou,ov,w,h,x,y,dw,dh);}
    function person(img,x,side){
      if(!img.naturalWidth)return;
      ctx.save();ctx.translate(x,0);
      part(img,4,20,4,12,-17,65,16,26,4,36);
      part(img,20,52,4,12,1,65,16,26,4,52);
      part(img,20,20,8,12,-17,39,34,34,20,36);
      part(img,side<0?44:36,side<0?20:52,4,12,side<0?-31:17,40,14,32,side<0?44:52,side<0?36:52);
      ctx.save();ctx.translate(side*3,21);ctx.rotate(side*.11);
      part(img,8,8,8,8,-20,-20,40,40,40,8);ctx.restore();
      ctx.restore();
    }
    person(imgs[0].image,67,1);person(imgs[1].image,108,-1);
    // Los brazos se cruzan sobre el otro personaje: abrazo sentadito.
    if(imgs[0].image.naturalWidth){ctx.save();ctx.translate(77,51);ctx.rotate(-1.35);part(imgs[0].image,36,52,4,12,0,-5,12,37,52,52);ctx.restore();}
    if(imgs[1].image.naturalWidth){ctx.save();ctx.translate(103,53);ctx.rotate(1.35);part(imgs[1].image,44,20,4,12,-8,-5,12,37,44,36);ctx.restore();}
  }
  for(const {image,src} of imgs){image.onload=render;image.src=src}render();
}
function createEve24Experience(room,onClose){
  let s=readEve24(),storing=true;
  const root=document.createElement('section');root.className='eve24-experience';root.setAttribute('aria-label','Nuestra primera Nochebuena');
  const stages=['Galletitas','Chocolatito','Decorar','Juntitos'];
  function save(){storing=saveEve24(s);applyEve24Decor(room,s)}
  const done=[()=>s.baked&&s.cookies.every(c=>c&&c.icing!==null),()=>s.drinkReady,()=>s.garland&&s.star&&s.decor.every(v=>v!==null)];
  const button=(action,label,disabled=false,cls='')=>'<button type="button" class="'+cls+'" data-eve="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  function choices(key,items,selected,colors=false){return '<div class="eve24-options'+(colors?' swatches':'')+'">'+items.map((v,i)=>'<button type="button" data-eve="'+key+':'+i+'" aria-pressed="'+(i===selected)+'" '+(colors?'style="--chip:'+v+'" aria-label="Color '+(i+1)+'"':'')+'>'+(colors?'':v)+'</button>').join('')+'</div>'}
  function render(focusAction){
    const phase=s.stage;
    const header='<header class="eve24-header"><div><span>24 DE DICIEMBRE</span><h2>Nuestra primera Nochebuena</h2></div>'+button('close','Volver a la cabaña ×',false,'eve24-close')+'</header>';
    const nav='<nav class="eve24-steps" aria-label="Actividades">'+stages.map((v,i)=>'<button type="button" data-eve="step:'+i+'" aria-current="'+(phase===i?'step':'false')+'" '+(i>phase&&!done.slice(0,i).every(f=>f())?'disabled':'')+'><i>'+(i<3&&done[i]()?'✓':i===3?'♡':i+1)+'</i>'+v+'</button>').join('')+'</nav>';
    let h='';
    if(phase===0){
      let title=s.baked?'Decore las galletitas':'Prepare nuestras galletitas';
      h='<div class="eve24-board"><div class="eve24-kitchen-scene"><div class="eve24-window-mini"><span>❄</span><span>✧</span><span>❄</span></div><div class="eve24-tray">'+s.cookies.map((cookie,i)=>'<button type="button" data-eve="cookie:'+i+'" aria-label="'+(s.baked?'Decorar':'Cortar')+' galletita '+(i+1)+'">'+eve24Cookie(cookie,s.baked)+'</button>').join('')+'</div><div class="eve24-board-label">'+(s.baked?'Recién horneadas':'Masa lista para cortar')+'</div></div><div class="eve24-controls"><h3>'+title+'</h3><p>'+(s.baked?'Dibuje con el dedo sobre las galletitas. Un toque cubre toda la galletita.':'Elija un molde y toque cada espacio de la bandeja para cortar la masa.')+'</p>'+(s.baked?choices('icing',eve24Icing,s.icing,true):choices('shape',eve24Shapes,s.shape))+(s.baked?'':button('bake','Hornear las tres galletitas',!s.cookies.every(Boolean),'eve24-primary eve24-wide'))+'<p class="eve24-progress">'+(s.baked?s.cookies.filter(c=>c&&c.icing!==null).length+' de 3 decoradas':s.cookies.filter(Boolean).length+' de 3 cortadas')+'</p></div></div>';
    }
    if(phase===1){
      let title=!s.ingredients.every(Boolean)?'Prepare el chocolate caliente':s.stirs<6?'Mezcle el chocolatito':'Elija un toque final';
      h='<div class="eve24-board"><div class="eve24-kitchen-scene eve24-cocoa-scene"><div class="eve24-window-mini"><span>❄</span><span>☾</span><span>✧</span></div><div class="eve24-mugs">'+eve24Cup(s.topping,s.ingredients.every(Boolean))+eve24Cup(s.topping,s.ingredients.every(Boolean))+'</div><div class="eve24-board-label">Dos tacitas para compartir</div></div><div class="eve24-controls"><h3>'+title+'</h3><div class="eve24-ingredients">'+['🥛 Leche','🍫 Cacao','🥄 Azúcar'].map((v,i)=>button('ingredient:'+i,(s.ingredients[i]?'✓ ':'+ ')+v,s.ingredients[i])).join('')+'</div><div class="eve24-meter"><i style="width:'+s.stirs/6*100+'%"></i></div>'+button('stir',s.stirs===6?'✓ Chocolate mezclado':'Mezclar '+s.stirs+'/6',!s.ingredients.every(Boolean)||s.stirs===6,'eve24-primary eve24-wide')+(s.stirs===6?'<h4>Adorne las tacitas</h4>'+choices('topping',['Clásico','Malvaviscos','Canela','Corazoncito'],s.topping)+button('serve',s.drinkReady?'✓ Listo para compartir':'Servir las dos tazas',s.drinkReady,'eve24-primary eve24-wide'):'')+'</div></div>';
    }
    if(phase===2){
      h='<div class="eve24-board"><div class="eve24-decor-scene" style="--light:'+eve24Lights[s.light]+'"><div class="eve24-mini-garland '+(s.garland?'on':'')+'"></div><div class="eve24-mini-tree"><div class="eve24-tier a"></div><div class="eve24-tier b"></div><div class="eve24-tier c"></div><div class="eve24-tree-star '+(s.star?'on':'')+'">★</div>'+s.decor.map((v,i)=>'<button type="button" data-eve="decor:'+i+'" class="eve24-ornament p'+i+'" aria-label="Colocar adorno '+(i+1)+'">'+(v===null?'+':eve24Ornaments[v])+'</button>').join('')+'</div><div class="eve24-board-label">Nuestro arbolito</div></div><div class="eve24-controls"><h3>Decore la cabañita</h3><h4>Luces</h4>'+choices('light',eve24Lights,s.light,true)+'<h4>Arrastre un adorno o elíjalo y toque el árbol</h4>'+choices('ornament',eve24Ornaments,s.ornament)+button('garland',s.garland?'✓ Guirnalda colocada':'Colocar guirnalda',s.garland,'eve24-wide')+button('star',s.star?'✓ Estrella colocada':'Colocar estrella',s.star,'eve24-wide')+'<p class="eve24-progress">'+s.decor.filter(v=>v!==null).length+' de 5 adornos</p></div></div>';
    }
    if(phase===3){
      h='<div class="eve24-finale"><div class="eve24-final-window"><div class="eve24-final-snow"></div><span>☾</span></div><div class="eve24-final-garland"></div><div class="eve24-final-fireplace"><div class="eve24-final-fire"><i></i><i></i><i></i></div></div><div class="eve24-final-rug"></div><canvas class="eve24-couple" aria-label="Matías y Catalina abrazados frente a la chimenea"></canvas><div class="eve24-final-hearts" aria-hidden="true">♡<i>♥</i></div><div class="eve24-final-treats"><div class="eve24-final-plate">'+s.cookies.map(c=>eve24Cookie(c)).join('')+'</div>'+eve24Cup(s.topping)+eve24Cup(s.topping)+'</div></div>';
    }
    const foot=phase<3?'<footer class="eve24-bottom">'+button('back','← Atrás',phase===0)+button('next',phase===2?'Sentarnos juntitos ♡':'Siguiente →',!done[phase](),'eve24-primary')+'</footer>':'';
    root.innerHTML=header+(phase===3?'':nav)+h+foot+(!storing?'<p role="status" class="eve24-save-error">No se pudo guardar en este navegador. Puede seguir jugando.</p>':'');
    
    root.dataset.phase=phase;
    root.style.setProperty('--light',eve24Lights[s.light]);
    if(phase===0&&s.baked)root.querySelector('.eve24-controls').insertAdjacentHTML('beforeend',button('redo','Preparar otra bandeja'));
    if(phase===1&&s.ingredients.every(Boolean)&&s.stirs<6){
      root.querySelector('.eve24-mugs').insertAdjacentHTML('beforebegin','<div class="mix24" style="--turn:'+s.stirs*60+'deg"><i></i></div>');
      root.querySelector('.eve24-board-label').textContent='Gire la cucharita con el dedo';
    }
    if(phase===3){
      drawEve24Couple(root.querySelector('.eve24-couple'));
      root.querySelector('.eve24-header').firstElementChild.remove();
      root.querySelector('.eve24-close').insertAdjacentHTML('beforebegin',button('again','↺',false,'eve24-again'));
      root.querySelector('.eve24-again').setAttribute('aria-label','Volver a las actividades');
    }
    if(['next','back','again'].includes(focusAction)||focusAction?.startsWith('step:'))root.scrollTop=0;
    root.querySelectorAll('.eve24-ornament').forEach((b,i)=>b.classList.toggle('placed24',s.decor[i]!==null));
    root.querySelectorAll('.eve24-options.swatches button').forEach((b,i)=>b.setAttribute('aria-label',(phase===0?['Vainilla','Frutilla','Menta','Caramelo','Lavanda']:['Dorado','Rosado','Verde','Lila'])[i]));

    if(focusAction){const target=Array.from(root.querySelectorAll('[data-eve]')).find(b=>b.dataset.eve===focusAction&&!b.disabled);target?.focus({preventScroll:true})}
  }
  root.onclick=e=>{
    const target=e.target.closest('[data-eve]');if(!target||target.disabled)return;
    const [action,arg]=target.dataset.eve.split(':'),i=Number(arg);
    if(action==='close'){onClose();return}
    if(action==='again')s.stage=0;
    if(action==='redo'){s.cookies=[null,null,null];s.baked=false;s.finished=false;room.querySelector('.eve24-cabin-treats')?.remove()}
    if(action==='step'){s.stage=i;if(i===3&&done.every(f=>f()))s.finished=true}
    if(action==='back'&&s.stage>0)s.stage--;
    if(action==='next'&&s.stage<3&&done[s.stage]()){s.stage++;if(s.stage===3)s.finished=true}
    if(['shape','icing','light','ornament','topping'].includes(action))s[action]=i;
    if(action==='cookie'){if(s.baked&&s.cookies[i]){s.cookies[i].icing=s.icing;s.cookies[i].dots=[];}else if(!s.baked)s.cookies[i]={shape:s.shape,icing:null}}
    if(action==='bake'&&s.cookies.every(Boolean))s.baked=true;
    if(action==='ingredient')s.ingredients[i]=true;
    if(action==='stir'&&s.ingredients.every(Boolean))s.stirs=Math.min(6,s.stirs+1);
    if(action==='serve'&&s.ingredients.every(Boolean)&&s.stirs===6)s.drinkReady=true;
    if(action==='decor')s.decor[i]=s.ornament;
    if(action==='garland')s.garland=true;
    if(action==='star')s.star=true;
    save();render(target.dataset.eve);
    if(action==='bake')root.querySelector('.eve24-tray')?.classList.add('eve24-bake-pop');
    if(action==='stir')root.querySelector('.eve24-mugs')?.classList.add('eve24-stir-pop');
  };

  let drag=null;
  root.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    const node=e.target.closest('.mix24,[data-eve^="ornament:"],[data-eve^="cookie:"]');
    if(!node)return;
    const [kind,id]=(node.dataset.eve||'mix').split(':');
    if(kind==='cookie'&&!s.baked)return;
    const item=kind==='cookie'?node.querySelector('.eve24-cookie'):node;
    const box=item.getBoundingClientRect();
    const angle=(x,y)=>Math.atan2(y-box.top-box.height/2,x-box.left-box.width/2);
    drag={node,item,kind,id:+id,box,x:e.clientX,y:e.clientY,angle,last:angle(e.clientX,e.clientY),turn:0,pid:e.pointerId};
    node.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove',e=>{
    const d=drag;if(!d||d.pid!==e.pointerId)return;
    const x=e.clientX,y=e.clientY,b=d.box;
    if(!d.moved&&Math.hypot(x-d.x,y-d.y)<4)return;
    d.moved=true;
    if(d.kind==='cookie'){
      const c=s.cookies[d.id];c.dots ||= [];
      const steps=Math.min(40,Math.ceil(Math.hypot(x-d.x,y-d.y)/2));
      for(let n=1;n<=steps;n++){
        const u=Math.round((d.x+(x-d.x)*n/steps-b.left)*100/b.width),v=Math.round((d.y+(y-d.y)*n/steps-b.top)*100/b.height);
        if(u<0||u>100||v<0||v>100)continue;
        c.icing=s.icing;c.dots.push([u,v,s.icing]);
        d.item.style.removeProperty('--icing');
        const dot=document.createElement('b');dot.className='frost24';dot.style.cssText='left:'+u+'%;top:'+v+'%;background:'+eve24Icing[s.icing];d.item.append(dot);
        if(c.dots.length>240){c.dots.shift();d.item.querySelector('b')?.remove()}
      }
    }else if(d.kind==='mix'){
      const a=d.angle(x,y),delta=a-d.last;
      d.turn+=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));d.last=a;
      d.node.style.setProperty('--turn',(a+Math.PI/2)+'rad');
      while(d.turn>=Math.PI/3&&s.stirs<6){s.stirs++;d.turn-=Math.PI/3}
      root.querySelector('.eve24-meter i').style.width=s.stirs/6*100+'%';
    }else{
      if(!d.ghost){d.ghost=document.createElement('span');d.ghost.className='drag24';d.ghost.textContent=eve24Ornaments[d.id];root.append(d.ghost)}
      d.ghost.style.left=x+'px';d.ghost.style.top=y+'px';
      const slot=document.elementFromPoint(x,y)?.closest('.eve24-ornament');
      root.querySelectorAll('.eve24-ornament').forEach(el=>el.classList.toggle('hover24',el===slot));
    }
    d.x=x;d.y=y;
  });
  function finish(e){
    const d=drag;if(!d||d.pid!==e.pointerId)return;drag=null;
    if(!d.moved)return;
    if(d.kind==='ornament'&&e.type==='pointerup'){
      const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('.eve24-ornament');
      if(slot){s.ornament=d.id;s.decor[Number(slot.dataset.eve.split(':')[1])]=d.id}
    }
    save();render();
  }
  root.addEventListener('pointerup',finish);root.addEventListener('pointercancel',finish);
  render();return root;
}
