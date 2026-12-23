// Version du site. Augmente-la avec tools/bump-version.sh, qui met aussi à jour les références dans toutes les pages.
const SITE_VERSION = '1.0';

// Une version plus récente est-elle déjà en ligne ? Alors charger tout de suite la page à jour, une fois par version.
(function(){
  try{
    const me=new URL(document.currentScript.src);
    me.search='?t='+Date.now();
    fetch(me,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
      const live=(t.match(/SITE_VERSION\s*=\s*'([^']+)'/)||[])[1];
      const url=new URL(location.href);
      if(!live||live===SITE_VERSION||url.searchParams.get('v')===live)return;
      url.searchParams.set('v',live);
      location.replace(url);
    }).catch(()=>{});
  }catch(e){}
})();

// Pas de zoom au double toucher. Les iPhones ignorent user-scalable=no, et touch-action: manipulation ne suffit pas toujours.
// Donc : si un deuxième toucher bref suit rapidement, on annule le zoom de Safari et on transmet le clic nous-mêmes,
// pour que le toucher compte quand même. Glisser et faire défiler ne comptent pas comme un toucher.
// Dans les jeux on va plus loin : on y bloque chaque contact, pour que Safari n'affiche jamais de loupe, de sélection,
// de menu ou de zoom lors d'un appui long ou de touchers rapides. Les événements pointer (utilisés par les jeux) passent ;
// seul le clic serait perdu, donc on le transmet nous-mêmes après un toucher bref. Les champs de formulaire restent intacts.
(function(){
  try{
    const inGame=/\/games\//.test(location.pathname);
    const st=document.createElement('style');
    st.textContent='html,body,*{touch-action:manipulation}'+
      (inGame?'*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}':'');
    document.head.prepend(st);
    let lastTap=0, start=null;
    // tous les éléments n'ont pas click() (un svg par exemple) ; on envoie alors le clic comme événement
    const click=el=>el.click?el.click():el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    const isTap=(t,e)=>Math.hypot(t.clientX-start.x,t.clientY-start.y)<12&&e.timeStamp-start.time<(inGame?1500:500);
    if(inGame){
      const native=el=>el.closest&&el.closest('input,select,textarea,label');
      document.addEventListener('touchstart',e=>{
        const t=e.touches[0];
        start=e.touches.length===1&&!native(e.target)?{x:t.clientX,y:t.clientY,time:e.timeStamp,el:e.target}:null;
        if(!native(e.target)&&e.cancelable)e.preventDefault();
      },{passive:false});
      document.addEventListener('touchend',e=>{
        if(!start||e.touches.length)return;
        const t=e.changedTouches[0], el=start.el;
        if(isTap(t,e)&&el.isConnected)click(el);
        start=null;
      },{passive:false});
      document.addEventListener('touchcancel',()=>{start=null;});
      // bloquer le pincement pour zoomer (Safari)
      for(const ev of['gesturestart','gesturechange'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
      // pas de menu lors d'un appui long (Android l'affiche parfois quand même)
      document.addEventListener('contextmenu',e=>{if(!native(e.target))e.preventDefault();});
      // Un jeu remplit l'écran et ne défile jamais. Après la rotation d'un iPhone, Safari laisse parfois la page un peu
      // décalée : on voit alors le jeu à un endroit, alors que le toucher compte à un autre.
      // On remet donc la page à zéro à chaque décalage, et encore plusieurs fois juste après la rotation.
      const vv=window.visualViewport;
      const home=()=>{if(window.scrollX||window.scrollY||(vv&&(vv.offsetTop||vv.offsetLeft)))window.scrollTo(0,0);};
      const settle=()=>{home();for(const ms of[60,250,500,900])setTimeout(home,ms);};
      addEventListener('scroll',home,{passive:true});
      addEventListener('resize',settle);
      addEventListener('orientationchange',settle);
      if(vv){vv.addEventListener('scroll',home);vv.addEventListener('resize',settle);}
      return;
    }
    document.addEventListener('touchstart',e=>{
      const t=e.touches[0];start=e.touches.length===1?{x:t.clientX,y:t.clientY,time:e.timeStamp}:null;
    },{passive:true});
    document.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return;
      const t=e.changedTouches[0];
      if(!isTap(t,e)){start=null;return;}
      if(e.timeStamp-lastTap<350&&e.cancelable){
        e.preventDefault();
        const el=document.elementFromPoint(t.clientX,t.clientY);
        if(el)click(el);
      }
      lastTap=e.timeStamp;start=null;
    },{passive:false});
  }catch(e){}
})();

// Son activé/coupé, partagé par tous les jeux. Chaque jeu consulte SITE_SOUND.on avant d'émettre un son.
// Un bouton apparaît sur l'écran de début et de fin de chaque jeu, et un petit haut-parleur (.sndbtn) en haut fonctionne aussi
// pendant la partie. Sur l'ordinateur, la touche M fonctionne également.
window.SITE_SOUND=(function(){
  let on=true;try{on=localStorage.getItem('geluid')!=='uit'}catch(e){}
  const api={get on(){return on},set(v){on=v;try{localStorage.setItem('geluid',v?'aan':'uit')}catch(e){}refresh();}};
  const label=()=>on?'\u{1F50A} Son activé':'\u{1F507} Son coupé';
  function refresh(){
    document.querySelectorAll('.snd').forEach(b=>{b.textContent=label();b.setAttribute('aria-pressed',on);});
    document.querySelectorAll('.sndbtn').forEach(b=>{b.textContent=on?'\u{1F50A}':'\u{1F507}';b.setAttribute('aria-pressed',on);b.title=on?'Couper le son':'Activer le son';});
  }
  if(/\/games\//.test(location.pathname)){
    const add=()=>{
      const st=document.createElement('style');
      st.textContent='.panel .snd{font-family:inherit;font-size:14px;font-weight:600;color:#9097b5;background:transparent;border:2px solid #2f3860;'+
        'border-radius:4px;padding:8px 12px;box-shadow:none;align-self:center;cursor:pointer}.panel .snd:active{transform:none;box-shadow:none}'+
        '.sndbtn{pointer-events:auto;width:40px;height:40px;display:grid;place-items:center;border-radius:4px;background:rgba(29,36,64,.7);'+
        'border:0;padding:0;font-size:17px;line-height:1;cursor:pointer;z-index:5;box-shadow:none;color:#f4f0e6}'+
        '.sndbtn:active{transform:none;box-shadow:none}.sndbtn:focus-visible{outline:3px solid #f4f0e6;outline-offset:2px}';
      document.head.appendChild(st);
      document.querySelectorAll('.sndbtn').forEach(b=>{b.type='button';b.addEventListener('click',e=>{e.stopPropagation();api.set(!on);b.blur();});});
      document.querySelectorAll('.overlay .panel').forEach(p=>{
        const b=document.createElement('button');b.type='button';b.className='snd';
        b.addEventListener('click',()=>api.set(!on));
        const ver=p.querySelector('.ver');ver?p.insertBefore(b,ver):p.appendChild(b);
      });
      refresh();
    };
    document.readyState==='loading'?document.addEventListener('DOMContentLoaded',add):add();
    addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)api.set(!on);});
  }
  return api;
})();
