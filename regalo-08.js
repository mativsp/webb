function createPhotoPuzzle() {
  const game = document.createElement('section');
  game.className = 'photo-puzzle';
  game.innerHTML = `
    <div class="puzzle-info"><strong></strong><span role="status"></span></div>
    <p class="puzzle-tip">Toque dos piezas para intercambiarlas o arrastre una sobre otra. Las que encajen se quedan fijas.</p>
    <div class="puzzle-frame">
      <div class="puzzle-board" role="group" aria-label="Rompecabezas de 4 por 4"></div>
      <div class="puzzle-photo" hidden role="img" aria-label="Nuestra foto"><img draggable="false" alt=""></div>
    </div>
    <button class="peek" type="button">Ver foto original</button>
    <button class="next-photo" type="button" hidden>Armar la segunda foto →</button>
    <article hidden tabindex="-1">
      <h3>¡Lo logró, mi vida!</h3>
      <p>Me encanta esa fotito donde salimos juntitos. La amo mucho, mi amor ♡</p>
      <button type="button">Volver a jugar</button>
    </article>`;
  const board = game.querySelector('.puzzle-board');
  const photo = game.querySelector('.puzzle-photo');
  const preview = game.querySelector('.peek');
  const next = game.querySelector('.next-photo');
  const note = game.querySelector('article');
  const status = game.querySelector('[role=status]');
  const tip = game.querySelector('.puzzle-tip');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let round, order, selected, drag;
  const tiles = Array.from({length:16}, (_,i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.innerHTML = '<img alt="" draggable="false">';
    tile.onclick = () => choose(i);
    board.append(tile);
    return tile;
  });

  function start(number) {
    round = number;
    game.dataset.round = number;
    game.querySelector('strong').textContent = 'Foto '+number+' de 2';
    photo.querySelector('img').src = 'fotos/regalo-08-'+number+'.jpeg';
    for (const tile of tiles) tile.firstChild.src = photo.firstChild.src;
    selected = drag = null;
    preview.hidden = tip.hidden = board.hidden = false;
    photo.hidden = next.hidden = note.hidden = true;
    preview.textContent = 'Ver foto original';
    order = tiles.map((_,i)=>i);
    // Empiece con las 16 piezas fuera de lugar.
    do {
      for (let i=15;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [order[i],order[j]] = [order[j],order[i]];
      }
    } while (order.some((piece,i)=>piece===i));
    render();
    if (game.isConnected) {
      game.closest('dialog').scrollTop = 0;
      tiles[0].focus({preventScroll:true});
    }
  }

  function render() {
    let count = 0;
    tiles.forEach((tile,i)=>{
      const piece = order[i];
      const fixed = piece===i;
      if (fixed) count++;
      tile.disabled = fixed;
      tile.setAttribute('aria-pressed',String(selected===i));
      tile.setAttribute('aria-label','Fila '+(1+Math.floor(i/4))+', columna '+(1+i%4)+(fixed?', en su lugar':''));
      tile.firstChild.style.left = -(piece%4)*100+'%';
      tile.firstChild.style.top = -Math.floor(piece/4)*100+'%';
    });
    status.textContent = count+' de 16 en su lugar';
    if (count!==16) return;
    board.hidden = tip.hidden = preview.hidden = true;
    photo.hidden = false;
    status.textContent = round===1?'¡La primera está lista!':'¡Las dos completas!';
    const reward = round===1 ? next : note;
    reward.hidden = false;
    reward.focus({preventScroll:true});
    if (!calm.matches) {
      for (let i=0;i<22;i++) {
        const heart = document.createElement('i');
        heart.textContent = i%3?'♥':'✦';
        heart.style.left = Math.random()*96+'%';
        photo.append(heart);
        heart.animate([{transform:'translateY(0)'},{transform:'translateY(570px) rotate(160deg)',opacity:0}],
          {duration:1600+Math.random()*800,delay:Math.random()*400}).onfinish=()=>heart.remove();
      }
    }
    setTimeout(()=>{
      if (game.isConnected && !reward.hidden) reward.scrollIntoView({block:'nearest',behavior:calm.matches?'instant':'smooth'});
    },calm.matches?0:950);
  }

  function choose(i) {
    if (board.hidden || tiles[i].disabled) return;
    if (selected===null || selected===i) {
      selected = selected===i ? null : i;
    } else {
      const a = selected;
      [order[a],order[i]] = [order[i],order[a]];
      selected = null;
      if (!calm.matches) for (const pos of [a,i]) {
        tiles[pos].animate([{transform:'scale(.86)'},{transform:'scale(1)'}],220);
      }
    }
    render();
  }

  // Capturar solo los arrastres permite usar también los botones con teclado.
  board.onpointerdown = e => {
    const tile = e.target.closest('button');
    if (!e.isPrimary || e.button!==0 || !tile || tile.disabled) return;
    drag = {tile,id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  board.onpointermove = e => {
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.active && Math.hypot(dx,dy)<7) return;
    drag.active = true;
    board.setPointerCapture(e.pointerId);
    drag.tile.style.transform = 'translate('+dx+'px,'+dy+'px)';
    drag.tile.classList.add('moving');
  };
  function release(e) {
    if (drag?.id!==e.pointerId) return;
    const {tile,active} = drag;
    drag = null;
    tile.style.transform = '';
    tile.classList.remove('moving');
    if (!active || e.type!=='pointerup') return;
    const target = document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if (target!==tile && tiles.includes(target) && !target.disabled) {
      selected = tiles.indexOf(tile);
      choose(tiles.indexOf(target));
    }
  }
  board.onpointerup = board.onpointercancel = release;
  board.onlostpointercapture = e => {
    if (e.target===board) release(e);
  };
  preview.onclick = () => {
    board.hidden = !board.hidden;
    photo.hidden = !board.hidden;
    preview.textContent = board.hidden?'Volver al juego':'Ver foto original';
  };
  next.onclick = () => start(2);
  note.querySelector('button').onclick = () => start(1);
  start(1);
  return game;
}
