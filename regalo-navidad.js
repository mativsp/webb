function createChristmasCabin() {
  const cabin = document.createElement('section');
  cabin.className = 'christmas-cabin';
  const presents = [
    { name: 'Nochebuena', date: '24 de diciembre · 00:00', opens: Date.UTC(2026, 11, 24, 3) },
    { name: 'Navidad', date: '25 de diciembre · 00:00', opens: Date.UTC(2026, 11, 25, 3) },
    { name: 'Una sorpresa más', date: '25 de diciembre · 00:30', opens: Date.UTC(2026, 11, 25, 3, 30) }
  ];
  cabin.innerHTML = `
    <p class="cabin-welcome">Nuestra cabañita de Navidad</p>
    <div class="cabin-room" role="group" aria-label="Una cabaña de madera con chimenea encendida, ventana nevada y un árbol iluminado con tres regalos debajo.">
      <div class="cabin-garland">${'<i></i>'.repeat(15)}</div>
      <div class="cabin-window"><div class="cabin-moon"></div><div class="cabin-snow"></div><span></span></div>
      <div class="cabin-gallery" role="group" aria-label="Fotos de Matías y Catalina">
        <figure class="cabin-picture"><img src="fotos/01.jpg" alt="Matías y Catalina juntos con sus uniformes"></figure>
        <figure class="cabin-picture"><img src="fotos/02.jpg" alt="Matías y Catalina al aire libre"></figure>
        <figure class="cabin-picture"><img src="fotos/03.jpg" alt="Matías y Catalina acurrucados"></figure>
        <figure class="cabin-picture"><img src="fotos/04.jpg" alt="Matías y Catalina con un peluche"></figure>
      </div>
      <div class="cabin-fireplace"><div class="cabin-wreath">♡</div><div class="cabin-mantel"></div><div class="cabin-fire"><i></i><i></i><i></i><b></b></div><span class="cabin-stocking"></span><span class="cabin-stocking second"></span></div>
      <div class="cabin-rug"></div>
      <div class="cabin-tree"><span class="cabin-star">★</span><i></i><i></i><i></i><div class="cabin-baubles">${'<b></b>'.repeat(12)}</div><div class="cabin-trunk"></div></div>
      <div class="cabin-packages"></div>
      <div class="cabin-lights-glow"></div>
    </div>
    <aside class="cabin-note" hidden>
      <button type="button" aria-label="Cerrar etiqueta">×</button>
      <strong></strong><small></small><output></output>
    </aside>`;
  const room = cabin.querySelector('.cabin-room');
  decorateFir(room);
  const viewer=document.createElement('button');
  viewer.className='cabin-viewer';
  viewer.type='button';
  viewer.hidden=true;
  viewer.setAttribute('aria-label','Cerrar fotografía');
  cabin.append(viewer);
  let origin;
  viewer.onclick=()=>{viewer.hidden=true;origin?.focus()};
  viewer.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();viewer.click()}
  };
  room.querySelectorAll('.cabin-picture').forEach(frame=>{
    const photo=frame.querySelector('img');
    const zoom=document.createElement('button');
    zoom.type='button';
    zoom.className='cabin-touch';
    zoom.setAttribute('aria-label','Ampliar foto de '+photo.alt);
    frame.append(zoom);
    zoom.onclick=()=>{
      hideNote();
      origin=zoom;
      viewer.classList.remove('cabin-art-viewer19');
      viewer.replaceChildren(photo.cloneNode());
      viewer.hidden=false;
      viewer.focus();
    };
  });
  const painting19 = typeof getCabinPainting19 === 'function' ? getCabinPainting19() : null;
  if (painting19) {
    const painting = document.createElement('button');
    painting.type='button';painting.className='cabin-art19';
    painting.setAttribute('aria-label','Ampliar cuadro: '+painting19.title);
    const image=document.createElement('img');
    image.src=painting19.image;image.alt=painting19.title||'Cuadro pintado por Catalina';
    const caption=document.createElement('small');caption.textContent=painting19.title||'Mi cuadrito';
    painting.append(image,caption);
    room.querySelector('.cabin-gallery').prepend(painting);
    painting.onclick=()=>{
      hideNote();origin=painting;
      const figure=document.createElement('figure'), label=document.createElement('figcaption');
      label.textContent=painting19.title||'Mi cuadrito';
      if(painting19.signature){const author=document.createElement('small');author.textContent=painting19.signature;label.append(author)}
      figure.append(image.cloneNode(),label);
      viewer.classList.add('cabin-art-viewer19');viewer.replaceChildren(figure);
      viewer.hidden=false;viewer.focus();
    };
  }
  const note = cabin.querySelector('.cabin-note');
  let selectedGift = null;
  let lastButton;
  function hideNote() {
    note.hidden = true;
    selectedGift = null;
    lastButton?.focus();
  }
  note.querySelector('button').onclick = hideNote;
  function toggleObject(selector, label, modifier) {
    const object = room.querySelector(selector);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cabin-touch';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed','false');
    button.title = label;
    object.append(button);
    button.onclick = () => {
      note.hidden = true;
      selectedGift = null;
      button.setAttribute('aria-pressed', String(room.classList.toggle(modifier)));
    };
  }
  toggleObject('.cabin-tree','Cambiar las luces del árbol','rose-lights');
  toggleObject('.cabin-fireplace','Avivar la chimenea','bright-fire');
  toggleObject('.cabin-window','Aumentar la nevada','snowstorm');
  presents.forEach((present,index) => {
    const gift = document.createElement('button');
    gift.type = 'button';
    gift.className = 'wrapped gift-' + index;
    gift.innerHTML = '<i aria-hidden="true"></i><em></em>';
    gift.querySelector('em').textContent = present.name;
    gift.onclick = () => {
      lastButton = gift;
      selectedGift = present;
      note.querySelector('strong').textContent = present.name;
      note.querySelector('small').textContent = present.date;
      cabin.refresh(Date.now());
      note.hidden = false;
      note.querySelector('button').focus();
    };
    room.querySelector('.cabin-packages').append(gift);
  });
  cabin.refresh = now => {
    if (!selectedGift) return;
    const wait = selectedGift.opens - now;
    note.querySelector('output').textContent = wait > 0 ? 'Faltan ' + remaining(wait) : 'El contenido de este regalito está en preparación ♡';
  };
  return cabin;
}

