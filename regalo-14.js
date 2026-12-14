function createSnowWalk() {
  const game = document.createElement('section');
  game.className = 'snow-walk';
  game.innerHTML = `
    <canvas width="320" height="300" tabindex="0" aria-label="Bosque nevado. Toca para caminar o usa las flechas."></canvas>
    <div class="snow-count"></div>
    <div role="status"></div>
    <div class="story-actions" style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px"></div>
    <button type="button" hidden>Otro paseíto ♡</button>`;
  const canvas = game.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const status = game.querySelector('[role=status]');
  const replay = game.querySelector('button');
  const skins = ['Catalina','Matias'].map(name => {
    const image = new Image();
    image.src = 'fotos/dia-14/' + name + '_Skin.webp';
    return image;
  });
  const hearts = [[54,155],[257,249],[141,174]];
  const keys = new Set();
  const found = new Set();
  const actions = game.querySelector('.story-actions');
  const heading = game.querySelector('.snow-count');
  const snowballs = [[83,215],[177,259],[275,174]];
  const footprints = [[110,186],[151,226],[199,195],[257,245]];
  let stage = 'snow', progress = 0, scarf = '#c63052', ending;
  let x = 52, y = 267, target, won = false, last = 0;

  function scene(name, title, message, choices = []) {
    stage = name;
    heading.textContent = title;
    status.textContent = message;
    actions.replaceChildren();
    target = null;
    keys.clear();
    for (const [label, action] of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = action;
      actions.append(button);
    }
    if (game.isConnected) {
      if (!choices.length && !won) canvas.focus({preventScroll:true});
      game.closest('dialog')?.scrollTo(0,0);
      if (choices.length || ending) game.scrollIntoView({block:'nearest'});
    }
  }
  scene('snow','El primer encargo', 'Mi amor, le dejé una sorpresita en la nieve. Toque las bolitas de nieve una por una para armar un monito conmigo.');
  function follow(color) {
    scarf = color;
    progress = 0;
    scene('trail','Unas patitas en la nieve','¡Mire quién se llevó mi cartita! Siga las huellitas doradas hasta el perrito.');
  }
  function letter() {
    scene('hearts','Para mi Cata ♡','¿Se acuerda de la gira, mi vida? Si pudiera volver a ese día, la abrazaría un ratito más. Recoja los tres corazones para iluminar el camino.');
  }
  function finish(plan) {
    ending = plan;
    replay.hidden = false;
    scene('end','Mi parte favorita', plan === 'stars'
      ? 'Le iba a decir que mirara las estrellitas, pero me quedé mirando esos ojitos cafés suyos. Me encanta usted, mi vida ♡'
      : 'Yia, le hice su chocolatito. Ahora me deja acurrucarme con usted un ratito, ¿shi? La amo muchísimo, mi niña preciosa ♡');
  }
  function reunion() {
    won = true;
    scene('hug','Juntitos al fin','Por fin la encontré, mi vida. Venga pa’ acá, que le debo un abracito.', [
      ['Mirar las estrellas', () => finish('stars')],
      ['Tomar chocolatito', () => finish('cocoa')]
    ]);
  }
  canvas.onpointerdown = event => {
    const bounds = canvas.getBoundingClientRect();
    if (actions.childElementCount || won) return;
    target = [(event.clientX-bounds.left)*320/bounds.width,(event.clientY-bounds.top)*300/bounds.height+10];
    canvas.focus({preventScroll:true});
  };
  canvas.onkeydown = event => {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    target = null;
    keys.add(event.key);
  };
  canvas.onkeyup = event => keys.delete(event.key);
  canvas.onblur = () => keys.clear();
  replay.onclick = () => {
    const fresh = createSnowWalk();
    game.replaceWith(fresh);
    fresh.querySelector('canvas').focus({preventScroll:true});
  };
  function move(step) {
    const dx = target ? target[0]-x : keys.has('ArrowRight')-keys.has('ArrowLeft');
    const dy = target ? target[1]-y : keys.has('ArrowDown')-keys.has('ArrowUp');
    const distance = Math.hypot(dx,dy);
    const speed = target ? Math.min(distance,step) : step;
    if (distance) {
      x = Math.max(16,Math.min(304,x+dx/distance*speed));
      y = Math.max(120,Math.min(286,y+dy/distance*speed));
    }
    if (target && distance <= step) target = null;
    const near = ([px,py]) => Math.hypot(x-px,y-py) < 21;
    if (stage === 'snow' && near(snowballs[progress])) {
      progress++;
      if (progress === 3) {
        scene('scarf','¡Le falta una bufandita!', '¿De qué color lo abrigamos, mi amor?', [
          ['Rojo cereza', () => follow('#c63052')],
          ['Azul cielo', () => follow('#327ed2')]
        ]);
      } else {
        heading.textContent = 'Nuestro monito · ' + progress + '/3';
        status.textContent = progress === 1 ? 'Ya tiene guatita. Vamos por la siguiente bolita ♡' : '¡Solo falta la cabecita!';
      }
    } else if (stage === 'trail' && near(footprints[progress])) {
      progress++;
      if (progress === footprints.length) {
        scene('letter','Correo con patitas','Trae un sobre con su nombre en el hocico y está moviendo la colita.', [['Hacerle cariño y abrir la carta',letter]]);
      }
    } else if (stage === 'hearts') {
      hearts.forEach((point,i) => {
        if (found.has(i) || !near(point)) return;
        found.add(i);
        heading.textContent = '♥ '.repeat(found.size) + '♡ '.repeat(3-found.size);
        status.textContent = ['El primero es por todas las tonteritas que nos hacen reír.', 'El segundo, por ese primer besito que nunca se me va a olvidar.', 'Y este, por todos los que nos faltan. La espero al ladito de la cabaña ♡'][found.size-1];
      });
      if (found.size === 3 && near([233,136])) reunion();
    }
    return distance > 0;
  }
  function rect(color,left,top,w,h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(left),Math.round(top),w,h);
  }
  function heart(cx,cy) {
    ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>{
      for(let i=0;i<7;i++) if(row[i]==='1') rect(j<4?'#ff4268':'#c12456',cx-7+i*2,cy+j*2,2,2);
    });
    rect('#ffdbdc',cx-5,cy+2,2,2);
  }
  function person(image,cx,cy,stride) {
    if (!image.naturalWidth) return;
    rect('#6386ae66',cx-13,cy-2,26,5);
    function part(u,v,w,h,left,top,overlayU,overlayV) {
      for(const [a,b] of [[u,v],[overlayU,overlayV]]) {
        ctx.drawImage(image,a,b,w,h,Math.round(cx+left),Math.round(cy+top),w*1.5,h*1.5);
      }
    }
    part(4,20,4,12,-6,-18-stride,4,36);
    part(20,52,4,12,0,-18+stride,4,52);
    part(20,20,8,12,-6,-36,20,36);
    part(44,20,4,12,-12,-36+stride,44,36);
    part(36,52,4,12,6,-36-stride,52,52);
    ctx.drawImage(image,8,8,8,8,Math.round(cx)-10,Math.round(cy)-55,20,20);
    ctx.drawImage(image,40,8,8,8,Math.round(cx)-10,Math.round(cy)-55,20,20);
  }
  function pine(px,py) {
    rect('#624857',px-3,py-14,6,14);
    for(let tier=0;tier<3;tier++) {
      const width=19-tier*4;
      for(let k=0;k<width;k+=3) rect(k<width*.6?'#efffff':'#17605f',px-k-2,py-30-tier*10+k,4+2*k,4);
    }
  }
  const sky = ctx.createLinearGradient(0,0,0,110);
  sky.addColorStop(0,'#112050');
  sky.addColorStop(1,'#b394c9');
  function ball(px,py,r) {
    rect('#7197bf',px-r,py-r+3,r*2,r*2-4);
    rect('#7197bf',px-r+3,py-r,r*2-6,r*2+1);
    rect('#fff',px-r+1,py-r+3,r*2-2,r*2-6);
    rect('#fff',px-r+3,py-r+1,r*2-6,r*2-3);
  }
  function winterFriends(time) {
    const pieces = stage === 'snow' ? progress : 3;
    if (pieces>0) ball(48,183,15);
    if (pieces>1) ball(48,164,12);
    if (pieces>2) {
      ball(48,147,10);
      rect('#302943',43,144,3,3);
      rect('#302943',51,144,3,3);
      rect('#ef8437',48,149,9,3);
      if (stage !== 'scarf') {
        rect(scarf,36,154,24,5);
        rect(scarf,52,157,5,12);
      }
    }
    if (stage === 'snow') {
      const [px,py] = snowballs[progress];
      ball(px,py-9,10);
      rect('#bf2856',px-4,py-30+Math.sin(time/180)*3,9,3);
      rect('#bf2856',px-2,py-27+Math.sin(time/180)*3,5,3);
    }
    if (stage === 'trail') {
      footprints.forEach(([px,py],i)=>{
        const color = i === progress ? '#b96312' : '#85a5c6';
        rect(color,px-5,py-9,10,7);
        for(let j=-1;j<=1;j++) rect(color,px+j*6-2,py-15+Math.abs(j)*2,4,4);
        if(i===progress) rect('#ffd345',px-6,py-22+2*Math.sin(time/190),12,3);
      });
    }
    if (['snow','scarf'].includes(stage)) return;
    const dogX = stage==='trail' ? 275 : 205;
    rect('#a65b36',dogX+10,229+3*Math.sin(time/75),9,5);
    rect('#c58146',dogX-9,227,20,17);
    rect('#f2be7b',dogX-10,215,20,16);
    for(const side of [-1,1]) {
      rect('#84432e',dogX+side*10-3,214,6,12);
      rect('#382039',dogX+side*5-1,220,3,3);
    }
    rect('#382039',dogX-2,225,5,3);
    if(stage==='trail'||stage==='letter') {
      rect('#b44158',dogX-9,228,18,12);
      rect('#fff6db',dogX-8,229,16,10);
      rect('#b44158',dogX-2,232,5,4);
    }
  }
  function frame(time) {
    if (!game.isConnected) return;
    const walking = !won && !actions.childElementCount && move(Math.min(4,(time-last)*.115));
    last=time;
    rect(sky,0,0,320,300);
    for(let i=0;i<53;i++) rect('#ffefcb',i*73%320,i*i*13%89,1,1);
    rect('#fff3ce',49,16,22,28);
    rect('#fff3ce',46,20,28,20);
    for(let i=0;i<320;i+=4) {
      const ridge=48+Math.abs((i+24)%112-56)*.82;
      rect('#e8eeff',i,ridge,4,60);
      rect('#657bb0',i,ridge+10+5*Math.sin(i),4,60);
    }
    rect('#cee5f6',0,99,320,201);
    for(let i=0;i<25;i++) pine(i*14,110+4*Math.sin(i));
    for(let i=0;i<82;i++) rect('#f4fcff',i*113%320,116+i*i*7%181,6,2);
    for(const p of [[12,171],[108,151],[300,195],[166,292],[20,223],[301,286],[97,254]]) pine(...p);
    rect('#794354',201,66,79,49);
    for(let i=0;i<7;i++) rect('#99574e',201,70+6*i,79,3);
    for(let i=0;i<11;i++) {
      rect('#612c49',193+i*4,70-i*3,95-i*8,6);
      rect('#fffaff',193+i*4,67-i*3,95-i*8,4);
    }
    rect('#422e48',230,81,19,34);
    for(const left of [208,257]) rect('#ffcf76',left,83,15,16);
    for(let i=0;i<12;i++) rect(i<found.size*4?'#ffef85':'#443458',201+7*i,74+2*Math.sin(i),4,4);
    winterFriends(time);
    if(stage === "hearts" || won) hearts.forEach(([hx,hy],i)=>{
      if(found.has(i)) {
        rect('#654151',hx-2,hy-12,4,13);
        rect('#ffb649',hx-5,hy-19,10,10);
        rect('#fffaca',hx-3,hy-17,6,6);
      } else heart(hx,hy-15+3*Math.sin(time/300+i));
    });
    if(ending === 'stars') {
      rect(sky,0,0,320,106);
      for(let i=0;i<74;i++) {
        const px=i*79%320, py=i*i*31%100;
        rect('#fff4b0',px,py,2,2);
        if(Math.sin(time/400+i)>.8) {
          rect('#fff4b0',px-2,py,6,1);
          rect('#fff4b0',px,py-2,1,6);
        }
      }
      for(let j=0;j<14;j++) rect('#fff8dd',320-(time/9)%420+j*3,35-j,3,2);
    }
    if(ending === 'cocoa') {
      rect('#613548',0,0,320,300);
      for(let j=0;j<14;j++) rect('#884837',0,j*21,320,19);
      rect('#e1ac6c',86,15,148,125);
      rect(sky,92,21,136,113);
      rect('#e1ac6c',157,21,6,113);
      rect('#e1ac6c',92,72,136,6);
      rect('#b13749',42,169,236,114);
      rect('#e3a45d',48,175,224,102);
      rect('#873749',53,180,214,92);
    }
    if(won) {
      ctx.save();
      ctx.translate(160,192);
      ctx.scale(2,2);
      person(skins[1],10,0,0);
      person(skins[0],-10,0,0);
      heart(0,-74+Math.sin(time/260)*2);
      ctx.restore();
    } else {
      if(stage === "hearts") person(skins[1],233,136,0);
      person(skins[0],x,y,walking?Math.round(3*Math.sin(time/75)):0);
    }
    if(ending === 'cocoa') {
      rect('#4f2930',75,232,170,12);
      for(const left of [109,185]) {
        rect('#fff2cd',left,211,24,21);
        rect('#67362a',left+2,211,20,4);
        rect('#fff2cd',left+24,215,6,12);
        for(let j=0;j<7;j++) rect('#fff9e3ab',left+10+3*Math.sin(time/280+j),206-j*3,4,3);
      }
    } else for(let i=0;i<86;i++) rect('#ffffffce',(i*83+7*Math.sin(time/900+i))%320,(i*37+time*(.013+i%3*.009))%300,2,2);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return game;
}
