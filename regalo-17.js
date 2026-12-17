// El regalo del 17: un frasco con papelitos que se sacan de a uno, sin repetir.
function createJar(){
  const notes=[
    {t:'Tengo muchas ganas de ir al cine con usted.'},
    {t:'Amé la vez que estuvimos los dos en la plazita de Teno.'},
    {t:'La vez que nos fuimos sentaditos en la gira, la pasé muy bien con usted.'},
    {t:'Amo esa sonrisa suya.',img:'fotos/12.jpg',alt:'Catalina sonriendo en una selfie'},
    {t:'No me pegue, ehh.',img:'fotos/10.jpg',alt:'Matías haciendo una carita muy cerca de la cámara'},
    {t:'Tengo ganas de besar esos labios bonitos.',img:'fotos/09.jpg',alt:'Catalina y Matías sonriendo en una selfie'},
    {t:'Amo jugar Roblox con usted, mi amorrr.'}
  ];
  const finalText='Estas son solo algunas, mi amor. Me quedan muchísimas más y las voy a seguir guardando para usted. La quiero harto ♡';
  const key='frasco-17';
  const pos={x:[12,38,62,24,50,72,38],y:[8,6,8,34,36,34,60],r:[-14,8,20,12,-10,-22,5],c:['#f4a6b3','#bfe0d2','#ffd9a8','#e8879a','#9fd0c0','#f7c590','#f4a6b3']};
  const game=document.createElement('section');
  game.className='jar-game';
  game.innerHTML=`
    <div class="jar" aria-hidden="true"><i class="jar-lid"></i><div class="jar-glass">${notes.map((_,i)=>`<i class="jar-paper" style="--x:${pos.x[i]}%;--y:${pos.y[i]}px;--r:${pos.r[i]}deg;--c:${pos.c[i]}"></i>`).join('')}</div></div>
    <article class="jar-note" aria-live="polite"></article>
    <button type="button" class="jar-pick"></button>`;
  const papers=[...game.querySelectorAll('.jar-paper')], note=game.querySelector('.jar-note'), pick=game.querySelector('.jar-pick');
  let drawn=[], final=false;
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved)) drawn=saved.filter((n,i,a)=>Number.isInteger(n)&&n>=0&&n<notes.length&&a.indexOf(n)===i);
  }catch(e){}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(drawn))}catch(e){}};
  function add(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text) el.textContent=text;
    note.append(el);
    return el;
  }
  function render(){
    const n=drawn.length, done=n===notes.length;
    papers.forEach((p,i)=>p.classList.toggle('gone',drawn.includes(i)));
    note.replaceChildren();
    if(final){
      add('p','jar-count','Para terminar');
      add('p','jar-text',finalText);
    }else if(!n){
      add('p','jar-hint','Saque un papelito del frasco. Cada uno guarda algo que quiero decirle.');
    }else{
      const item=notes[drawn[n-1]];
      add('p','jar-count','Papelito '+n+' de '+notes.length);
      add('p','jar-text',item.t);
      if(item.img){
        const photo=add('figure','jar-photo'), img=document.createElement('img');
        img.src=item.img;
        img.alt=item.alt;
        photo.append(img);
      }
    }
    pick.textContent=final?'Volver a sacar papelitos':done?'Un último mensajito':n?'Sacar otro papelito':'Sacar un papelito';
  }
  function draw(){
    if(final){drawn=[];final=false;save();return render()}
    if(drawn.length===notes.length){final=true;return render()}
    const left=notes.map((_,i)=>i).filter(i=>!drawn.includes(i));
    drawn.push(left[Math.floor(Math.random()*left.length)]);
    save();
    render();
  }
  game.querySelector('.jar').onclick=draw;
  pick.onclick=draw;
  render();
  return game;
}

const jarStyle=document.createElement('style');
jarStyle.textContent=`
dialog.jar-dialog{width:min(94vw,440px);padding:20px;max-height:95dvh;overflow:auto;background:linear-gradient(#fff6e5,#ffe8e4);border:5px double #bf8b73;border-radius:28px;color:#722437}
.jar-dialog .dialog-ornament{display:none}
.jar-dialog h2{font:italic clamp(24px,6vw,34px) Georgia;margin:4px 0 12px}
.jar-dialog form button{background:none;color:#80445a;border:none;margin:6px auto 0}
.jar-game{text-align:center}
.jar{position:relative;width:176px;height:214px;margin:0 auto 14px;cursor:pointer}
.jar-lid{position:absolute;z-index:2;left:20px;right:20px;top:0;height:30px;border-radius:8px 8px 4px 4px;background:linear-gradient(#cf6179,#9c3550);box-shadow:0 3px 0 #6d2238}
.jar-glass{position:absolute;inset:26px 0 0;overflow:hidden;border:3px solid #fffb;border-radius:20px 20px 44px 44px;background:linear-gradient(100deg,#ffffff88,#ffffff22 35%,#ffffff12 70%,#ffffff77);box-shadow:inset 0 0 22px #fff,0 10px 16px #7a2c4440}
.jar-glass:before{content:'';position:absolute;left:12px;top:12px;bottom:34px;width:9px;border-radius:9px;background:#ffffffbb}
.jar-paper{position:absolute;left:var(--x);bottom:var(--y);width:40px;height:27px;border-radius:3px;background:var(--c);transform:rotate(var(--r));box-shadow:0 1px 3px #5a1f3059;transition:transform .55s ease,opacity .45s}
.jar-paper:after{content:'';position:absolute;inset:6px 5px auto;border-top:2px solid #ffffff99}
.jar-paper.gone{opacity:0;transform:translateY(-110px) rotate(calc(var(--r)*2)) scale(.55)}
.jar-note{margin:0 auto 16px;max-width:34ch;min-height:84px;padding:16px 18px;border-radius:6px;background:repeating-linear-gradient(#fffaf0 0 27px,#ecd0c4 27px 28px);box-shadow:0 3px 10px #68283e33}
.jar-note>*{animation:jar17-in .4s ease both}
@keyframes jar17-in{from{opacity:0;transform:translateY(10px) scale(.97)}}
.jar-count{margin:0 0 8px;font:bold 12px Arial;color:#a04661}
.jar-text{margin:0;font:italic 20px/28px Georgia;color:#70263c}
.jar-hint{margin:0;font:italic 17px/1.45 Georgia;color:#80445a}
.jar-photo{margin:14px auto 4px;width:fit-content;max-width:100%;padding:7px 7px 20px;background:#fffdf6;box-shadow:0 3px 9px #5a1f3055;transform:rotate(-1.5deg)}
.jar-photo img{display:block;max-width:100%;max-height:min(42dvh,300px);height:auto}
.jar-pick{background:#913452;color:#fff5df;padding:13px 27px;border:0;border-radius:32px;cursor:pointer;font:bold 15px Arial}
.jar-pick:focus-visible{outline:3px solid #722437;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.jar-game *{transition:none!important;animation:none!important}}
`;
document.head.append(jarStyle);
