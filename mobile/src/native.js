// Возможности приложения, которых нет у сайта: вибрация, ежедневный заказ, «Поделиться»,
// резервная копия прогресса. Подключается первым на каждой странице.
import {App} from '@capacitor/app';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Preferences} from '@capacitor/preferences';
import {Share} from '@capacitor/share';
import {SplashScreen} from '@capacitor/splash-screen';

window.WF_APP=true;
const EN=document.documentElement.lang==='en',LIST=EN&&ORDERS.en||ORDERS.ru;
const T=EN?{
 day:'Order of the day · ',title:'App',remind:'Order of the day',note:'Get a new task for the factory once a day',time:'Reminder time',haptic:'Haptics',hapticNote:'Feedback for sliders, buttons and discoveries',
 share:'Share the game',data:'Privacy and support',page:'../privacy-en.html',name:'Weather Factory',
 denied:'Notifications are off. Turn them on in Settings under Notifications.',fail:'Could not turn on reminders. Please try again.',
 text:(n,all)=>`Weather Factory: ${n} of ${all} phenomena discovered. Try building your own thunderstorm!`,url:SITE+'en/'
}:{
 day:'Заказ дня · ',title:'Приложение',remind:'Заказ дня',note:'Раз в день присылать новое задание для фабрики',time:'Время напоминания',haptic:'Вибрация',hapticNote:'Отклик на ползунки, кнопки и открытия',
 share:'Поделиться игрой',data:'Данные и поддержка',page:'privacy.html',name:'Фабрика погоды',
 denied:'Уведомления запрещены. Включите их в Настройках: «Уведомления», затем «Фабрика погоды».',fail:'Не получилось включить напоминания. Попробуйте ещё раз.',
 text:(n,all)=>`Фабрика погоды: открыто ${n} из ${all} явлений. Попробуйте собрать свою грозу!`,url:SITE
};
const quiet=p=>p.catch(()=>{});
const isHome=/(^\/?|index\.html)$/.test(location.pathname);

// ---------- прогресс ----------
// iOS может очистить хранилище веб-страниц, поэтому копию держим в настройках приложения.
const MARK='wfapp-mark',COPY='wf-backup';
const rawSet=Storage.prototype.setItem,rawRemove=Storage.prototype.removeItem;
let ready=false,timer=0;
const snapshot=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('wf')&&k!==MARK)o[k]=localStorage.getItem(k)}return o};
const backup=()=>{clearTimeout(timer);timer=0;if(ready)quiet(Preferences.set({key:COPY,value:JSON.stringify(snapshot())}))};
const later=()=>{if(!timer)timer=setTimeout(backup,500)};
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===localStorage)later()};
Storage.prototype.removeItem=function(k){rawRemove.call(this,k);if(this===localStorage)backup()};
const flush=()=>{if(timer)backup()};
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
async function restore(){
 try{
  if(!localStorage.getItem(MARK)){
   // если настройки не ответили, играем без копии и пробуем в следующий запуск
   const {value}=await Promise.race([Preferences.get({key:COPY}),new Promise((_,no)=>setTimeout(no,2000))]);
   const saved=value?JSON.parse(value):null;
   if(saved&&Object.keys(saved).length&&!Object.keys(snapshot()).some(k=>/^wf(\d|-(v1|kont|route|dec|metar|quiz|snd))/.test(k))){
    for(const k in saved)rawSet.call(localStorage,k,saved[k]);
    rawSet.call(localStorage,MARK,'1');location.reload();return false;
   }
   rawSet.call(localStorage,MARK,'1');
  }
 }catch(e){return true}
 ready=true;return true;
}

// ---------- настройки приложения ----------
const SET='wfapp-set';
const cfg=Object.assign({haptic:true,remind:false,time:'19:00'},(()=>{try{return JSON.parse(localStorage.getItem(SET))}catch(e){return null}})());
const saveCfg=()=>localStorage.setItem(SET,JSON.stringify(cfg));

// ---------- вибрация ----------
const buzz=f=>{if(cfg.haptic)quiet(f())};
let lastTick=0;
document.addEventListener('pointerdown',e=>{if(e.target.matches?.('input[type=range]'))buzz(()=>Haptics.selectionStart())},true);
document.addEventListener('input',e=>{if(!e.target.matches?.('input[type=range]'))return;const n=performance.now();if(n-lastTick>70){lastTick=n;buzz(()=>Haptics.selectionChanged())}},true);
document.addEventListener('click',e=>{if(e.target.closest?.('a,button,.wa-sw'))buzz(()=>Haptics.impact({style:ImpactStyle.Light}))},true);
function watchToast(){
 const t=document.getElementById('toast');if(!t)return;
 let last='';
 new MutationObserver(()=>{
  if(!t.classList.contains('on')){last='';return}
  const m=t.textContent;if(m===last)return;last=m;
  if(/Авария|crash|accident/i.test(m))buzz(()=>Haptics.notification({type:NotificationType.Error}));
  else if(/Внимание|attention|warning|caution/i.test(m))buzz(()=>Haptics.notification({type:NotificationType.Warning}));
  else if(/открыт|выполнен|верно|discover|complete|correct/i.test(m))buzz(()=>Haptics.notification({type:NotificationType.Success}));
 }).observe(t,{attributes:true,attributeFilter:['class'],childList:true});
}

