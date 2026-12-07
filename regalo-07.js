function createSky() {
  const reasons = [
    'Amo los lunares de su carita.',
    'Amo sus ojitos cafés.',
    'Amo esa carita que pone cuando tiene sueño.',
    'Amo cuando estamos solitos, usted y yo.',
    'Amo cuando me cela bonito.',
    'Me encanta que siempre encontremos la forma de arreglar las cosas.',
    'Amo su cuerpo, todo lindo.',
    'Amo sus manitos suavecitas.',
    'Amo sus besitos.',
    'Amo todo de usted, mi amor. ♡'
  ];
  const points = [[50,29],[71,12],[90,25],[88,49],[71,70],
                  [50,90],[29,70],[12,49],[10,25],[29,12]];
  const sky = document.createElement('section');
  sky.className = 'sky';
  sky.innerHTML = `
    <small>0 de 10 estrellas</small>
    <div class="orbit">
      <svg viewBox="0 0 100 100" aria-hidden="true"></svg>
      <em aria-hidden="true">M ♡ C</em>
    </div>
    <p class="wish" role="status">Toque cada estrellita, mi vida. En cada una le guardé algo que amo de usted.</p>
    <article hidden tabindex="-1" aria-label="Para Catalina">
      <figure><img src="fotos/regalo-07.jpeg" width="900" height="1600" alt="Catalina y Matías juntitos, los dos con lentes"><figcaption>Usted y yo ♡</figcaption></figure>
      <p>Aunque no lo crea, mi vida, yo amo todo de usted. Desde que la conocí he amado cada cosita suya: sus lunares, sus ojitos cafés, esa carita con sueño y la forma tan linda en que me hace sentir cuando estamos juntitos.</p>
      <p>Me encanta que, aunque a veces tengamos nuestros momentos difíciles, siempre encontremos la manera de arreglar las cosas. Amo tenerla cerquita, tomar sus manitos y darle besitos. Hasta los momentos más simples se vuelven especiales cuando estoy con usted.</p>
      <p>Ojalá usted sienta lo mismo, mi amor, porque yo sigo ilusionándome con usted y con todo lo que nos queda por vivir. Cada estrella de este cielo guarda algo que amo de usted, pero me faltarían estrellas para decirle todo. La amo demasiado, mi vida preciosa. 💗</p>
    </article>`;
  const orbit = sky.querySelector('.orbit');
  const wish = sky.querySelector('.wish');
  const letter = sky.querySelector('article');
  const seen = new Map();
  const lines = points.map(([x,y],i) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d', 'M'+x+' '+y+' L'+points[(i+1)%points.length].join(' '));
    line.setAttribute('pathLength','1');
    orbit.querySelector('svg').append(line);
    return line;
  });
  for (let i=0; i<85; i++) {
    const dot = document.createElement('i');
    dot.style.cssText = 'left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*4+'s';
    orbit.append(dot);
  }
  points.forEach(([x,y],i) => {
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'gold-star';
    star.setAttribute('aria-label','Estrella '+(i+1));
    star.setAttribute('aria-pressed','false');
    star.style.cssText = 'left:'+x+'%;top:'+y+'%;--delay:-'+i*.37+'s';
    star.innerHTML = '<span aria-hidden="true">✦</span>';
    orbit.append(star);
    star.onclick = () => {
      const first = !seen.has(i);
      if (first) seen.set(i,reasons[seen.size]);
      star.setAttribute('aria-pressed','true');
      sky.querySelector('small').textContent = seen.size+' de 10 estrellas';
      wish.textContent = seen.get(i);
      lines.forEach((line,j) => {
        if (seen.has(j) && seen.has((j+1)%points.length)) line.classList.add('lit');
      });
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!calm) {
        wish.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],350);
        for (let n=0;n<10;n++) {
          const spark = document.createElement('b');
          star.append(spark);
          spark.animate([{transform:'scale(1)'},{transform:'rotate('+n*36+'deg) translateY(-38px) scale(0)',opacity:0}],650).onfinish=()=>spark.remove();
        }
      }
      if (first && seen.size===points.length) {
        orbit.classList.add('complete');
        letter.hidden = false;
        setTimeout(()=>{
          if (!sky.isConnected) return;
          letter.focus({preventScroll:true});
          wish.scrollIntoView({block:'start',behavior:calm?'instant':'smooth'});
        },calm?0:1450);
      }
    };
  });
  return sky;
}
