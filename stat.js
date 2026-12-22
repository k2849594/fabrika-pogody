/* Счётчик посещаемости: одно устройство учитывается один раз в день как «новый» или «вернулся».
   Никаких имён и номеров игроков не отправляется, только «+1» к счётчику дня. Панель: stats.html */
{
const API='https://abacus.jasoncameron.dev/',NS='wf-7c1e94b2d0',START='2026-12-22',LS='wf-stat',OFF='wf-nostat';
// Дни считаются по московскому времени, одинаково для всех игроков
const day=(ago=0)=>new Date(Date.now()+3*36e5-ago*864e5).toISOString().slice(0,10);
const key=(d,kind)=>`d${d.replaceAll('-','')}-${kind}`;// kind: new | back
window.WFSTAT={API,NS,START,OFF,ALL:'people',day,key};

const self=document.currentScript,known=self&&self.dataset.known;
const load=()=>JSON.parse(localStorage.getItem(LS)||'null');
const save=s=>localStorage.setItem(LS,JSON.stringify(s));
const hit=k=>fetch(`${API}hit/${NS}/${k}`,{cache:'no-store',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'})
  .then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{if(typeof j.value!=='number')throw 0});

const count=()=>{try{
  if(localStorage.getItem(OFF))return;
  // known: на устройстве уже был прогресс игры до появления счётчика, значит игрок не новый
  const s=load()||{back:known==='1',last:'',all:false},d=day();
  // Отметка ставится до отправки, чтобы быстрый переход между страницами не посчитал игрока дважды
  if(!s.all){save({...s,all:true});s.all=true;hit(WFSTAT.ALL).catch(()=>undo({all:false}))}
  if(s.last!==d){const prev=s.last,back=s.back;save({...s,back:true,last:d});hit(key(d,back?'back':'new')).catch(()=>undo({last:prev,back}))}
}catch(e){}};
const undo=o=>{try{save({...load(),...o})}catch(e){}};

// В приложении из App Store (WF_APP) счётчик ничего не отправляет
if(!window.WF_APP&&known!==undefined&&location.hostname==='k2849594.github.io'&&!navigator.webdriver){
  count();
  addEventListener('online',count);
  // Приложение на телефоне может оставаться открытым несколько дней
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)count()});
}
}
