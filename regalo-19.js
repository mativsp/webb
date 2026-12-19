/* El taller del 19: los borradores y los cuadros colgados se guardan en este navegador. */
const PAINT19_DRAFT = 'catalina-calendario-2026-pintura19-borrador-v1';
const PAINT19_CABIN = 'catalina-calendario-2026-pintura19-cuadro-v1';
function readPaint19(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function getCabinPainting19() {
  const art = readPaint19(PAINT19_CABIN);
  return art && /^data:image\/(png|webp|jpeg);base64,/.test(art.image || '') ? art : null;
}
function createPaintingGift() {
  const studio = document.createElement('section');
  studio.className = 'paint19-studio';
  studio.innerHTML = `
    <div class="paint19-intro"><p>Hoy pintamos juntitos, mi amor. Haga un cuadrito como a usted le guste; lo guardaremos en nuestra cabañita. ♡</p>
      <span class="paint19-save" role="status">Su lienzo</span></div>
    <div class="paint19-layout">
      <div class="paint19-workbench">
        <div class="paint19-board">
          <div class="paint19-frame" data-frame="none" data-accent="none">
            <div class="paint19-paper">
              <canvas width="900" height="600" tabindex="0" aria-label="Lienzo para pintar. Dibuje con el dedo o ratón. Con teclado, use flechas y mantenga espacio para pintar."></canvas>
              <span class="paint19-signature"></span><span class="paint19-cursor" hidden></span>
            </div>
          </div>
        </div>
        <div class="paint19-caption"><span class="paint19-work-title">Mi cuadrito</span><span class="paint19-size-label">Lienzo · 900 × 600</span></div>
        <div class="paint19-history">
          <button type="button" data-action="undo" aria-label="Deshacer">↶ Deshacer</button>
          <button type="button" data-action="redo" aria-label="Rehacer">↷ Rehacer</button>
          <button type="button" data-action="clear">Limpiar</button>
        </div>
        <div class="paint19-inspiration"><span aria-hidden="true">✧</span><p></p><button type="button" data-action="inspire">Otra idea ↻</button></div>
      </div>
      <div class="paint19-controls">
        <div class="paint19-tabs" role="group" aria-label="Herramientas del taller">
          <button type="button" data-tab="paint" aria-pressed="true">Pintar</button>
          <button type="button" data-tab="decorate" aria-pressed="false">Decorar</button>
          <button type="button" data-tab="frame" aria-pressed="false">Enmarcar</button>
        </div>
        <div class="paint19-panel" data-panel="paint">
          <h3>Pinceles</h3>
          <div class="paint19-tools" role="group" aria-label="Tipo de pincel">
            <button type="button" data-tool="brush"><i class="paint19-mark brush"></i>Pincel</button>
            <button type="button" data-tool="pencil"><i class="paint19-mark pencil"></i>Lápiz</button>
            <button type="button" data-tool="water"><i class="paint19-mark water"></i>Acuarela</button>
            <button type="button" data-tool="rainbow"><i class="paint19-mark rainbow"></i>Arcoíris</button>
            <button type="button" data-tool="sparkle"><i class="paint19-mark sparkle">✦</i>Brillito</button>
            <button type="button" data-tool="eraser"><i class="paint19-mark eraser"></i>Goma</button>
          </div>
          <label class="paint19-range">Tamaño <output class="paint19-size-output">18</output><input class="paint19-size" type="range" min="3" max="90" value="18"></label>
          <label class="paint19-switch"><input type="checkbox" class="paint19-mirror"> Pintar con efecto espejo <span>◐◑</span></label>
          <h3>Su paleta <label class="paint19-custom">Personalizar <input type="color" aria-label="Color personalizado" value="#bc5474"></label></h3>
          <div class="paint19-swatches" role="group" aria-label="Paleta de colores"></div>
          <div class="paint19-mix">
            <h3>Mezcle sus colores</h3>
            <div class="paint19-pots">
              <label title="Primera pintura"><input type="color" class="paint19-mix-a" aria-label="Primera pintura" value="#e88da7"></label>
              <span>+</span><label title="Segunda pintura"><input type="color" class="paint19-mix-b" aria-label="Segunda pintura" value="#739dbe"></label>
              <span>→</span><i class="paint19-mix-result" aria-label="Resultado de la mezcla"></i>
            </div>
            <label class="paint19-ratio-label">Proporción <input class="paint19-ratio" type="range" min="0" max="100" value="50" aria-label="Proporción entre las dos pinturas"></label>
            <button class="paint19-use-mix" type="button">Usar mezcla</button>
          </div>
        </div>
        <div class="paint19-panel" data-panel="decorate" hidden>
          <h3>Sellitos</h3>
          <p class="paint19-help">Elija uno y toque el lienzo donde quiera ponerlo. Puede arrastrar para hacer muchos.</p>
          <div class="paint19-stamps" role="group" aria-label="Sellos decorativos">
            <button type="button" data-tool="heart"><i>♥</i>Corazón</button>
            <button type="button" data-tool="flower"><i>✿</i>Flor</button>
            <button type="button" data-tool="star"><i>★</i>Estrella</button>
            <button type="button" data-tool="moon"><i>☾</i>Luna</button>
            <button type="button" data-tool="snow"><i>❄</i>Nieve</button>
            <button type="button" data-tool="bow"><i>🎀</i>Lacito</button>
          </div>
          <label class="paint19-range">Tamaño del sello <output class="paint19-stamp-output">78</output><input class="paint19-stamp-size" type="range" min="20" max="160" value="78"></label>
          <h3>Color de los sellos</h3>
          <div class="paint19-stamp-swatches paint19-swatches"></div>
          <h3>Fondo del papel</h3>
          <div class="paint19-backgrounds" role="group" aria-label="Color del papel"></div>
        </div>
        <div class="paint19-panel" data-panel="frame" hidden>
          <h3>Elija un marco</h3>
          <div class="paint19-frames" role="group" aria-label="Marcos">
            <button type="button" data-frame-choice="gold"><i data-preview="gold"></i>Dorado</button>
            <button type="button" data-frame-choice="wood"><i data-preview="wood"></i>Maderita</button>
            <button type="button" data-frame-choice="rose"><i data-preview="rose"></i>Rosadito</button>
            <button type="button" data-frame-choice="sage"><i data-preview="sage"></i>Verdecito</button>
            <button type="button" data-frame-choice="cream"><i data-preview="cream"></i>Marfil</button>
            <button type="button" data-frame-choice="none"><i data-preview="none"></i>Sin marco</button>
          </div>
          <h3>Adornitos del marco</h3>
          <div class="paint19-accents" role="group" aria-label="Adornos del marco">
            <button type="button" data-accent-choice="none">Ninguno</button>
            <button type="button" data-accent-choice="hearts">♥ Corazones</button>
            <button type="button" data-accent-choice="stars">✦ Estrellas</button>
          </div>
          <label class="paint19-field">Nombre de la obra <input class="paint19-title-input" type="text" maxlength="40" placeholder="Mi cuadrito"></label>
          <label class="paint19-field">Su firma <input class="paint19-sign-input" type="text" maxlength="24" placeholder="Catalina ♡"></label>
          <p class="paint19-help">Cuando esté lista, podemos colgarla en la cabañita. Si vuelve a pintar, su cuadro colgado no cambia hasta que lo vuelva a colgar.</p>
        </div>
        <div class="paint19-finish">
          <button type="button" data-action="hang" class="paint19-primary">Colgar en nuestra cabañita ♥</button>
          <button type="button" data-action="download" class="paint19-download">Descargar PNG ↓</button>
        </div>
      </div>
    </div>
    <div class="paint19-celebration" hidden>
      <span aria-hidden="true">♥</span><div><strong>¡Nos quedó un cuadrito precioso!</strong><p>Todo lo que hace usted es bonito, mi vida. Ahora tenemos una obrita suya en nuestra cabañita.</p></div>
      <button type="button" data-action="cabin">Ir a verlo →</button>
    </div>`;
  const $ = selector => studio.querySelector(selector);
  const $$ = selector => [...studio.querySelectorAll(selector)];
  const canvas = $('canvas'), ctx = canvas.getContext('2d', {willReadFrequently:true});
  const W = canvas.width, H = canvas.height;
  const frame = $('.paint19-frame'), paper = $('.paint19-paper'), saveLabel = $('.paint19-save');
  const titleInput = $('.paint19-title-input'), signInput = $('.paint19-sign-input');
  const stampTools = ['heart','flower','star','moon','snow','bow'];
  const palettes = [
    ['#bc5474','Frambuesa'],['#ef9db2','Rosa'],['#f3c47a','Miel'],['#df7857','Durazno'],
    ['#a4b98b','Salvia'],['#477c70','Pino'],['#7297c2','Cielo'],['#a387bc','Lavanda'],
    ['#583c5d','Ciruela'],['#674735','Café'],['#202c39','Medianoche'],['#fffdf5','Marfil']
  ];
  const papers = [['#fffaf1','Marfil'],['#ffebee','Rosita'],['#e5f0ee','Menta'],['#e7edf9','Cielito'],['#302c48','Noche'],['#ffffff','Blanco']];
  const frames = {none:['#d5b39b','#f4dfc8'],gold:['#ae7339','#f6d68a'],wood:['#8c563c','#c7986b'],rose:['#af6a80','#f4b8c5'],sage:['#637d68','#c5d7ad'],cream:['#c4aa86','#fff5dd']};
  const ideas = [
    '¿Y si pinta cómo se vería un día perfecto juntitos?',
    'Un cielo con estrellitas y dos corazoncitos.',
    'Un ramito de tulipanes del color que más le guste.',
    'Pínteme un lugar al que quiera que vayamos juntos.',
    'Dibuje nuestro recuerdo favorito con sus propios colores.',
    'Pinte lo primero que se le venga a la mente cuando piensa en nosotros.'
  ];
  let tool='brush', color=palettes[0][0], size=18, stampSize=78, mirror=false;
  let bg=papers[0][0], frameName='none', accent='none', hasMarks=false;
  let history=[], future=[], active=null, hue=0, idea=0, clearArmed=false, clearTimer=0;
  let loading=false, closed=false, dirty=false, timer=0, savedImage=null, keyboard={x:W/2,y:H/2,down:false};
  const draft=readPaint19(PAINT19_DRAFT);
  function snapshot() { return {image:ctx.getImageData(0,0,W,H), marks:hasMarks, bg}; }
  function remember() {
    history.push(snapshot());
    if(history.length>22)history.shift();
    future=[];
    updateHistory();
  }
  function restore(item) {
    ctx.putImageData(item.image,0,0); hasMarks=item.marks; bg=item.bg;
    savedImage=null; updateLook(); updateHistory(); saveDraft();
  }
  function updateHistory() {
    $('[data-action="undo"]').disabled=loading||!history.length;
    $('[data-action="redo"]').disabled=loading||!future.length;
    $('[data-action="clear"]').disabled=loading||!hasMarks;
  }
  function showSaved(message, error=false) { saveLabel.textContent=message; saveLabel.classList.toggle('failed',error); }
  function saveDraft() {
    if (loading||closed) return false;
    clearTimeout(timer); dirty=false;
    try {
      if(!savedImage) savedImage=canvas.toDataURL('image/png');
      localStorage.setItem(PAINT19_DRAFT,JSON.stringify({drawing:savedImage,bg,frame:frameName,accent,title:titleInput.value,signature:signInput.value,marks:hasMarks,color,tool,size,stampSize,mirror}));
      showSaved('✓ Borrador guardado'); return true;
    } catch {showSaved('No se pudo guardar aquí. Descargue su PNG.',true);return false;}
  }
  function laterSave() {
    dirty=true; showSaved('Guardando…'); clearTimeout(timer);
    timer=setTimeout(saveDraft,250);
  }
  function markChanged() { savedImage=null; hasMarks=true; updateHistory(); laterSave(); }
  function updateLook() {
    paper.style.backgroundColor=bg; frame.dataset.frame=frameName; frame.dataset.accent=accent;
    $('.paint19-signature').textContent=signInput.value;
    $('.paint19-signature').style.color=bg==='#302c48'?'#fff4db':'#664355';
    $('.paint19-work-title').textContent=titleInput.value.trim()||'Mi cuadrito';
    $$('[data-frame-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frameChoice===frameName)));
    $$('[data-accent-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accentChoice===accent)));
    $$('[data-paper]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paper===bg)));
  }
  function updateTool() {
    $$('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
    $$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===color)));
    studio.style.setProperty('--paint-color',color);
    $('.paint19-custom input').value=color; $('.paint19-size').value=size;
    $('.paint19-stamp-size').value=stampSize; $('.paint19-size-output').textContent=size;
    $('.paint19-stamp-output').textContent=stampSize; $('.paint19-mirror').checked=mirror;
  }
  function selectTool(name) {tool=name;updateTool();laterSave()}
  function selectColor(value) {color=value;if(tool==='eraser')tool='brush';updateTool();laterSave()}
  function makeSwatches(container, list, isPaper=false) {
    list.forEach(([value,name])=>{
      const b=document.createElement('button'); b.type='button'; b.style.setProperty('--swatch',value);
      b.title=name;b.setAttribute('aria-label',name);b.dataset[isPaper?'paper':'color']=value;
      b.onclick=()=>{if(isPaper){if(bg===value)return;remember();bg=value;updateLook();saveDraft()}else selectColor(value)};
      container.append(b);
    });
  }
  makeSwatches($('.paint19-swatches'),palettes);
  makeSwatches($('.paint19-stamp-swatches'),palettes);
  makeSwatches($('.paint19-backgrounds'),papers,true);
  function tab(name) {
    $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)));
    $$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==name);
    if(name==='decorate'&&!stampTools.includes(tool)) selectTool('heart');
    if(name==='paint'&&stampTools.includes(tool)) selectTool('brush');
  }
  $$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
  $$('[data-tool]').forEach(b=>b.onclick=()=>selectTool(b.dataset.tool));
  $('.paint19-custom input').oninput=e=>selectColor(e.target.value);
  $('.paint19-size').oninput=e=>{size=Number(e.target.value);updateTool();laterSave()};
  $('.paint19-stamp-size').oninput=e=>{stampSize=Number(e.target.value);updateTool();laterSave()};
  $('.paint19-mirror').onchange=e=>{mirror=e.target.checked;laterSave()};
  function mixColor() {
    const a=$('.paint19-mix-a').value,b=$('.paint19-mix-b').value,t=Number($('.paint19-ratio').value)/100;
    const rgb=[1,3,5].map(i=>{
      const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
      return Math.round(x*(1-t)+y*t).toString(16).padStart(2,'0');
    });
    const result='#'+rgb.join('');$('.paint19-mix-result').style.backgroundColor=result;return result;
  }
  for(const s of ['.paint19-mix-a','.paint19-mix-b','.paint19-ratio'])$(s).oninput=mixColor;
  $('.paint19-use-mix').onclick=()=>{
    selectColor(mixColor());
    const result=$('.paint19-mix-result');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) result.animate([{transform:'scale(.8)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:300});
    showSaved('¡Mezcla lista para pintar!');
  };
  $$('[data-frame-choice]').forEach(b=>b.onclick=()=>{frameName=b.dataset.frameChoice;updateLook();laterSave()});
  $$('[data-accent-choice]').forEach(b=>b.onclick=()=>{accent=b.dataset.accentChoice;if(accent!=='none'&&frameName==='none')frameName='gold';updateLook();laterSave()});
  for(const input of [titleInput,signInput]) input.oninput=()=>{updateLook();laterSave()};
  function spark(c,x,y,r,fill) {
    c.beginPath(); c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.15,y-r*.15,x+r,y);c.quadraticCurveTo(x+r*.15,y+r*.15,x,y+r);c.quadraticCurveTo(x-r*.15,y+r*.15,x-r,y);c.quadraticCurveTo(x-r*.15,y-r*.15,x,y-r);c.fillStyle=fill;c.fill();
  }
  function heart(c,x,y,r,fill) {
    c.beginPath();c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.55,y-r*.05,x-r*.85,y-r*1.15,x,y-r*.35);
    c.bezierCurveTo(x+r*.85,y-r*1.15,x+r*1.55,y-r*.05,x,y+r*.9);c.fillStyle=fill;c.fill();
  }
  function star(c,x,y,r,fill) {
    c.beginPath();for(let i=0;i<10;i++){const angle=i*Math.PI/5-Math.PI/2,rad=i%2?r*.43:r;c.lineTo(x+Math.cos(angle)*rad,y+Math.sin(angle)*rad)}c.closePath();c.fillStyle=fill;c.fill();
  }
  function stamp(name,x,y,r,c=ctx) {
    c.save(); c.fillStyle=color;
    if(name==='heart') heart(c,x,y,r,color);
    if(name==='star')star(c,x,y,r,color);
    if(name==='flower') {
      for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42,0,Math.PI*2);c.fill()}
      c.fillStyle='#f8d78e';c.beginPath();c.arc(x,y,r*.27,0,Math.PI*2);c.fill();
    }
    if(name==='moon') {
      c.beginPath();c.arc(x,y,r,Math.PI*.24,Math.PI*1.63);c.quadraticCurveTo(x-r*.05,y+r*.28,x+r*.73,y+r*.68);c.fill();
    }
    if(name==='snow'){
      c.strokeStyle=color;c.lineWidth=Math.max(2,r*.09);c.lineCap='round';
      for(let i=0;i<6;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(0,-r*.61);c.lineTo(-r*.26,-r*.83);c.moveTo(0,-r*.61);c.lineTo(r*.26,-r*.83);c.stroke();c.restore()}
    }
    if(name==='bow'){
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*r*1.2,y-r*1.18,x+d*r*.96,y+r*.23);c.quadraticCurveTo(x+d*r*.5,y+r*.47,x,y);c.fill();
        c.beginPath();c.moveTo(x,y);c.lineTo(x+d*r*.31,y+r*.97);c.lineTo(x+d*r*.52,y+r*.67);c.lineTo(x+d*r*.8,y+r*.8);c.closePath();c.fill()
      }c.fillStyle='#fff0d6';c.beginPath();c.arc(x,y,r*.16,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  function drawLine(a,b) {
    const isStamp=stampTools.includes(tool);
    function drawOne(p,q) {
      ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
      if(isStamp){stamp(tool,q.x,q.y,stampSize*.5);ctx.restore();return}
      if(tool==='sparkle'){
        const radius=size*.52+4;
        spark(ctx,q.x,q.y,radius,color);
        spark(ctx,q.x-radius*.7,q.y-radius*.92,radius*.42,'#f4ce80');
        spark(ctx,q.x+radius*.9,q.y+radius*.68,radius*.34,'#fff3cf');
        ctx.restore();return;
      }
      if(tool==='eraser')ctx.globalCompositeOperation='destination-out';
      if(tool==='water'){ctx.globalAlpha=.17;ctx.shadowColor=color;ctx.shadowBlur=size*.25}
      ctx.strokeStyle=tool==='rainbow'?'hsl('+hue+' 80% 57%)':color;
      ctx.lineWidth=tool==='pencil'?Math.max(1,size*.28):size;
      if(tool==='pencil')ctx.globalAlpha=.86;
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x+(p.x===q.x&&p.y===q.y?.01:0),q.y);ctx.stroke();ctx.restore();
    }
    drawOne(a,b);
    if(mirror&&Math.abs(b.x-W/2)>1)drawOne({x:W-a.x,y:a.y},{x:W-b.x,y:b.y});
    if(tool==='rainbow')hue=(hue+Math.max(3,Math.hypot(b.x-a.x,b.y-a.y)*1.05))%360;
  }
  function point(e) {
    const rect=canvas.getBoundingClientRect();
    return {x:Math.max(0,Math.min(W,(e.clientX-rect.left)*W/rect.width)),y:Math.max(0,Math.min(H,(e.clientY-rect.top)*H/rect.height))};
  }
  function startStroke(p,id) {
    if(loading||active)return;
    remember();active={last:p,id};drawLine(p,p);markChanged();
  }
  function moveStroke(p) {
    if(!active)return;
    const a=active.last, dist=Math.hypot(p.x-a.x,p.y-a.y);
    if(stampTools.includes(tool)||tool==='sparkle'){
      const step=stampTools.includes(tool)?Math.max(13,stampSize*.72):Math.max(8,size*.8);
      const count=Math.floor(dist/step);
      if(!count)return;
      for(let i=1;i<=count;i++){
        const q={x:a.x+(p.x-a.x)*step*i/dist,y:a.y+(p.y-a.y)*step*i/dist};drawLine(q,q);active.last=q;
      }
    }else{if(dist<.3)return;drawLine(a,p);active.last=p}
    markChanged();
  }
  function endStroke() {if(!active)return;active=null;saveDraft();}
  canvas.onpointerdown=e=>{
    if(loading||active||e.button!==0)return;
    e.preventDefault();canvas.setPointerCapture(e.pointerId);startStroke(point(e),e.pointerId);
  };
  canvas.onpointermove=e=>{if(active?.id===e.pointerId)moveStroke(point(e))};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(active?.id===e.pointerId)endStroke()});
  function showCursor(){
    const cur=$('.paint19-cursor');cur.hidden=false;cur.style.left=keyboard.x/W*100+'%';cur.style.top=keyboard.y/H*100+'%';
  }
  canvas.addEventListener('keydown',e=>{
    if(e.key===' '){
      e.preventDefault();
      if(!keyboard.down&&!active){keyboard.down=true;showCursor();startStroke(keyboard,'keyboard')}
    }else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();const d=e.shiftKey?30:10;
      const next={...keyboard};
      if(e.key==='ArrowUp')next.y-=d;if(e.key==='ArrowDown')next.y+=d;if(e.key==='ArrowLeft')next.x-=d;if(e.key==='ArrowRight')next.x+=d;
      next.x=Math.max(0,Math.min(W,next.x));next.y=Math.max(0,Math.min(H,next.y));keyboard=next;
      showCursor();if(keyboard.down&&active?.id==='keyboard')moveStroke(keyboard);
    }
  });
  canvas.addEventListener('keyup',e=>{if(e.key===' '){e.preventDefault();keyboard.down=false;if(active?.id==='keyboard')endStroke()}});
  canvas.addEventListener('blur',()=>{keyboard.down=false;$('.paint19-cursor').hidden=true;if(active?.id==='keyboard')endStroke()});
  $('[data-action="undo"]').onclick=()=>{if(!history.length||loading)return;endStroke();future.push(snapshot());restore(history.pop())};
  $('[data-action="redo"]').onclick=()=>{if(!future.length||loading)return;endStroke();history.push(snapshot());restore(future.pop())};
  $('[data-action="clear"]').onclick=()=>{
    if(!clearArmed){clearArmed=true;$('[data-action="clear"]').textContent='¿Borrar? Toque otra vez';clearTimer=setTimeout(disarmClear,3000);return}
    disarmClear();endStroke();remember();ctx.clearRect(0,0,W,H);hasMarks=false;savedImage=null;updateHistory();saveDraft();
  };
  function disarmClear(){clearArmed=false;clearTimeout(clearTimer);$('[data-action="clear"]').textContent='Limpiar'}
  function inspire(){ $('.paint19-inspiration p').textContent=ideas[idea];idea=(idea+1)%ideas.length; }
  $('[data-action="inspire"]').onclick=inspire;inspire();
  function renderArtwork() {
    const out=document.createElement('canvas'),border=frameName==='none'?0:44;
    out.width=W+border*2;out.height=H+border*2;
    const c=out.getContext('2d'),fw=out.width,fh=out.height;
    if(border){
      const [dark,light]=frames[frameName],g=c.createLinearGradient(0,0,fw,fh);
      g.addColorStop(0,light);g.addColorStop(.35,dark);g.addColorStop(.7,light);g.addColorStop(1,dark);
      c.fillStyle=g;c.fillRect(0,0,fw,fh);c.strokeStyle=dark;c.lineWidth=7;c.strokeRect(7,7,fw-14,fh-14);
      c.strokeStyle=light;c.lineWidth=3;c.strokeRect(21,21,fw-42,fh-42);
      c.fillStyle='#fff3df';c.fillRect(30,30,fw-60,fh-60);
    }
    c.fillStyle=bg;c.fillRect(border,border,W,H);c.drawImage(canvas,border,border);
    if(signInput.value.trim()){
      c.save();c.font='italic 26px Georgia, serif';c.textAlign='right';c.textBaseline='bottom';c.fillStyle=bg==='#302c48'?'#fff4db':'#664355';
      c.shadowColor=bg;c.shadowBlur=3;c.fillText(signInput.value.trim(),border+W-16,border+H-12,W-30);c.restore();
    }
    if(border&&accent!=='none') for(const [x,y] of [[22,22],[fw-22,22],[22,fh-22],[fw-22,fh-22]]){
      if(accent==='hearts')heart(c,x,y,14,'#b54e70');else spark(c,x,y,15,'#fff1ad');
    }
    return out;
  }
  $('[data-action="download"]').onclick=()=>{
    if(loading)return;endStroke();saveDraft();
    const a=document.createElement('a');a.download=(titleInput.value.trim()||'Nuestro-cuadrito').replace(/[<>:"/\\|?*]/g,'-')+'.png';
    a.href=renderArtwork().toDataURL('image/png');studio.append(a);a.click();a.remove();
  };
  $('[data-action="hang"]').onclick=()=>{
    if(loading)return;endStroke();saveDraft();
    if(!hasMarks&&!signInput.value.trim()){showSaved('Pinte algo primero, mi amor. ♡',true);tab('paint');return}
    if(frameName==='none'){frameName='gold';updateLook();saveDraft()}
    try {
      // El cuadro final es opaco: JPEG de alta calidad resulta compatible con Safari
      // y utiliza menos espacio que un PNG complejo. El borrador sigue siendo PNG.
      const out=renderArtwork(), artwork={image:out.toDataURL('image/jpeg',.96),title:titleInput.value.trim()||'Mi cuadrito',signature:signInput.value.trim(),time:Date.now()};
      localStorage.setItem(PAINT19_CABIN,JSON.stringify(artwork));
      if(!getCabinPainting19())throw new Error('No se pudo verificar el cuadro guardado');
      showSaved('✓ Cuadro en nuestra cabaña');const celebration=$('.paint19-celebration');celebration.hidden=false;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)celebration.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:400});
      celebration.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    } catch {showSaved('No se pudo colgar. Descargue su PNG para conservarlo.',true)}
  };
  $('[data-action="cabin"]').onclick=()=>document.querySelector('[data-day="24"]')?.click();
  function onPageHide(){if(dirty||active)saveDraft()}
  document.addEventListener('visibilitychange',onPageHide);window.addEventListener('pagehide',onPageHide);
  studio.stopPainting=()=>{
    if(closed)return;
    endStroke();if(dirty)saveDraft();closed=true;clearTimeout(timer);clearTimeout(clearTimer);
    document.removeEventListener('visibilitychange',onPageHide);window.removeEventListener('pagehide',onPageHide);
  };
  if(draft){
    if(/^#[0-9a-f]{6}$/i.test(draft.bg))bg=draft.bg;
    if(Object.hasOwn(frames,draft.frame))frameName=draft.frame;
    if(['none','stars','hearts'].includes(draft.accent))accent=draft.accent;
    titleInput.value=String(draft.title||'').slice(0,40);signInput.value=String(draft.signature||'').slice(0,24);
    if(/^#[0-9a-f]{6}$/i.test(draft.color))color=draft.color;
    if(['brush','pencil','water','rainbow','sparkle','eraser',...stampTools].includes(draft.tool))tool=draft.tool;
    size=Math.max(3,Math.min(90,Number(draft.size)||18));stampSize=Math.max(20,Math.min(160,Number(draft.stampSize)||78));mirror=!!draft.mirror;
    if(/^data:image\/png;base64,/.test(draft.drawing||'')){
      loading=true;showSaved('Recuperando su pintura…');const img=new Image();
      img.onload=()=>{if(closed)return;ctx.drawImage(img,0,0,W,H);hasMarks=!!draft.marks;savedImage=draft.drawing;loading=false;updateHistory();showSaved('✓ Borrador recuperado')};
      img.onerror=()=>{loading=false;updateHistory();showSaved('No se pudo recuperar el dibujo.',true)};
      img.src=draft.drawing;
    }
    if(stampTools.includes(tool))tab('decorate');
  }
  if(getCabinPainting19())$('.paint19-celebration').hidden=false;
  updateLook();updateTool();updateHistory();mixColor();
  return studio;
}
