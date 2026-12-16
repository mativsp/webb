function createTulip(){
  const game=document.createElement('section');
  game.className='tulip-game';
  game.innerHTML=`
    <div class="little-garden" aria-hidden="true">
      <div class="sprout"><div class="calyx"><i></i><i></i><i></i></div></div>
      <div class="clay">♡</div>
      <img src="fotos/01.jpg" alt="">
    </div>
    <p aria-live="polite"></p>
    <button type="button"></button>`;
  const garden=game.firstElementChild, action=game.querySelector('button');
  const messages=[
    'Mi vida, ¿me ayuda a regar esta semillita?',
    'Si cierro los ojitos, todavía me acuerdo de ese primer besito en el paradero.',
    'La voy a amar hasta que este tulipán se marchite (pff no se puede marchitar wiji)',
    'Un día vamos a tener un jardincito y varios perritos corriendo por ahí, ¿ya?',
    'Le planté este tulipancito, mi amor. Si pudiera, se lo llevaría yo mismo y de pasadita le daría un besito. ♡'
  ];
  let step=0;
  function render(){
    game.dataset.step=step;
    game.querySelector('p').textContent=messages[step];
    action.textContent=['Regar  ·  1 de 3','Regar  ·  2 de 3','Regar  ·  3 de 3','Abrir la fotito','Volver a plantar'][step];
    garden.setAttribute('aria-hidden',String(step!==4));
    garden.querySelector('img').alt=step===4?'Catalina y Matías juntitos':'';
  }
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function particles(water){
    if(!motion)return;
    for(let i=0;i<22;i++){
      const dot=document.createElement('span');
      dot.textContent=water?'':'✦♡♥'[i%3];
      dot.style.cssText='position:absolute;left:50%;top:'+(water?25:35)+'%;color:'+(i%2?'#b53560':'#f6ab36')+';'+(water?'width:5px;height:10px;background:#72bbdb;border-radius:50%':'');
      garden.append(dot);
      const x=Math.random()-.5;
      dot.animate([{transform:water?'translate(30px,-25px)':'scale(.4)',opacity:0},
        {opacity:1,offset:.2},{transform:water?'translate('+x*62+'px,43cqh)':'translate('+x*280+'px,'+(Math.random()*180-100)+'px) rotate(40deg)',opacity:0}],
        {duration:water?540:1200,delay:i*18,fill:'both'}).onfinish=()=>dot.remove();
    }
  }
  action.onclick=()=>{
    if(action.disabled)return;
    if(step>=3){step=step===3?4:0;render();return}
    action.disabled=true;
    particles(true);
    setTimeout(()=>{
      if(!game.isConnected)return;
      step++;render();
      setTimeout(()=>{
        if(step===3)particles(false);
        action.disabled=false;
      },motion?850:0);
    },motion?530:0);
  };
  garden.onclick=()=>action.click();
  render();
  return game;
}