// ---------- заказ дня ----------
const DAYS=30;
async function schedule(){
 const old=await LocalNotifications.getPending();
 if(old.notifications.length)await LocalNotifications.cancel({notifications:old.notifications.map(n=>({id:n.id}))});
 if(!cfg.remind)return;
 const [h,m]=cfg.time.split(':').map(Number),list=[];
 for(let i=0;list.length<DAYS;i++){
  const at=new Date();at.setDate(at.getDate()+i);at.setHours(h,m,0,0);
  if(at<=new Date())continue;
  // номер дня по местному календарю: заказы идут по очереди и не повторяются подряд
  const day=Math.round(Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())/864e5),o=LIST[day%LIST.length];
  list.push({id:1000+list.length,title:T.day+o.who,body:o.text,schedule:{at},extra:{order:o.id}});
 }
 await LocalNotifications.schedule({notifications:list});
}
// Нажатие на уведомление открывает уровень 1 с этим заказом
function openOrder(id){
 if(!LIST.some(o=>o.id===id))return;
 let s=null;try{s=JSON.parse(localStorage.getItem('wf-v1'))}catch(e){}
 s=s||{};
 const ol=Array.isArray(s.ol)?s.ol:LIST.map(o=>o.id);
 let oi=Math.min(s.oi||0,ol.length);
 if(s.done&&oi<ol.length)oi++;
 const done=ol.slice(0,oi).filter(x=>x!==id),next=ol.slice(oi).filter(x=>x!==id);
 Object.assign(s,{ol:[...done,id,...next],oi:done.length,hints:0,done:false,mode:'ord'});
 localStorage.setItem('wf-v1',JSON.stringify(s));flush();
 location.href='local.html';
}

// ---------- блок «Приложение» на главной ----------
function panel(){
 const box=document.getElementById('wfApp');if(!box)return;
 box.innerHTML=`<h2 id="wfAppT">${T.title}</h2>
 <label class="wa-row"><span><b>${T.remind}</b><small id="waNote">${T.note}</small></span><input type="checkbox" role="switch" class="wa-sw" id="waRemind"></label>
 <label class="wa-row" id="waTimeRow"><span><b>${T.time}</b></span><input type="time" id="waTime" required></label>
 <label class="wa-row"><span><b>${T.haptic}</b><small>${T.hapticNote}</small></span><input type="checkbox" role="switch" class="wa-sw" id="waHaptic"></label>
 <div class="wa-btns"><button type="button" id="waShare">${T.share}</button><a href="${T.page}">${T.data}</a></div>`;
 const $=id=>document.getElementById(id),r=$('waRemind'),t=$('waTime'),v=$('waHaptic');
 const draw=()=>{r.checked=cfg.remind;t.value=cfg.time;v.checked=cfg.haptic;$('waTimeRow').hidden=!cfg.remind};
 const note=s=>{$('waNote').textContent=s};
 const apply=async()=>{saveCfg();draw();try{await schedule()}catch(e){cfg.remind=false;saveCfg();draw();note(T.fail)}};
 r.onchange=async()=>{
  if(r.checked){
   const p=await LocalNotifications.requestPermissions().catch(()=>({display:'denied'}));
   if(p.display!=='granted'){cfg.remind=false;draw();note(T.denied);return}
   note(T.note);
  }
  cfg.remind=r.checked;await apply();
 };
 t.onchange=()=>{if(!t.value){draw();return}cfg.time=t.value;apply()};
 v.onchange=()=>{cfg.haptic=v.checked;saveCfg()};
 $('waShare').onclick=()=>{const n=document.getElementById('pAll').textContent,all=document.getElementById('pTot').textContent;
  quiet(Share.share({title:T.name,text:T.text(n,all),url:T.url}))};
 draw();
}

// ---------- запуск ----------
const restored=restore();
const boot=async()=>{
 if(!await restored)return;
 panel();watchToast();
 if(location.hash==='#wfApp')document.getElementById('wfApp')?.scrollIntoView();
 quiet(SplashScreen.hide({fadeOutDuration:200}));
 LocalNotifications.addListener('localNotificationActionPerformed',e=>openOrder(e.notification?.extra?.order));
 if(isHome&&cfg.remind)quiet(schedule());
 App.addListener('resume',()=>{if(cfg.remind)quiet(schedule())});
};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