function decorateFir(room){
  const tree=room.querySelector('.cabin-tree');
  const canvas=document.createElement('canvas');
  canvas.width=840;canvas.height=1080;
  const c=canvas.getContext('2d');
  if(!c)return;
  tree.append(canvas);
  let seed=16;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function line(x,y,u,v,color,w){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function ball(x,y,r,colors){
    const g=c.createRadialGradient(x-r*.32,y-r*.4,0,x,y,r);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  for(let k=17;k>=0;k--){
    const width=54+k*18;
    const base=80+k*46;
    for(let j=0;j<30;j++){
      const len=width*(1-j/30)*(j%2?1:-1);
      const dy=65+rand()*37+k*2;
      const shade=12+rand()*22;
      for(let n=0;n<50;n++){
        const t=n/50, x=420+len*t,y=base+dy*Math.sin(t*1.46);
        const h=shade+rand()*14;
        line(x,y,x+(j%2?1:-1)*(12+rand()*28),y+rand()*64-19,'hsl('+(145+rand()*23)+' 42% '+h+'%)',3.6);
      }
    }
  }
  const bulbs=tree.querySelector('.cabin-baubles');
  bulbs.replaceChildren();
  for(let row=0;row<6;row++){
    const w=62+row*57;
    for(let n=0;n<=6+row*3;n++){
      const t=n/(6+row*3);
      const x=420+w*(2*t-1),y=175+row*137+58*Math.sin(t*Math.PI)+32*(row%2?t:1-t);
      const light=document.createElement('span');
      light.style.cssText='left:'+x/8.4+'%;top:'+y/10.8+'%;animation-delay:-'+rand()*3+'s';
      bulbs.append(light);
      ball(x,y,35,['#fffbdc','#ffc25c66','#ffc25c00']);
      if(n%3===1){
        line(x,y,x,y+35,'#daa857',3);
        ball(x,y+48,16+rand()*9,(row+n)%2?['#fff4c9','#de3c44','#710e25']:['#fffdda','#eabc58','#925021']);
      }
    }
  }
}