const tulipStyle=document.createElement('style');
tulipStyle.textContent=`
dialog.tulip-dialog{width:min(94vw,465px);padding:20px;max-height:95dvh;overflow:auto;background:linear-gradient(#fff6e5,#ffeced);border:5px double #bf8b73;border-radius:28px;color:#722437}
.tulip-dialog .dialog-ornament{display:none}
.tulip-dialog h2{font:italic clamp(24px,6vw,34px) Georgia;margin:4px 0 16px}
.little-garden{position:relative;height:clamp(215px,40dvh,365px);container-type:size;overflow:hidden;cursor:pointer;border-radius:48% 48% 14px 14px;box-shadow:inset 0 0 30px #90566733;background:radial-gradient(circle at 72% 24%,#fffde8 0 7%,#fff4bd66 8%,transparent 26%),radial-gradient(ellipse at 80% 120%,#648979 0 31%,transparent 31.4%),radial-gradient(ellipse at 10% 120%,#83a692 0 36%,transparent 36.5%),linear-gradient(#a4bdd0,#ffd5c1 60%,#ffe5bf)}
.little-garden:before{content:'';position:absolute;inset:0;background:radial-gradient(circle,#fff9dc 1px,transparent 2px) 0 0/49px 53px,radial-gradient(circle,#fff9dcaa 2px,transparent 3px) 0 0/71px 97px;animation:drift16 10s linear infinite}
@keyframes drift16{to{background-position:49px 106px,-71px 97px}}
.clay{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);height:23%;width:31cqh;color:#fff0d8;font:12cqh/23cqh Georgia;background:linear-gradient(100deg,#99453d,#e99478 38%,#a44943);border-radius:0 0 35% 35%;box-shadow:0 8px 10px #34222e55}
.clay:before{content:'';position:absolute;top:-12%;left:-9%;width:118%;height:20%;background:radial-gradient(ellipse,#64322a 58%,#ffbf92 61%);border-radius:50%;box-shadow:0 2cqh #c76654,0 3cqh 4px #6b322666}
.sprout{position:absolute;left:49%;bottom:27%;height:40%;width:2%;background:linear-gradient(90deg,#256451,#89ad58);transform-origin:bottom;transition:transform .85s cubic-bezier(.22,.9,.35,1.18);z-index:1}
.sprout:before,.sprout:after{content:'';position:absolute;bottom:0;right:50%;height:72%;width:17cqh;border-radius:0 100% 0 100%;background:linear-gradient(58deg,#174d40,#539660 48%,#97bb69 50%,#297454)}
.sprout:after{right:auto;left:50%;height:55%;transform:scaleX(-1)}
.calyx{position:absolute;bottom:96%;left:50%;width:29cqh;height:26cqh;translate:-50%;transform-origin:bottom;transition:transform .8s;animation:nod16 3s ease-in-out infinite alternate}
@keyframes nod16{from{rotate:-4deg}to{rotate:4deg}}
.calyx i{position:absolute;bottom:0;left:16%;height:100%;width:68%;border-radius:60% 60% 50% 50% / 85% 85% 35% 35%;background:linear-gradient(#ffb8c4,#ef557e 58%,#ac2356);box-shadow:inset 2px 2px 3px #ffefe6aa}
.calyx i+i{left:3%;height:93%;border-radius:4% 100% 28% 80%;transform-origin:bottom;transform:rotate(-12deg);background:linear-gradient(55deg,#c4225c,#ff819b 60%,#ffd0c9);transition:transform 1s}
.calyx i:last-child{left:28%;transform:scaleX(-1) rotate(-12deg);background:linear-gradient(60deg,#b22154,#ff7995 55%,#ffe5c7)}
[data-step="0"] .sprout{transform:scale(0)}
[data-step="1"] .sprout{transform:scale(.53,.43)}
[data-step="1"] .calyx{transform:scale(0)}
[data-step="2"] .sprout{transform:scale(.8)}
[data-step="2"] .calyx{transform:scale(.62,.78)}
[data-step="2"] .calyx i+i{transform:rotate(13deg)}
[data-step="2"] .calyx i:last-child{transform:scaleX(-1) rotate(13deg)}
.little-garden img{position:absolute;z-index:2;height:92%;max-width:92%;object-fit:contain;top:4%;left:50%;background:ivory;padding:7px 7px 18px;box-shadow:0 5px 22px #68283e66;transform:translate(-50%,115%) rotate(15deg);transition:transform .85s cubic-bezier(.15,.9,.28,1.1)}
[data-step="4"] img{transform:translate(-50%,0) rotate(-4deg)}
.tulip-game p{font:italic 18px/1.4 Georgia;color:#70263c;margin:16px auto;max-width:34ch}
.tulip-game button{background:#913452;color:#fff5df;padding:13px 27px;border:0;border-radius:32px;cursor:pointer;font:bold 15px Arial}
.tulip-game button:disabled{opacity:.6}
.tulip-dialog form button{background:none;color:#80445a;border:none;margin:6px auto 0}
@media(prefers-reduced-motion:reduce){.tulip-game *,.little-garden:before{transition:none!important;animation:none!important}}
`;
document.head.append(tulipStyle);
