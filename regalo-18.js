/* La cocina del 18 de diciembre. Todo el juego funciona con toques, ratón y teclado. */
function createKitchenGift() {
  const game = document.createElement('section');
  game.className = 'kitchen-game';
  game.innerHTML = `
    <ol class="kitchen-steps" aria-label="Pasos de la receta">
      <li>Ingredientes</li><li>Mezclar</li><li>Hornear</li><li>Decorar</li><li>Compartir</li>
    </ol>
    <div class="kitchen-stage">
      <canvas width="1440" height="860" aria-label="Cocina navideña interactiva"></canvas>
      <span class="kitchen-label"></span>
    </div>
    <p class="kitchen-instruction" role="status" aria-live="polite"></p>
    <div class="kitchen-progress" hidden><div></div></div>
    <p class="kitchen-dedication" hidden>Todo lo que cocina se ve riquísimo, mi amorcito. ♡</p>
    <div class="kitchen-actions"></div>
  `;
  const canvas = game.querySelector('canvas'), c = canvas.getContext('2d');
  const steps = [...game.querySelectorAll('li')];
  const label = game.querySelector('.kitchen-label'), instruction = game.querySelector('.kitchen-instruction');
  const actions = game.querySelector('.kitchen-actions'), meter = game.querySelector('.kitchen-progress');
  const dedication = game.querySelector('.kitchen-dedication');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W=720, H=430;
  const ingredients = [
    {name:'Harina',color:'#f7e8cf',x:74,y:259},
    {name:'Huevitos',color:'#f2c08b',x:180,y:261},
    {name:'Leche',color:'#f8f5eb',x:542,y:262},
    {name:'Azúcar',color:'#fff7e4',x:644,y:260}
  ];
  const icings = [
    {name:'Frutilla',color:'#f5a0b8',dark:'#cd6485',light:'#ffe0e3'},
    {name:'Vainilla',color:'#f5e4b8',dark:'#caa36c',light:'#fff5d7'},
    {name:'Chocolate',color:'#936043',dark:'#5c352c',light:'#d2a180'}
  ];
  const decorations = [
    {name:'Frutillitas',color:'#e4526a'}, {name:'Corazones',color:'#db527d'}, {name:'Chispitas',color:'#d4a057'}
  ];
  const placements = [[-67,-5],[65,0],[-38,-31],[41,-29],[0,12],[-83,17],[80,18],[0,-40],[-38,30],[43,29],[-5,-13],[15,32]];
  let stage=0, added, mixing, oven, bakeStart, frosting, topping, toppings, particles, drag, mixAngle;
  let animation=0, lastTime=0, shareStart=0, raf=0, dead=false, bakeTimer=0;
  let flash=null, recipe=[], mistake='', failed=false, restarts=0, bites=[];
  const duration=9000;
  const zoneStart=()=>restarts>=2?40:55;
  const heat=()=>Math.max(0,Math.min(100,(performance.now()-bakeStart)*100/duration));
  function warn(message){
    mistake=message;
    updateUI();
    if(!reduce)canvas.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],{duration:240});
  }
  function reset() {
    recipe=[0,1,2,3];
    for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[recipe[i],recipe[j]]=[recipe[j],recipe[i]]}
    mistake='';failed=false;restarts=0;bites=[0,0];
    stage=0; added=new Set(); mixing=0; oven=0; bakeStart=0; frosting=-1; topping=0; toppings=[];
    clearTimeout(bakeTimer);
    particles=[]; drag=null; mixAngle=null; flash=null; shareStart=0;
    updateUI();
  }
  function change(next) {
    mistake='';
    stage=next; drag=null; mixAngle=null; flash=null;
    updateUI();
  }
  function button(text, callback, opt={}) {
    const b=document.createElement('button');
    b.type='button'; b.className=opt.primary?'kitchen-primary':'kitchen-choice';
    if(opt.color) {const swatch=document.createElement('i');swatch.style.background=opt.color;b.append(swatch)}
    b.append(document.createTextNode(text));
    if(opt.disabled)b.disabled=true;
    if(opt.selected!==undefined)b.setAttribute('aria-pressed',String(opt.selected));
    if(opt.className)b.classList.add(opt.className);
    b.onclick=e=>{
      callback();
      if(e.detail===0&&!b.isConnected){
        const next=[...actions.querySelectorAll('button:not(:disabled)')];
        (next.find(x=>x.textContent===text)||next[0])?.focus({preventScroll:true});
      }
    };
    actions.append(b);return b;
  }
  function progress(value) {
    meter.hidden=false;meter.firstElementChild.style.width=Math.min(value,100)+'%';
    meter.setAttribute('role','progressbar');meter.setAttribute('aria-valuemin','0');
    meter.setAttribute('aria-valuemax','100');meter.setAttribute('aria-valuenow',String(Math.round(value)));
    meter.setAttribute('aria-label',stage===1?'Mezcla lista':'Tortita horneada');
  }
  function updateUI() {
    actions.replaceChildren();
    game.dataset.stage=String(stage);
    steps.forEach((li,i)=>{
      li.classList.toggle('complete',i<stage);
      li.classList.toggle('current',i===stage);
      if(i===stage)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
    });
    meter.hidden=true;dedication.hidden=stage!==4;instruction.hidden=stage===4;
    meter.classList.toggle('bake-meter',stage===2);
    instruction.classList.toggle('oops',!!mistake);
    if(stage===0) {
      label.textContent='En la cocina';
      instruction.textContent=added.size===4?'¡Ya están todos los ingredientes!':mistake||'Arrastre al bol o toque los ingredientes en este orden.';
      const list=document.createElement('div');list.className='recipe18';
      recipe.forEach((id,i)=>{
        const item=document.createElement('span');
        item.textContent=(i<added.size?'✓ ': (i+1)+'. ')+ingredients[id].name;
        item.className=i<added.size?'done':i===added.size?'next':'';
        list.append(item);
      });
      actions.append(list);
      ingredients.forEach((item,i)=>button((added.has(i)?'✓ ':'')+item.name,()=>addIngredient(i),{color:item.color,disabled:added.has(i)}));
      if(added.size===4)button('Ahora a mezclar',()=>change(1),{primary:true});
    } else if(stage===1) {
      label.textContent='Preparando la masita';
      instruction.textContent=mixing>=100?'¡La mezcla está suavecita y lista!':'Mueva el batidor en círculos sobre la mezcla o toque Batir.';
      progress(mixing);
      if(mixing>=100)button('Llevar al horno',()=>change(2),{primary:true});
      else button('Batir',()=>stir(12),{primary:true});
    } else if(stage===2) {
      label.textContent='Al horno';
      const hints=['Abra el horno para poner su tortita.','Ponga la mezcla en el horno.','Cierre el horno y deje que suba la tortita.','Se está horneando su tortita…','¡Su tortita está lista!','Con cuidado, saque la tortita calentita.'];
      instruction.textContent=hints[oven];
      if(failed){
        instruction.textContent=mistake;
        label.textContent='Otra oportunidad';
        button('Reintentar el horneado',()=>{failed=false;mistake='';oven=2;ovenAction()},{primary:true});
      }else if(oven===3){
        instruction.textContent='Apague el horno cuando la aguja esté en la zona verde.';
        meter.style.setProperty('--start',zoneStart()+'%');
        progress(0);
        button('Apagar el horno',stopBake,{primary:true});
      }
      else button(['Abrir el horno','Meter el molde','Cerrar y hornear','','Abrir el horno','Sacar la tortita'][oven],ovenAction,{primary:true});
    } else if(stage===3) {
      label.textContent='Una tortita a su gusto';
      instruction.textContent=frosting<0?'Elija el sabor de la cremita.':toppings.length===12?'¡Lista para compartir! Puede deshacer el último adorno.':'Toque la torta para poner al menos 3 adornos. Lleva '+toppings.length+' de 12.';
      icings.forEach((item,i)=>button(item.name,()=>{
        frosting=i;burst(360,236,item.light,12);updateUI();
      },{color:item.color,selected:frosting===i,disabled:false}));
      if(frosting>=0) {
        const row=document.createElement('div');row.className='kitchen-action-divider';actions.append(row);
        decorations.forEach((item,i)=>button(item.name,()=>{topping=i;updateUI()},{color:item.color,selected:topping===i}));
        button('Poner adorno',()=>placeAuto(),{disabled:toppings.length>=12});
        if(toppings.length)button('Deshacer',()=>{toppings.pop();updateUI()});
        if(toppings.length>=3)button('Compartir la tortita',serve,{primary:true});
      }
    } else {
      label.textContent='Una meriendita juntos';
      ['Catalina','Matías'].forEach((name,i)=>{
        if(!bites[i])button('Un bocadito para '+name,()=>feed(i));
      });
      button('Hacer otra tortita',reset,{primary:true});
    }
  }
  function feed(i){
    if(bites[i])return;
    bites[i]=performance.now();
    burst(i?527:193,154,'#ef7796',20);
    updateUI();
    if(bites.every(Boolean))label.textContent='¡Qué rica quedó, mi vida!';
  }
  function addIngredient(i) {
    if(stage!==0||added.has(i))return;
    if(i!==recipe[added.size]){
      added.clear();
      flash=null;
      warn('¡Ups, se nos enredó la receta! Partamos de nuevo con '+ingredients[recipe[0]].name.toLowerCase()+'.');
      return;
    }
    mistake='';
    added.add(i);
    flash={kind:'ingredient',i,start:performance.now()};
    burst(360,302,ingredients[i].color,20);
    updateUI();
  }
  function stir(amount) {
    if(stage!==1||mixing>=100)return;
    mixing=Math.min(100,mixing+amount);
    animation+=amount*.12;
    flash={kind:'stir',start:performance.now()};
    progress(mixing);
    if(mixing>=100){burst(360,270,'#fff4b3',25);updateUI()}
  }
  function ovenAction() {
    if(stage!==2||failed)return;
    if(oven===3){stopBake();return}
    if(oven===5){change(3);return}
    oven++;
    if(oven===3){
      bakeStart=performance.now();
      bakeTimer=setTimeout(stopBake,duration);
    }
    flash={kind:'oven',start:performance.now()};
    updateUI();
  }
  function stopBake(){
    if(dead||stage!==2||oven!==3)return;
    const value=heat();
    clearTimeout(bakeTimer);
    if(value<zoneStart()||value>85){
      failed=true;oven=2;restarts++;
      warn(value<zoneStart()?'¡Le faltó un poquito, mi amor! Espere a que llegue al verde.':'¡Se nos quemó la tortita, wiji! Apague el horno antes de salir del verde.');
      return;
    }
    oven=4;clearTimeout(bakeTimer);burst(360,216,'#ffdfa0',25);updateUI();
  }
  function decorate(x,y) {
    if(stage!==3||frosting<0||toppings.length>=12)return;
    if((x*x)/(142*142)+(y*y)/(54*54)>1)return;
    toppings.push({type:topping,x,y,angle:Math.random()*.7-.35,seed:Math.random()});
    burst(360+x,208+y,decorations[topping].color,9);
    updateUI();
  }
  function placeAuto() {
    const pos=placements.find(([x,y])=>!toppings.some(p=>Math.hypot(p.x-x,p.y-y)<22));
    if(pos)decorate(...pos);
    else decorate((Math.random()-.5)*130,(Math.random()-.5)*34);
  }
  function serve() {
    if(stage!==3||frosting<0||toppings.length<3)return;
    change(4);shareStart=performance.now();burst(360,158,'#f6c1d0',46);
  }
  function burst(x,y,color,count) {
    if(reduce)return;
    for(let i=0;i<count;i++)particles.push({x,y,color,vx:(Math.random()-.5)*210,vy:-45-Math.random()*165,age:0,life:.6+Math.random()*.6,size:2+Math.random()*4});
  }

  // Ilustración original de la cocina y los objetos del juego.
  function rr(x,y,w,h,r,fill,stroke,line=1) {
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
  }
  function path(points,fill,stroke,width=1) {
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function line(x,y,u,v,color,w=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.stroke();
  }
  function ellipse(x,y,rx,ry,fill,stroke,width=1) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function gradient(x,y,u,v,colors) {
    const g=c.createLinearGradient(x,y,u,v);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function words(text,x,y,size,color='#704e45',font='Arial',align='center') {
    c.font=font.startsWith('bold ')?'bold '+size+'px '+font.slice(5):size+'px '+font;
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);
  }
  function heart(x,y,s,color) {
    c.save();c.translate(x,y);c.scale(s,s);c.beginPath();
    c.moveTo(0,7);c.bezierCurveTo(-15,-3,-9,-13,0,-6);c.bezierCurveTo(9,-13,15,-3,0,7);
    c.fillStyle=color;c.fill();c.restore();
  }
  function kitchen(time) {
    c.fillStyle=gradient(0,0,0,430,['#f5dace','#fcf0d4','#ead6b7']);c.fillRect(0,0,W,H);
    // Wallpaper, wainscoting, and a winter window.
    for(let i=0;i<W;i+=28){c.fillStyle='#bd867c12';c.fillRect(i,0,11,237)}
    c.fillStyle='#eee2c9';c.fillRect(0,157,W,81);
    for(let y=157;y<236;y+=26)for(let x=-34+(y%2)*34;x<W;x+=68)rr(x,y,68,26,2,null,'#cfb69f55',1);
    c.save();c.shadowColor='#795a3b55';c.shadowBlur=12;c.shadowOffsetY=4;
    rr(33,22,178,151,8,'#ad7657');c.restore();
    rr(41,30,162,135,4,gradient(0,30,0,165,['#384461','#7b91aa']));
    c.save();c.beginPath();c.roundRect(41,30,162,135,4);c.clip();
    ellipse(168,51,16,16,'#fff5ce');
    for(let i=0;i<37;i++){const x=42+(i*47.17)%161,y=30+(i*23.79+time*(5+i%3))%137;ellipse(x,y,1.5+i%2*.5,1.5+i%2*.5,'#fff7e0bb')}
    for(let i=0;i<6;i++){
      const x=35+i*34,y=153+i%2*9,h=37+i%3*12;
      path([[x-21,y],[x,y-h],[x+21,y]],'#627c83');path([[x-15,y-10],[x,y-h],[x+15,y-10],[x+4,y-15],[x-4,y-12]],'#dae6da');
    }
    ellipse(121,171,100,18,'#f7edda');c.restore();
    rr(119,30,7,135,1,'#b9845e');rr(41,92,162,7,1,'#b9845e');
    rr(27,164,190,12,4,'#be8c62');rr(27,164,190,4,2,'#e1b58a');
    // Shelf with crockery, jars, and a little wreath.
    rr(487,65,202,11,4,'#a86c4c');rr(495,76,186,5,2,'#764b3b');
    for(let i=0;i<3;i++){
      const x=505+i*48,colors=['#8baca1','#e9a3a4','#dbb579'];
      rr(x,29-i%2*6,35,35+i%2*6,8,colors[i],'#936b5d',1.5);
      rr(x-2,25-i%2*6,39,7,3,'#f9ebd0');
      heart(x+17,47,0.5,'#fff1dd');
    }
    rr(651,32,28,32,5,'#f8e9ce');
    line(659,27,665,56,'#9a674a',4);line(674,24,668,57,'#bd7f64',4);
    c.beginPath();c.arc(360,82,35,0,Math.PI*2);c.lineWidth=13;c.strokeStyle='#527763';c.stroke();
    for(let i=0;i<23;i++){const a=i*Math.PI*2/23;ellipse(360+Math.cos(a)*36,82+Math.sin(a)*36,6,4,i%3===0?'#d56f77':'#7b9a77')}
    heart(360,113,1.2,'#bc5967');
    // Hanging fairy lights.
    c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(360,80,720,8);c.strokeStyle='#62715b';c.lineWidth=2;c.stroke();
    for(let i=0;i<18;i++){
      const u=(i+.5)/18,x=u*720,y=8+144*u*(1-u);
      line(x,y,x,y+5,'#75644c',2);
      const glow=c.createRadialGradient(x,y+9,0,x,y+9,13);glow.addColorStop(0,'#ffedaa90');glow.addColorStop(1,'#ffedaa00');
      c.fillStyle=glow;c.fillRect(x-13,y-4,26,26);
      ellipse(x,y+9,3.5,6,Math.sin(time*2+i)>.5?'#fff4b7':'#e8b377');
    }
    // Little potted fir and a stack of cups on the back counter.
    rr(61,179,34,24,5,'#a6574b');
    for(let j=0;j<3;j++){
      const y=185-j*17,w=34-j*6;
      path([[78-w,y],[78,y-45],[78+w,y]],['#30584d','#477666','#638e72'][j]);
      ellipse(78+j*9-9,y-8,3,3,'#ffd681');
    }
    heart(78,107,.75,'#df915f');
    for(let j=0;j<2;j++){
      const y=182-j*23;
      ellipse(658,y+8,12,9,null,'#ae785d',4);
      rr(611,y-6,46,24,8,j?'#fff1d4':'#cc7774');
      ellipse(634,y-5,23,5,'#8f5743','#ffe9ce',3);
      heart(634,y+8,.48,j?'#ba5666':'#fff2d1');
    }
    // Cabinets and worktop.
    c.fillStyle=gradient(0,202,0,320,['#6d9c87','#4e786a']);c.fillRect(0,210,W,132);
    for(let x=12;x<W;x+=100){
      rr(x,226,88,94,6,'#80a998','#53786d',2);
      rr(x+7,233,74,80,4,null,'#b9d0bbaa',2);
      rr(x+31,241,26,5,3,'#edc38c');
    }
    c.fillStyle='#99735c';c.fillRect(0,201,W,16);c.fillStyle='#dcb88e';c.fillRect(0,199,W,6);
    c.fillStyle=gradient(0,292,0,H,['#f5dfb8','#e1b381','#c18b63']);c.fillRect(0,292,W,H-292);
    for(let i=0;i<10;i++)line(i*100-110,291,i*160-400,H,'#ab795a44',1.5);
    c.fillStyle='#8b64461e';c.fillRect(0,425,W,5);
    c.save();
    c.translate(359,356);c.rotate(-.04);
    rr(-190,-49,380,104,11,'#fff3dc');
    c.clip();c.fillStyle='#c94d672b';
    for(let x=-190;x<190;x+=26)c.fillRect(x,-49,13,104);
    for(let y=-49;y<55;y+=26)c.fillRect(-190,y,380,13);
    c.restore();
  }
  function ingredient(i,x,y,s=1,used=false) {
    c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=used?.28:1;
    ellipse(0,40,43,9,'#6d49322b');
    if(i===0||i===3) {
      path([[-31,-35],[28,-35],[35,34],[-35,34]],gradient(-33,0,35,0,['#c4aa94',i===0?'#fff0d5':'#f9e6e8','#c2a08c']),'#a18a78',1.5);
      rr(-29,-42,58,10,2,i===0?'#c19b79':'#c77b87');
      rr(-24,-17,48,36,5,i===0?'#d9a66c':'#ce8c9b');
      if(i===0){line(-6,9,5,-10,'#fff5d1',2);for(let k=0;k<3;k++){ellipse(-5+k*4,3-k*5,4,2,'#fff5d1');ellipse(3+k*4,7-k*5,4,2,'#fff5d1')}}
      else heart(0,1,1.4,'#fff6dc');
    }else if(i===1){
      rr(-42,10,84,27,7,'#b9a38e','#897b68',2);
      for(let k=0;k<3;k++){
        ellipse((k-1)*24,-1+(k===1?-6:0),13,21,gradient(-30,-15,35,20,['#fff3d6','#e4b588','#bf8e6c']),'#c49b79',1);
      }
      rr(-42,16,84,13,4,'#d7c3ac');
    }else{
      rr(-27,-33,54,70,4,'#fdf2dd','#c2b3a1',1.5);
      path([[-27,-33],[-11,-48],[15,-48],[27,-33]],'#b1ccca','#8bafaa',1);
      rr(-10,-52,20,7,2,'#f8f0e4');
      rr(-27,-10,54,33,1,'#8bb9b0');
      ellipse(0,5,11,15,'#fffde9');heart(0,4,.7,'#9bbeb5');
    }
    c.restore();
  }
  function bowl(time) {
    ellipse(360,363,147,15,'#77503e2c');ellipse(360,348,157,17,'#ead7b6','#bc956d',1.6);
    const side=gradient(213,0,507,0,['#678e81','#c0d6b3','#87aa94','#577e75']);
    c.beginPath();c.moveTo(215,275);c.bezierCurveTo(225,342,269,356,360,359);c.bezierCurveTo(451,356,495,341,505,275);c.closePath();c.fillStyle=side;c.fill();c.strokeStyle='#527d70';c.lineWidth=2;c.stroke();
    ellipse(360,275,147,38,'#41695f','#b7d4c1',5);
    if(added.size||stage>0){
      c.save();c.beginPath();c.ellipse(360,275,137,31,0,0,Math.PI*2);c.clip();
      ellipse(360,281,136,31,gradient(0,247,0,305,['#fff2cb','#e3b572']));
      if(stage===0){
        if(added.has(0))ellipse(321,271,52,18,'#fff4dd');
        if(added.has(1))for(let j=0;j<3;j++){ellipse(339+j*26,280,21,10,'#fff2ce');ellipse(339+j*26,280,10,7,'#eba83b')}
        if(added.has(3))for(let j=0;j<29;j++)ellipse(370+(j*13)%79,265+(j*11)%23,1.8,1.4,'#fffdf0');
        if(added.has(2))ellipse(393,268,51,19,'#fffbea');
      }
      if(stage===1){
        c.strokeStyle='#fff8db99';c.lineWidth=3;c.lineCap='round';
        for(let j=0;j<4;j++){c.beginPath();c.ellipse(360,277,110-j*22,26-j*4,0,animation+j*.6,animation+j*.6+Math.PI*1.5);c.stroke()}
      }
      c.restore();
    }
    c.beginPath();c.ellipse(360,275,147,38,0,0,Math.PI);c.strokeStyle='#d8e6c7';c.lineWidth=4;c.stroke();
    heart(360,328,2,'#f9e8c9');
    if(stage===1) {
      c.save();c.translate(360+Math.cos(animation)*55,266+Math.sin(animation)*13);c.rotate(-.56+Math.cos(animation)*.3);
      for(let j=-2;j<=2;j++){
        c.beginPath();c.moveTo(0,-50);c.bezierCurveTo(j*12,-18,j*15,34,0,40);c.bezierCurveTo(-j*12,32,-j*14,-18,0,-50);c.strokeStyle='#dce6e1';c.lineWidth=2;c.stroke();
      }
      rr(-9,-116,18,74,8,'#b16b76','#8b4558',1.5);rr(-5,-109,4,58,2,'#e7aeb0');c.restore();
    }
  }
  function drawOven(time) {
    const x=184,y=127,w=352,h=246;
    c.save();c.shadowColor='#553c3266';c.shadowBlur=20;c.shadowOffsetY=8;rr(x,y,w,h,14,'#bc8876');c.restore();
    rr(x,y,w,h,14,gradient(x,y,x+w,y,['#b78a7a','#f6dfc8','#be9182']),'#89594d',2);
    rr(x+12,y+10,w-24,52,9,'#fcebd5','#c5a596',1.5);
    rr(x+145,y+20,62,30,5,'#374b47');
    const countdown=oven===3?Math.ceil((100-heat())*.09):oven>=4?0:9;
    words(oven===3||oven>=4?'0:'+String(countdown).padStart(2,'0'):'180°',x+176,y+35,18,'#e4edc9','monospace');
    for(const d of [42,106,245,307]){ellipse(x+d,y+36,17,17,'#a46d5f','#805a4e',1);ellipse(x+d,y+34,14,14,'#e2b7a0');line(x+d,y+25,x+d,y+32,'#704c42',2.5)}
    const open=oven===1||oven===2||oven===5;
    rr(x+21,y+70,w-42,157,11,'#504140');
    rr(x+31,y+78,w-62,140,8,gradient(0,y+78,0,y+218,[oven===3?'#bd633a':'#533f3a','#382c30']));
    for(let i=0;i<10;i++)line(x+34+i*30,y+197,x+50+i*28,y+212,'#af9a82aa',1.5);
    if(oven>=2) {
      const rise=oven>=4?1:oven===3?Math.min(1,(performance.now()-bakeStart)/5500):0;
      c.save();c.translate(360,307);c.scale(.73,.7);
      ellipse(0,23,111,22,'#b7a3a0','#dcc6ac',2);
      rr(-104,-12,208,37,6,'#a29a97','#e5d8bc',2);
      rr(-92,-8-rise*43,184,19+rise*44,12,gradient(0,-52,0,11,['#f9d997','#cf9255']));
      ellipse(0,-8-rise*43,92,20,gradient(0,-67,0,-17,['#f6d599','#dca967']));
      c.restore();
    }
    if(open){
      path([[x+21,y+225],[x+w-21,y+225],[x+w+15,y+272],[x-15,y+272]],'#b98b7c','#81574e',2);
      path([[x+40,y+231],[x+w-40,y+231],[x+w-10,y+263],[x+10,y+263]],'#6c5c59','#a99483',2);
      rr(x+w/2-81,y+263,162,7,4,'#f2dfc7');
    }else{
      rr(x+16,y+65,w-32,164,12,gradient(0,y+65,0,y+230,['#debaa4','#b08577']),'#865f55',2);
      rr(x+33,y+82,w-66,130,8,'#4e4240');
      c.save();c.beginPath();c.roundRect(x+39,y+88,w-78,118,5);c.clip();
      c.fillStyle=gradient(0,y+85,0,y+218,[oven===3?'#a85b36':'#45373c','#24252c']);c.fillRect(x+39,y+88,w-78,118);
      if(oven>=2){
        const rise=oven>=4?1:Math.min(1,(performance.now()-bakeStart)/5500);
        ellipse(360,307,100,14,'#98918c');rr(262,288-rise*38,196,22+rise*36,10,gradient(0,252,0,310,['#f4d297','#bd7a4e']));ellipse(360,288-rise*38,98,21,'#efc27f');
      }
      path([[222,216],[295,216],[380,333],[307,333]],'#fff2bc18');c.restore();
      rr(x+91,y+71,170,11,6,'#f9e4cb','#aa8175',1.5);
    }
    if(oven>=4&&!reduce)for(let i=0;i<4;i++){
      const p=(time*.36+i*.25)%1;c.beginPath();c.moveTo(285+i*48,245-p*90);c.bezierCurveTo(270+i*48,235-p*90,304+i*48,225-p*90,285+i*48,210-p*90);c.lineWidth=3;c.strokeStyle='rgba(255,250,223,'+(.5*(1-p))+')';c.stroke();
    }
  }
  function strawberry(x,y,size,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    c.beginPath();c.moveTo(0,15);c.bezierCurveTo(-25,-4,-15,-20,0,-12);c.bezierCurveTo(15,-20,25,-4,0,15);c.fillStyle=gradient(-16,-12,15,15,['#ff888b','#d84961','#ad2948']);c.fill();
    for(let j=0;j<7;j++)ellipse((j*7)%16-8,(j*11)%18-5,1,.8,'#ffe0a2');
    path([[-11,-12],[-9,-21],[0,-14],[9,-22],[11,-12],[0,-6]],'#638c60');c.restore();
  }
  function toppingDraw(p) {
    c.save();c.translate(p.x,p.y);c.rotate(p.angle);
    if(p.type===0)strawberry(0,0,.56);
    else if(p.type===1){heart(0,0,1.2,'#b84a6b');heart(-1,-2,.8,'#f28ba5')}
    else for(let i=0;i<8;i++){
      const a=p.seed*Math.PI*2+i*2.4,x=Math.cos(a)*14,y=Math.sin(a)*10;
      line(x,y,x+Math.cos(a+1)*5,y+Math.sin(a+1)*5,['#f5ce68','#c85978','#75a99d','#fff6e5'][i%4],3);
    }
    c.restore();
  }
  function cake(cx,cy,s=1) {
    c.save();c.translate(cx,cy);c.scale(s,s);
    ellipse(0,107,174,35,'#82543b2b');ellipse(0,97,170,30,'#f6f5e6','#b8b3a2',2);
    ellipse(0,94,154,25,null,'#a4b9a9',2);
    // Sponge layers.
    const color=frosting<0?null:icings[frosting];
    const sponge=gradient(-145,0,145,0,['#c48756','#f3cf92','#d19459']);
    c.beginPath();c.moveTo(-145,0);c.lineTo(-145,66);c.bezierCurveTo(-145,122,145,122,145,66);c.lineTo(145,0);c.closePath();c.fillStyle=sponge;c.fill();
    for(let i=0;i<38;i++){const x=(i*53)%268-134,y=17+(i*13)%58;ellipse(x,y+17*(1-(x/145)**2),1.2,1.2,'#ad734d55')}
    c.beginPath();c.moveTo(-144,42);c.bezierCurveTo(-144,94,144,94,144,42);c.lineTo(144,55);c.bezierCurveTo(144,107,-144,107,-144,55);c.closePath();c.fillStyle=color?color.light:'#f3d4a6';c.fill();
    if(color){
      c.beginPath();c.moveTo(-145,0);c.lineTo(-145,41);
      for(let i=0;i<14;i++){
        const x=-145+i*20.7,y=36+18*(1-(x/145)**2);
        c.quadraticCurveTo(x+9,y+18+(i%3)*5,x+20.7,y);
      }
      c.lineTo(145,0);c.closePath();c.fillStyle=gradient(-145,0,145,0,[color.dark,color.color,color.dark]);c.fill();
    }
    ellipse(0,0,145,55,color?gradient(-140,-30,140,25,[color.color,color.light,color.color]):gradient(0,-55,0,55,['#ffdea1','#d89f62']),color?color.dark:'#c28c55',1.6);
    if(color){
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16;ellipse(Math.cos(a)*135,Math.sin(a)*48,7,5,color.light,color.color,1);
      }
      toppings.forEach(toppingDraw);
    }
    c.restore();
  }
  function character(x,y,isCata,time) {
    c.save();c.translate(x,y+Math.sin(time*2+(isCata?0:1.4))*1.8);
    const skin='#e9b18e',hair='#302b2c',shirt=isCata?'#f9ead6':'#aa7864';
    ellipse(0,112,48,8,'#79534625');
    rr(-40,34,80,86,21,shirt,'#9c786b',1.8);
    for(let k=-2;k<3;k++)line(k*14,78,k*14,110,isCata?'#d2c3ae':'#956150',1.3);
    // Dark hair, long for Catalina, straight fringe for Matías.
    if(isCata)rr(-47,-55,94,128,37,hair);
    else rr(-47,-56,94,78,31,hair);
    ellipse(0,2,39,45,skin,'#b7806e',1.4);
    ellipse(-39,6,7,10,skin);ellipse(39,6,7,10,skin);
    if(isCata){rr(-47,-29,12,99,6,hair);rr(35,-25,12,99,6,hair)}
    c.beginPath();c.moveTo(-40,-15);c.quadraticCurveTo(-52,-66,0,-62);c.quadraticCurveTo(52,-60,42,-12);
    c.quadraticCurveTo(25,-38,13,-22);c.quadraticCurveTo(3,-37,-6,-21);c.quadraticCurveTo(-20,-36,-40,-15);c.closePath();c.fillStyle=hair;c.fill();
    c.beginPath();c.moveTo(-28,-42);c.quadraticCurveTo(7,-60,25,-43);c.strokeStyle='#76605455';c.lineWidth=4;c.stroke();
    const blink=Math.sin(time*1.9+(isCata?.3:2))>.995;
    for(const eye of [-16,16]){
      ellipse(eye,1,5,blink?1:6,'#4c3532');
      if(!blink)ellipse(eye+1,-1,1.5,1.5,'#fff0d8');
    }
    rr(-30,-9,27,22,7,null,'#554745',2);rr(3,-9,27,22,7,null,'#554745',2);line(-3,0,3,0,'#554745',2);
    ellipse(-26,18,9,4,'#d984864a');ellipse(26,18,9,4,'#d984864a');
    c.beginPath();c.moveTo(-7,22);c.quadraticCurveTo(0,28,7,22);c.strokeStyle='#a26060';c.lineWidth=2;c.stroke();
    c.restore();
  }
  function slice(x,y) {
    c.save();c.translate(x,y);
    ellipse(0,12,43,15,'#f9f3e6','#9baea0',1.5);
    path([[-22,-13],[22,-7],[5,16],[-22,5]],'#e2b779','#bd8757',1);
    path([[-22,-13],[22,-7],[5,1],[-22,-6]],icings[frosting].color);
    path([[-22,-1],[22,5],[16,9],[-22,3]],icings[frosting].light);
    c.save();c.translate(-7,-9);c.scale(.56,.56);
    toppingDraw({type:toppings[0]?.type||0,x:0,y:0,angle:0,seed:.5});
    // The slice's topping follows the chosen decoration.
    c.restore();c.restore();
  }
  function together(time) {
    const t=reduce?1:Math.max(0,Math.min(1,(performance.now()-shareStart)/900));
    c.save();c.globalAlpha=t;
    character(193-(1-t)*60,175,true,time);character(527+(1-t)*60,175,false,time);
    c.fillStyle=gradient(0,285,0,430,['#d5a57e','#ba835e']);c.fillRect(0,285,W,145);
    c.fillStyle='#fff0dc';c.fillRect(0,294,W,4);
    rr(121,308,125,88,7,'#efbdc2');rr(474,308,125,88,7,'#b5cdb6');
    cake(360,295,.58);
    bites.forEach((start,i)=>{
      const p=start?(reduce?1:Math.min(1,Math.max(0,(performance.now()-start)/700))):0;
      const x=i?535:185;
      if(p===0)slice(x,347);
      else{
        ellipse(x,359,43,15,'#f9f3e6','#9baea0',1.5);
        if(p<1){
          c.save();c.translate(x,347-p*151);c.scale(1-p,1-p);slice(0,0);c.restore();
        }else heart(x,96+Math.sin(time*3)*4,1.45,'#d95576');
      }
    });
    const move=reduce?0:Math.sin(time*2.5)*4;
    line(160,272,178,308+move,'#f7e7d5',25);ellipse(179,306+move,12,9,'#e9b18e');
    line(560,272,542,308-move,'#ad7864',25);ellipse(541,306-move,12,9,'#e9b18e');
    // Two little forks and hearts above the couple.
    line(180,305+move,191,327,'#b5b4ad',3);line(540,305-move,529,327,'#b5b4ad',3);
    heart(360,141+Math.sin(time*2)*5,2.25,'#d66b89');
    heart(324,154,1,'#e9a2ac');heart(396,154,1,'#e9a2ac');
    c.restore();
  }
  function draw(now) {
    if(dead||!game.isConnected)return;
    const t=reduce?0:now/1000,dt=Math.min(.04,(now-lastTime)/1000||0);lastTime=now;
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,W,H);
    kitchen(t);
    if(stage<=1){
      bowl(t);
      if(stage===0){
        ingredients.forEach((a,i)=>{
          if(drag?.i===i)return;
          ingredient(i,a.x,a.y,1,added.has(i));
          words(added.has(i)?'✓':a.name,a.x,315,15,'#765044','bold Arial');
        });
        if(flash?.kind==='ingredient'){
          const p=Math.min(1,(now-flash.start)/490),a=ingredients[flash.i];
          if(p<1){c.save();c.globalAlpha=1-p*.5;ingredient(flash.i,a.x+(360-a.x)*p,a.y-75*Math.sin(Math.PI*p),1-p*.65);c.restore()}
        }
        if(drag)ingredient(drag.i,drag.x,drag.y,1);
      }else if(flash?.kind==='stir'&&now-flash.start<380&&!reduce)animation+=dt*5;
    }else if(stage===2){
      drawOven(t);
      if(oven===3){
        const p=heat();
        progress(p);
        const prompt=p<zoneStart()?'Todavía falta…':p<=85?'¡Ahora, mi amor!':'¡Se pasó!';
        if(label.textContent!==prompt)label.textContent=prompt;
        if(p>85)stopBake();
      }
    }else if(stage===3){
      cake(360,208);
      if(frosting>=0){
        // Small dish of the selected ornament, beside the cake.
        ellipse(605,330,63,15,'#72503b25');ellipse(605,321,56,19,'#fff3db','#cfa886',1.4);
        c.save();c.translate(605,315);
        for(let i=-1;i<=1;i++)toppingDraw({type:topping,x:i*23,y:0,angle:i*.3,seed:.2});
        c.restore();
      }
    }else together(t);
    particles=particles.filter(p=>{p.age+=dt;return p.age<p.life});
    particles.forEach(p=>{
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;
      c.globalAlpha=1-p.age/p.life;ellipse(p.x,p.y,p.size,p.size*.75,p.color);c.globalAlpha=1;
    });
    raf=requestAnimationFrame(draw);
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    const p=point(e);
    if(stage===0){
      const i=ingredients.findIndex((a,j)=>!added.has(j)&&Math.abs(p.x-a.x)<55&&Math.abs(p.y-a.y)<64);
      if(i>=0){drag={i,x:p.x,y:p.y,startX:p.x,startY:p.y};canvas.setPointerCapture(e.pointerId)}
    }else if(stage===1&&Math.hypot(p.x-360,(p.y-270)*1.4)<158){
      mixAngle=Math.atan2((p.y-270)*1.4,p.x-360);
      canvas.setPointerCapture(e.pointerId);stir(3);
    }else if(stage===2&&p.x>160&&p.x<560&&p.y>110&&p.y<410)ovenAction();
    else if(stage===3)decorate(p.x-360,p.y-208);
    else if(stage===4&&Math.abs(p.x-360)>75)feed(p.x>360?1:0);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    const p=point(e);
    if(drag){drag.x=p.x;drag.y=p.y}
    if(stage===1&&mixAngle!==null&&mixing<100) {
      const next=Math.atan2((p.y-270)*1.4,p.x-360);
      let delta=next-mixAngle;if(delta>Math.PI)delta-=2*Math.PI;if(delta< -Math.PI)delta+=2*Math.PI;
      if(Math.hypot(p.x-360,(p.y-270)*1.4)<185)stir(Math.min(7,Math.abs(delta)*6));
      mixAngle=next;
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag){
      const p=point(e),tap=Math.hypot(p.x-drag.startX,p.y-drag.startY)<14;
      const drop=Math.hypot(p.x-360,(p.y-283)*1.5)<156;
      const i=drag.i;drag=null;if(tap||drop)addIngredient(i);
    }
    mixAngle=null;
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;mixAngle=null});
  game.stopKitchen=()=>{dead=true;clearTimeout(bakeTimer);cancelAnimationFrame(raf)};
  reset();
  raf=requestAnimationFrame(draw);
  return game;
}
