// Обратная связь “Донести на погоду”: кнопка на каждом экране, выбор элемента пальцем,
// ссылка на экран и шуточные медали за отзывы. Подключается из app.js.
(()=>{
// Куда отправлять отзывы. Сервера у сайта нет, поэтому способ задаётся здесь:
//  {mode:'copy'}                          – показать текст и скопировать (пока способ не выбран)
//  {mode:'formspree', id:'xxxxxxxx'}      – отправка в Formspree, письмо приходит на почту владельца
//  {mode:'telegram', user:'nick'}         – открыть Телеграм с готовым сообщением
//  {mode:'mailto', to:'a@b.c'}            – открыть почтовое приложение с готовым письмом
//  {mode:'github', repo:'owner/name'}     – открыть новую задачу в GitHub Issues
const SEND={mode:'telegram',user:'k2849594'};

const KEY='wf-fb';
const NAMES={'index.html':'Home','local.html':'Level 1: local weather','level2.html':'Level 2: synoptic chart','phenomena.html':'Phenomena workshop','continents.html':'World weather','compare.html':'Compare continents','aviation.html':'Pilot’s reference','route.html':'Route flight','decision.html':'Go or no-go','metar.html':'METAR and TAF','sounding.html':'Vertical atmosphere'};
const TYPES=[['bug','Bug','🐞'],['idea','Idea','💡'],['fog','Unclear','🤔'],['love','Praise','☀️']];
// Звания по числу донесений
const RANKS=[[1,'Freelance Observer','for your first report'],[2,'Junior Precipitation Informer','two reports'],[3,'Honorary Tipster','three reports: trust well earned'],[5,'Senior Forecaster-Informant','five reports'],[8,'Distinguished Aviation Tattletale','eight reports, cyclones are trembling'],[12,'Chief Informant of the Atmosphere','twelve reports: the weather is under surveillance'],[20,'Marshal of Meteorological Vigilance','twenty reports, only the stratosphere is higher']];
// Медали: [код, название, значок, за что]
const MEDALS=[
 ['first','“Off to a Flying Start”','🥞','First report'],
 ['bug','“For Vigilance”','🔎','Found a bug'],
 ['idea','“Bright Head in the Clouds”','💡','Suggested an idea'],
 ['fog','“Honestly Lost in the Fog”','🤔','Said something was unclear'],
 ['love','“For Kind Words in Flying Weather”','☀️','Gave praise'],
 ['pick','“Eagle Eye”','🎯','Pointed to an exact element on the screen'],
 ['long','“Chronicler of Foul Weather”','📜','Wrote in detail, over 300 characters'],
 ['night','“Night Shift”','🌙','Reported between midnight and 5 a.m.'],
 ['pages','“Flew the Whole Circuit”','🧭','Reports from three different screens'],
 ['all4','“Full Weather Kit”','🌈','All four kinds of report']];

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=()=>{try{return Object.assign({n:0,types:{},pages:{},medals:[]},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{n:0,types:{},pages:{},medals:[]}}};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const rankOf=n=>{let r=null;for(const x of RANKS)if(n>=x[0])r=x;return r};
const nextRank=n=>RANKS.find(x=>x[0]>n);
const here=location.pathname.split('/').pop()||'index.html';
const base=location.origin+location.pathname;

function screenName(){let n=NAMES[here]||document.title;const h=location.hash.slice(1);
 const sec=window.AVIA&&AVIA.SEC&&AVIA.SEC[h];if(sec)n+=' – '+sec[0];return n}

// ── Выбор элемента пальцем ──
let pick=null; // {sel, label, at:[x,y] или null}
function selectorOf(el){const parts=[];
 while(el&&el.nodeType===1&&el!==document.body){
  if(el.id&&!/^fb-/.test(el.id)){parts.unshift('#'+CSS.escape(el.id));break}
  let i=1,s=el;while((s=s.previousElementSibling))if(s.tagName===el.tagName)i++;
  parts.unshift(el.tagName.toLowerCase()+':nth-of-type('+i+')');el=el.parentElement}
 if(el===document.body)parts.unshift('body');return parts.join('>')}
function labelOf(el){
 if(el.tagName==='CANVAS'||el.tagName==='svg'||el.closest('svg')){const t=el.getAttribute('aria-label')||(el.closest('[aria-label]')||{}).getAttribute?.('aria-label');return t?'picture “'+(t.length>60?t.slice(0,60)+'…':t)+'”':'picture'}
 const t=(el.getAttribute('aria-label')||el.innerText||el.textContent||el.value||el.alt||'').replace(/\s+/g,' ').trim();
 return t?'“'+(t.length>70?t.slice(0,70)+'…':t)+'”':el.tagName.toLowerCase()}
// Подходящий для отзыва элемент: поднимаемся от совсем мелких кусочков текста к осмысленному блоку
function meaningful(el){let e=el;
 while(e&&e!==document.body){const r=e.getBoundingClientRect();
  if(e.matches('canvas,svg,img,button,a,input,select,textarea,h1,h2,h3,h4,li,label,figure,section,article,[role=button]')||(r.width>=60&&r.height>=28))return e.closest('svg')&&e.tagName!=='svg'?e.closest('svg'):e;
  e=e.parentElement}
 return el}

let banner=null,hl=null,hover=null;
function startPick(){closeForm();document.documentElement.classList.add('fb-picking');
 banner=document.createElement('div');banner.className='fb-banner';banner.id='fb-banner';banner.setAttribute('role','status');
 banner.innerHTML='<span>Tap the element you want to write about</span><button type="button" class="fb-bb">Cancel</button>';
 hl=document.createElement('div');hl.className='fb-hl';hl.id='fb-hl';
 document.body.append(hl,banner);banner.querySelector('button').onclick=e=>{e.stopPropagation();endPick();openForm()};
 ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick'].forEach(t=>addEventListener(t,block,{capture:true,passive:false}));
 addEventListener('pointermove',move,true);addEventListener('keydown',pickEsc,true)}
function endPick(){document.documentElement.classList.remove('fb-picking');banner&&banner.remove();hl&&hl.remove();banner=hl=null;
 ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick'].forEach(t=>removeEventListener(t,block,{capture:true}));
 removeEventListener('pointermove',move,true);removeEventListener('keydown',pickEsc,true)}
function pickEsc(e){if(e.key==='Escape'){e.preventDefault();endPick();openForm()}}
function outline(el){if(!hl)return;const r=el.getBoundingClientRect();Object.assign(hl.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px',display:'block'})}
function move(e){if(e.pointerType==='touch')return;const el=document.elementFromPoint(e.clientX,e.clientY);if(!el||banner.contains(el))return;hover=meaningful(el);outline(hover)}
function block(e){if(banner&&banner.contains(e.target))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(e.type!=='click')return;
 const raw=document.elementFromPoint(e.clientX,e.clientY)||e.target;if(raw.closest('.tabbar,#fb-fab'))return;
 const el=meaningful(raw);const r=el.getBoundingClientRect();
 const at=(el.tagName==='CANVAS'||el.tagName==='svg'||el.tagName==='IMG')&&r.width&&r.height?[+((e.clientX-r.left)/r.width).toFixed(3),+((e.clientY-r.top)/r.height).toFixed(3)]:null;
 pick={sel:selectorOf(el),label:labelOf(el),at};outline(el);
 setTimeout(()=>{endPick();openForm()},280)}

// Ссылка на экран и, если выбран, на элемент: при открытии элемент подсвечивается
function link(){const u=new URL(base);const q=new URLSearchParams(location.search);q.delete('fb');q.delete('fbat');
 if(pick){q.set('fb',pick.sel);if(pick.at)q.set('fbat',pick.at.join(','))}
 const s=q.toString();return u.href+(s?'?'+s:'')+location.hash}
function showMark(){const q=new URLSearchParams(location.search),sel=q.get('fb');if(!sel)return;
 setTimeout(()=>{let el=null;try{el=document.querySelector(sel)}catch(e){}if(!el)return;
  el.scrollIntoView({block:'center',behavior:'smooth'});
  const m=document.createElement('div');m.className='fb-mark';document.body.append(m);
  const at=(q.get('fbat')||'').split(',').map(Number);
  const place=()=>{const r=el.getBoundingClientRect();
   if(at.length===2&&!isNaN(at[0])){Object.assign(m.style,{left:r.left+r.width*at[0]-22+'px',top:r.top+r.height*at[1]-22+'px',width:'44px',height:'44px',borderRadius:'50%'})}
   else Object.assign(m.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'})};
  place();addEventListener('scroll',place,{passive:true});addEventListener('resize',place);
  setTimeout(()=>{m.remove();removeEventListener('scroll',place);removeEventListener('resize',place)},9000)},700)}

// ── Форма ──
let form=null,back=null,lastF=null,draft={type:'bug',text:'',name:''};
function closeForm(){if(!form)return;const ta=form.querySelector('#fb-text'),nm=form.querySelector('#fb-name');if(ta){draft.text=ta.value;draft.name=nm.value}
 form.remove();back.remove();form=back=null;removeEventListener('keydown',formEsc);if(lastF&&lastF.focus)try{lastF.focus({preventScroll:true})}catch(e){}}
function formEsc(e){if(e.key==='Escape')closeForm()}
function medalSvg(icon,cls=''){return `<span class="fb-medal ${cls}" aria-hidden="true"><svg viewBox="0 0 60 76"><path d="M14 0h14l6 26H20z" fill="#2f6fd6"/><path d="M32 0h14l-6 26H26z" fill="#ff4d2e"/><circle cx="30" cy="48" r="24" fill="#f5c542"/><circle cx="30" cy="48" r="19" fill="#ffd970" stroke="#d9a21b" stroke-width="2"/></svg><i>${icon}</i></span>`}
function statusHtml(s){const r=rankOf(s.n),nx=nextRank(s.n);
 const got=MEDALS.filter(m=>s.medals.includes(m[0]));
 return `<div class="fb-rank">${r?`<b>${esc(r[1])}</b>`:'<b>No rank yet</b>'}<span>Reports: ${s.n}${nx?` · next rank “${esc(nx[1])}” in ${nx[0]-s.n}`:''}</span></div>`+
  (got.length?`<div class="fb-mrow" aria-label="My medals">${got.map(m=>`<span title="${esc(m[1])}: ${esc(m[3])}">${m[2]}</span>`).join('')}<small>${got.length} of ${MEDALS.length}</small></div>`:'')}
function openForm(){closeForm();lastF=document.activeElement;const s=load();
 back=document.createElement('div');back.className='shb';back.onclick=closeForm;
 form=document.createElement('div');form.className='sheet fb-sheet';form.setAttribute('role','dialog');form.setAttribute('aria-modal','true');form.setAttribute('aria-label','Report to the Weather Office');
 form.innerHTML=`<div class="sh-hd"><div><h3>Report to the Weather Office</h3><div class="sh-sub">Found a bug, have an idea, or is something unclear? Write to us and we will reward you.</div></div><button type="button" class="sh-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
 <div class="fb-status">${statusHtml(s)}</div>
 <div class="fb-about"><div class="fb-lbl">What the report is about</div>
  <div class="fb-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8"/></svg><span>Screen: ${esc(screenName())}</span></div>
  ${pick?`<div class="fb-chip on"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg><span>Element: ${esc(pick.label)}</span><button type="button" class="fb-rm" aria-label="Remove element">✕</button></div>`:''}
  <button type="button" class="fb-pickb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 7-6 2-2 6z"/></svg>${pick?'Choose another element':'Point to an element on the screen'}</button></div>
 <div><div class="fb-lbl" id="fb-tl">What is it</div><div class="fb-types" role="radiogroup" aria-labelledby="fb-tl">${TYPES.map(([k,n,ic])=>`<label><input type="radio" name="fb-t" value="${k}"${draft.type===k?' checked':''}><span>${ic} ${n}</span></label>`).join('')}</div></div>
 <label class="fb-lbl" for="fb-text">Comment</label>
 <textarea id="fb-text" rows="4" maxlength="2000" placeholder="For example: the cloud in the picture looks like cotton wool, not like a cumulus"></textarea>
 <label class="fb-lbl" for="fb-name">How should we sign you <small>(optional)</small></label>
 <input id="fb-name" type="text" maxlength="60" autocomplete="nickname" placeholder="Call sign">
 <div class="fb-err" role="alert" hidden></div>
 <button type="button" class="fb-send">Send report</button>`;
 document.body.append(back,form);
 const ta=form.querySelector('#fb-text'),nm=form.querySelector('#fb-name');ta.value=draft.text;nm.value=draft.name||s.name||'';
 form.querySelector('.sh-x').onclick=closeForm;
 form.querySelector('.fb-pickb').onclick=startPick;
 const rm=form.querySelector('.fb-rm');if(rm)rm.onclick=()=>{pick=null;draft.text=ta.value;draft.name=nm.value;openForm()};
 form.querySelectorAll('[name=fb-t]').forEach(r=>r.onchange=()=>draft.type=r.value);
 form.querySelector('.fb-send').onclick=submit;
 addEventListener('keydown',formEsc);(pick?ta:form.querySelector('.sh-x')).focus({preventScroll:true})}

function compose(type,text,name){const t=TYPES.find(x=>x[0]===type);
 return [`Report: ${t[1]}`,`Screen: ${screenName()}`,pick?`Element: ${pick.label}`:null,`Link: ${link()}`,'',text,'',name?`Signed: ${name}`:null,`Device: ${innerWidth}×${innerHeight}, ${navigator.userAgent.match(/(iPhone|iPad|Android|Windows|Mac OS X|Linux)/)?.[0]||'other'}`].filter(x=>x!==null).join('\n')}

async function submit(){const ta=form.querySelector('#fb-text'),nm=form.querySelector('#fb-name'),err=form.querySelector('.fb-err'),btn=form.querySelector('.fb-send');
 const text=ta.value.trim(),name=nm.value.trim(),type=draft.type;
 if(text.length<3){err.textContent='Write at least a couple of words: the report will not be accepted without them.';err.hidden=false;ta.focus();return}
 err.hidden=true;const body=compose(type,text,name),t=TYPES.find(x=>x[0]===type);
 if(SEND.mode==='formspree'){btn.disabled=true;btn.textContent='Sending…';
  try{const r=await fetch('https://formspree.io/f/'+SEND.id,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({_subject:`Weather Factory: ${t[1]} – ${screenName()}`,type:t[1],screen:screenName(),element:pick?pick.label:'',link:link(),name,message:text,full:body})});
   if(!r.ok)throw 0}catch(e){btn.disabled=false;btn.textContent='Send report';err.textContent='Could not send: check your connection and try again. Your text is saved.';err.hidden=false;return}}
 else if(SEND.mode==='telegram'){window.open('https://t.me/'+SEND.user+'?text='+encodeURIComponent(body),'_blank');navigator.clipboard&&navigator.clipboard.writeText(body).catch(()=>{})}
 else if(SEND.mode==='mailto')location.href='mailto:'+SEND.to+'?subject='+encodeURIComponent('Weather Factory: '+t[1])+'&body='+encodeURIComponent(body);
 else if(SEND.mode==='github')window.open('https://github.com/'+SEND.repo+'/issues/new?title='+encodeURIComponent(`${t[1]}: ${screenName()}`)+'&body='+encodeURIComponent(body),'_blank');
 else{try{await navigator.clipboard.writeText(body)}catch(e){}}
 reward(type,text,name,body)}

function reward(type,text,name,body){const s=load(),before=rankOf(s.n);
 s.n++;s.types[type]=(s.types[type]||0)+1;s.pages[here]=1;if(name)s.name=name;
 const earned=[],add=k=>{if(!s.medals.includes(k)){s.medals.push(k);earned.push(k)}};
 add('first');add(type);if(pick)add('pick');if(text.length>300)add('long');const h=new Date().getHours();if(h<5)add('night');
 if(Object.keys(s.pages).length>=3)add('pages');if(TYPES.every(x=>s.types[x[0]]))add('all4');
 save(s);const after=rankOf(s.n),up=after&&after!==before;
 const m=MEDALS.filter(x=>earned.includes(x[0]));
 const copyNote=SEND.mode==='telegram'?`<div class="fb-copy"><p>Telegram has opened with a ready message: press Send there. The text has been copied just in case.</p></div>`:SEND.mode==='copy'?`<div class="fb-copy"><p>The report text has been copied. Sending straight from the app will work soon.</p><textarea readonly rows="5" aria-label="Report text">${esc(body)}</textarea></div>`:'';
 form.innerHTML=`<div class="sh-hd"><div><h3>Report accepted!</h3><div class="sh-sub">${name?esc(name)+', t':'T'}hank you: every report makes Weather Factory better.</div></div><button type="button" class="sh-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
 ${up?`<div class="fb-award big">${medalSvg('🎖️','pop')}<div><div class="fb-lbl">New rank</div><b>${esc(after[1])}</b><span>${esc(after[2])}</span></div></div>`:''}
 ${m.map((x,i)=>`<div class="fb-award" style="--d:${(i+(up?1:0))*0.25}s">${medalSvg(x[2],'pop')}<div><div class="fb-lbl">Medal</div><b>${esc(x[1])}</b><span>${esc(x[3])}</span></div></div>`).join('')}
 ${!up&&!m.length?`<div class="fb-award">${medalSvg('⭐','pop')}<div><div class="fb-lbl">For your personal file</div><b>Official commendation</b><span>You already have the medals for this kind of report. The next rank is not far away.</span></div></div>`:''}
 <div class="fb-status">${statusHtml(s)}</div>${copyNote}
 <button type="button" class="fb-send">Great!</button>`;
 form.querySelector('.sh-x').onclick=form.querySelector('.fb-send').onclick=closeForm;
 if(SEND.mode==='copy'){const c=form.querySelector('.fb-copy textarea');c.onfocus=()=>c.select()}
 draft={type:'bug',text:'',name:''};pick=null;form.querySelector('.sh-x').focus({preventScroll:true})}

// ── Кнопка на каждом экране ──
function fab(){if(document.getElementById('fb-fab'))return;const b=document.createElement('button');b.type='button';b.id='fb-fab';b.className='fb-fab';
 b.setAttribute('aria-label','Report to the Weather Office: send feedback');b.title='Send feedback';
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></svg><span>Feedback</span>';
 b.onclick=()=>openForm();document.body.append(b);
 // После первой прокрутки кнопка сворачивается в маленький кружок, чтобы меньше закрывать экран
 const mini=()=>{if(scrollY>40){b.classList.add('mini');removeEventListener('scroll',mini)}};addEventListener('scroll',mini,{passive:true})}
const go=()=>{fab();showMark()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go();
window.FB={open:openForm,MEDALS,RANKS};
})();
